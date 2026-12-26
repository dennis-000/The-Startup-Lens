-- Founder-drop story/startup links + double opt-in newsletter with campaigns.
-- Idempotent like the earlier migrations: safe to re-run on every deploy.
-- Only empty link fields are backfilled, so admin edits are never overwritten.

-- ---------------------------------------------------------------------------
-- Founder drops: link a drop to its story page and/or startup page.
-- Empty string means "no linked page" (the frontend falls back to video_url).
-- ---------------------------------------------------------------------------
ALTER TABLE founder_drops ADD COLUMN IF NOT EXISTS story_slug text NOT NULL DEFAULT '';
ALTER TABLE founder_drops ADD COLUMN IF NOT EXISTS startup_slug text NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS founder_drops_story_slug_idx
  ON founder_drops (story_slug) WHERE story_slug <> '';
CREATE INDEX IF NOT EXISTS founder_drops_startup_slug_idx
  ON founder_drops (startup_slug) WHERE startup_slug <> '';

-- Episode drops seeded in 008 use slug 'episode-<story slug>'.
UPDATE founder_drops fd
SET story_slug = substring(fd.slug FROM 9)
WHERE fd.story_slug = ''
  AND fd.slug LIKE 'episode-%'
  AND EXISTS (
    SELECT 1 FROM stories s WHERE s.slug = substring(fd.slug FROM 9)
  );

-- Sourced drops seeded in 005 whose matching story/startup is obvious.
UPDATE founder_drops SET story_slug = 'zaacoal-coconut-waste-charcoal', startup_slug = 'zaacoal'
WHERE slug = 'zaacoal-school-fees-charcoal' AND story_slug = '' AND startup_slug = '';
UPDATE founder_drops SET story_slug = 'relu-interactives-virtual-oil-rig', startup_slug = 'relu-interactives'
WHERE slug = 'relu-interactives-caleb-mantey-peswa' AND story_slug = '' AND startup_slug = '';
UPDATE founder_drops SET story_slug = 'renmo-monthly-rent-ghana', startup_slug = 'renmo'
WHERE slug = 'renmo-patrick-pierson-prah-business-narrative' AND story_slug = '' AND startup_slug = '';

-- Generic obvious matches for anything else already in the database:
-- same source/video URL as a story, or startup_name matching a startup.
UPDATE founder_drops fd
SET story_slug = (
  SELECT s.slug FROM stories s
  WHERE fd.source_url IS NOT NULL AND fd.source_url <> ''
    AND (s.source_url = fd.source_url
      OR s.video_source_url = fd.source_url
      OR s.video_url = fd.source_url)
  ORDER BY s.created_at ASC
  LIMIT 1
)
WHERE fd.story_slug = ''
  AND fd.source_url IS NOT NULL AND fd.source_url <> ''
  AND EXISTS (
    SELECT 1 FROM stories s
    WHERE s.source_url = fd.source_url
       OR s.video_source_url = fd.source_url
       OR s.video_url = fd.source_url
  );

UPDATE founder_drops fd
SET startup_slug = s.slug
FROM startups s
WHERE fd.startup_slug = ''
  AND lower(s.name) = lower(fd.startup_name);

-- ---------------------------------------------------------------------------
-- Newsletter subscribers: double opt-in lifecycle.
-- Existing rows predate double opt-in and were collected as subscribers,
-- so they become (and stay) 'active'; new signups are inserted as 'pending'
-- by the API and only become 'active' after email confirmation.
-- Raw confirm/unsubscribe tokens are never stored, only SHA-256 hashes.
-- ---------------------------------------------------------------------------
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT '';
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS confirm_token_hash text;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS unsubscribe_token_hash text;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS confirmed_at timestamptz;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS unsubscribed_at timestamptz;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'newsletter_subscribers_status_check'
  ) THEN
    ALTER TABLE newsletter_subscribers
      ADD CONSTRAINT newsletter_subscribers_status_check
      CHECK (status IN ('pending', 'active', 'unsubscribed'));
  END IF;
END $$;

UPDATE newsletter_subscribers
SET confirmed_at = COALESCE(confirmed_at, created_at)
WHERE status = 'active';

CREATE INDEX IF NOT EXISTS newsletter_subscribers_status_idx
  ON newsletter_subscribers (status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_confirm_token_idx
  ON newsletter_subscribers (confirm_token_hash) WHERE confirm_token_hash IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_unsubscribe_token_idx
  ON newsletter_subscribers (unsubscribe_token_hash) WHERE unsubscribe_token_hash IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Campaigns (manual sends + the automated weekly digest) and deliveries.
-- digest_key is unique so the weekly digest is idempotent per ISO week:
-- a retried cron run finds the existing campaign instead of sending twice.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS newsletter_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  preheader text NOT NULL DEFAULT '',
  body_html text NOT NULL DEFAULT '',
  body_text text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'manual' CHECK (kind IN ('manual', 'weekly_digest')),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'queued', 'sending', 'sent', 'partially_sent', 'failed', 'cancelled')),
  digest_key text UNIQUE,
  content_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  queued_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS newsletter_campaigns_status_idx
  ON newsletter_campaigns (status, created_at DESC);
CREATE INDEX IF NOT EXISTS newsletter_campaigns_kind_idx
  ON newsletter_campaigns (kind, created_at DESC);

CREATE TABLE IF NOT EXISTS newsletter_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES newsletter_campaigns(id) ON DELETE CASCADE,
  subscriber_id uuid REFERENCES newsletter_subscribers(id) ON DELETE SET NULL,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'sending', 'sent', 'failed', 'skipped')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_error text,
  provider_message_id text,
  -- Each delivery gets its own unsubscribe token at send time (hash only),
  -- so unsubscribe links in older emails keep working after later sends.
  unsubscribe_token_hash text,
  queued_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT newsletter_deliveries_campaign_email_unique UNIQUE (campaign_id, email)
);

CREATE INDEX IF NOT EXISTS newsletter_deliveries_campaign_status_idx
  ON newsletter_deliveries (campaign_id, status, created_at ASC);
CREATE INDEX IF NOT EXISTS newsletter_deliveries_subscriber_idx
  ON newsletter_deliveries (subscriber_id, created_at DESC);
CREATE INDEX IF NOT EXISTS newsletter_deliveries_status_idx
  ON newsletter_deliveries (status, created_at ASC);
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_deliveries_unsubscribe_token_idx
  ON newsletter_deliveries (unsubscribe_token_hash) WHERE unsubscribe_token_hash IS NOT NULL;

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_drops ENABLE ROW LEVEL SECURITY;
