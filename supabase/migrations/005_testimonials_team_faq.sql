-- ============================================================
-- 005 · Testimonials · Team Members · FAQs · About Stats
-- Run in Supabase SQL Editor
-- ============================================================

-- ── About Stats (add columns to site_settings) ─────────────
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS stat_1_value  text DEFAULT '10+',
  ADD COLUMN IF NOT EXISTS stat_1_label  text DEFAULT 'Years',
  ADD COLUMN IF NOT EXISTS stat_2_value  text DEFAULT '50+',
  ADD COLUMN IF NOT EXISTS stat_2_label  text DEFAULT 'Projects',
  ADD COLUMN IF NOT EXISTS stat_3_value  text DEFAULT '99%',
  ADD COLUMN IF NOT EXISTS stat_3_label  text DEFAULT 'Satisfaction',
  ADD COLUMN IF NOT EXISTS stat_4_value  text DEFAULT '24/7',
  ADD COLUMN IF NOT EXISTS stat_4_label  text DEFAULT 'Support';

-- ── Testimonials ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS testimonials (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  role        text,
  company     text,
  avatar_url  text,
  content     text NOT NULL,
  rating      int  NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  sort_order  int  NOT NULL DEFAULT 0,
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active testimonials"
  ON testimonials FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin full access testimonials"
  ON testimonials FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT ON testimonials TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON testimonials TO authenticated;

-- Seed sample testimonials
INSERT INTO testimonials (name, role, company, content, rating, sort_order) VALUES
  ('Rahul Mehta',    'CTO',           'TechVentures India', 'Softech India delivered our entire platform in 10 weeks — clean code, great communication, and they nailed every requirement. Truly a world-class team.',  5, 1),
  ('Priya Sharma',   'Founder',       'GrowthLabs',         'Working with Softech was a game-changer for us. They took our rough idea and turned it into a polished, scalable product. Highly recommend.',              5, 2),
  ('James Wilson',   'Product Lead',  'FintechCo',          'Professional, responsive, and technically excellent. Our dashboard was rebuilt from scratch and it''s faster and more reliable than ever.',               5, 3),
  ('Anita Desai',    'CEO',           'RetailBridge',       'From design to deployment, Softech handled everything seamlessly. The team is sharp, honest, and delivers on promises.',                                   5, 4)
ON CONFLICT DO NOTHING;

-- ── Team Members ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS team_members (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  role         text NOT NULL,
  bio          text,
  avatar_url   text,
  linkedin_url text,
  twitter_url  text,
  sort_order   int  NOT NULL DEFAULT 0,
  is_active    boolean NOT NULL DEFAULT true,
  created_at   timestamptz DEFAULT now()
);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active team"
  ON team_members FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin full access team"
  ON team_members FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT ON team_members TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON team_members TO authenticated;

-- Seed placeholder team member
INSERT INTO team_members (name, role, bio, sort_order) VALUES
  ('Lokesh Prajapati', 'Founder & CEO', 'Passionate about building software that solves real problems. 10+ years of experience across product, engineering, and startups.', 1)
ON CONFLICT DO NOTHING;

-- ── FAQs ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS faqs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question   text NOT NULL,
  answer     text NOT NULL,
  category   text DEFAULT 'General',
  sort_order int  NOT NULL DEFAULT 0,
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active faqs"
  ON faqs FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin full access faqs"
  ON faqs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT ON faqs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON faqs TO authenticated;

-- Seed sample FAQs
INSERT INTO faqs (question, answer, category, sort_order) VALUES
  ('What technologies do you work with?',
   'We specialize in modern web and mobile stacks — Next.js, React, Node.js, Python, TypeScript, and cloud platforms like AWS, Vercel, and Supabase. We pick the right tool for the job.',
   'Technology', 1),

  ('How long does a typical project take?',
   'It depends on scope. A focused MVP takes 4–8 weeks. A full-featured product typically takes 3–6 months. We''ll give you a detailed timeline after the discovery call.',
   'Process', 2),

  ('Do you provide support after launch?',
   'Yes. We offer monthly maintenance and support packages that cover bug fixes, performance monitoring, security updates, and feature enhancements.',
   'Support', 3),

  ('How do you handle project communication?',
   'We use Slack or WhatsApp for day-to-day chat and conduct weekly video calls for progress reviews. You''ll always know exactly where the project stands.',
   'Process', 4),

  ('Can you work with an existing codebase?',
   'Absolutely. We regularly audit, refactor, and extend existing codebases. We''ll do a code review first so you get an honest assessment before we begin.',
   'Technology', 5),

  ('What are your payment terms?',
   'We typically work on a 50% upfront + 50% on delivery model for fixed-price projects. For longer engagements we use monthly milestone billing.',
   'Pricing', 6)
ON CONFLICT DO NOTHING;
