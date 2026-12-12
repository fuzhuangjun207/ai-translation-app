# 数据库结构（SQLite）

文件：`DATABASE_PATH`（默认 `data/app.db`，WAL 模式）。
迁移：`drizzle/0001~0005*.sql`，启动时按序自动执行，记录在 `_migrations`。
Schema 定义：`server/src/schema.ts`（Drizzle ORM）。

| 表 | 用途 | 关键字段 |
|---|---|---|
| `translations` | 翻译历史 | source_text, translated_text, from_lang, to_lang, kind(text/voice/photo), favorite |
| `chat_messages` | 对话翻译记录 | speaker(me/them), source_text, translated_text, from/to_lang |
| `vocab_words` | 生词本 | word, lang, phonetic, meaning, example, mastered, 来源标注字段 |
| `glossary_terms` | 专业词库 | source_term, target_term, note |
| `settings` | 设置键值 | key, value |
| `feedback` | 意见反馈 | category, content, contact |
| `translation_feedback` | 翻译质量评分 | dedupe_key(唯一), rating, scene, style |
| `daily_words` | 每日单词缓存 | date_key(唯一), word, meaning |
| `subtitle_sessions` / `subtitle_lines` | 双语字幕 | session_id, source/translated_text, status, offset_ms |
| `practice_sessions` / `practice_turns` | 口语陪练 | topic, lang, level / role, text, correction |
| `word_analyses` | 单词解析缓存 | word_key(唯一), source_type(dictionary/ai), payload(JSON) |

单用户模型：无 users 表。未来做多用户时，给各表加 `user_id` 并在
`server/src/index.ts` 增加会话鉴权即可，业务层 actions 保持不变。
时间字段为毫秒时间戳整数。备份即复制 db 文件（先停服或用
`sqlite3 app.db ".backup backup.db"`）。
