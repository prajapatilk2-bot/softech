-- ============================================================
-- 006 · Performance indexes for all tables + hero/social
-- Run in Supabase SQL Editor
-- ============================================================

-- Testimonials
CREATE INDEX IF NOT EXISTS testimonials_active_sort_idx
  ON testimonials (is_active, sort_order, created_at)
  WHERE is_active = true;

-- Team members
CREATE INDEX IF NOT EXISTS team_members_active_sort_idx
  ON team_members (is_active, sort_order, created_at)
  WHERE is_active = true;

-- FAQs
CREATE INDEX IF NOT EXISTS faqs_active_sort_idx
  ON faqs (is_active, sort_order, created_at)
  WHERE is_active = true;

-- Pages (nav links)
CREATE INDEX IF NOT EXISTS pages_published_header_idx
  ON pages (published, header_order)
  WHERE published = true;

CREATE INDEX IF NOT EXISTS pages_published_footer_idx
  ON pages (published, footer_order)
  WHERE published = true;

-- Blog posts
CREATE INDEX IF NOT EXISTS blog_posts_published_date_idx
  ON blog_posts (published, published_at DESC)
  WHERE published = true;

CREATE INDEX IF NOT EXISTS blog_posts_slug_idx
  ON blog_posts (slug)
  WHERE published = true;

-- Hero slides
CREATE INDEX IF NOT EXISTS hero_slides_active_sort_idx
  ON hero_slides (active, sort_order)
  WHERE active = true;

-- Social links
CREATE INDEX IF NOT EXISTS social_links_active_sort_idx
  ON social_links (active, sort_order)
  WHERE active = true;
