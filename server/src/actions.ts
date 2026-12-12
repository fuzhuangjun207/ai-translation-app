import { defineAction, z, type ActionsModule, type Ctx } from "./runtime";
import { asc, desc, eq, gte, like, or, sql } from "drizzle-orm";
import { contracts } from "./contracts";
import * as schema from "./schema";
import { toSimplifiedChinese } from "./zh-convert";

/* ---------- languages ---------- */

export const LANG_CODES = [
  "zh", "zh-TW", "yue", "en", "ja", "ko", "fr", "de",
  "es", "pt", "it", "ru", "ar", "hi", "th", "vi",
  "id", "ms", "tr", "tl", "my", "km", "lo", "bn",
  "ta", "te", "mr", "gu", "kn", "ml", "pa", "ur",
  "ne", "si", "as", "or", "sd", "ps", "fa", "ku",
  "mn", "bo", "ug", "kk", "ky", "tg", "uz", "tk",
  "az", "ka", "hy", "he", "dv", "nl", "sv", "da",
  "no", "fi", "is", "ga", "cy", "pl", "cs", "sk",
  "hu", "ro", "bg", "el", "uk", "be", "sr", "hr",
  "bs", "sl", "mk", "sq", "et", "lv", "lt", "mt",
  "ca", "eu", "gl", "lb", "sw", "ha", "yo", "ig",
  "am", "so", "zu", "xh", "af", "mg", "rw", "ln",
  "sn", "ti", "wo", "st", "ht", "qu", "ay", "gn",
  "mi", "sm", "haw", "fj", "to", "eo", "la", "yi",
  "sa",
] as const;
const langSchema = z.enum(LANG_CODES);
type Lang = z.infer<typeof langSchema>;

const LANG_NAME: Record<Lang, string> = {
  "zh": "Simplified Chinese",
  "zh-TW": "Traditional Chinese",
  "yue": "Cantonese",
  "en": "English",
  "ja": "Japanese",
  "ko": "Korean",
  "fr": "French",
  "de": "German",
  "es": "Spanish",
  "pt": "Portuguese",
  "it": "Italian",
  "ru": "Russian",
  "ar": "Arabic",
  "hi": "Hindi",
  "th": "Thai",
  "vi": "Vietnamese",
  "id": "Indonesian",
  "ms": "Malay",
  "tr": "Turkish",
  "tl": "Filipino (Tagalog)",
  "my": "Burmese",
  "km": "Khmer",
  "lo": "Lao",
  "bn": "Bengali",
  "ta": "Tamil",
  "te": "Telugu",
  "mr": "Marathi",
  "gu": "Gujarati",
  "kn": "Kannada",
  "ml": "Malayalam",
  "pa": "Punjabi",
  "ur": "Urdu",
  "ne": "Nepali",
  "si": "Sinhala",
  "as": "Assamese",
  "or": "Odia",
  "sd": "Sindhi",
  "ps": "Pashto",
  "fa": "Persian",
  "ku": "Kurdish (Kurmanji)",
  "mn": "Mongolian",
  "bo": "Tibetan",
  "ug": "Uyghur",
  "kk": "Kazakh",
  "ky": "Kyrgyz",
  "tg": "Tajik",
  "uz": "Uzbek",
  "tk": "Turkmen",
  "az": "Azerbaijani",
  "ka": "Georgian",
  "hy": "Armenian",
  "he": "Hebrew",
  "dv": "Dhivehi",
  "nl": "Dutch",
  "sv": "Swedish",
  "da": "Danish",
  "no": "Norwegian",
  "fi": "Finnish",
  "is": "Icelandic",
  "ga": "Irish",
  "cy": "Welsh",
  "pl": "Polish",
  "cs": "Czech",
  "sk": "Slovak",
  "hu": "Hungarian",
  "ro": "Romanian",
  "bg": "Bulgarian",
  "el": "Greek",
  "uk": "Ukrainian",
  "be": "Belarusian",
  "sr": "Serbian",
  "hr": "Croatian",
  "bs": "Bosnian",
  "sl": "Slovenian",
  "mk": "Macedonian",
  "sq": "Albanian",
  "et": "Estonian",
  "lv": "Latvian",
  "lt": "Lithuanian",
  "mt": "Maltese",
  "ca": "Catalan",
  "eu": "Basque",
  "gl": "Galician",
  "lb": "Luxembourgish",
  "sw": "Swahili",
  "ha": "Hausa",
  "yo": "Yoruba",
  "ig": "Igbo",
  "am": "Amharic",
  "so": "Somali",
  "zu": "Zulu",
  "xh": "Xhosa",
  "af": "Afrikaans",
  "mg": "Malagasy",
  "rw": "Kinyarwanda",
  "ln": "Lingala",
  "sn": "Shona",
  "ti": "Tigrinya",
  "wo": "Wolof",
  "st": "Sesotho",
  "ht": "Haitian Creole",
  "qu": "Quechua",
  "ay": "Aymara",
  "gn": "Guarani",
  "mi": "Maori",
  "sm": "Samoan",
  "haw": "Hawaiian",
  "fj": "Fijian",
  "to": "Tongan",
  "eo": "Esperanto",
  "la": "Latin",
  "yi": "Yiddish",
  "sa": "Sanskrit",
};

/* Chinese script policy: the user reads Simplified Chinese. Speech
 * transcription (Whisper / system recognizers) often emits Traditional
 * characters for Mandarin, and the model occasionally mixes them into
 * Simplified output, so prompts state the script explicitly and every
 * Chinese transcript / translation into "zh" is converted as a
 * deterministic fallback. Explicitly chosen Traditional Chinese
 * ("zh-TW") and Cantonese ("yue") are never converted. */
const SIMPLIFIED_RULE =
  "Any Simplified Chinese in your output must use Simplified Chinese characters only （简体中文）, never Traditional characters. ";
const TRADITIONAL_RULE =
  "Any Traditional Chinese in your output must use Traditional Chinese characters only （繁體中文）, never Simplified characters. ";

/** Convert to Simplified when the text's language is Simplified Chinese. */
function simpIfZh(text: string, lang: string): string {
  return lang === "zh" ? toSimplifiedChinese(text) : text;
}

const styleSchema = z.enum(["natural", "formal", "polite", "casual"]);
type Style = z.infer<typeof styleSchema>;
const STYLE_HINT: Record<Style, string> = {
  natural: "natural, fluent everyday language",
  formal: "formal written language, precise and structured",
  polite: "polite and courteous tone, respectful forms of address where the language has them",
  casual: "relaxed, friendly, colloquial chat tone, like texting a friend",
};

const sceneSchema = z.enum([
  "daily", "business", "travel", "work", "academic", "social", "study",
]);
type Scene = z.infer<typeof sceneSchema>;
const SCENE_HINT: Record<Scene, string> = {
  daily: "everyday conversation",
  business: "business communication: professional terminology, suitable for emails, meetings and negotiations",
  travel: "travel: directions, hotels, restaurants, transport, shopping and emergencies",
  work: "workplace communication: colleagues, reports, schedules and tasks",
  academic: "academic writing: formal scholarly register, precise terminology, suitable for papers and abstracts",
  social: "social chat: casual internet-friendly expressions, keep the playful tone",
  study: "language study abroad: classroom, campus life and clear learner-friendly phrasing",
};

/**
 * Script-based language detection. Used as the fallback when the model
 * does not return a usable detected-language code in auto mode; the model
 * itself is the primary detector (it can tell Latin-script languages
 * apart, which scripts cannot).
 */
function detectLang(text: string): Lang {
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  // Distinctive letters inside shared scripts win first.
  if (/[぀-ゟ゠-ヿ]/.test(text)) return "ja";
  if (/[їєґ]/i.test(text)) return "uk";
  if (/[әғқңөұүһ]/i.test(text)) return "kk";
  if (/[ٹڈڑےھ]/.test(text)) return "ur";
  if (/[پچگژ]/.test(text)) return "fa";
  const scores: [Lang, number][] = [
    ["ko", count(/[가-힯]/g)],
    ["zh", count(/[一-鿿]/g)],
    ["ru", count(/[Ѐ-ӿ]/g)],
    ["ar", count(/[؀-ۿ]/g)],
    ["he", count(/[֐-׿]/g)],
    ["el", count(/[Ͱ-Ͽ]/g)],
    ["hy", count(/[԰-֏]/g)],
    ["ka", count(/[Ⴀ-ჿ]/g)],
    ["hi", count(/[ऀ-ॿ]/g)],
    ["bn", count(/[ঀ-৿]/g)],
    ["pa", count(/[਀-੿]/g)],
    ["gu", count(/[઀-૿]/g)],
    ["or", count(/[଀-୿]/g)],
    ["ta", count(/[஀-௿]/g)],
    ["te", count(/[ఀ-౿]/g)],
    ["kn", count(/[ಀ-೿]/g)],
    ["ml", count(/[ഀ-ൿ]/g)],
    ["si", count(/[඀-෿]/g)],
    ["th", count(/[฀-๿]/g)],
    ["lo", count(/[຀-໿]/g)],
    ["bo", count(/[ༀ-࿿]/g)],
    ["my", count(/[က-႟]/g)],
    ["km", count(/[ក-៿]/g)],
    ["am", count(/[ሀ-፿]/g)],
    ["dv", count(/[ހ-޿]/g)],
    ["en", count(/[a-zA-Z]/g)],
  ];
  scores.sort((a, b) => b[1] - a[1]);
  const top = scores[0];
  if (!top || top[1] === 0) return "zh";
  return top[0];
}

/** Normalize a model-reported language code to a supported Lang. */
function normalizeLang(raw: string | undefined, fallback: Lang): Lang {
  if (!raw) return fallback;
  const code = raw.trim().toLowerCase();
  if (code === "zh-tw" || code === "zh-hk" || code === "zh-hant") return "zh-TW";
  if (code === "zh-cn" || code === "zh-hans") return "zh";
  if (code === "fil") return "tl";
  if (code === "nb" || code === "nn") return "no";
  const base = code.split("-")[0] ?? "";
  return (LANG_CODES as readonly string[]).includes(base)
    ? (base as Lang)
    : fallback;
}

async function glossaryHint(ctx: Ctx): Promise<string> {
  const db = ctx.db<typeof schema>();
  const terms = await db.select().from(schema.glossaryTerms).limit(100);
  if (terms.length === 0) return "";
  const lines = terms
    .map((t) => `- "${t.sourceTerm}" must be translated as "${t.targetTerm}"`)
    .join("\n");
  return `\n\nUser glossary (follow strictly when these terms appear):\n${lines}`;
}

interface TranslateOpts {
  from: Lang | "auto";
  to: Lang | "auto";
  style: Style;
  scene: Scene;
  sentenceBySentence: boolean;
}

/**
 * True when a "translation" is really the source text handed back
 * (possibly re-punctuated). This shipped once: conversation
 * pre-translation asked for Chinese->Chinese, the model returned
 * polished Chinese, and the language label flipped to English, so the
 * screen showed Chinese under a 中文→英语 label and read-aloud got
 * Chinese text with an English voice. Script-distinct languages are
 * checked by script; identical text counts for every language.
 */
function looksUntranslated(
  source: string,
  translation: string,
  fromLang: Lang,
  toLang: Lang,
): boolean {
  if (fromLang === toLang) return false;
  const strip = (s: string) =>
    s.replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();
  if (strip(source) === strip(translation)) return true;
  const family = (l: Lang) =>
    l === "zh-TW" || l === "yue" ? "zh" : l;
  const scriptLangs = new Set([
    "zh", "ja", "ko", "ru", "uk", "bg", "sr", "mk", "be", "kk",
    "ar", "fa", "ur", "ps", "ku", "he", "el", "hy", "ka", "hi",
    "bn", "pa", "gu", "or", "ta", "te", "kn", "ml", "si", "th",
    "lo", "bo", "my", "km", "am", "dv", "mn",
  ]);
  return (
    scriptLangs.has(family(fromLang)) &&
    detectLang(translation) === family(fromLang)
  );
}

// Short-phrase translation cache: repeated conversational lines
// （谢谢， 多少钱， Thank you...) return instantly instead of another
// model round-trip. Keyed with the glossary so term edits never serve
// stale wording. Bounded, in-memory only.
const translationCache = new Map<
  string,
  { translation: string; fromLang: Lang; toLang: Lang }
>();
function cacheTranslation(
  key: string,
  value: { translation: string; fromLang: Lang; toLang: Lang },
) {
  translationCache.set(key, value);
  if (translationCache.size > 300) {
    const oldest = translationCache.keys().next().value;
    if (oldest) translationCache.delete(oldest);
  }
}

async function translateText(ctx: Ctx, text: string, opts: TranslateOpts) {
  const glossary = await glossaryHint(ctx);
  const cacheKey =
    !opts.sentenceBySentence && text.length <= 300
      ? `t|${opts.from}|${opts.to}|${opts.style}|${opts.scene}|${glossary}|${text}`
      : null;
  if (cacheKey) {
    const hit = translationCache.get(cacheKey);
    if (hit) return { ...hit, sentences: [] as { source: string; translation: string }[] };
  }
  const fallbackFrom = detectLang(text);
  // In auto mode the model detects the source language itself (it can tell
  // e.g. French from Spanish, which script heuristics cannot) and reports
  // its ISO code; script detection is only the fallback. to=auto keeps the
  // Chinese<->English default: Chinese sources go to English, everything
  // else comes back to Chinese.
  const detectNote =
    opts.from === "auto"
      ? `First detect the source language of the text and report its ISO 639-1 code in 'detectedLang' (e.g. zh, zh-TW, en, ja, fr, es, ar, sw). `
      : "";
  // When the text is already in the requested target language, the
  // translation must flip to the counterpart language — never hand the
  // source back re-punctuated under a flipped label (resolveLangs
  // flips toLang in exactly this case, so the prompt must match it).
  const counterpart = (l: Lang) =>
    l === "zh" || l === "zh-TW" || l === "yue"
      ? "English"
      : "Simplified Chinese";
  const task =
    opts.from !== "auto" && opts.to !== "auto"
      ? opts.from === opts.to
        ? `Translate the following text from ${LANG_NAME[opts.from]} into ${counterpart(opts.from)}`
        : `Translate the following text from ${LANG_NAME[opts.from]} into ${LANG_NAME[opts.to]}`
      : opts.from === "auto" && opts.to !== "auto"
        ? `Translate the following text into ${LANG_NAME[opts.to]}; if it is already in ${LANG_NAME[opts.to]}, translate it into ${counterpart(opts.to)} instead`
        : opts.from !== "auto"
          ? `Translate the following text from ${LANG_NAME[opts.from]} into ${counterpart(opts.from)}`
          : `Translate the following text: if it is Chinese (Simplified, Traditional or Cantonese) translate it into English, otherwise translate it into Simplified Chinese`;

  const scriptRule =
    opts.to === "zh-TW" ? TRADITIONAL_RULE : SIMPLIFIED_RULE;
  const resolveLangs = (detected: string | undefined) => {
    let fromLang: Lang =
      opts.from === "auto" ? normalizeLang(detected, fallbackFrom) : opts.from;
    // Auto-detected Traditional is just Chinese in the other script
    // (transcription emits it unasked); only an explicitly chosen
    // zh-TW source keeps the Traditional label and characters.
    if (opts.from === "auto" && fromLang === "zh-TW") fromLang = "zh";
    let toLang: Lang;
    if (opts.to !== "auto") {
      toLang = opts.to;
    } else {
      toLang =
        fromLang === "zh" || fromLang === "zh-TW" || fromLang === "yue"
          ? "en"
          : "zh";
    }
    if (toLang === fromLang) toLang = fromLang === "zh" ? "en" : "zh";
    return { fromLang, toLang };
  };

  if (opts.sentenceBySentence) {
    const result = await ctx.inference.complete(
      `${detectNote}${task}, sentence by sentence. Split the source into its sentences (keep short fragments together) and translate each one in context.\n\n---\n${text}\n---`,
      {
        system:
          `You are a professional translator. Context: ${SCENE_HINT[opts.scene]}. ` +
          `Write in ${STYLE_HINT[opts.style]}. Preserve meaning, tone, names, numbers and formatting. ` +
          scriptRule +
          glossary,
        schema: z.object({
          detectedLang: z.string().optional(),
          sentences: z
            .array(z.object({ source: z.string(), translation: z.string() }))
            .min(1),
        }),
        timeout_secs: 60,
      },
    );
    const { fromLang, toLang } = resolveLangs(result.detectedLang);
    const sentences = result.sentences.map((s) => ({
      source: simpIfZh(s.source, fromLang),
      translation: simpIfZh(s.translation, toLang),
    }));
    return {
      translation: sentences.map((s) => s.translation).join(" "),
      sentences,
      fromLang,
      toLang,
    };
  }

  const result = await ctx.inference.complete(
    `${detectNote}${task}.\n\n---\n${text}\n---`,
    {
      system:
        `You are a professional translator. Context: ${SCENE_HINT[opts.scene]}. ` +
        `Translate faithfully and idiomatically in ${STYLE_HINT[opts.style]}. ` +
        "Understand the full context before translating; resolve pronouns and ellipsis naturally. " +
        "Preserve the original meaning, tone, names, numbers, and line breaks. " +
        "If the text is a single word or short phrase, give the most common translation. " +
        "The translation itself contains no explanations, no quotes around it, no alternatives. " +
        scriptRule +
        glossary,
      schema: z.object({
        detectedLang: z.string().optional(),
        translation: z.string().min(1),
      }),
      timeout_secs: 60,
    },
  );
  const { fromLang, toLang } = resolveLangs(result.detectedLang);
  let translation = result.translation.trim();
  if (looksUntranslated(text, translation, fromLang, toLang)) {
    // The model handed the source back; retry once with the explicit
    // direction spelled out so the label and the text always agree.
    const retry = await ctx.inference.complete(
      `Translate the following text from ${LANG_NAME[fromLang]} into ${LANG_NAME[toLang]}. The translation must be written in ${LANG_NAME[toLang]}, not ${LANG_NAME[fromLang]}.\n\n---\n${text}\n---`,
      {
        system:
          "You are a professional translator. Translation only, no explanations or quotes. " +
          scriptRule +
          glossary,
        schema: z.object({ translation: z.string().min(1) }),
        timeout_secs: 60,
      },
    );
    translation = retry.translation.trim();
  }
  translation = simpIfZh(translation, toLang);
  if (cacheKey) cacheTranslation(cacheKey, { translation, fromLang, toLang });
  return {
    translation,
    sentences: [] as { source: string; translation: string }[],
    fromLang,
    toLang,
  };
}

/* ---------- shared response shapes ---------- */

const historyItem = z.object({
  id: z.number(),
  sourceText: z.string(),
  translatedText: z.string(),
  fromLang: z.string(),
  toLang: z.string(),
  kind: z.enum(["text", "voice", "photo"]),
  favorite: z.boolean(),
  createdAt: z.string(),
});

const chatItem = z.object({
  id: z.number(),
  speaker: z.enum(["me", "them"]),
  sourceText: z.string(),
  translatedText: z.string(),
  fromLang: z.string(),
  toLang: z.string(),
  createdAt: z.string(),
});

const vocabItem = z.object({
  id: z.number(),
  word: z.string(),
  lang: z.string(),
  phonetic: z.string(),
  meaning: z.string(),
  example: z.string(),
  mastered: z.boolean(),
  sourceType: z.string(),
  sourceLabel: z.string(),
  sourceUrl: z.string(),
  analysisSnapshot: z.string(),
  createdAt: z.string(),
});

const glossaryItem = z.object({
  id: z.number(),
  sourceTerm: z.string(),
  targetTerm: z.string(),
  note: z.string(),
  createdAt: z.string(),
});

/* ---------- translation quality feedback （阶段 B-2) ---------- */

const ratingSchema = z.enum([
  "accurate",
  "inaccurate",
  "unnatural",
  "term_error",
]);

const qualityFeedbackItem = z.object({
  feedbackId: z.number(),
  translationId: z.number().nullable(),
  sourceText: z.string(),
  translatedText: z.string(),
  fromLang: z.string(),
  toLang: z.string(),
  scene: z.string(),
  style: z.string(),
  rating: ratingSchema,
  note: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

type QualityFeedbackRow = typeof schema.translationFeedback.$inferSelect;

function toQualityFeedbackItem(r: QualityFeedbackRow) {
  return {
    feedbackId: r.id,
    translationId: r.translationId,
    sourceText: r.sourceText,
    translatedText: r.translatedText,
    fromLang: r.fromLang,
    toLang: r.toLang,
    scene: r.scene,
    style: r.style,
    rating: r.rating,
    note: r.note,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

/**
 * Identity of one rated translation. Content-based (not translation_id)
 * so the same translation rated before/after it lands in history, or with
 * history auto-save off, still maps to one feedback row: re-rating updates
 * in place and never duplicates. translation_id is stored as a link only.
 */
async function feedbackDedupeKey(parts: {
  sourceText: string;
  translatedText: string;
  fromLang: string;
  toLang: string;
  scene: string;
  style: string;
}): Promise<string> {
  const raw = JSON.stringify([
    parts.sourceText,
    parts.translatedText,
    parts.fromLang,
    parts.toLang,
    parts.scene,
    parts.style,
  ]);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(raw),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/* ---------- unified export / delete framework （阶段 B-4) ----------
   Every user-data category registers once here with count / export /
   delete. Export-all, per-category delete, delete-all and the privacy
   page summary all go through this registry, so a new table (like
   translation_feedback) is wired into export+delete by adding one entry
   instead of patching each feature. Scope note: this covers only data in
   this app's Muse-hosted database — not files the user already exported,
   not text already sent to the AI service for translation, and not
   browser/system data (clipboard, mic/camera permissions). The privacy
   page states that boundary; delete actions never claim more. */

const dataCategoryKey = z.enum([
  "history",
  "vocab",
  "glossary",
  "chat",
  "qualityFeedback",
  "feedback",
  "settings",
  "dailyWords",
  "subtitles",
  "practice",
  "wordAnalyses",
]);
type DataCategoryKey = z.infer<typeof dataCategoryKey>;

interface DataCategory {
  key: DataCategoryKey;
  label: string;
  description: string;
  count(ctx: Ctx): Promise<number>;
  exportData(ctx: Ctx): Promise<unknown>;
  deleteAll(ctx: Ctx): Promise<void>;
}

async function tableCount(
  ctx: Ctx,
  table:
    | typeof schema.translations
    | typeof schema.vocabWords
    | typeof schema.glossaryTerms
    | typeof schema.chatMessages
    | typeof schema.translationFeedback
    | typeof schema.feedback
    | typeof schema.settings
    | typeof schema.dailyWords
    | typeof schema.subtitleSessions
    | typeof schema.practiceSessions
    | typeof schema.wordAnalyses,
): Promise<number> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select({ n: sql<number>`count(*)` })
    .from(table);
  return rows[0]?.n ?? 0;
}

const DATA_CATEGORIES: DataCategory[] = [
  {
    key: "history",
    label: "翻译历史",
    description: "保存过的原文与译文，含收藏标记",
    count: (ctx) => tableCount(ctx, schema.translations),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.translations)
        .orderBy(asc(schema.translations.id));
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.translations);
    },
  },
  {
    key: "vocab",
    label: "生词本",
    description: "收藏的单词、释义与掌握状态",
    count: (ctx) => tableCount(ctx, schema.vocabWords),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.vocabWords)
        .orderBy(asc(schema.vocabWords.id));
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.vocabWords);
    },
  },
  {
    key: "glossary",
    label: "专业词库",
    description: "自定义术语与固定译法",
    count: (ctx) => tableCount(ctx, schema.glossaryTerms),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.glossaryTerms)
        .orderBy(asc(schema.glossaryTerms.id));
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.glossaryTerms);
    },
  },
  {
    key: "chat",
    label: "对话记录",
    description: "双人对话翻译的原文与译文",
    count: (ctx) => tableCount(ctx, schema.chatMessages),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.chatMessages)
        .orderBy(asc(schema.chatMessages.id));
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.chatMessages);
    },
  },
  {
    key: "qualityFeedback",
    label: "翻译质量反馈",
    description: "对译文的准确/不准确等评价与备注",
    count: (ctx) => tableCount(ctx, schema.translationFeedback),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.translationFeedback)
        .orderBy(asc(schema.translationFeedback.id));
      return rows.map(toQualityFeedbackItem);
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.translationFeedback);
    },
  },
  {
    key: "feedback",
    label: "意见反馈",
    description: "你提交的建议与问题",
    count: (ctx) => tableCount(ctx, schema.feedback),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.feedback)
        .orderBy(asc(schema.feedback.id));
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.feedback);
    },
  },
  {
    key: "settings",
    label: "设置",
    description: "昵称、语速、语言、主题与隐私开关",
    count: (ctx) => tableCount(ctx, schema.settings),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings);
      return Object.fromEntries(rows.map((r) => [r.key, r.value]));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.settings);
    },
  },
  {
    key: "dailyWords",
    label: "每日单词缓存",
    description: "AI 生成的每日单词（按天缓存）",
    count: (ctx) => tableCount(ctx, schema.dailyWords),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.dailyWords)
        .orderBy(asc(schema.dailyWords.id));
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.dailyWords);
    },
  },
  {
    key: "subtitles",
    label: "双语字幕记录",
    description: "实时双语字幕的原文与译文（按场次）",
    count: (ctx) => tableCount(ctx, schema.subtitleSessions),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const sessions = await db.select().from(schema.subtitleSessions).orderBy(asc(schema.subtitleSessions.id));
      const lines = await db.select().from(schema.subtitleLines).orderBy(asc(schema.subtitleLines.id));
      return sessions.map((x) => ({
        ...x,
        createdAt: x.createdAt.toISOString(),
        updatedAt: x.updatedAt.toISOString(),
        lines: lines.filter((l) => l.sessionId === x.id).map((l) => ({ ...l, createdAt: l.createdAt.toISOString() })),
      }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.subtitleLines);
      await db.delete(schema.subtitleSessions);
    },
  },
  {
    key: "practice",
    label: "口语陪练记录",
    description: "AI 口语陪练的对话与文字反馈（无发音评分）",
    count: (ctx) => tableCount(ctx, schema.practiceSessions),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const sessions = await db.select().from(schema.practiceSessions).orderBy(asc(schema.practiceSessions.id));
      const turns = await db.select().from(schema.practiceTurns).orderBy(asc(schema.practiceTurns.id));
      return sessions.map((x) => ({
        ...x,
        createdAt: x.createdAt.toISOString(),
        updatedAt: x.updatedAt.toISOString(),
        turns: turns.filter((t) => t.sessionId === x.id).map((t) => ({ ...t, createdAt: t.createdAt.toISOString() })),
      }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.practiceTurns);
      await db.delete(schema.practiceSessions);
    },
  },
  {
    key: "wordAnalyses",
    label: "单词解析缓存",
    description: "单词深度解析缓存（含词典/AI 来源标记）",
    count: (ctx) => tableCount(ctx, schema.wordAnalyses),
    async exportData(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.wordAnalyses).orderBy(asc(schema.wordAnalyses.id));
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }));
    },
    async deleteAll(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.wordAnalyses);
    },
  },
];

function dataCategory(key: DataCategoryKey): DataCategory {
  const found = DATA_CATEGORIES.find((c) => c.key === key);
  if (!found) throw new Error("未知的数据类别");
  return found;
}

/**
 * Conversation auto-translate core shared by sendMessageAuto (typed /
 * system-recognized text) and transcribeTranslateMessage (recorded
 * audio): detect language, translate to the other party, store.
 */
async function autoTranslateAndSave(
  ctx: Ctx,
  text: string,
  myLang: Lang,
  theirLang: Lang,
) {
  const glossary = await glossaryHint(ctx);
  // zh vs zh-TW is script, not a different speaker: transcription
  // emits Traditional characters for Mandarin unasked, and that must
  // still count as the Chinese-speaking party (and display in
  // Simplified) unless a party explicitly uses Traditional.
  const isChinese = (l: Lang) => l === "zh" || l === "zh-TW";
  const partyOf = (detected: Lang): "me" | "them" => {
    if (detected === myLang) return "me";
    if (detected === theirLang) return "them";
    if (isChinese(detected) && isChinese(myLang)) return "me";
    return "them";
  };
  const scriptRules =
    (myLang === "zh" || theirLang === "zh" ? SIMPLIFIED_RULE : "") +
    (myLang === "zh-TW" || theirLang === "zh-TW" ? TRADITIONAL_RULE : "");
  const cacheKey =
    text.length <= 300 ? `a|${myLang}|${theirLang}|${glossary}|${text}` : null;
  const cached = cacheKey ? translationCache.get(cacheKey) : undefined;
  let detectedLang: Lang;
  let translation: string;
  if (cached) {
    detectedLang = cached.fromLang;
    translation = cached.translation;
  } else {
    const result = await ctx.inference.complete(
      `Conversation line. Parties speak ${LANG_NAME[myLang]} (${myLang}) and ${LANG_NAME[theirLang]} (${theirLang}). ` +
        `If the line is ${LANG_NAME[myLang]}, translate into ${LANG_NAME[theirLang]}; otherwise translate into ${LANG_NAME[myLang]}. ` +
        `Simplified and Traditional Chinese count as the same language here. ` +
        `Report the source language ISO code as detectedLang.\n---\n${text}\n---`,
      {
        system:
          "Conversation interpreter. Casual spoken tone, faithful and idiomatic. Translation only, no explanations or quotes. " +
          scriptRules +
          glossary,
        schema: z.object({
          detectedLang: z.string(),
          translation: z.string().min(1),
        }),
        timeout_secs: 60,
      },
    );
    detectedLang = normalizeLang(result.detectedLang, detectLang(text));
    translation = result.translation.trim();
    const toLang0: Lang = partyOf(detectedLang) === "me" ? theirLang : myLang;
    if (looksUntranslated(text, translation, detectedLang, toLang0)) {
      const retry = await ctx.inference.complete(
        `Translate the following conversation line from ${LANG_NAME[detectedLang]} into ${LANG_NAME[toLang0]}. The translation must be written in ${LANG_NAME[toLang0]}, not ${LANG_NAME[detectedLang]}.\n---\n${text}\n---`,
        {
          system:
            "Conversation interpreter. Casual spoken tone, faithful and idiomatic. Translation only, no explanations or quotes. " +
            scriptRules +
            glossary,
          schema: z.object({ translation: z.string().min(1) }),
          timeout_secs: 60,
        },
      );
      translation = retry.translation.trim();
      if (looksUntranslated(text, translation, detectedLang, toLang0)) {
        throw new Error("翻译失败，请重试");
      }
    }
    if (cacheKey) {
      cacheTranslation(cacheKey, {
        translation,
        fromLang: detectedLang,
        toLang: toLang0,
      });
    }
  }
  const speaker = partyOf(detectedLang);
  const toLang: Lang = speaker === "me" ? theirLang : myLang;
  const speakerLang: Lang = speaker === "me" ? myLang : theirLang;
  // Chinese source displays in Simplified unless the speaker's own
  // language is explicitly Traditional (or a Traditional party is
  // paired and a third party spoke Chinese).
  const convertSource =
    isChinese(detectedLang) &&
    speakerLang !== "zh-TW" &&
    (isChinese(speakerLang) ||
      (myLang !== "zh-TW" && theirLang !== "zh-TW"));
  const sourceText = convertSource ? toSimplifiedChinese(text) : text;
  const fromLang: Lang = convertSource
    ? "zh"
    : isChinese(detectedLang) && speakerLang === "zh-TW"
      ? "zh-TW"
      : detectedLang;
  const db = ctx.db<typeof schema>();
  const [inserted] = await db
    .insert(schema.chatMessages)
    .values({
      speaker,
      sourceText,
      translatedText: simpIfZh(translation, toLang),
      fromLang,
      toLang,
    })
    .returning();
  if (!inserted) throw new Error("发送失败，请重试");
  ctx.invalidateQueries();
  return {
    message: { ...inserted, createdAt: inserted.createdAt.toISOString() },
    detectedLang: fromLang,
  };
}

export const Actions = {
  /* ---------- translation core ---------- */

  translate: defineAction({
    description:
      "Translates text between 113 languages (auto-detects source when from=auto; to=auto means Chinese<->English), with style, scene mode and optional sentence-by-sentence breakdown. Does not save.",
    request: z.object({
      text: z.string().trim().min(1).max(8000),
      from: z.union([langSchema, z.literal("auto")]).default("auto"),
      to: z.union([langSchema, z.literal("auto")]).default("auto"),
      style: styleSchema.default("natural"),
      scene: sceneSchema.default("daily"),
      sentenceBySentence: z.boolean().default(false),
    }),
    response: z.object({
      translation: z.string(),
      sentences: z.array(
        z.object({ source: z.string(), translation: z.string() }),
      ),
      fromLang: langSchema,
      toLang: langSchema,
    }),
    async handler(ctx, args) {
      return translateText(ctx, args.text, args);
    },
  }),

  enhance: defineAction({
    description:
      "AI polish / grammar correction / idiomatic rephrasing of a text, with an explanation in Chinese and alternative phrasings.",
    request: z.object({
      text: z.string().trim().min(1).max(4000),
      mode: z.enum(["polish", "correct", "idiomatic"]),
    }),
    response: z.object({
      result: z.string(),
      explanation: z.string(),
      alternatives: z.array(z.string()),
    }),
    async handler(ctx, args) {
      const task =
        args.mode === "polish"
          ? "Polish this text: make it smoother, clearer and more elegant while keeping the original meaning and language."
          : args.mode === "correct"
            ? "Correct the grammar, spelling and word-choice errors in this text, keeping the original meaning and language. If it is already correct, return it unchanged and say so."
            : "Rewrite this text the way a native speaker would naturally say it (idiomatic, everyday expression), keeping the original meaning and language.";
      const enhanced = await ctx.inference.complete(
        `${task}\n\n---\n${args.text}\n---`,
        {
          system:
            "You are a language coach. 'result' is the improved text only. " +
            "'explanation' briefly explains the main changes in Simplified Chinese. " +
            "'alternatives' gives up to 3 other natural ways to say the same thing in the same language (empty if none). " +
            SIMPLIFIED_RULE,
          schema: z.object({
            result: z.string().min(1),
            explanation: z.string(),
            alternatives: z.array(z.string()).max(3),
          }),
          timeout_secs: 60,
        },
      );
      const chinese = detectLang(args.text) === "zh";
      return {
        result: chinese
          ? toSimplifiedChinese(enhanced.result)
          : enhanced.result,
        explanation: toSimplifiedChinese(enhanced.explanation),
        alternatives: chinese
          ? enhanced.alternatives.map(toSimplifiedChinese)
          : enhanced.alternatives,
      };
    },
  }),

  lookupWord: defineAction({
    description:
      "Deep word analysis: dictionaryapi.dev (Wiktionary CC BY-SA) phonetics, part of speech, English definitions, examples, synonyms/antonyms when available, plus a separately-labelled AI Chinese explanation; falls back to a fully AI-labelled analysis on dictionary miss/failure. Results are cached in the database; pass refresh=true to re-fetch.",
    request: z.object({
      word: z.string().trim().min(1).max(80),
      refresh: z.boolean().default(false),
    }),
    response: z.object({
      word: z.string(),
      lang: z.string(),
      phonetic: z.string(),
      partOfSpeech: z.string(),
      sourceType: z.enum(["dictionary", "ai"]),
      cached: z.boolean(),
      dictionary: z
        .object({
          definitions: z.array(
            z.object({
              partOfSpeech: z.string(),
              definition: z.string(),
              example: z.string(),
            }),
          ),
          synonyms: z.array(z.string()),
          antonyms: z.array(z.string()),
          sourceLabel: z.string(),
          sourceUrl: z.string(),
        })
        .nullable(),
      ai: z.object({
        definitionsZh: z.array(z.string()),
        context: z.string(),
        usage: z.string(),
        examples: z.array(
          z.object({ sentence: z.string(), translation: z.string() }),
        ),
        synonyms: z.array(z.string()),
        antonyms: z.array(z.string()),
      }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const wordKey = args.word.trim().toLowerCase();
      if (!args.refresh) {
        const [hit] = await db
          .select()
          .from(schema.wordAnalyses)
          .where(eq(schema.wordAnalyses.wordKey, wordKey))
          .limit(1);
        if (hit) {
          try {
            const parsed = JSON.parse(hit.payload) as Record<string, unknown>;
            return { ...parsed, cached: true } as never;
          } catch {
            /* corrupted cache row: fall through and regenerate */
          }
        }
      }

      // 1) Dictionary layer (English/Latin-script words only; other scripts
      // go straight to the AI layer, honestly labelled).
      interface DictEntry {
        word?: string;
        phonetic?: string;
        phonetics?: { text?: string }[];
        meanings?: {
          partOfSpeech?: string;
          definitions?: { definition?: string; example?: string }[];
          synonyms?: string[];
          antonyms?: string[];
        }[];
        sourceUrls?: string[];
      }
      let dict: {
        phonetic: string;
        partOfSpeech: string;
        definitions: { partOfSpeech: string; definition: string; example: string }[];
        synonyms: string[];
        antonyms: string[];
        sourceUrl: string;
      } | null = null;
      if (/^[A-Za-z][A-Za-z'’ -]*$/.test(args.word.trim())) {
        try {
          const res = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(wordKey)}`,
            { signal: AbortSignal.timeout(8000) },
          );
          if (res.ok) {
            const entries = (await res.json()) as DictEntry[];
            const first = entries[0];
            if (first) {
              const definitions: { partOfSpeech: string; definition: string; example: string }[] = [];
              const synonyms = new Set<string>();
              const antonyms = new Set<string>();
              for (const entry of entries.slice(0, 2)) {
                for (const m of entry.meanings ?? []) {
                  (m.synonyms ?? []).forEach((x) => synonyms.add(x));
                  (m.antonyms ?? []).forEach((x) => antonyms.add(x));
                  for (const d of (m.definitions ?? []).slice(0, 3)) {
                    if (d.definition && definitions.length < 8) {
                      definitions.push({
                        partOfSpeech: m.partOfSpeech ?? "",
                        definition: d.definition,
                        example: d.example ?? "",
                      });
                    }
                  }
                }
              }
              if (definitions.length > 0) {
                dict = {
                  phonetic:
                    first.phonetic ??
                    first.phonetics?.find((x) => x.text)?.text ??
                    "",
                  partOfSpeech: definitions[0]?.partOfSpeech ?? "",
                  definitions,
                  synonyms: [...synonyms].slice(0, 8),
                  antonyms: [...antonyms].slice(0, 8),
                  sourceUrl: first.sourceUrls?.[0] ?? "https://dictionaryapi.dev/",
                };
              }
            }
          }
        } catch {
          dict = null; // network/404/timeout -> AI fallback below
        }
      }

      // 2) AI layer: Chinese explanation etc. When dictionary data exists
      // the model explains those entries; it never authors dictionary text.
      const aiSchema = z.object({
        lang: z.string(),
        phonetic: z.string(),
        partOfSpeech: z.string(),
        definitionsZh: z.array(z.string()).min(1).max(5),
        context: z.string(),
        usage: z.string(),
        examples: z
          .array(z.object({ sentence: z.string(), translation: z.string() }))
          .max(3),
        synonyms: z.array(z.string()).max(6),
        antonyms: z.array(z.string()).max(6),
      });
      const ai = await ctx.inference.complete(
        dict
          ? `Explain the English word "${args.word}" for a Chinese learner, based on these dictionary entries:\n${dict.definitions.map((d) => `- (${d.partOfSpeech}) ${d.definition}`).join("\n")}`
          : `Analyse this word or short phrase for a Chinese learner: "${args.word}"`,
        {
          system:
            "You are a language coach. 'lang' is the word's language code (en, ja, ko, fr, de, es, zh...). " +
            "'phonetic' is IPA for English, pinyin for Chinese, kana reading for Japanese, etc. " +
            "'definitionsZh' are concise Simplified Chinese definitions (most common first). " +
            "'context' explains in Simplified Chinese how the meaning shifts with context/register. " +
            "'usage' says in Simplified Chinese where/when native speakers actually use it and common collocations. " +
            "'examples' are 2 natural example sentences in the word's language with Simplified Chinese translations. " +
            "'synonyms'/'antonyms' are in the word's language (empty if none). " +
            SIMPLIFIED_RULE,
          schema: aiSchema,
          timeout_secs: 60,
        },
      );

      const result = {
        word: args.word.trim(),
        lang: dict ? "en" : ai.lang,
        phonetic: dict?.phonetic || ai.phonetic,
        partOfSpeech: dict?.partOfSpeech || ai.partOfSpeech,
        sourceType: (dict ? "dictionary" : "ai") as "dictionary" | "ai",
        cached: false,
        dictionary: dict
          ? {
              definitions: dict.definitions,
              synonyms: dict.synonyms,
              antonyms: dict.antonyms,
              sourceLabel: "词典释义 · Wiktionary（CC BY-SA）",
              sourceUrl: dict.sourceUrl,
            }
          : null,
        ai: {
          definitionsZh: ai.definitionsZh.map(toSimplifiedChinese),
          context: toSimplifiedChinese(ai.context),
          usage: toSimplifiedChinese(ai.usage),
          examples: ai.examples.map((e) => ({
            sentence: e.sentence,
            translation: toSimplifiedChinese(e.translation),
          })),
          synonyms: ai.synonyms,
          antonyms: ai.antonyms,
        },
      };
      const now = new Date();
      await db
        .insert(schema.wordAnalyses)
        .values({
          wordKey,
          word: result.word,
          lang: result.lang,
          sourceType: result.sourceType,
          payload: JSON.stringify(result),
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: schema.wordAnalyses.wordKey,
          set: {
            word: result.word,
            lang: result.lang,
            sourceType: result.sourceType,
            payload: JSON.stringify(result),
            updatedAt: now,
          },
        });
      return result;
    },
  }),

  ocrTranslate: defineAction({
    description:
      "Recognizes all text in an image (OCR, multiple segments) and translates each segment into the target language.",
    request: z.object({
      dataBase64: z.string().min(1).max(8_000_000),
      mimeType: z.string(),
      to: langSchema.default("zh"),
    }),
    response: z.object({
      detectedLang: z.string(),
      segments: z.array(
        z.object({ source: z.string(), translation: z.string() }),
      ),
      fullSource: z.string(),
      fullTranslation: z.string(),
    }),
    async handler(ctx, args) {
      if (args.mimeType !== "image/jpeg" && args.mimeType !== "image/png") {
        throw new Error("只支持 JPG 或 PNG 图片");
      }
      const result = await ctx.inference.complete(
        `Read ALL text visible in this image (signs, menus, documents, labels, screenshots). ` +
          `Split it into natural segments (each line, heading, menu item or paragraph is one segment, in reading order). ` +
          `For each segment give the exact recognized text and its translation into ${LANG_NAME[args.to]}. ` +
          `Also report the main language of the image text as a language code (zh, en, ja, ko, fr, de, es...). ` +
          `If there is no readable text, return an empty segments array.`,
        {
          system:
            "You are an OCR and translation engine. Transcribe text exactly as shown, " +
            "including numbers and prices. Translate faithfully and naturally. Do not invent text that is not in the image. " +
            (args.to === "zh-TW" ? TRADITIONAL_RULE : SIMPLIFIED_RULE),
          images: [
            { dataBase64: args.dataBase64, mimeType: args.mimeType },
          ],
          schema: z.object({
            detectedLang: z.string(),
            segments: z
              .array(
                z.object({ source: z.string(), translation: z.string() }),
              )
              .max(60),
          }),
          timeout_secs: 90,
        },
      );
      // Source stays exactly as printed in the image; only the
      // translation into Simplified Chinese is script-normalized.
      const segments = result.segments.map((s) => ({
        source: s.source,
        translation: simpIfZh(s.translation, args.to),
      }));
      return {
        detectedLang: normalizeLang(result.detectedLang, detectLang(segments.map((x) => x.source).join(" "))),
        segments,
        fullSource: segments.map((s) => s.source).join("\n"),
        fullTranslation: segments.map((s) => s.translation).join("\n"),
      };
    },
  }),

  /* ---------- history ---------- */

  saveTranslation: defineAction({
    description:
      "Saves a translation pair to history (deduplicates against the most recent identical entry).",
    request: z.object({
      sourceText: z.string().trim().min(1).max(8000),
      translatedText: z.string().trim().min(1).max(8000),
      fromLang: z.string().min(2).max(8),
      toLang: z.string().min(2).max(8),
      kind: z.enum(["text", "voice", "photo"]).default("text"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const values = {
        ...args,
        sourceText: simpIfZh(args.sourceText, args.fromLang),
        translatedText: simpIfZh(args.translatedText, args.toLang),
      };
      const db = ctx.db<typeof schema>();
      const [latest] = await db
        .select()
        .from(schema.translations)
        .orderBy(desc(schema.translations.id))
        .limit(1);
      if (
        latest &&
        latest.sourceText === values.sourceText &&
        latest.translatedText === values.translatedText
      ) {
        return { id: latest.id };
      }
      const [inserted] = await db
        .insert(schema.translations)
        .values(values)
        .returning();
      if (!inserted) throw new Error("保存失败，请重试");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  listHistory: defineAction({
    description:
      "Lists saved translation history, newest first; filters: keyword, language (either side), favorites-only, and created-after timestamp (epoch ms, computed client-side in local time).",
    request: z.object({
      favoritesOnly: z.boolean().default(false),
      query: z.string().trim().max(100).default(""),
      lang: z.string().trim().max(8).default(""),
      sinceMs: z.number().int().nonnegative().default(0),
    }),
    response: z.object({ items: z.array(historyItem) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const conditions: any[] = [];
      if (args.favoritesOnly) conditions.push(eq(schema.translations.favorite, true));
      if (args.query) {
        const pattern = `%${args.query}%`;
        conditions.push(
          or(
            like(schema.translations.sourceText, pattern),
            like(schema.translations.translatedText, pattern),
          ),
        );
      }
      if (args.lang) {
        conditions.push(
          or(
            eq(schema.translations.fromLang, args.lang),
            eq(schema.translations.toLang, args.lang),
          ),
        );
      }
      if (args.sinceMs > 0) {
        conditions.push(
          gte(schema.translations.createdAt, new Date(args.sinceMs)),
        );
      }
      const rows = await db
        .select()
        .from(schema.translations)
        .where(conditions.length ? sql.join(conditions, sql` AND `) : undefined)
        .orderBy(desc(schema.translations.id))
        .limit(200);
      return {
        items: rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  toggleFavorite: defineAction({
    description: "Stars or unstars a history entry.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ favorite: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .select()
        .from(schema.translations)
        .where(eq(schema.translations.id, args.id))
        .limit(1);
      if (!row) throw new Error("这条记录不存在了");
      const favorite = !row.favorite;
      await db
        .update(schema.translations)
        .set({ favorite })
        .where(eq(schema.translations.id, args.id));
      ctx.invalidateQueries();
      return { favorite };
    },
  }),

  deleteHistory: defineAction({
    description: "Deletes one history entry.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.translations)
        .where(eq(schema.translations.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  clearHistory: defineAction({
    description: "Clears history entries that are not starred as favorites.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.translations)
        .where(eq(schema.translations.favorite, false));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* ---------- conversation ---------- */

  listMessages: defineAction({
    description: "Lists the conversation-translation thread in order.",
    request: z.object({}),
    response: z.object({ messages: z.array(chatItem) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.chatMessages)
        .orderBy(asc(schema.chatMessages.id))
        .limit(300);
      return {
        messages: rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  sendMessage: defineAction({
    description:
      "Adds a conversation message from one speaker ('me' speaks myLang, 'them' speaks theirLang), translates it into the other language, and stores both.",
    request: z.object({
      speaker: z.enum(["me", "them"]),
      text: z.string().trim().min(1).max(2000),
      myLang: langSchema.default("zh"),
      theirLang: langSchema.default("en"),
    }),
    response: z.object({ message: chatItem }),
    async handler(ctx, args) {
      const from: Lang = args.speaker === "me" ? args.myLang : args.theirLang;
      const to: Lang = args.speaker === "me" ? args.theirLang : args.myLang;
      const { translation, fromLang, toLang } = await translateText(
        ctx,
        args.text,
        {
          from,
          to,
          style: "casual",
          scene: "daily",
          sentenceBySentence: false,
        },
      );
      const db = ctx.db<typeof schema>();
      const [inserted] = await db
        .insert(schema.chatMessages)
        .values({
          speaker: args.speaker,
          sourceText: simpIfZh(args.text, from),
          translatedText: translation,
          fromLang,
          toLang,
        })
        .returning();
      if (!inserted) throw new Error("发送失败，请重试");
      ctx.invalidateQueries();
      return {
        message: { ...inserted, createdAt: inserted.createdAt.toISOString() },
      };
    },
  }),

  sendMessageAuto: defineAction({
    description:
      "Adds a conversation message with automatic language detection: detects the spoken language, translates into the other party's language (myLang<->theirLang; a third language is translated into myLang), stores it, and reports the detected language and inferred speaker.",
    request: z.object({
      text: z.string().trim().min(1).max(2000),
      myLang: langSchema.default("zh"),
      theirLang: langSchema.default("en"),
    }),
    response: z.object({
      message: chatItem,
      detectedLang: langSchema,
    }),
    async handler(ctx, args) {
      return autoTranslateAndSave(ctx, args.text, args.myLang, args.theirLang);
    },
  }),

  transcribeTranslateMessage: defineAction({
    description:
      "One-call conversation turn from recorded audio: transcribes on the server (hinted with both parties' languages for speed), auto-detects the spoken language, translates into the other party's language and stores the message. Returns ok:false with a reason when transcription is unavailable or empty; never fabricates a transcript or translation.",
    request: z.object({
      audioBase64: z.string().min(1).max(12_000_000),
      mimeType: z.string().max(100).default("audio/mp4"),
      myLang: langSchema.default("zh"),
      theirLang: langSchema.default("en"),
    }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      transcript: z.string(),
      message: chatItem.nullable(),
      detectedLang: langSchema.nullable(),
    }),
    privileged: [contracts.transcribeAudio],
    async handler(ctx, args) {
      let transcribed: { ok: boolean; text: string; language: string; error: string };
      try {
        transcribed = await ctx.executePrivileged(contracts.transcribeAudio, {
          audioBase64: args.audioBase64,
          mimeType: args.mimeType,
          hintLangs: [args.myLang, args.theirLang],
        });
      } catch {
        return {
          ok: false,
          error: "服务端转写不可用",
          transcript: "",
          message: null,
          detectedLang: null,
        };
      }
      if (!transcribed.ok) {
        return {
          ok: false,
          error: transcribed.error || "服务端转写不可用",
          transcript: "",
          message: null,
          detectedLang: null,
        };
      }
      const text = transcribed.text.trim();
      if (!text) {
        return {
          ok: false,
          error: "empty",
          transcript: "",
          message: null,
          detectedLang: null,
        };
      }
      const { message, detectedLang } = await autoTranslateAndSave(
        ctx,
        text,
        args.myLang,
        args.theirLang,
      );
      // Transcript as stored/displayed (Simplified for Chinese).
      return {
        ok: true,
        error: "",
        transcript: message.sourceText,
        message,
        detectedLang,
      };
    },
  }),

  saveMessage: defineAction({
    description:
      "Stores an already-translated conversation message (used when the client pre-translated during the end-of-speech pause, so the turn completes without a second translation round-trip).",
    request: z.object({
      speaker: z.enum(["me", "them"]),
      sourceText: z.string().trim().min(1).max(2000),
      translatedText: z.string().trim().min(1).max(4000),
      fromLang: langSchema,
      toLang: langSchema,
    }),
    response: z.object({ message: chatItem }),
    async handler(ctx, args) {
      // Never store the source text as its own "translation" under a
      // different-language label; the client falls back to a fresh
      // sendMessageAuto when this rejects.
      if (
        looksUntranslated(
          args.sourceText,
          args.translatedText,
          args.fromLang,
          args.toLang,
        )
      ) {
        throw new Error("预翻译方向不正确，已改走重新翻译");
      }
      const db = ctx.db<typeof schema>();
      const [inserted] = await db
        .insert(schema.chatMessages)
        .values({
          speaker: args.speaker,
          sourceText: simpIfZh(args.sourceText, args.fromLang),
          translatedText: simpIfZh(args.translatedText, args.toLang),
          fromLang: args.fromLang,
          toLang: args.toLang,
        })
        .returning();
      if (!inserted) throw new Error("发送失败，请重试");
      ctx.invalidateQueries();
      return {
        message: { ...inserted, createdAt: inserted.createdAt.toISOString() },
      };
    },
  }),

  transcribeAudio: defineAction({
    description:
      "Transcribes a recorded audio clip (base64) to text on the server with a local Whisper model, auto-detecting the spoken language. Fallback for browsers whose built-in speech recognition receives no microphone audio. Returns ok:false with a reason when transcription is unavailable; never fabricates a transcript.",
    request: z.object({
      audioBase64: z.string().min(1).max(12_000_000),
      mimeType: z.string().max(100).default("audio/mp4"),
      hintLangs: z.array(langSchema).max(2).default([]),
    }),
    response: z.object({
      ok: z.boolean(),
      text: z.string(),
      language: z.string(),
      error: z.string(),
    }),
    privileged: [contracts.transcribeAudio],
    async handler(ctx, args) {
      try {
        const result = await ctx.executePrivileged(
          contracts.transcribeAudio,
          {
            audioBase64: args.audioBase64,
            mimeType: args.mimeType,
            hintLangs: args.hintLangs,
          },
        );
        // Whisper emits Traditional characters for Mandarin unless
        // primed otherwise; normalize Chinese transcripts to
        // Simplified unless Traditional was explicitly requested.
        if (
          result.ok &&
          result.language === "zh" &&
          !args.hintLangs.includes("zh-TW")
        ) {
          return { ...result, text: toSimplifiedChinese(result.text) };
        }
        return result;
      } catch {
        return { ok: false, text: "", language: "", error: "服务端转写不可用" };
      }
    },
  }),

  synthesizeSpeech: defineAction({
    description:
      "Synthesizes speech audio (MP3, base64) for a text on the server with the platform voice, because speechSynthesis inside the in-app browser never starts. The client plays it with an audio element; ok:false (e.g. unsupported language) means the client should fall back to system TTS.",
    request: z.object({
      text: z.string().trim().min(1).max(4000),
      lang: langSchema,
      speed: z.number().int().min(50).max(200).default(100),
    }),
    response: z.object({
      ok: z.boolean(),
      audioBase64: z.string(),
      mimeType: z.string(),
      error: z.string(),
    }),
    privileged: [contracts.synthesizeSpeech],
    async handler(ctx, args) {
      try {
        return await ctx.executePrivileged(contracts.synthesizeSpeech, {
          text: args.text,
          lang: args.lang,
          speed: args.speed,
        });
      } catch {
        return {
          ok: false,
          audioBase64: "",
          mimeType: "",
          error: "服务端语音合成不可用",
        };
      }
    },
  }),

  clearMessages: defineAction({
    description: "Clears the whole conversation-translation thread.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.chatMessages);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* ---------- vocabulary / learning ---------- */

  listVocab: defineAction({
    description: "Lists saved vocabulary words （生词本）, newest first.",
    request: z.object({}),
    response: z.object({ items: z.array(vocabItem) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.vocabWords)
        .orderBy(desc(schema.vocabWords.id))
        .limit(500);
      return {
        items: rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  addVocab: defineAction({
    description: "Adds a word to the vocabulary book (deduplicates by word).",
    request: z.object({
      word: z.string().trim().min(1).max(80),
      lang: z.string().min(2).max(8).default("en"),
      phonetic: z.string().max(120).default(""),
      meaning: z.string().max(500).default(""),
      example: z.string().max(500).default(""),
      sourceType: z.string().max(20).default(""),
      sourceLabel: z.string().max(120).default(""),
      sourceUrl: z.string().max(500).default(""),
      analysisSnapshot: z.string().max(4000).default(""),
    }),
    response: z.object({ id: z.number(), existed: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [existing] = await db
        .select()
        .from(schema.vocabWords)
        .where(eq(schema.vocabWords.word, args.word))
        .limit(1);
      if (existing) {
        if (args.analysisSnapshot) {
          await db.update(schema.vocabWords).set({
            sourceType: args.sourceType,
            sourceLabel: args.sourceLabel,
            sourceUrl: args.sourceUrl,
            analysisSnapshot: args.analysisSnapshot,
          }).where(eq(schema.vocabWords.id, existing.id));
          ctx.invalidateQueries();
        }
        return { id: existing.id, existed: true };
      }
      const [inserted] = await db
        .insert(schema.vocabWords)
        .values(args)
        .returning();
      if (!inserted) throw new Error("保存失败，请重试");
      ctx.invalidateQueries();
      return { id: inserted.id, existed: false };
    },
  }),

  toggleMastered: defineAction({
    description: "Marks a vocabulary word as mastered or not.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ mastered: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .select()
        .from(schema.vocabWords)
        .where(eq(schema.vocabWords.id, args.id))
        .limit(1);
      if (!row) throw new Error("这个单词不存在了");
      const mastered = !row.mastered;
      await db
        .update(schema.vocabWords)
        .set({ mastered })
        .where(eq(schema.vocabWords.id, args.id));
      ctx.invalidateQueries();
      return { mastered };
    },
  }),

  deleteVocab: defineAction({
    description: "Removes a word from the vocabulary book.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.vocabWords)
        .where(eq(schema.vocabWords.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  dailyWord: defineAction({
    description:
      "Returns today's English word of the day (generated once per day and cached).",
    request: z.object({ dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
    response: z.object({
      word: z.string(),
      phonetic: z.string(),
      meaning: z.string(),
      example: z.string(),
      exampleTranslation: z.string(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [existing] = await db
        .select()
        .from(schema.dailyWords)
        .where(eq(schema.dailyWords.dateKey, args.dateKey))
        .limit(1);
      if (existing) {
        const { word, phonetic, meaning, example, exampleTranslation } =
          existing;
        return {
          word,
          phonetic,
          meaning: toSimplifiedChinese(meaning),
          example,
          exampleTranslation: toSimplifiedChinese(exampleTranslation),
        };
      }
      const recent = await db
        .select({ word: schema.dailyWords.word })
        .from(schema.dailyWords)
        .orderBy(desc(schema.dailyWords.id))
        .limit(30);
      const avoid = recent.map((r) => r.word).join(", ");
      const generated = await ctx.inference.complete(
        `Pick one useful English word for a Chinese learner to learn today (${args.dateKey}). ` +
          `Prefer a practical, expressive word (not too basic, not obscure).` +
          (avoid ? ` Do not pick any of these recent words: ${avoid}.` : ""),
        {
          system:
            "You are an English teacher for Chinese learners. 'phonetic' is IPA. " +
            "'meaning' is the Simplified Chinese meaning with part of speech. " +
            "'example' is one natural example sentence; 'exampleTranslation' its Simplified Chinese translation. " +
            SIMPLIFIED_RULE,
          schema: z.object({
            word: z.string().min(1),
            phonetic: z.string(),
            meaning: z.string().min(1),
            example: z.string().min(1),
            exampleTranslation: z.string().min(1),
          }),
          timeout_secs: 60,
        },
      );
      const word = {
        ...generated,
        meaning: toSimplifiedChinese(generated.meaning),
        exampleTranslation: toSimplifiedChinese(generated.exampleTranslation),
      };
      await db
        .insert(schema.dailyWords)
        .values({ dateKey: args.dateKey, ...word })
        .onConflictDoNothing();
      return word;
    },
  }),

  /* ---------- glossary ---------- */

  listGlossary: defineAction({
    description: "Lists the user's glossary terms （专业词库）.",
    request: z.object({}),
    response: z.object({ items: z.array(glossaryItem) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.glossaryTerms)
        .orderBy(desc(schema.glossaryTerms.id))
        .limit(200);
      return {
        items: rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  addGlossary: defineAction({
    description:
      "Adds a glossary term; translations will always render sourceTerm as targetTerm.",
    request: z.object({
      sourceTerm: z.string().trim().min(1).max(100),
      targetTerm: z.string().trim().min(1).max(100),
      note: z.string().trim().max(200).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [inserted] = await db
        .insert(schema.glossaryTerms)
        .values(args)
        .returning();
      if (!inserted) throw new Error("保存失败，请重试");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteGlossary: defineAction({
    description: "Deletes a glossary term.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.glossaryTerms)
        .where(eq(schema.glossaryTerms.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* ---------- translation quality feedback （阶段 B-2) ---------- */

  submitQualityFeedback: defineAction({
    description:
      "Rates one translation （准确/不准确/语气不自然/专业词汇错误） with an optional note. Re-rating the same translation updates the existing feedback row (same feedback_id, updated_at moves) instead of creating a duplicate.",
    request: z.object({
      translationId: z.number().int().positive().nullable().default(null),
      sourceText: z.string().trim().min(1).max(8000),
      translatedText: z.string().trim().min(1).max(8000),
      fromLang: z.string().min(2).max(8),
      toLang: z.string().min(2).max(8),
      scene: sceneSchema.default("daily"),
      style: styleSchema.default("natural"),
      rating: ratingSchema,
      note: z.string().trim().max(500).default(""),
    }),
    response: z.object({
      feedback: qualityFeedbackItem,
      created: z.boolean(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const dedupeKey = await feedbackDedupeKey(args);
      const [existing] = await db
        .select()
        .from(schema.translationFeedback)
        .where(eq(schema.translationFeedback.dedupeKey, dedupeKey))
        .limit(1);
      const now = new Date();
      const [row] = await db
        .insert(schema.translationFeedback)
        .values({
          translationId: args.translationId,
          dedupeKey,
          sourceText: args.sourceText,
          translatedText: args.translatedText,
          fromLang: args.fromLang,
          toLang: args.toLang,
          scene: args.scene,
          style: args.style,
          rating: args.rating,
          note: args.note,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: schema.translationFeedback.dedupeKey,
          set: {
            // Keep a known history link if this submission has none.
            translationId: args.translationId ?? existing?.translationId ?? null,
            rating: args.rating,
            note: args.note,
            updatedAt: now,
          },
        })
        .returning();
      if (!row) throw new Error("评价保存失败，请重试");
      ctx.invalidateQueries();
      return { feedback: toQualityFeedbackItem(row), created: !existing };
    },
  }),

  getQualityFeedback: defineAction({
    description:
      "Returns the existing quality rating for one exact translation (by source, translation, language pair, scene and style), or null if it has not been rated.",
    request: z.object({
      sourceText: z.string().trim().min(1).max(8000),
      translatedText: z.string().trim().min(1).max(8000),
      fromLang: z.string().min(2).max(8),
      toLang: z.string().min(2).max(8),
      scene: sceneSchema.default("daily"),
      style: styleSchema.default("natural"),
    }),
    response: z.object({ feedback: qualityFeedbackItem.nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const dedupeKey = await feedbackDedupeKey(args);
      const [row] = await db
        .select()
        .from(schema.translationFeedback)
        .where(eq(schema.translationFeedback.dedupeKey, dedupeKey))
        .limit(1);
      return { feedback: row ? toQualityFeedbackItem(row) : null };
    },
  }),

  listQualityFeedback: defineAction({
    description:
      "Lists the user's translation quality feedback, most recently updated first.",
    request: z.object({}),
    response: z.object({ items: z.array(qualityFeedbackItem) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.translationFeedback)
        .orderBy(desc(schema.translationFeedback.updatedAt))
        .limit(200);
      return { items: rows.map(toQualityFeedbackItem) };
    },
  }),

  deleteQualityFeedback: defineAction({
    description: "Deletes one translation quality feedback record by feedback_id.",
    request: z.object({ feedbackId: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.translationFeedback)
        .where(eq(schema.translationFeedback.id, args.feedbackId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* ---------- settings / profile / feedback / stats ---------- */

  getSettings: defineAction({
    description: "Returns all user settings as a key-value map.",
    request: z.object({}),
    response: z.object({ settings: z.record(z.string(), z.string()) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings);
      const out: Record<string, string> = {};
      for (const r of rows) out[r.key] = r.value;
      return { settings: out };
    },
  }),

  setSetting: defineAction({
    description: "Saves one user setting (profile, speech rate, languages...).",
    request: z.object({
      key: z.string().min(1).max(50),
      value: z.string().max(500),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.settings)
        .values(args)
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: args.value },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  submitFeedback: defineAction({
    description: "Submits user feedback （意见反馈）.",
    request: z.object({
      category: z.enum(["建议", "问题", "其他"]).default("建议"),
      content: z.string().trim().min(1).max(2000),
      contact: z.string().trim().max(100).default(""),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.feedback).values(args);
      return { ok: true };
    },
  }),

  listFeedback: defineAction({
    description: "Lists feedback the user has submitted.",
    request: z.object({}),
    response: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          category: z.string(),
          content: z.string(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.feedback)
        .orderBy(desc(schema.feedback.id))
        .limit(50);
      return {
        items: rows.map((r) => ({
          id: r.id,
          category: r.category,
          content: r.content,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  stats: defineAction({
    description:
      "Usage statistics: translation count, favorites, vocabulary, glossary, conversation turns, quality feedback count.",
    request: z.object({}),
    response: z.object({
      translations: z.number(),
      favorites: z.number(),
      vocab: z.number(),
      mastered: z.number(),
      glossary: z.number(),
      messages: z.number(),
      qualityFeedback: z.number(),
      subtitleSessions: z.number(),
      practiceSessions: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const count = async (
        table:
          | typeof schema.translations
          | typeof schema.vocabWords
          | typeof schema.glossaryTerms
          | typeof schema.chatMessages,
        where?: ReturnType<typeof eq>,
      ) => {
        const rows = await db
          .select({ n: sql<number>`count(*)` })
          .from(table)
          .where(where);
        return rows[0]?.n ?? 0;
      };
      return {
        translations: await count(schema.translations),
        favorites: await count(
          schema.translations,
          eq(schema.translations.favorite, true),
        ),
        vocab: await count(schema.vocabWords),
        mastered: await count(
          schema.vocabWords,
          eq(schema.vocabWords.mastered, true),
        ),
        glossary: await count(schema.glossaryTerms),
        messages: await count(schema.chatMessages),
        qualityFeedback: await tableCount(ctx, schema.translationFeedback),
        subtitleSessions: await tableCount(ctx, schema.subtitleSessions),
        practiceSessions: await tableCount(ctx, schema.practiceSessions),
      };
    },
  }),

  /* ---------- real-time bilingual subtitles ---------- */

  createSubtitleSession: defineAction({
    description: "Starts a saved bilingual-subtitle session and returns its id.",
    request: z.object({ fromLang: langSchema, toLang: langSchema }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .insert(schema.subtitleSessions)
        .values({ fromLang: args.fromLang, toLang: args.toLang })
        .returning();
      if (!row) throw new Error("字幕场次创建失败，请重试");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  addSubtitleLine: defineAction({
    description:
      "Saves one subtitle line (source + translation, or status=failed with the recognized source kept when translation failed).",
    request: z.object({
      sessionId: z.number().int().positive(),
      sourceText: z.string().trim().min(1).max(2000),
      translatedText: z.string().max(2000).default(""),
      status: z.enum(["done", "failed"]).default("done"),
      offsetMs: z.number().int().nonnegative().default(0),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [session] = await db
        .select()
        .from(schema.subtitleSessions)
        .where(eq(schema.subtitleSessions.id, args.sessionId))
        .limit(1);
      const values = {
        ...args,
        sourceText: session
          ? simpIfZh(args.sourceText, session.fromLang)
          : args.sourceText,
        translatedText: session
          ? simpIfZh(args.translatedText, session.toLang)
          : args.translatedText,
      };
      const [row] = await db.insert(schema.subtitleLines).values(values).returning();
      if (!row) throw new Error("字幕保存失败，请重试");
      await db
        .update(schema.subtitleSessions)
        .set({ updatedAt: new Date() })
        .where(eq(schema.subtitleSessions.id, args.sessionId));
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  updateSubtitleLine: defineAction({
    description: "Updates a subtitle line after a successful re-translation retry.",
    request: z.object({
      id: z.number().int().positive(),
      translatedText: z.string().trim().min(1).max(2000),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [line] = await db
        .select()
        .from(schema.subtitleLines)
        .where(eq(schema.subtitleLines.id, args.id))
        .limit(1);
      const [session] = line
        ? await db
            .select()
            .from(schema.subtitleSessions)
            .where(eq(schema.subtitleSessions.id, line.sessionId))
            .limit(1)
        : [];
      await db
        .update(schema.subtitleLines)
        .set({
          translatedText: session
            ? simpIfZh(args.translatedText, session.toLang)
            : args.translatedText,
          status: "done",
        })
        .where(eq(schema.subtitleLines.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listSubtitleSessions: defineAction({
    description: "Lists saved subtitle sessions, newest first, with line counts.",
    request: z.object({}),
    response: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          fromLang: z.string(),
          toLang: z.string(),
          lineCount: z.number(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const sessions = await db
        .select()
        .from(schema.subtitleSessions)
        .orderBy(desc(schema.subtitleSessions.id))
        .limit(50);
      const items: any[] = [];
      for (const s of sessions) {
        const rows = await db
          .select({ n: sql<number>`count(*)` })
          .from(schema.subtitleLines)
          .where(eq(schema.subtitleLines.sessionId, s.id));
        items.push({
          id: s.id,
          fromLang: s.fromLang,
          toLang: s.toLang,
          lineCount: rows[0]?.n ?? 0,
          createdAt: s.createdAt.toISOString(),
        });
      }
      return { items };
    },
  }),

  getSubtitleSession: defineAction({
    description: "Returns one subtitle session with all its lines in order.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({
      session: z
        .object({
          id: z.number(),
          fromLang: z.string(),
          toLang: z.string(),
          createdAt: z.string(),
          lines: z.array(
            z.object({
              id: z.number(),
              sourceText: z.string(),
              translatedText: z.string(),
              status: z.enum(["done", "failed"]),
              offsetMs: z.number(),
            }),
          ),
        })
        .nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [s] = await db
        .select()
        .from(schema.subtitleSessions)
        .where(eq(schema.subtitleSessions.id, args.id))
        .limit(1);
      if (!s) return { session: null };
      const lines = await db
        .select()
        .from(schema.subtitleLines)
        .where(eq(schema.subtitleLines.sessionId, s.id))
        .orderBy(asc(schema.subtitleLines.id))
        .limit(1000);
      return {
        session: {
          id: s.id,
          fromLang: s.fromLang,
          toLang: s.toLang,
          createdAt: s.createdAt.toISOString(),
          lines: lines.map((l) => ({
            id: l.id,
            sourceText: l.sourceText,
            translatedText: l.translatedText,
            status: l.status,
            offsetMs: l.offsetMs,
          })),
        },
      };
    },
  }),

  deleteSubtitleSession: defineAction({
    description: "Deletes one subtitle session and its lines.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.subtitleLines)
        .where(eq(schema.subtitleLines.sessionId, args.id));
      await db
        .delete(schema.subtitleSessions)
        .where(eq(schema.subtitleSessions.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* ---------- AI speaking practice (text feedback only, no score) ---------- */

  practiceTurn: defineAction({
    description:
      "One AI speaking-practice turn: the coach replies in the practice language and gives text-based correction/explanation in Chinese. No pronunciation score is produced (feedback is based on the recognized/typed text only). Empty userText starts the conversation.",
    request: z.object({
      topic: z.string().trim().min(1).max(100),
      lang: langSchema.default("en"),
      level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
      history: z
        .array(z.object({ role: z.enum(["user", "coach"]), text: z.string().max(1000) }))
        .max(20)
        .default([]),
      userText: z.string().trim().max(1000).default(""),
    }),
    response: z.object({
      coachReply: z.string(),
      correction: z.string(),
      explanation: z.string(),
      suggestedReply: z.string(),
    }),
    async handler(ctx, args) {
      const levelHint =
        args.level === "beginner"
          ? "Use short, simple sentences and common words; ask one easy question at a time."
          : args.level === "intermediate"
            ? "Use natural everyday language at a moderate pace; introduce a few useful expressions."
            : "Use rich, native-like language, idioms and follow-up questions that push depth.";
      const transcript = args.history
        .map((t) => `${t.role === "user" ? "Learner" : "Coach"}: ${t.text}`)
        .join("\n");
      const turn = await ctx.inference.complete(
        `Speaking practice topic: ${args.topic}\n${transcript ? `Conversation so far:\n${transcript}\n` : ""}${args.userText ? `Learner just said: ${args.userText}` : "Start the conversation with a warm opening line and one question."}`,
        {
          system:
            `You are a friendly ${LANG_NAME[args.lang]} speaking coach for a Chinese learner. ${levelHint} ` +
            `'coachReply' is your next spoken line, entirely in ${LANG_NAME[args.lang]}, ending with a question to keep the learner talking. ` +
            "'correction' rewrites the learner's last sentence correctly in the practice language, or is empty if it was already natural (empty when starting). " +
            "'explanation' briefly explains the correction in Simplified Chinese (empty if no correction). " +
            "'suggestedReply' gives one example sentence the learner could say next, in the practice language. " +
            "Never give numeric scores or pronunciation judgments: you only see text. " +
            (args.lang === "zh-TW" ? TRADITIONAL_RULE : SIMPLIFIED_RULE),
          schema: z.object({
            coachReply: z.string().min(1),
            correction: z.string(),
            explanation: z.string(),
            suggestedReply: z.string(),
          }),
          timeout_secs: 60,
        },
      );
      return {
        coachReply: simpIfZh(turn.coachReply, args.lang),
        correction: simpIfZh(turn.correction, args.lang),
        explanation: toSimplifiedChinese(turn.explanation),
        suggestedReply: simpIfZh(turn.suggestedReply, args.lang),
      };
    },
  }),

  createPracticeSession: defineAction({
    description: "Starts a saved speaking-practice session and returns its id.",
    request: z.object({
      topic: z.string().trim().min(1).max(100),
      lang: langSchema.default("en"),
      level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.practiceSessions).values(args).returning();
      if (!row) throw new Error("陪练场次创建失败，请重试");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  appendPracticeTurns: defineAction({
    description: "Saves practice turns (learner and/or coach) to a session.",
    request: z.object({
      sessionId: z.number().int().positive(),
      turns: z
        .array(
          z.object({
            role: z.enum(["user", "coach"]),
            text: z.string().trim().min(1).max(2000),
            correction: z.string().max(1000).default(""),
            explanation: z.string().max(1000).default(""),
          }),
        )
        .min(1)
        .max(4),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      for (const t of args.turns) {
        await db.insert(schema.practiceTurns).values({ sessionId: args.sessionId, ...t });
      }
      await db
        .update(schema.practiceSessions)
        .set({ updatedAt: new Date() })
        .where(eq(schema.practiceSessions.id, args.sessionId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listPracticeSessions: defineAction({
    description: "Lists saved speaking-practice sessions, newest first.",
    request: z.object({}),
    response: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          topic: z.string(),
          lang: z.string(),
          level: z.string(),
          turnCount: z.number(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const sessions = await db
        .select()
        .from(schema.practiceSessions)
        .orderBy(desc(schema.practiceSessions.id))
        .limit(50);
      const items: any[] = [];
      for (const s of sessions) {
        const rows = await db
          .select({ n: sql<number>`count(*)` })
          .from(schema.practiceTurns)
          .where(eq(schema.practiceTurns.sessionId, s.id));
        items.push({
          id: s.id,
          topic: s.topic,
          lang: s.lang,
          level: s.level,
          turnCount: rows[0]?.n ?? 0,
          createdAt: s.createdAt.toISOString(),
        });
      }
      return { items };
    },
  }),

  getPracticeSession: defineAction({
    description: "Returns one practice session with its turns in order.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({
      session: z
        .object({
          id: z.number(),
          topic: z.string(),
          lang: z.string(),
          level: z.string(),
          createdAt: z.string(),
          turns: z.array(
            z.object({
              id: z.number(),
              role: z.enum(["user", "coach"]),
              text: z.string(),
              correction: z.string(),
              explanation: z.string(),
            }),
          ),
        })
        .nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [s] = await db
        .select()
        .from(schema.practiceSessions)
        .where(eq(schema.practiceSessions.id, args.id))
        .limit(1);
      if (!s) return { session: null };
      const turns = await db
        .select()
        .from(schema.practiceTurns)
        .where(eq(schema.practiceTurns.sessionId, s.id))
        .orderBy(asc(schema.practiceTurns.id))
        .limit(500);
      return {
        session: {
          id: s.id,
          topic: s.topic,
          lang: s.lang,
          level: s.level,
          createdAt: s.createdAt.toISOString(),
          turns: turns.map((t) => ({
            id: t.id,
            role: t.role,
            text: t.text,
            correction: t.correction,
            explanation: t.explanation,
          })),
        },
      };
    },
  }),

  deletePracticeSession: defineAction({
    description: "Deletes one practice session and its turns.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.practiceTurns)
        .where(eq(schema.practiceTurns.sessionId, args.id));
      await db
        .delete(schema.practiceSessions)
        .where(eq(schema.practiceSessions.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* ---------- privacy & data management （阶段 B-4, unified framework) ---------- */

  dataSummary: defineAction({
    description:
      "Lists every user-data category held in this app's database with its record count, for the privacy page.",
    request: z.object({}),
    response: z.object({
      categories: z.array(
        z.object({
          key: dataCategoryKey,
          label: z.string(),
          description: z.string(),
          count: z.number(),
        }),
      ),
    }),
    async handler(ctx) {
      const categories: any[] = [];
      for (const c of DATA_CATEGORIES) {
        categories.push({
          key: c.key,
          label: c.label,
          description: c.description,
          count: await c.count(ctx),
        });
      }
      return { categories };
    },
  }),

  exportData: defineAction({
    description:
      "Exports ALL user data held in this app's database (history, vocabulary, glossary, conversation, quality feedback, feedback, settings, daily-word cache) as JSON text for download, via the unified data-category registry.",
    request: z.object({}),
    response: z.object({
      json: z.string(),
      counts: z.record(z.string(), z.number()),
    }),
    async handler(ctx) {
      const data: Record<string, unknown> = {};
      const counts: Record<string, number> = {};
      for (const c of DATA_CATEGORIES) {
        data[c.key] = await c.exportData(ctx);
        counts[c.key] = await c.count(ctx);
      }
      return {
        json: JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            version: 2,
            counts,
            // Legacy top-level keys kept for older export readers.
            history: data["history"],
            vocab: data["vocab"],
            glossary: data["glossary"],
            settings: data["settings"],
            data,
          },
          null,
          2,
        ),
        counts,
      };
    },
  }),

  deleteDataCategory: defineAction({
    description:
      "Deletes every record in one user-data category (history, vocab, glossary, chat, qualityFeedback, feedback, settings or dailyWords) from this app's database. Does not affect exported files or data already sent to the AI translation service.",
    request: z.object({ category: dataCategoryKey }),
    response: z.object({ ok: z.boolean(), deleted: z.number() }),
    async handler(ctx, args) {
      const category = dataCategory(args.category);
      const deleted = await category.count(ctx);
      await category.deleteAll(ctx);
      ctx.invalidateQueries();
      return { ok: true, deleted };
    },
  }),

  clearAllData: defineAction({
    description:
      "Deletes ALL user data in this app's database across every registered category (history, vocabulary, glossary, conversation, quality feedback, feedback, settings, daily-word cache). Does not affect exported files or data already sent to the AI translation service.",
    request: z.object({}),
    response: z.object({
      ok: z.boolean(),
      deleted: z.record(z.string(), z.number()),
    }),
    async handler(ctx) {
      const deleted: Record<string, number> = {};
      for (const c of DATA_CATEGORIES) {
        deleted[c.key] = await c.count(ctx);
        await c.deleteAll(ctx);
      }
      ctx.invalidateQueries();
      return { ok: true, deleted };
    },
  }),
} satisfies ActionsModule;
