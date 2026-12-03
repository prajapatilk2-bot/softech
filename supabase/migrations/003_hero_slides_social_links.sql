-- Migration 003: Hero slides carousel + dynamic social links
-- Run in Supabase SQL Editor → paste entire file → Run

-- =====================================================================
-- hero_slides: each row is one slide in the homepage carousel
-- =====================================================================
create table if not exists public.hero_slides (
  id           uuid        default gen_random_uuid() primary key,
  heading      text,
  subheading   text,
  image_url    text,
  cta_primary_text      text,
  cta_primary_url       text,
  cta_secondary_text    text,
  cta_secondary_url     text,
  sort_order   integer     not null default 0,
  active       boolean     not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.hero_slides enable row level security;

drop policy if exists "hero_slides public read"  on public.hero_slides;
drop policy if exists "hero_slides admin all"     on public.hero_slides;

create policy "hero_slides public read" on public.hero_slides
  for select using (active = true);

create policy "hero_slides admin all" on public.hero_slides
  for all using (public.is_admin());

grant select                       on public.hero_slides to anon, authenticated;
grant insert, update, delete       on public.hero_slides to authenticated;

-- =====================================================================
-- social_links: unlimited custom social / contact links
--   url can be https://…, mailto:…, https://wa.me/…  etc.
--   The frontend auto-detects the icon and open behaviour.
-- =====================================================================
create table if not exists public.social_links (
  id         uuid        default gen_random_uuid() primary key,
  label      text        not null,
  url        text        not null,
  sort_order integer     not null default 0,
  active     boolean     not null default true,
  created_at timestamptz not null default now()
);

alter table public.social_links enable row level security;

drop policy if exists "social_links public read" on public.social_links;
drop policy if exists "social_links admin all"   on public.social_links;

create policy "social_links public read" on public.social_links
  for select using (active = true);

create policy "social_links admin all" on public.social_links
  for all using (public.is_admin());

grant select                 on public.social_links to anon, authenticated;
grant insert, update, delete on public.social_links to authenticated;
