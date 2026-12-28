-- Portfolio (real Startup Lens work, admin-managed) + illustrative startup
-- sector covers where blank. Idempotent; safe to re-run on deploy.
-- Seeded portfolio rows only fill missing slugs, so admin edits survive.

CREATE TABLE IF NOT EXISTS portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Documentary',
  summary text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  client_name text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  video_url text NOT NULL DEFAULT '',
  story_slug text NOT NULL DEFAULT '',
  delivered_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS portfolio_items_public_idx
  ON portfolio_items (featured DESC, sort_order DESC, created_at DESC)
  WHERE published = true;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;

INSERT INTO portfolio_items
  (slug,title,category,summary,description,client_name,location,image_url,video_url,story_slug,delivered_items,featured,published,sort_order)
VALUES
  ('courage-chawp-student-founder','The Hardest Part of Building a Startup as a Student','Podcast',
   'Courage Patamia on building CHAWP while still a student.',
   'A Startup Lens episode with Courage Patamia, co-founder of CHAWP, on the real tension of building a delivery startup while studying — time, money, focus and belief.',
   'CHAWP','Accra, Ghana','https://i.ytimg.com/vi/JApPpRit2PE/hqdefault.jpg',
   'https://www.youtube.com/watch?v=JApPpRit2PE','hardest-part-building-startup-as-student',
   '["Full podcast episode","Founder Drops Shorts trailers","Written story on the website"]'::jsonb,true,true,100),
  ('emmanuel-ai-for-the-blind','Meet Ghana''s "Mark Zuckerberg" Building AI for the Blind','Documentary',
   'Emmanuel Boye Quartey building AI that opens up the world for blind people.',
   'Part 1 with Emmanuel Boye Quartey on StewardVA — assistive AI for visually impaired people, built in Ghana.',
   'StewardVA','Accra, Ghana','https://i.ytimg.com/vi/-Onmow0oGlA/hqdefault.jpg',
   'https://www.youtube.com/watch?v=-Onmow0oGlA','ghana-mark-zuckerberg-ai-for-the-blind',
   '["Documentary episode (Part 1)","Founder Drops Shorts trailers","Written story on the website"]'::jsonb,true,true,99),
  ('emmanuel-building-hardware-ghana','What It Takes to Build Hardware in Ghana','Documentary',
   'Emmanuel Boye Quartey on funding, components and improvisation.',
   'Part 2: the unglamorous reality of building hardware in Ghana — expensive components, limited access and constant improvisation.',
   'StewardVA','Accra, Ghana','https://i.ytimg.com/vi/wPO70MD4w0M/hqdefault.jpg',
   'https://www.youtube.com/watch?v=wPO70MD4w0M','build-hardware-in-ghana-emmanuel-boye-quartey',
   '["Documentary episode (Part 2)","Founder Drops Shorts trailers","Written story on the website"]'::jsonb,true,true,98),
  ('bakery-in-college','He Built a Bakery in College','Podcast',
   'A college bakery, built between lectures.',
   'What student food businesses really demand, from a founder who built a bakery while in college.',
   'The Startup Lens original','Accra, Ghana','https://i.ytimg.com/vi/h0_6TXB4D6w/hqdefault.jpg',
   'https://www.youtube.com/watch?v=h0_6TXB4D6w','built-a-bakery-in-college',
   '["Full podcast episode","Written story on the website"]'::jsonb,true,true,97),
  ('founder-drops-shorts','Founder Drops — Shorts trailers','Shorts/Reels',
   'Short founder moments that lead into the full story.',
   'Our Shorts format: one hard lesson from a founder conversation, cut as a trailer that sends viewers to the full episode and story.',
   'The Startup Lens original','Accra, Ghana','https://i.ytimg.com/vi/gEZwm_VdVgs/hqdefault.jpg',
   'https://www.youtube.com/shorts/gEZwm_VdVgs','hardest-part-building-startup-as-student',
   '["YouTube Shorts trailers","Linked full stories","WhatsApp Channel distribution"]'::jsonb,false,true,96),
  ('event-coverage-growing','Event coverage — portfolio growing','Event coverage',
   'We cover founder and tech events across Accra; this portfolio is growing.',
   'Honest note: we are a founding-stage team. Event coverage is a core service — photography, short clips, interviews and recap stories — and real event case studies will be added here as we deliver them. No borrowed client logos, no invented results.',
   'Your event next?','Accra, Ghana','','','',
   '["Event photography","Short clips / reels","Founder interviews","Recap story + newsletter feature"]'::jsonb,false,true,50)
ON CONFLICT (slug) DO NOTHING;

-- Illustrative sector covers for sourced startups with no cover yet.
-- These are labelled illustrative in the UI and replaceable in Admin.
UPDATE startups SET cover_image_url = CASE slug
  WHEN 'complete-farmer' THEN 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=1200'
  WHEN 'affinity-africa' THEN 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&q=80&w=1200'
  WHEN 'fido' THEN 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200'
  WHEN 'relu-interactives' THEN 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=1200'
  WHEN 'renmo' THEN 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200'
  WHEN 'zaacoal' THEN 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=1200'
  WHEN 'minohealth-ai-labs' THEN 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200'
  WHEN 'wewire' THEN 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=1200'
  ELSE cover_image_url END
WHERE slug IN ('complete-farmer','affinity-africa','fido','relu-interactives','renmo','zaacoal','minohealth-ai-labs','wewire')
  AND (cover_image_url IS NULL OR cover_image_url = '');

-- Official organiser cover images (verified 2026-12-28, hotlink 200).
-- No reuse licence is stated on those pages; UI credits organiser + links
-- registration. Only fills blank flyers so admin uploads win.
UPDATE events SET flyer_url='https://africaprosperitynetwork.com/wp-content/uploads/2026/02/3E3A0092-scaled.jpg',
  source_url=COALESCE(NULLIF(source_url,''),'https://apd2027.africaprosperitynetwork.com/')
  WHERE title='Africa Prosperity Dialogues 2027' AND (flyer_url IS NULL OR flyer_url='');
UPDATE events SET flyer_url='https://www.africatechsummit.com/wp-content/uploads/2025/12/where_african_tech_connects_Image.webp',
  source_url=COALESCE(NULLIF(source_url,''),'https://www.africatechsummit.com/nairobi/what-to-expect/')
  WHERE title='Africa Tech Summit Nairobi 2027' AND (flyer_url IS NULL OR flyer_url='');
UPDATE events SET flyer_url='https://tech.eventhive.ng/assets/images/section/about.jpeg',
  source_url=COALESCE(NULLIF(source_url,''),'https://tech.eventhive.ng/')
  WHERE title='Lagos Tech Fest 2027' AND (flyer_url IS NULL OR flyer_url='');
UPDATE events SET flyer_url='https://www.techrevolutionafrica.org/_next/image?url=https%3A%2F%2Fbr-bitter-darkness-bhgda58p.storage.c-10.eu-central-1.aws.neon.tech%2Fmedia%2Fhero%2F79b80890-dsc-2107.jpg&w=1920&q=75',
  source_url=COALESCE(NULLIF(source_url,''),'https://techrevolutionafrica.org/')
  WHERE title='Tech Revolution Africa 3.0' AND (flyer_url IS NULL OR flyer_url='');
-- No official flyer found for CEOs Hangout, Tech x The Boardroom, or
-- Africa Startup Congress: keep designed title panel; admin can upload.
