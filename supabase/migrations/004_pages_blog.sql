-- ============================================================
-- Migration 004: Custom Pages + Blog Posts
-- Run this in Supabase SQL Editor
-- ============================================================

-- ── Custom Pages ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pages (
  id            uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  title         text        NOT NULL,
  slug          text        NOT NULL UNIQUE,
  content       text,                          -- HTML from rich text editor
  excerpt       text,                          -- short summary
  cover_image_url text,
  meta_title    text,
  meta_description text,
  show_in_header  boolean   DEFAULT false,
  show_in_footer  boolean   DEFAULT true,
  header_order  int         DEFAULT 0,
  footer_order  int         DEFAULT 0,
  published     boolean     DEFAULT false,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

-- ── Blog Posts ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blog_posts (
  id            uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  title         text        NOT NULL,
  slug          text        NOT NULL UNIQUE,
  content       text,                          -- HTML from rich text editor
  excerpt       text,
  cover_image_url text,
  author        text,
  tags          text[]      DEFAULT '{}',
  meta_title    text,
  meta_description text,
  published     boolean     DEFAULT false,
  published_at  timestamptz,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

-- ── RLS ──────────────────────────────────────────────────────
ALTER TABLE pages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Public can read published rows
CREATE POLICY "pages_public_read"
  ON pages FOR SELECT USING (published = true);

CREATE POLICY "blog_public_read"
  ON blog_posts FOR SELECT USING (published = true);

-- Admin full access
CREATE POLICY "pages_admin_all"
  ON pages FOR ALL USING (public.is_admin());

CREATE POLICY "blog_admin_all"
  ON blog_posts FOR ALL USING (public.is_admin());

-- GRANT
GRANT SELECT ON pages     TO anon, authenticated;
GRANT SELECT ON blog_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON pages     TO authenticated;
GRANT INSERT, UPDATE, DELETE ON blog_posts TO authenticated;

-- ── Seed default pages (unpublished, ready to edit) ──────────
INSERT INTO pages (title, slug, show_in_header, show_in_footer, header_order, footer_order) VALUES
  ('About Us',       'about',   true,  true, 1, 1),
  ('Services',       'services',true,  true, 2, 2),
  ('Contact',        'contact', true,  true, 3, 3),
  ('Privacy Policy', 'privacy', false, true, 0, 4),
  ('Terms of Service','terms',  false, true, 0, 5)
ON CONFLICT (slug) DO NOTHING;
