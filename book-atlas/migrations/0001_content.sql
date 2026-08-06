CREATE TABLE IF NOT EXISTS content_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_key TEXT NOT NULL,
  source_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  content_html TEXT,
  image_url TEXT,
  category TEXT,
  source_name TEXT,
  source_url TEXT,
  item_url TEXT,
  published_at TEXT,
  first_seen_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  raw_json TEXT,
  status TEXT NOT NULL DEFAULT 'published',
  UNIQUE(source_key, source_id),
  UNIQUE(source_key, slug)
);
CREATE INDEX IF NOT EXISTS idx_content_items_feed ON content_items(source_key, status, first_seen_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_content_items_category ON content_items(source_key, category, first_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_items_sitemap ON content_items(source_key, status, id);
CREATE TABLE IF NOT EXISTS sync_state (
  site_key TEXT NOT NULL,
  state_key TEXT NOT NULL,
  state_value TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(site_key, state_key)
);
CREATE TABLE IF NOT EXISTS ingestion_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_key TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL,
  items_seen INTEGER NOT NULL DEFAULT 0,
  items_written INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);
CREATE INDEX IF NOT EXISTS idx_ingestion_runs_site ON ingestion_runs(site_key, id DESC);
