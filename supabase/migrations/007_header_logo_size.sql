-- ============================================================
-- 007 · Header height & Logo size controls
-- Run in Supabase SQL Editor
-- ============================================================

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS header_height text DEFAULT '64',
  ADD COLUMN IF NOT EXISTS logo_height   text DEFAULT '32';
