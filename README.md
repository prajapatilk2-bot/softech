# Premium Software Company Website

Next.js 15 (App Router) · TypeScript strict · Tailwind CSS v4 · shadcn/ui-style components · Supabase (Postgres, Auth, Storage) · Framer Motion · next-seo · Vercel.

A single-page public site (Hero, Services, Products, About, Contact, Footer) whose content is fully managed from a protected admin panel at `/admin`.

## Deployment

1. **Clone** the repo and run `npm install`.
2. **Create a Supabase project**, then in the SQL editor run, in order:
   1. `supabase/migrations/001_initial_schema.sql` (tables, RLS, rate-limit trigger, `media` storage bucket)
   2. `supabase/migrations/002_seed_data.sql` (placeholder content)
3. **Lock down sign-ups (important):** Supabase → Authentication → Sign In / Providers → turn **off** "Allow new users to sign up". RLS treats every authenticated user as an admin (`public.is_admin()` in migration 001), so open sign-ups would let anyone edit your site. Then **create the admin user**: Authentication → Users → Add user (email + password, tick *Auto Confirm*). There is no registration endpoint in the app.
   - Optional hardening: change `public.is_admin()` to also require e.g. `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`.
4. **Add environment variables** in Vercel (see `.env.example`):

   | Variable | Notes |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | anon / publishable key (safe for browsers, protected by RLS) |
   | `SUPABASE_SERVICE_ROLE_KEY` | server only; used for the contact-form rate-limit check |
   | `NEXT_PUBLIC_SITE_URL` | your production domain, e.g. `https://example.com` |
5. **Deploy to Vercel** (import the repo; it auto-deploys on every `git push`).
6. Set `NEXT_PUBLIC_SITE_URL` to your production domain (and the Canonical URL in **Admin → SEO**).
7. **Configure your custom domain** in Vercel → Project → Domains.

Sign in at `/admin/login`.

## Local development

```bash
cp .env.example .env.local   # fill in values
npm run dev
```
Without Supabase variables the public page renders built-in preview content, and `/admin` redirects to the login page.

## How it works

- **Public page** (`app/page.tsx`) reads `site_settings`, active `services` and `products` with a cookie-less anon client and `revalidate = 60` (ISR). Every admin save also calls `revalidatePath`, so changes appear immediately.
- **Admin** (`app/admin/(panel)/*`): middleware (`middleware.ts`) guards `/admin/*`; the panel layout re-checks the user server-side. CRUD runs from the browser with the signed-in session, enforced by RLS.
- **Uploads** go through `POST /api/admin/upload`: auth required, ≤ 5 MB, file type detected from magic bytes (PNG/JPG/WebP/GIF/ICO; SVG intentionally excluded). The `media` bucket enforces the same limits.
- **Contact form** is a server action: server-side validation, honeypot, 1-per-minute-per-email rate limit (DB query + a DB trigger, so it also holds against direct API calls), then INSERT into `enquiries`.
- **Tracking**: GA4 / GTM / Meta Pixel IDs are format-validated before injection. With cookie consent enabled, nothing loads until the visitor accepts. Events: `generate_lead` / `Lead` on form submit, `whatsapp_click` / `WhatsAppClick` on WhatsApp clicks.
- **SEO**: metadata, canonical, Open Graph, Twitter card and Organization JSON-LD (next-seo) from settings; `sitemap.xml` and `robots.txt` (disallows `/admin/`).

## Notes

- Seeded phone, email, WhatsApp number and social URLs are placeholders. Replace them in **Admin → Settings**.
- `/privacy` and `/terms` are placeholder pages; replace the text with reviewed legal copy.
- The service icon picker offers a curated set of ~150 Lucide icons (`lib/icons.ts`) to keep the public bundle small; add more there if needed.
- Scripts: `npm run dev | build | start | lint | typecheck`.
