-- Dennis's own Startup Lens episodes + moderated story submissions.
-- Episodes are published/featured stories with honest write-ups based on their
-- public titles; no guest facts are invented beyond what the title states.

CREATE TABLE IF NOT EXISTS story_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  founder_name text NOT NULL DEFAULT '',
  startup_name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'founder',
  excerpt text NOT NULL DEFAULT '',
  body text NOT NULL,
  author_name text NOT NULL,
  contact_email text NOT NULL,
  city text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  source_url text NOT NULL DEFAULT '',
  video_url text NOT NULL DEFAULT '',
  cover_image_url text NOT NULL DEFAULT '',
  consent boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','approved','rejected')),
  created_story_id uuid REFERENCES stories(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS story_submissions_status_idx ON story_submissions (status, created_at DESC);
ALTER TABLE story_submissions ENABLE ROW LEVEL SECURITY;

INSERT INTO stories (title,slug,excerpt,content,cover_image_url,youtube_video_id,video_url,video_title,video_source_url,author,category,reading_time,featured,published,source_url)
VALUES ($tsl$The Hardest Part of Building a Startup as a Student$tsl$,$tsl$hardest-part-building-startup-as-student$tsl$,$tsl$A Startup Lens episode on the real tension of building a startup while still a student — time, money, focus and belief.$tsl$,$tsl$Building as a student means building with borrowed time. Lectures, assignments and exams do not pause because a customer is waiting or a product is broken.

In this Startup Lens episode, we explore what makes student founding so hard: limited capital, limited credibility, and the constant pull between school performance and startup momentum.

The episode is for any student builder deciding what to prioritise, what to postpone, and how to keep going when progress is slower than the vision.

Watch the full episode above, then share it with a student who is building something between classes.$tsl$,$tsl$https://i.ytimg.com/vi/JApPpRit2PE/hqdefault.jpg$tsl$,$tsl$JApPpRit2PE$tsl$,$tsl$https://www.youtube.com/watch?v=JApPpRit2PE$tsl$,$tsl$The Hardest Part of Building a Startup as a Student — The Startup Lens episode$tsl$,$tsl$https://www.youtube.com/watch?v=JApPpRit2PE$tsl$,$tsl${"name":"Dennis Opoku Asiedu","role":"Founder & CEO, The Startup Lens","avatarUrl":"/images/dennis-asiedu.svg"}$tsl$::jsonb,'founder'::story_category,3,true,true,$tsl$https://www.youtube.com/watch?v=JApPpRit2PE$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, excerpt=EXCLUDED.excerpt, content=EXCLUDED.content, cover_image_url=EXCLUDED.cover_image_url, youtube_video_id=EXCLUDED.youtube_video_id, video_url=EXCLUDED.video_url, video_title=EXCLUDED.video_title, video_source_url=EXCLUDED.video_source_url, author=EXCLUDED.author, featured=true, published=true, source_url=EXCLUDED.source_url, updated_at=now();
INSERT INTO founder_drops (title,slug,quote,founder_name,founder_role,startup_name,avatar_url,video_thumbnail_url,video_url,duration,featured,published,source_url)
VALUES ($tsl$The Hardest Part of Building a Startup as a Student$tsl$,$tsl$episode-hardest-part-building-startup-as-student$tsl$,$tsl$A Startup Lens episode on the real tension of building a startup while still a student — time, money, focus and belief.$tsl$,'The Startup Lens','Podcast episode','The Startup Lens','',$tsl$https://i.ytimg.com/vi/JApPpRit2PE/hqdefault.jpg$tsl$,$tsl$https://www.youtube.com/watch?v=JApPpRit2PE$tsl$,'',true,true,$tsl$https://www.youtube.com/watch?v=JApPpRit2PE$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, quote=EXCLUDED.quote, video_thumbnail_url=EXCLUDED.video_thumbnail_url, video_url=EXCLUDED.video_url, featured=true, published=true, source_url=EXCLUDED.source_url;
INSERT INTO stories (title,slug,excerpt,content,cover_image_url,youtube_video_id,video_url,video_title,video_source_url,author,category,reading_time,featured,published,source_url)
VALUES ($tsl$Meet Ghana’s “Mark Zuckerberg” Building AI for the Blind$tsl$,$tsl$ghana-mark-zuckerberg-ai-for-the-blind$tsl$,$tsl$The Startup Lens Ep. 2 (Part 1): a Ghanaian builder using AI to open up the world for blind people.$tsl$,$tsl$Some products are built for convenience. Others are built for access.

In Part 1 of this Startup Lens episode, we meet a Ghanaian builder working on AI for blind people — technology aimed at independence, dignity and everyday freedom.

The conversation explores what it means to build assistive technology in Ghana: understanding the user first, designing for real constraints, and proving that world-class AI can be built here for problems that matter here.

Watch Part 1 above and follow The Startup Lens for the rest of the conversation.$tsl$,$tsl$https://i.ytimg.com/vi/-Onmow0oGlA/hqdefault.jpg$tsl$,$tsl$-Onmow0oGlA$tsl$,$tsl$https://www.youtube.com/watch?v=-Onmow0oGlA$tsl$,$tsl$Meet Ghana’s “Mark Zuckerberg” Building AI for the Blind — The Startup Lens episode$tsl$,$tsl$https://www.youtube.com/watch?v=-Onmow0oGlA$tsl$,$tsl${"name":"Dennis Opoku Asiedu","role":"Founder & CEO, The Startup Lens","avatarUrl":"/images/dennis-asiedu.svg"}$tsl$::jsonb,'founder'::story_category,3,true,true,$tsl$https://www.youtube.com/watch?v=-Onmow0oGlA$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, excerpt=EXCLUDED.excerpt, content=EXCLUDED.content, cover_image_url=EXCLUDED.cover_image_url, youtube_video_id=EXCLUDED.youtube_video_id, video_url=EXCLUDED.video_url, video_title=EXCLUDED.video_title, video_source_url=EXCLUDED.video_source_url, author=EXCLUDED.author, featured=true, published=true, source_url=EXCLUDED.source_url, updated_at=now();
INSERT INTO founder_drops (title,slug,quote,founder_name,founder_role,startup_name,avatar_url,video_thumbnail_url,video_url,duration,featured,published,source_url)
VALUES ($tsl$Meet Ghana’s “Mark Zuckerberg” Building AI for the Blind$tsl$,$tsl$episode-ghana-mark-zuckerberg-ai-for-the-blind$tsl$,$tsl$The Startup Lens Ep. 2 (Part 1): a Ghanaian builder using AI to open up the world for blind people.$tsl$,'The Startup Lens','Podcast episode','The Startup Lens','',$tsl$https://i.ytimg.com/vi/-Onmow0oGlA/hqdefault.jpg$tsl$,$tsl$https://www.youtube.com/watch?v=-Onmow0oGlA$tsl$,'',true,true,$tsl$https://www.youtube.com/watch?v=-Onmow0oGlA$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, quote=EXCLUDED.quote, video_thumbnail_url=EXCLUDED.video_thumbnail_url, video_url=EXCLUDED.video_url, featured=true, published=true, source_url=EXCLUDED.source_url;
INSERT INTO stories (title,slug,excerpt,content,cover_image_url,youtube_video_id,video_url,video_title,video_source_url,author,category,reading_time,featured,published,source_url)
VALUES ($tsl$What It Takes to Build Hardware in Ghana | Emmanuel Boye Quartey - Part 2$tsl$,$tsl$build-hardware-in-ghana-emmanuel-boye-quartey$tsl$,$tsl$Part 2 with Emmanuel Boye Quartey on the unglamorous reality of building hardware in Ghana.$tsl$,$tsl$Software can ship from a laptop. Hardware has to survive suppliers, shipping, power, prototypes and repair.

In Part 2 of this Startup Lens conversation, Emmanuel Boye Quartey breaks down what it actually takes to build hardware in Ghana — sourcing components, iterating physical products, and staying patient when every version costs real money.

It is a grounded look at why hardware founders need a different kind of resilience, and why Ghana needs more of them.

Watch the full conversation above.$tsl$,$tsl$https://i.ytimg.com/vi/wPO70MD4w0M/hqdefault.jpg$tsl$,$tsl$wPO70MD4w0M$tsl$,$tsl$https://www.youtube.com/watch?v=wPO70MD4w0M$tsl$,$tsl$What It Takes to Build Hardware in Ghana | Emmanuel Boye Quartey - Part 2 — The Startup Lens episode$tsl$,$tsl$https://www.youtube.com/watch?v=wPO70MD4w0M$tsl$,$tsl${"name":"Dennis Opoku Asiedu","role":"Founder & CEO, The Startup Lens","avatarUrl":"/images/dennis-asiedu.svg"}$tsl$::jsonb,'founder'::story_category,3,true,true,$tsl$https://www.youtube.com/watch?v=wPO70MD4w0M$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, excerpt=EXCLUDED.excerpt, content=EXCLUDED.content, cover_image_url=EXCLUDED.cover_image_url, youtube_video_id=EXCLUDED.youtube_video_id, video_url=EXCLUDED.video_url, video_title=EXCLUDED.video_title, video_source_url=EXCLUDED.video_source_url, author=EXCLUDED.author, featured=true, published=true, source_url=EXCLUDED.source_url, updated_at=now();
INSERT INTO founder_drops (title,slug,quote,founder_name,founder_role,startup_name,avatar_url,video_thumbnail_url,video_url,duration,featured,published,source_url)
VALUES ($tsl$What It Takes to Build Hardware in Ghana | Emmanuel Boye Quartey - Part 2$tsl$,$tsl$episode-build-hardware-in-ghana-emmanuel-boye-quartey$tsl$,$tsl$Part 2 with Emmanuel Boye Quartey on the unglamorous reality of building hardware in Ghana.$tsl$,'The Startup Lens','Podcast episode','The Startup Lens','',$tsl$https://i.ytimg.com/vi/wPO70MD4w0M/hqdefault.jpg$tsl$,$tsl$https://www.youtube.com/watch?v=wPO70MD4w0M$tsl$,'',true,true,$tsl$https://www.youtube.com/watch?v=wPO70MD4w0M$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, quote=EXCLUDED.quote, video_thumbnail_url=EXCLUDED.video_thumbnail_url, video_url=EXCLUDED.video_url, featured=true, published=true, source_url=EXCLUDED.source_url;
INSERT INTO stories (title,slug,excerpt,content,cover_image_url,youtube_video_id,video_url,video_title,video_source_url,author,category,reading_time,featured,published,source_url)
VALUES ($tsl$He Built a Bakery in College: Here Is What It Actually Takes$tsl$,$tsl$built-a-bakery-in-college$tsl$,$tsl$A college bakery, built between lectures — this Startup Lens episode looks at what student food businesses really demand.$tsl$,$tsl$A bakery in college sounds simple until ovens, ingredients, customers and coursework all demand the same hours.

In this Startup Lens episode, we look at what it actually takes to build a food business as a student: production discipline, pricing, consistency, and selling to a campus that knows your name.

The lesson travels beyond baking. Any student business survives on systems, not motivation — and this conversation shows where those systems get tested.

Watch the episode above and tell us what student business we should feature next.$tsl$,$tsl$https://i.ytimg.com/vi/h0_6TXB4D6w/hqdefault.jpg$tsl$,$tsl$h0_6TXB4D6w$tsl$,$tsl$https://www.youtube.com/watch?v=h0_6TXB4D6w$tsl$,$tsl$He Built a Bakery in College: Here Is What It Actually Takes — The Startup Lens episode$tsl$,$tsl$https://www.youtube.com/watch?v=h0_6TXB4D6w$tsl$,$tsl${"name":"Dennis Opoku Asiedu","role":"Founder & CEO, The Startup Lens","avatarUrl":"/images/dennis-asiedu.svg"}$tsl$::jsonb,'founder'::story_category,3,true,true,$tsl$https://www.youtube.com/watch?v=h0_6TXB4D6w$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, excerpt=EXCLUDED.excerpt, content=EXCLUDED.content, cover_image_url=EXCLUDED.cover_image_url, youtube_video_id=EXCLUDED.youtube_video_id, video_url=EXCLUDED.video_url, video_title=EXCLUDED.video_title, video_source_url=EXCLUDED.video_source_url, author=EXCLUDED.author, featured=true, published=true, source_url=EXCLUDED.source_url, updated_at=now();
INSERT INTO founder_drops (title,slug,quote,founder_name,founder_role,startup_name,avatar_url,video_thumbnail_url,video_url,duration,featured,published,source_url)
VALUES ($tsl$He Built a Bakery in College: Here Is What It Actually Takes$tsl$,$tsl$episode-built-a-bakery-in-college$tsl$,$tsl$A college bakery, built between lectures — this Startup Lens episode looks at what student food businesses really demand.$tsl$,'The Startup Lens','Podcast episode','The Startup Lens','',$tsl$https://i.ytimg.com/vi/h0_6TXB4D6w/hqdefault.jpg$tsl$,$tsl$https://www.youtube.com/watch?v=h0_6TXB4D6w$tsl$,'',true,true,$tsl$https://www.youtube.com/watch?v=h0_6TXB4D6w$tsl$)
ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, quote=EXCLUDED.quote, video_thumbnail_url=EXCLUDED.video_thumbnail_url, video_url=EXCLUDED.video_url, featured=true, published=true, source_url=EXCLUDED.source_url;
