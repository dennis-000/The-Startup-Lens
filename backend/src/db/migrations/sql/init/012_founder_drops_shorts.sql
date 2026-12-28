-- Founder Drops become Shorts trailers for the full Startup Lens stories.
-- Idempotent and safe to re-run on every deploy. Dennis's two named Shorts
-- (Courage, then Emma/Emmanuel) sort first via sort_order.

ALTER TABLE founder_drops
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS founder_drops_sort_order_idx
  ON founder_drops (featured DESC, sort_order DESC, created_at DESC)
  WHERE published = true;

INSERT INTO founder_drops (
  title, slug, quote, founder_name, founder_role, startup_name, avatar_url,
  video_thumbnail_url, video_url, duration, featured, published, source_url,
  story_slug, startup_slug, sort_order
) VALUES
  (
    'Building a startup while you''re still a student isn''t easy',
    'short-courage-building-startup-as-student',
    'Short trailer: building a startup while you''re still a student isn''t easy. Watch the Short, then continue to Courage Patamia''s full story.',
    'Courage Patamia', 'Co-founder', 'CHAWP', '',
    'https://i.ytimg.com/vi/gEZwm_VdVgs/hqdefault.jpg',
    'https://www.youtube.com/shorts/gEZwm_VdVgs',
    'YouTube Short', true, true,
    'https://www.youtube.com/shorts/gEZwm_VdVgs',
    'hardest-part-building-startup-as-student', '', 100
  ),
  (
    'He built AI for people who can''t see',
    'short-emmanuel-ai-for-people-who-cant-see',
    'Short trailer: he built AI for people who can''t see. Watch the Short, then continue to Emmanuel Boye Quartey''s full story.',
    'Emmanuel Boye Quartey', 'Founder', 'StewardVA', '',
    'https://i.ytimg.com/vi/mdtSKhcEtJE/hqdefault.jpg',
    'https://www.youtube.com/shorts/mdtSKhcEtJE',
    'YouTube Short', true, true,
    'https://www.youtube.com/shorts/mdtSKhcEtJE',
    'ghana-mark-zuckerberg-ai-for-the-blind', '', 99
  ),
  (
    'Building a Business While Studying at University | Courage Patamia',
    'short-courage-building-business-at-university',
    'Short trailer: building a business while studying at university, with Courage Patamia of CHAWP.',
    'Courage Patamia', 'Co-founder', 'CHAWP', '',
    'https://i.ytimg.com/vi/PYWEnHNkY1I/hqdefault.jpg',
    'https://www.youtube.com/shorts/PYWEnHNkY1I',
    'YouTube Short', true, true,
    'https://www.youtube.com/shorts/PYWEnHNkY1I',
    'hardest-part-building-startup-as-student', '', 98
  ),
  (
    'How CHAWP Built a Team of Nearly 30 | Courage Patamia',
    'short-courage-chawp-team-of-nearly-30',
    'Short trailer: how CHAWP built a team of nearly 30, with co-founder Courage Patamia.',
    'Courage Patamia', 'Co-founder', 'CHAWP', '',
    'https://i.ytimg.com/vi/wlKM25babKA/hqdefault.jpg',
    'https://www.youtube.com/shorts/wlKM25babKA',
    'YouTube Short', true, true,
    'https://www.youtube.com/shorts/wlKM25babKA',
    'hardest-part-building-startup-as-student', '', 97
  ),
  (
    'Building for visually impaired people can change how you think about AI',
    'short-emmanuel-building-for-visually-impaired-people',
    'Short trailer: building for visually impaired people can change how you think about AI.',
    'Emmanuel Boye Quartey', 'Founder', 'StewardVA', '',
    'https://i.ytimg.com/vi/CvSBurlB-OI/hqdefault.jpg',
    'https://www.youtube.com/shorts/CvSBurlB-OI',
    'YouTube Short', true, true,
    'https://www.youtube.com/shorts/CvSBurlB-OI',
    'ghana-mark-zuckerberg-ai-for-the-blind', '', 96
  ),
  (
    'What does it take to build hardware in Ghana?',
    'short-emmanuel-building-hardware-in-ghana',
    'Short trailer: what does it take to build hardware in Ghana? Continue to Emmanuel Boye Quartey''s full conversation.',
    'Emmanuel Boye Quartey', 'Founder', 'StewardVA', '',
    'https://i.ytimg.com/vi/PuuVeiM601k/hqdefault.jpg',
    'https://www.youtube.com/shorts/PuuVeiM601k',
    'YouTube Short', true, true,
    'https://www.youtube.com/shorts/PuuVeiM601k',
    'build-hardware-in-ghana-emmanuel-boye-quartey', '', 95
  ),
  (
    'His first prototype was made from PVC pipes',
    'short-emmanuel-first-prototype-pvc-pipes',
    'Short trailer: his first prototype was made from PVC pipes. Continue to the full hardware conversation.',
    'Emmanuel Boye Quartey', 'Founder', 'StewardVA', '',
    'https://i.ytimg.com/vi/WzA1z2TrRtA/hqdefault.jpg',
    'https://www.youtube.com/shorts/WzA1z2TrRtA',
    'YouTube Short', true, true,
    'https://www.youtube.com/shorts/WzA1z2TrRtA',
    'build-hardware-in-ghana-emmanuel-boye-quartey', '', 94
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  quote = EXCLUDED.quote,
  founder_name = EXCLUDED.founder_name,
  founder_role = EXCLUDED.founder_role,
  startup_name = EXCLUDED.startup_name,
  video_thumbnail_url = EXCLUDED.video_thumbnail_url,
  video_url = EXCLUDED.video_url,
  duration = EXCLUDED.duration,
  featured = true,
  published = true,
  source_url = EXCLUDED.source_url,
  story_slug = EXCLUDED.story_slug,
  startup_slug = EXCLUDED.startup_slug,
  sort_order = EXCLUDED.sort_order;

-- The Shorts replace the full-episode Founder Drops for these three stories.
-- Migration 008 re-seeds those episode drops on every deploy, so this later
-- migration deliberately unpublishes them again each run. The bakery episode
-- drop (no Short yet) and sourced external drops stay published.
UPDATE founder_drops
SET published = false, featured = false
WHERE slug IN (
  'episode-hardest-part-building-startup-as-student',
  'episode-ghana-mark-zuckerberg-ai-for-the-blind',
  'episode-build-hardware-in-ghana-emmanuel-boye-quartey'
);
