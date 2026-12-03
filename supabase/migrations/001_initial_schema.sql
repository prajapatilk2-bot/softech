-- =====================================================================
-- 001_initial_schema.sql
-- Tables, RLS policies, rate-limit trigger and the `media` storage bucket.
-- Run in the Supabase SQL editor (or `supabase db push`).
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Helper: who counts as an admin?
-- Sign-ups are disabled (see README), so every authenticated user is a
-- pre-created admin. To tighten further (e.g. require an app_metadata
-- role claim) change ONLY this function.
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select auth.role() = 'authenticated'
$$;

-- ---------------------------------------------------------------------
-- updated_at trigger helper
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- site_settings  (single-row table)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  company_name text default 'TechCorp Solutions',
  tagline text default 'Building Tomorrow''s Software Today',
  logo_url text,
  favicon_url text,
  hero_heading text default 'We Build Software That Scales',
  hero_subheading text default 'Custom web applications, mobile apps and SaaS products for ambitious businesses.',
  hero_cta_primary_text text default 'Get a Free Quote',
  hero_cta_primary_url text default '#contact',
  hero_cta_secondary_text text default 'View Our Work',
  hero_cta_secondary_url text default '#products',
  hero_image_url text,
  about_heading text default 'About Us',
  about_description text default 'We are a passionate team of software engineers, designers, and strategists dedicated to building high-quality digital products.',
  phone text,
  email text,
  whatsapp text,
  address text,
  linkedin_url text,
  twitter_url text,
  github_url text,
  instagram_url text,
  seo_title text default 'TechCorp Solutions — Premium Software Development',
  seo_description text default 'We build custom web apps, mobile apps, and SaaS products for ambitious businesses.',
  canonical_url text,
  og_image_url text,
  ga4_id text,
  gtm_id text,
  meta_pixel_id text,
  cookie_consent_enabled boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Guarantee there is only ever one settings row.
create unique index if not exists site_settings_singleton on public.site_settings ((true));

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- services
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  icon text not null,           -- lucide icon name
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  image_url text,
  badge text,                   -- e.g. "New", "Popular", "Beta"
  price text,                   -- display string e.g. "$49/mo" or "Contact Us"
  demo_url text,
  buy_url text,
  tech_stack text[],
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------
-- enquiries
-- ---------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text default 'new',    -- new | read | replied | archived
  created_at timestamptz default now(),
  constraint enquiries_status_check check (status in ('new', 'read', 'replied', 'archived'))
);

create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);
create index if not exists enquiries_email_created_idx on public.enquiries (lower(email), created_at desc);
create index if not exists services_sort_idx on public.services (sort_order);
create index if not exists products_sort_idx on public.products (sort_order);

-- Rate limit (defence in depth, works even if someone calls the REST API
-- directly with the anon key): one enquiry per e-mail address per minute.
create or replace function public.enquiries_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.enquiries
    where lower(email) = lower(new.email)
      and created_at > now() - interval '1 minute'
  ) then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists enquiries_rate_limit_trg on public.enquiries;
create trigger enquiries_rate_limit_trg
  before insert on public.enquiries
  for each row execute function public.enquiries_rate_limit();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.site_settings enable row level security;
alter table public.services      enable row level security;
alter table public.products      enable row level security;
alter table public.enquiries     enable row level security;

-- site_settings
drop policy if exists "site_settings public read"  on public.site_settings;
drop policy if exists "site_settings admin insert" on public.site_settings;
drop policy if exists "site_settings admin update" on public.site_settings;
drop policy if exists "site_settings admin delete" on public.site_settings;
create policy "site_settings public read"  on public.site_settings for select using (true);
create policy "site_settings admin insert" on public.site_settings for insert to authenticated with check (public.is_admin());
create policy "site_settings admin update" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "site_settings admin delete" on public.site_settings for delete to authenticated using (public.is_admin());

-- services
drop policy if exists "services public read"  on public.services;
drop policy if exists "services admin insert" on public.services;
drop policy if exists "services admin update" on public.services;
drop policy if exists "services admin delete" on public.services;
create policy "services public read"  on public.services for select using (true);
create policy "services admin insert" on public.services for insert to authenticated with check (public.is_admin());
create policy "services admin update" on public.services for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "services admin delete" on public.services for delete to authenticated using (public.is_admin());

-- products
drop policy if exists "products public read"  on public.products;
drop policy if exists "products admin insert" on public.products;
drop policy if exists "products admin update" on public.products;
drop policy if exists "products admin delete" on public.products;
create policy "products public read"  on public.products for select using (true);
create policy "products admin insert" on public.products for insert to authenticated with check (public.is_admin());
create policy "products admin update" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "products admin delete" on public.products for delete to authenticated using (public.is_admin());

-- enquiries: anyone may INSERT (contact form); only admins read/manage.
-- The WITH CHECK clause stops direct API callers from forging a status or
-- posting oversized payloads.
drop policy if exists "enquiries public insert" on public.enquiries;
drop policy if exists "enquiries admin select"  on public.enquiries;
drop policy if exists "enquiries admin update"  on public.enquiries;
drop policy if exists "enquiries admin delete"  on public.enquiries;
create policy "enquiries public insert" on public.enquiries for insert to anon, authenticated
  with check (
    coalesce(status, 'new') = 'new'
    and char_length(name) between 1 and 200
    and char_length(email) between 3 and 320
    and char_length(message) between 1 and 5000
    and char_length(coalesce(phone, '')) <= 50
    and char_length(coalesce(subject, '')) <= 200
  );
create policy "enquiries admin select" on public.enquiries for select to authenticated using (public.is_admin());
create policy "enquiries admin update" on public.enquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "enquiries admin delete" on public.enquiries for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Storage: public-read `media` bucket, images only, max 5 MB.
-- Only admins can write. (Bucket limits are enforced by Supabase itself,
-- the Next.js upload route additionally sniffs the file's magic bytes.)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read"   on storage.objects;
drop policy if exists "media admin insert"  on storage.objects;
drop policy if exists "media admin update"  on storage.objects;
drop policy if exists "media admin delete"  on storage.objects;
create policy "media public read"  on storage.objects for select using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
