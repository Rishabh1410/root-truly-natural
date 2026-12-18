-- Migration: Sync Google Doc content corrections and remove legacy copy terms
-- 1. Update product taglines, short summaries, and ingredient labels in public.products

UPDATE public.products
SET
  tagline = 'For moisturised, glowy, soft skin',
  short = 'A weightless oil-serum of pure botanicals for moisturised, glowy, soft skin — restores luminosity and lasting hydration.',
  updated_at = timezone('utc'::text, now())
WHERE slug = 'glow-drops';

UPDATE public.products
SET
  tagline = 'For clear, even tone, tighten skin',
  short = 'Stone-ground multani mitti, sandalwood and rose — made for clear, even tone and naturally tightened skin.',
  updated_at = timezone('utc'::text, now())
WHERE slug = 'glow-face-pack';

UPDATE public.products
SET
  short = 'Slow-infused botanical hair oil of bhringraj, amla and pure sesame oil — nourishes the scalp and strengthens from root to tip.',
  ingredients = ARRAY['Bhringraj', 'Amla', 'Brahmi', 'Pure coconut oil', 'Sesame oil'],
  updated_at = timezone('utc'::text, now())
WHERE slug = 'herbal-hair-oil';

-- 2. Reset homepage_copy so storefront uses the updated Google Doc copy defaults
DELETE FROM public.homepage_content WHERE key = 'homepage_copy';

-- 3. Preserve uploaded media URLs and contact numbers while upgrading legacy titles and headquarters address
UPDATE public.homepage_content
SET
  content = jsonb_set(
    content,
    '{heroTitle}',
    '"The Glow Edit"'::jsonb,
    true
  ),
  updated_at = timezone('utc'::text, now())
WHERE key = 'homepage_media'
  AND content->>'heroTitle' = 'The Glow Ritual';

UPDATE public.homepage_content
SET
  content = jsonb_set(
    content,
    '{title}',
    '"Glow Drops Feature Film"'::jsonb,
    true
  ),
  updated_at = timezone('utc'::text, now())
WHERE key = 'featured_reel'
  AND content->>'title' = 'Glow Drops Studio Film';

UPDATE public.homepage_content
SET
  content = jsonb_set(
    content,
    '{address}',
    '"The Root Headquarter — Katra Gulab Singh, Pratapgarh, UP, India, 230402"'::jsonb,
    true
  ),
  updated_at = timezone('utc'::text, now())
WHERE key = 'contact_settings'
  AND (
    content->>'address' IS NULL
    OR content->>'address' = ''
    OR content->>'address' = 'Handcrafted in small batches · India'
    OR content->>'address' ILIKE '%Root Studio%'
  );
