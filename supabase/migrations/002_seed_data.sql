-- =====================================================================
-- 002_seed_data.sql — realistic placeholder content. Edit it all from /admin.
-- Safe to re-run: it only inserts into empty tables.
-- =====================================================================

insert into public.site_settings (
  company_name, tagline, hero_heading, hero_subheading,
  hero_cta_primary_text, hero_cta_primary_url, hero_cta_secondary_text, hero_cta_secondary_url,
  about_heading, about_description,
  phone, email, whatsapp, address,
  linkedin_url, twitter_url, github_url, instagram_url,
  seo_title, seo_description, cookie_consent_enabled
)
select
  'TechCorp Solutions',
  'Building Tomorrow''s Software Today',
  'We Build Software That Scales',
  'Custom web applications, mobile apps and SaaS products for ambitious businesses.',
  'Get a Free Quote', '#contact', 'View Our Work', '#products',
  'About Us',
  'We are a passionate team of software engineers, designers, and strategists dedicated to building high-quality digital products. From early-stage startups to established enterprises, we partner with ambitious teams to turn ideas into reliable, scalable software — and we ship our own SaaS products too.',
  '+1 (555) 010-2030', 'hello@techcorp.example', '15550102030', '100 Innovation Drive, Suite 400, San Francisco, CA 94105',
  'https://linkedin.com/company/techcorp-example', 'https://twitter.com/techcorp_example',
  'https://github.com/techcorp-example', 'https://instagram.com/techcorp_example',
  'TechCorp Solutions — Premium Software Development',
  'We build custom web apps, mobile apps, and SaaS products for ambitious businesses.',
  true
where not exists (select 1 from public.site_settings);

insert into public.services (title, description, icon, sort_order, is_active)
select * from (values
  ('Web Application Development',
   'Fast, secure and scalable web apps built with modern frameworks — from internal dashboards to customer-facing platforms.',
   'Monitor', 1, true),
  ('Mobile App Development',
   'Native-quality iOS and Android apps with a single codebase, polished UX and offline-first reliability.',
   'Smartphone', 2, true),
  ('SaaS Product Development',
   'End-to-end SaaS engineering: multi-tenancy, subscription billing, analytics and a roadmap built for growth.',
   'Cloud', 3, true),
  ('UI/UX Design',
   'Research-driven interface design and design systems that make complex products feel effortless.',
   'Palette', 4, true),
  ('API Development & Integration',
   'Clean, well-documented REST and GraphQL APIs, plus seamless integrations with the tools your business already uses.',
   'Code2', 5, true),
  ('Cloud & DevOps',
   'CI/CD pipelines, infrastructure as code and observability that keep your software fast, secure and always on.',
   'Server', 6, true)
) as v(title, description, icon, sort_order, is_active)
where not exists (select 1 from public.services);

insert into public.products (name, description, badge, price, demo_url, buy_url, tech_stack, sort_order, is_active)
select * from (values
  ('StreamlineHR',
   'All-in-one HR management: onboarding, leave tracking, payroll exports and performance reviews in a single, beautiful workspace.',
   'Popular', '$49/mo', 'https://demo.example.com/streamlinehr', 'https://example.com/buy/streamlinehr',
   array['Next.js', 'PostgreSQL', 'Stripe'], 1, true),
  ('InvoiceFlow',
   'Create, send and track invoices in seconds. Recurring billing, multi-currency support and automatic payment reminders.',
   'New', '$29/mo', 'https://demo.example.com/invoiceflow', 'https://example.com/buy/invoiceflow',
   array['React', 'Node.js', 'Supabase'], 2, true),
  ('AnalyticsIQ',
   'A business intelligence dashboard that turns raw data into clear, actionable insight with real-time charts and scheduled reports.',
   'Beta', 'Contact Us', 'https://demo.example.com/analyticsiq', null,
   array['TypeScript', 'ClickHouse', 'Python'], 3, true)
) as v(name, description, badge, price, demo_url, buy_url, tech_stack, sort_order, is_active)
where not exists (select 1 from public.products);

insert into public.enquiries (name, email, phone, subject, message, status, created_at)
select * from (values
  ('Sarah Mitchell', 'sarah.mitchell@example.com', '+1 555 0141', 'Custom CRM build',
   'Hi! We are a 40-person logistics company and need a custom CRM integrated with our existing ERP. Could we schedule a discovery call next week?',
   'new', now() - interval '2 hours'),
  ('David Okafor', 'david@brightlabs.example.com', null, 'StreamlineHR pricing',
   'We have around 120 employees. Do you offer volume discounts for StreamlineHR, and is there an on-premise option?',
   'read', now() - interval '1 day'),
  ('Elena Petrova', 'elena.petrova@example.com', '+44 20 7946 0958', 'Mobile app quote',
   'Looking for a React Native team to build a fitness-tracking app. Budget is flexible — please share your process and timelines.',
   'replied', now() - interval '3 days')
) as v(name, email, phone, subject, message, status, created_at)
where not exists (select 1 from public.enquiries);
