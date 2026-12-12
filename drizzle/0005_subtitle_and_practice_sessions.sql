CREATE TABLE subtitle_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL DEFAULT '双语字幕',
  from_lang TEXT NOT NULL,
  to_lang TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE subtitle_lines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  source_text TEXT NOT NULL,
  translated_text TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'done',
  offset_ms INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE practice_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic TEXT NOT NULL DEFAULT '日常聊天',
  lang TEXT NOT NULL DEFAULT 'en',
  level TEXT NOT NULL DEFAULT 'beginner',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE practice_turns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  role TEXT NOT NULL,
  text TEXT NOT NULL,
  correction TEXT NOT NULL DEFAULT '',
  explanation TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE word_analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  word_key TEXT NOT NULL UNIQUE,
  word TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'en',
  source_type TEXT NOT NULL DEFAULT 'ai',
  payload TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
ALTER TABLE vocab_words ADD COLUMN source_type TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE vocab_words ADD COLUMN source_label TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE vocab_words ADD COLUMN source_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE vocab_words ADD COLUMN analysis_snapshot TEXT NOT NULL DEFAULT '';
