-- Privacy-friendly first-party analytics. Anonymous visitor/session IDs are
-- SHA-256 hashed by the API before storage; raw IP addresses, email addresses,
-- names, full user agents and query strings are never stored here.
CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL CHECK (event_type IN ('page_view', 'click', 'video_play', 'newsletter_subscribe_click')),
  path text NOT NULL,
  label text NOT NULL DEFAULT '',
  target text NOT NULL DEFAULT '',
  referrer_host text NOT NULL DEFAULT '',
  referrer_path text NOT NULL DEFAULT '',
  device_type text NOT NULL DEFAULT 'unknown' CHECK (device_type IN ('mobile', 'tablet', 'desktop', 'unknown')),
  browser text NOT NULL DEFAULT 'Other',
  os text NOT NULL DEFAULT 'Other',
  country_code text,
  visitor_hash text NOT NULL,
  session_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS analytics_events_created_idx
  ON analytics_events (created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_type_created_idx
  ON analytics_events (event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_path_created_idx
  ON analytics_events (path, created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_visitor_created_idx
  ON analytics_events (visitor_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_session_created_idx
  ON analytics_events (session_hash, created_at DESC);

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
