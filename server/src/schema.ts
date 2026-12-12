import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// One saved translation (text, voice, photo). Chat messages live apart.
// from_lang / to_lang hold language codes (zh, en, ja, ko, fr, ...).
export const translations = sqliteTable("translations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sourceText: text("source_text").notNull(),
  translatedText: text("translated_text").notNull(),
  fromLang: text("from_lang").notNull(),
  toLang: text("to_lang").notNull(),
  kind: text("kind", { enum: ["text", "voice", "photo"] })
    .notNull()
    .default("text"),
  favorite: integer("favorite", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One turn in the conversation-translation thread.
export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  // "me" speaks my language, "them" speaks the other language.
  speaker: text("speaker", { enum: ["me", "them"] }).notNull(),
  sourceText: text("source_text").notNull(),
  translatedText: text("translated_text").notNull(),
  fromLang: text("from_lang").notNull(),
  toLang: text("to_lang").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A saved vocabulary word （生词本）.
export const vocabWords = sqliteTable("vocab_words", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  word: text("word").notNull(),
  lang: text("lang").notNull().default("en"),
  phonetic: text("phonetic").notNull().default(""),
  meaning: text("meaning").notNull().default(""),
  example: text("example").notNull().default(""),
  mastered: integer("mastered", { mode: "boolean" }).notNull().default(false),
  // Analysis snapshot + provenance kept with the saved word.
  sourceType: text("source_type").notNull().default(""),
  sourceLabel: text("source_label").notNull().default(""),
  sourceUrl: text("source_url").notNull().default(""),
  analysisSnapshot: text("analysis_snapshot").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A user glossary term （专业词库）: always translate sourceTerm as targetTerm.
export const glossaryTerms = sqliteTable("glossary_terms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sourceTerm: text("source_term").notNull(),
  targetTerm: text("target_term").notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// User feedback submitted from the 我的 tab.
export const feedback = sqliteTable("feedback", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull().default("建议"),
  content: text("content").notNull(),
  contact: text("contact").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Key-value user settings (profile name, speech rate, preferred languages...).
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

// One translation-quality rating （阶段 B). id is the feedback_id;
// translation_id links to the saved history row when one exists (nullable:
// rating works even when history auto-save is off, the text snapshot is
// kept here). dedupe_key is a hash of source+translation+language pair+
// scene+style with a UNIQUE constraint, so re-rating the same translation
// updates this row (updated_at moves) instead of creating a duplicate.
export const translationFeedback = sqliteTable("translation_feedback", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  translationId: integer("translation_id"),
  dedupeKey: text("dedupe_key").notNull().unique(),
  sourceText: text("source_text").notNull(),
  translatedText: text("translated_text").notNull(),
  fromLang: text("from_lang").notNull(),
  toLang: text("to_lang").notNull(),
  scene: text("scene").notNull().default("daily"),
  style: text("style").notNull().default("natural"),
  rating: text("rating", {
    enum: ["accurate", "inaccurate", "unnatural", "term_error"],
  }).notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One AI-generated word per day, cached by date.
export const dailyWords = sqliteTable("daily_words", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  dateKey: text("date_key").notNull().unique(),
  word: text("word").notNull(),
  phonetic: text("phonetic").notNull().default(""),
  meaning: text("meaning").notNull().default(""),
  example: text("example").notNull().default(""),
  exampleTranslation: text("example_translation").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});


// One real-time bilingual subtitle session （实时双语字幕）.
export const subtitleSessions = sqliteTable("subtitle_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull().default("双语字幕"),
  fromLang: text("from_lang").notNull(),
  toLang: text("to_lang").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One subtitle line. status=failed keeps the recognized source when the
// translation request failed (offline etc.) so nothing recognized is lost.
export const subtitleLines = sqliteTable("subtitle_lines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: integer("session_id").notNull(),
  sourceText: text("source_text").notNull(),
  translatedText: text("translated_text").notNull().default(""),
  status: text("status", { enum: ["done", "failed"] })
    .notNull()
    .default("done"),
  offsetMs: integer("offset_ms").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One AI speaking-practice session （口语陪练； text-based feedback only,
// no pronunciation score is stored or claimed).
export const practiceSessions = sqliteTable("practice_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  topic: text("topic").notNull().default("日常聊天"),
  lang: text("lang").notNull().default("en"),
  level: text("level").notNull().default("beginner"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const practiceTurns = sqliteTable("practice_turns", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: integer("session_id").notNull(),
  role: text("role", { enum: ["user", "coach"] }).notNull(),
  text: text("text").notNull(),
  correction: text("correction").notNull().default(""),
  explanation: text("explanation").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Cached word analysis （单词深度解析）. source_type distinguishes real
// dictionary data (dictionaryapi.dev / Wiktionary CC BY-SA) from the
// AI-only fallback; AI content is never stored as dictionary-sourced.
export const wordAnalyses = sqliteTable("word_analyses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  wordKey: text("word_key").notNull().unique(),
  word: text("word").notNull(),
  lang: text("lang").notNull().default("en"),
  sourceType: text("source_type", { enum: ["dictionary", "ai"] })
    .notNull()
    .default("ai"),
  payload: text("payload").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
