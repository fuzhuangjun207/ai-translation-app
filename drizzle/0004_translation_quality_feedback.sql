CREATE TABLE translation_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  translation_id INTEGER,
  dedupe_key TEXT NOT NULL UNIQUE,
  source_text TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  from_lang TEXT NOT NULL,
  to_lang TEXT NOT NULL,
  scene TEXT NOT NULL DEFAULT 'daily',
  style TEXT NOT NULL DEFAULT 'natural',
  rating TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
