import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bytesToBase64 } from "./bytes";
import {
ArrowLeftRight,
ArrowUp,
BookOpen,
Camera,
Check,
ClipboardCheck,
Captions,
ClipboardPaste,
Clock3,
Cpu,
Database,
ChevronLeft,
ChevronRight,
Copy,
Crown,
Download,
GraduationCap,
HelpCircle,
History,
FileText,
Globe,
ImagePlus,
Languages,
Loader2,
MessageCircle,
Maximize2,
Mic,
Minus,
Moon,
Pause,
Play,
Plus,
RefreshCw,
ScanLine,
Search,
Settings,
Share2,
Smartphone,
Shield,
SpellCheck,
Sparkles,
Square,
Star,
Sun,
Trash2,
User,
Users,
Volume2,
WandSparkles,
WifiOff,
X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import type { Actions } from "../../server/src/actions";
import { toSimplifiedChinese } from "../../server/src/zh-convert";

// Standalone build: input maxLength etc. are enforced server-side by zod;
 // FIELDS spreads are intentionally empty attribute bags.
const FIELDS: any = new Proxy({}, { get: () => new Proxy({}, { get: () => ({}) }) });

/* ---------- languages ---------- */

const LANGUAGES = [
  { code: "zh", label: "中文", native: "中文", bcp47: "zh-CN", region: "常用" },
  { code: "zh-TW", label: "繁体中文", native: "繁體中文", bcp47: "zh-TW", region: "常用" },
  { code: "yue", label: "粤语", native: "粵語", bcp47: "yue-Hant-HK", region: "常用" },
  { code: "en", label: "英语", native: "English", bcp47: "en-US", region: "常用" },
  { code: "ja", label: "日语", native: "日本語", bcp47: "ja-JP", region: "常用" },
  { code: "ko", label: "韩语", native: "한국어", bcp47: "ko-KR", region: "常用" },
  { code: "fr", label: "法语", native: "Français", bcp47: "fr-FR", region: "常用" },
  { code: "de", label: "德语", native: "Deutsch", bcp47: "de-DE", region: "常用" },
  { code: "es", label: "西班牙语", native: "Español", bcp47: "es-ES", region: "常用" },
  { code: "pt", label: "葡萄牙语", native: "Português", bcp47: "pt-BR", region: "常用" },
  { code: "it", label: "意大利语", native: "Italiano", bcp47: "it-IT", region: "常用" },
  { code: "ru", label: "俄语", native: "Русский", bcp47: "ru-RU", region: "常用" },
  { code: "ar", label: "阿拉伯语", native: "العربية", bcp47: "ar-SA", region: "常用" },
  { code: "hi", label: "印地语", native: "हिन्दी", bcp47: "hi-IN", region: "常用" },
  { code: "th", label: "泰语", native: "ไทย", bcp47: "th-TH", region: "常用" },
  { code: "vi", label: "越南语", native: "Tiếng Việt", bcp47: "vi-VN", region: "常用" },
  { code: "id", label: "印尼语", native: "Bahasa Indonesia", bcp47: "id-ID", region: "常用" },
  { code: "ms", label: "马来语", native: "Bahasa Melayu", bcp47: "ms-MY", region: "常用" },
  { code: "tr", label: "土耳其语", native: "Türkçe", bcp47: "tr-TR", region: "常用" },
  { code: "tl", label: "菲律宾语", native: "Filipino", bcp47: "fil-PH", region: "亚洲" },
  { code: "my", label: "缅甸语", native: "မြန်မာ", bcp47: "my-MM", region: "亚洲" },
  { code: "km", label: "高棉语", native: "ខ្មែរ", bcp47: "km-KH", region: "亚洲" },
  { code: "lo", label: "老挝语", native: "ລາວ", bcp47: "lo-LA", region: "亚洲" },
  { code: "bn", label: "孟加拉语", native: "বাংলা", bcp47: "bn-BD", region: "亚洲" },
  { code: "ta", label: "泰米尔语", native: "தமிழ்", bcp47: "ta-IN", region: "亚洲" },
  { code: "te", label: "泰卢固语", native: "తెలుగు", bcp47: "te-IN", region: "亚洲" },
  { code: "mr", label: "马拉地语", native: "मराठी", bcp47: "mr-IN", region: "亚洲" },
  { code: "gu", label: "古吉拉特语", native: "ગુજરાતી", bcp47: "gu-IN", region: "亚洲" },
  { code: "kn", label: "卡纳达语", native: "ಕನ್ನಡ", bcp47: "kn-IN", region: "亚洲" },
  { code: "ml", label: "马拉雅拉姆语", native: "മലയാളം", bcp47: "ml-IN", region: "亚洲" },
  { code: "pa", label: "旁遮普语", native: "ਪੰਜਾਬੀ", bcp47: "pa-IN", region: "亚洲" },
  { code: "ur", label: "乌尔都语", native: "اردو", bcp47: "ur-PK", region: "亚洲" },
  { code: "ne", label: "尼泊尔语", native: "नेपाली", bcp47: "ne-NP", region: "亚洲" },
  { code: "si", label: "僧伽罗语", native: "සිංහල", bcp47: "si-LK", region: "亚洲" },
  { code: "as", label: "阿萨姆语", native: "অসমীয়া", bcp47: "as-IN", region: "亚洲" },
  { code: "or", label: "奥里亚语", native: "ଓଡ଼ିଆ", bcp47: "or-IN", region: "亚洲" },
  { code: "sd", label: "信德语", native: "سنڌي", bcp47: "sd-PK", region: "亚洲" },
  { code: "ps", label: "普什图语", native: "پښتو", bcp47: "ps-AF", region: "亚洲" },
  { code: "fa", label: "波斯语", native: "فارسی", bcp47: "fa-IR", region: "亚洲" },
  { code: "ku", label: "库尔德语", native: "Kurdî", bcp47: "ku", region: "亚洲" },
  { code: "mn", label: "蒙古语", native: "Монгол", bcp47: "mn-MN", region: "亚洲" },
  { code: "bo", label: "藏语", native: "བོད་སྐད", bcp47: "bo-CN", region: "亚洲" },
  { code: "ug", label: "维吾尔语", native: "ئۇيغۇرچە", bcp47: "ug-CN", region: "亚洲" },
  { code: "kk", label: "哈萨克语", native: "Қазақша", bcp47: "kk-KZ", region: "亚洲" },
  { code: "ky", label: "吉尔吉斯语", native: "Кыргызча", bcp47: "ky-KG", region: "亚洲" },
  { code: "tg", label: "塔吉克语", native: "Тоҷикӣ", bcp47: "tg-TJ", region: "亚洲" },
  { code: "uz", label: "乌兹别克语", native: "O'zbek", bcp47: "uz-UZ", region: "亚洲" },
  { code: "tk", label: "土库曼语", native: "Türkmençe", bcp47: "tk-TM", region: "亚洲" },
  { code: "az", label: "阿塞拜疆语", native: "Azərbaycan", bcp47: "az-AZ", region: "亚洲" },
  { code: "ka", label: "格鲁吉亚语", native: "ქართული", bcp47: "ka-GE", region: "亚洲" },
  { code: "hy", label: "亚美尼亚语", native: "Հայերեն", bcp47: "hy-AM", region: "亚洲" },
  { code: "he", label: "希伯来语", native: "עברית", bcp47: "he-IL", region: "亚洲" },
  { code: "dv", label: "迪维希语", native: "ދިވެހި", bcp47: "dv-MV", region: "亚洲" },
  { code: "nl", label: "荷兰语", native: "Nederlands", bcp47: "nl-NL", region: "欧洲" },
  { code: "sv", label: "瑞典语", native: "Svenska", bcp47: "sv-SE", region: "欧洲" },
  { code: "da", label: "丹麦语", native: "Dansk", bcp47: "da-DK", region: "欧洲" },
  { code: "no", label: "挪威语", native: "Norsk", bcp47: "nb-NO", region: "欧洲" },
  { code: "fi", label: "芬兰语", native: "Suomi", bcp47: "fi-FI", region: "欧洲" },
  { code: "is", label: "冰岛语", native: "Íslenska", bcp47: "is-IS", region: "欧洲" },
  { code: "ga", label: "爱尔兰语", native: "Gaeilge", bcp47: "ga-IE", region: "欧洲" },
  { code: "cy", label: "威尔士语", native: "Cymraeg", bcp47: "cy-GB", region: "欧洲" },
  { code: "pl", label: "波兰语", native: "Polski", bcp47: "pl-PL", region: "欧洲" },
  { code: "cs", label: "捷克语", native: "Čeština", bcp47: "cs-CZ", region: "欧洲" },
  { code: "sk", label: "斯洛伐克语", native: "Slovenčina", bcp47: "sk-SK", region: "欧洲" },
  { code: "hu", label: "匈牙利语", native: "Magyar", bcp47: "hu-HU", region: "欧洲" },
  { code: "ro", label: "罗马尼亚语", native: "Română", bcp47: "ro-RO", region: "欧洲" },
  { code: "bg", label: "保加利亚语", native: "Български", bcp47: "bg-BG", region: "欧洲" },
  { code: "el", label: "希腊语", native: "Ελληνικά", bcp47: "el-GR", region: "欧洲" },
  { code: "uk", label: "乌克兰语", native: "Українська", bcp47: "uk-UA", region: "欧洲" },
  { code: "be", label: "白俄罗斯语", native: "Беларуская", bcp47: "be-BY", region: "欧洲" },
  { code: "sr", label: "塞尔维亚语", native: "Српски", bcp47: "sr-RS", region: "欧洲" },
  { code: "hr", label: "克罗地亚语", native: "Hrvatski", bcp47: "hr-HR", region: "欧洲" },
  { code: "bs", label: "波斯尼亚语", native: "Bosanski", bcp47: "bs-BA", region: "欧洲" },
  { code: "sl", label: "斯洛文尼亚语", native: "Slovenščina", bcp47: "sl-SI", region: "欧洲" },
  { code: "mk", label: "马其顿语", native: "Македонски", bcp47: "mk-MK", region: "欧洲" },
  { code: "sq", label: "阿尔巴尼亚语", native: "Shqip", bcp47: "sq-AL", region: "欧洲" },
  { code: "et", label: "爱沙尼亚语", native: "Eesti", bcp47: "et-EE", region: "欧洲" },
  { code: "lv", label: "拉脱维亚语", native: "Latviešu", bcp47: "lv-LV", region: "欧洲" },
  { code: "lt", label: "立陶宛语", native: "Lietuvių", bcp47: "lt-LT", region: "欧洲" },
  { code: "mt", label: "马耳他语", native: "Malti", bcp47: "mt-MT", region: "欧洲" },
  { code: "ca", label: "加泰罗尼亚语", native: "Català", bcp47: "ca-ES", region: "欧洲" },
  { code: "eu", label: "巴斯克语", native: "Euskara", bcp47: "eu-ES", region: "欧洲" },
  { code: "gl", label: "加利西亚语", native: "Galego", bcp47: "gl-ES", region: "欧洲" },
  { code: "lb", label: "卢森堡语", native: "Lëtzebuergesch", bcp47: "lb-LU", region: "欧洲" },
  { code: "sw", label: "斯瓦希里语", native: "Kiswahili", bcp47: "sw-KE", region: "非洲" },
  { code: "ha", label: "豪萨语", native: "Hausa", bcp47: "ha-NG", region: "非洲" },
  { code: "yo", label: "约鲁巴语", native: "Yorùbá", bcp47: "yo-NG", region: "非洲" },
  { code: "ig", label: "伊博语", native: "Igbo", bcp47: "ig-NG", region: "非洲" },
  { code: "am", label: "阿姆哈拉语", native: "አማርኛ", bcp47: "am-ET", region: "非洲" },
  { code: "so", label: "索马里语", native: "Soomaali", bcp47: "so-SO", region: "非洲" },
  { code: "zu", label: "祖鲁语", native: "isiZulu", bcp47: "zu-ZA", region: "非洲" },
  { code: "xh", label: "科萨语", native: "isiXhosa", bcp47: "xh-ZA", region: "非洲" },
  { code: "af", label: "阿非利卡语", native: "Afrikaans", bcp47: "af-ZA", region: "非洲" },
  { code: "mg", label: "马达加斯加语", native: "Malagasy", bcp47: "mg-MG", region: "非洲" },
  { code: "rw", label: "卢旺达语", native: "Kinyarwanda", bcp47: "rw-RW", region: "非洲" },
  { code: "ln", label: "林加拉语", native: "Lingála", bcp47: "ln-CD", region: "非洲" },
  { code: "sn", label: "修纳语", native: "chiShona", bcp47: "sn-ZW", region: "非洲" },
  { code: "ti", label: "提格里尼亚语", native: "ትግርኛ", bcp47: "ti-ET", region: "非洲" },
  { code: "wo", label: "沃洛夫语", native: "Wolof", bcp47: "wo-SN", region: "非洲" },
  { code: "st", label: "塞索托语", native: "Sesotho", bcp47: "st-ZA", region: "非洲" },
  { code: "ht", label: "海地克里奥尔语", native: "Kreyòl", bcp47: "ht-HT", region: "美洲与大洋洲" },
  { code: "qu", label: "克丘亚语", native: "Runasimi", bcp47: "qu-PE", region: "美洲与大洋洲" },
  { code: "ay", label: "艾马拉语", native: "Aymar aru", bcp47: "ay-BO", region: "美洲与大洋洲" },
  { code: "gn", label: "瓜拉尼语", native: "Avañe'ẽ", bcp47: "gn-PY", region: "美洲与大洋洲" },
  { code: "mi", label: "毛利语", native: "Te reo Māori", bcp47: "mi-NZ", region: "美洲与大洋洲" },
  { code: "sm", label: "萨摩亚语", native: "Gagana Samoa", bcp47: "sm-WS", region: "美洲与大洋洲" },
  { code: "haw", label: "夏威夷语", native: "ʻŌlelo Hawaiʻi", bcp47: "haw-US", region: "美洲与大洋洲" },
  { code: "fj", label: "斐济语", native: "Na vosa Vakaviti", bcp47: "fj-FJ", region: "美洲与大洋洲" },
  { code: "to", label: "汤加语", native: "Lea faka-Tonga", bcp47: "to-TO", region: "美洲与大洋洲" },
  { code: "eo", label: "世界语", native: "Esperanto", bcp47: "eo", region: "其他" },
  { code: "la", label: "拉丁语", native: "Latina", bcp47: "la", region: "其他" },
  { code: "yi", label: "意第绪语", native: "ייִדיש", bcp47: "yi", region: "其他" },
  { code: "sa", label: "梵语", native: "संस्कृतम्", bcp47: "sa-IN", region: "其他" },
] as const;

type Lang = (typeof LANGUAGES)[number]["code"];
const LANG_REGIONS = ["常用", "亚洲", "欧洲", "非洲", "美洲与大洋洲", "其他"] as const;

function langLabel(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}
function langBcp47(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.bcp47 ?? "en-US";
}
function isLang(v: string | undefined): v is Lang {
  return !!v && LANGUAGES.some((l) => l.code === v);
}

/* Recognizers (system or server) often emit Traditional characters
 * for Mandarin. Chinese recognition text displays in Simplified
 * everywhere; explicitly chosen 繁体中文 (zh-TW) is left untouched.
 * The server applies the same conversion to stored transcripts and
 * translations into Chinese. */
function simplifyIfZh(text: string, lang: string): string {
  return lang === "zh" ? toSimplifiedChinese(text) : text;
}

type Style = "natural" | "formal" | "polite" | "casual";
const STYLES: { value: Style; label: string }[] = [
  { value: "natural", label: "自然" },
  { value: "formal", label: "正式" },
  { value: "polite", label: "礼貌" },
  { value: "casual", label: "随意" },
];

type Scene = "daily" | "business" | "travel" | "work" | "academic" | "social" | "study";
const SCENES: { value: Scene; label: string }[] = [
  { value: "daily", label: "日常聊天" },
  { value: "business", label: "商务沟通" },
  { value: "travel", label: "旅游出行" },
  { value: "work", label: "工作交流" },
  { value: "academic", label: "学术论文" },
  { value: "social", label: "社交聊天" },
  { value: "study", label: "留学学习" },
];

type Tab = "translate" | "conversation" | "photo" | "mine";
type HistoryItem = ApiResponse<typeof api, "listHistory">["items"][number];
type ChatMessage = ApiResponse<typeof api, "listMessages">["messages"][number];
type VocabItem = ApiResponse<typeof api, "listVocab">["items"][number];

/* ---------- settings (persisted server-side) ---------- */

interface AppSettings {
  profileName: string;
  speechRate: number;
  voiceName: string;
  autoSpeak: boolean;
  historyAutoSave: boolean;
  myLang: Lang;
  theirLang: Lang;
  theme: "auto" | "light" | "dark";
}

function useSettings() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.getSettings({}),
  });
  const raw = query.data?.settings ?? {};
  const settings: AppSettings = {
    profileName: raw["profileName"] ?? "",
    speechRate: Number(raw["speechRate"] ?? "0.95") || 0.95,
    voiceName: raw["voiceName"] ?? "",
    autoSpeak: raw["autoSpeak"] !== "0",
    historyAutoSave: raw["historyAutoSave"] !== "0",
    myLang: isLang(raw["myLang"]) ? raw["myLang"] : "zh",
    theirLang: isLang(raw["theirLang"]) ? raw["theirLang"] : "en",
    theme:
      raw["theme"] === "light" || raw["theme"] === "auto"
        ? raw["theme"]
        : "dark",
  };
  const save = useMutation({
    mutationFn: (args: { key: string; value: string }) => api.setSetting(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["settings"] });
      // Settings are one of the privacy-page data categories; keep its
      // record count in sync after any setting write.
      void queryClient.invalidateQueries({ queryKey: ["data-summary"] });
    },
  });
  const set = useCallback(
    (key: string, value: string) => save.mutate({ key, value }),
    [save],
  );
  return { settings, set };
}

/* ---------- network status & request timeout （阶段 A-4) ----------
   iOS WKWebView 里 navigator.onLine 和 online/offline 事件不可靠：飞行模式下
   onLine 可能仍为 true、事件可能不触发，只靠它们会出现「一直翻译中」。
   所以离线判断三路并行：
   1) online/offline 事件，focus/pageshow/visibilitychange 时复查 onLine；
   2) 每 2 秒轮询 onLine，补上漏掉的事件；
   3) 请求以网络错误/超时失败时标记 suspectedOffline（离线横幅照常显示），
      之后每 3 秒用轻量 getSettings 探活，成功才恢复在线并触发自动重试。
      online 事件本身不算恢复：iOS 关飞行模式后事件先到、网络后通，
      未经探活就重试会把请求发进还没就绪的网络里超时（真机复测确认）。
      自动重试有界多次（见 TranslateTab），一次超时不耗尽恢复机会。
   所有 AI 请求都套 withTimeout：超时即释放加载状态、进入明确失败状态，
   不会无限停在「翻译中」（SDK 请求层不支持 AbortSignal，底层请求可能仍在
   后台跑完，但结果会被 reqId 丢弃，不会重复落库）。 */

class RequestTimeoutError extends Error {
  constructor() {
    super("request timeout");
    this.name = "RequestTimeoutError";
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new RequestTimeoutError()),
      ms,
    );
    promise.then(
      (v) => {
        window.clearTimeout(timer);
        resolve(v);
      },
      (e: unknown) => {
        window.clearTimeout(timer);
        reject(e instanceof Error ? e : new Error(String(e)));
      },
    );
  });
}

function isNetworkError(e: unknown): boolean {
  if (e instanceof RequestTimeoutError) return true;
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  return /failed to fetch|load failed|network|offline|timed? ?out|abort|connection/i.test(
    msg,
  );
}

let suspectedOffline = false;
// Proven reachable by a successful probe/request. Overrides a false
// navigator.onLine (some webviews report offline while requests work);
// cleared by an offline event or a network failure.
let provenOnline = false;
const netListeners = new Set<() => void>();
let probeTimer: number | null = null;
let probing = false;

function isReachable(): boolean {
  return (
    provenOnline ||
    ((typeof navigator === "undefined" || navigator.onLine) &&
      !suspectedOffline)
  );
}

function notifyNet() {
  netListeners.forEach((f) => f());
}

function markReachable() {
  const changed = !provenOnline || suspectedOffline;
  provenOnline = true;
  suspectedOffline = false;
  if (probeTimer !== null) {
    window.clearInterval(probeTimer);
    probeTimer = null;
  }
  if (changed) notifyNet();
}

function probeOnce() {
  if (probing || document.hidden) return;
  probing = true;
  withTimeout(api.getSettings({}), 4000)
    .then(() => markReachable())
    .catch(() => {
      /* still unreachable; next probe tick retries */
    })
    .finally(() => {
      probing = false;
    });
}

// Early-warning probe while a request is in flight: if even the lightweight
// getSettings can't get through, we're offline — surface that now instead
// of waiting for the full translation timeout. If it succeeds, the server
// is reachable and the translation is just slow; keep waiting.
function probeAndMarkOffline() {
  if (probing || document.hidden) return;
  probing = true;
  withTimeout(api.getSettings({}), 4000)
    .then(() => markReachable())
    .catch(() => setSuspectedOffline(true))
    .finally(() => {
      probing = false;
    });
}

function setSuspectedOffline(v: boolean) {
  if (!v) {
    if (suspectedOffline) {
      suspectedOffline = false;
      notifyNet();
    }
    return;
  }
  const changed = !suspectedOffline || provenOnline;
  suspectedOffline = true;
  provenOnline = false;
  if (changed) notifyNet();
  probeOnce();
  if (probeTimer === null) {
    probeTimer = window.setInterval(probeOnce, 3000);
  }
}

function useOnline(): boolean {
  const [online, setOnline] = useState<boolean>(isReachable);
  useEffect(() => {
    const sync = () => {
      // Whenever we believe we're offline, verify with a probe: onLine and
      // its events are unreliable in both directions inside a webview.
      if (!isReachable()) probeOnce();
      setOnline(isReachable());
    };
    const onOnline = () => {
      // Do NOT clear suspectedOffline here: on iOS the online event fires
      // before the network is actually usable after airplane mode, and a
      // retry sent into that window hangs until timeout. Probe first;
      // only a successful probe (markReachable) flips us back online and
      // triggers the automatic retry with the original request.
      probeOnce();
      sync();
    };
    const onOffline = () => {
      // The event itself is enough to enter the offline state immediately,
      // even if onLine still reads true; the probe clears it if the network
      // actually works.
      setSuspectedOffline(true);
      sync();
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    netListeners.add(sync);
    const poll = window.setInterval(sync, 2000);
    sync();
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
      netListeners.delete(sync);
      window.clearInterval(poll);
    };
  }, []);
  return online;
}

/* ---------- speech ---------- */

interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getRecognitionCtor(): (new () => Recognition) | null {
  const w = window as unknown as Record<string, unknown>;
  const ctor = (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as
    | (new () => Recognition)
    | undefined;
  return ctor ?? null;
}

interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  /** "no-start": utterance never began (iOS gesture/voice block).
   *  "timeout": began but never ended; force-cleared by the watchdog. */
  onError?: (reason: "no-start" | "timeout") => void;
}

/** System speechSynthesis — fallback only. Inside the Muse in-app
 * browser (WKWebView) it silently never starts, which is why server
 * audio (speak below) is the primary read-aloud path. */
function speakSystem(
  text: string,
  lang: string,
  rate: number,
  voiceName: string,
  callbacks?: SpeakCallbacks | (() => void),
  bcp47Override?: string,
): boolean {
  const cb: SpeakCallbacks =
    typeof callbacks === "function" ? { onEnd: callbacks } : (callbacks ?? {});
  if (!("speechSynthesis" in window) || !text.trim()) {
    cb.onEnd?.();
    return false;
  }
  const synth = window.speechSynthesis;
  const utter = new SpeechSynthesisUtterance(text);
  const targetBcp47 = bcp47Override ?? langBcp47(lang);
  utter.lang = targetBcp47;
  utter.rate = rate;
  // Pick a voice that actually matches the target language. A saved
  // voice from another language (e.g. a Chinese voice for English text)
  // makes iOS silently drop the utterance — that was the stuck
  // "正在朗读" with no sound. No matching voice: leave voice unset and
  // let the system choose from utter.lang.
  const targetPrefix = targetBcp47.split("-")[0]?.toLowerCase() ?? "";
  const voices = synth.getVoices();
  const voice =
    voices.find(
      (v) =>
        v.name === voiceName &&
        v.lang.toLowerCase().startsWith(targetPrefix),
    ) ??
    voices.find((v) => v.lang.toLowerCase() === targetBcp47.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (voice) utter.voice = voice;

  let started = false;
  let settled = false;
  const settle = (fn?: () => void) => {
    if (settled) return;
    settled = true;
    window.clearTimeout(noStartTimer);
    window.clearTimeout(endTimer);
    fn?.();
  };
  // Watchdog 1: if speech never actually starts, fail loudly instead of
  // pretending to read.
  const noStartTimer = window.setTimeout(() => {
    if (!started) {
      try { synth.cancel(); } catch { /* noop */ }
      settle(() => (cb.onError ? cb.onError("no-start") : cb.onEnd?.()));
    }
  }, 2500);
  // Watchdog 2: estimate the longest plausible reading time from the
  // text length; force-clear a hung utterance past that.
  const cjkCount = (text.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) ?? []).length;
  const perCharMs = cjkCount > text.length * 0.3 ? 320 : 110;
  const estimateMs = Math.min(
    120000,
    Math.max(6000, (text.length * perCharMs) / Math.max(0.5, rate) + 3000),
  );
  const endTimer = window.setTimeout(() => {
    try { synth.cancel(); } catch { /* noop */ }
    settle(() => (cb.onError ? cb.onError("timeout") : cb.onEnd?.()));
  }, estimateMs);

  utter.onstart = () => {
    started = true;
    window.clearTimeout(noStartTimer);
    cb.onStart?.();
  };
  utter.onend = () => settle(() => cb.onEnd?.());
  utter.onerror = (e) => {
    // User interruption / our own cancel is an end, not a failure.
    if (e.error === "interrupted" || e.error === "canceled") {
      settle(() => cb.onEnd?.());
    } else if (!started) {
      settle(() => (cb.onError ? cb.onError("no-start") : cb.onEnd?.()));
    } else {
      settle(() => cb.onEnd?.());
    }
  };

  const begin = () => {
    try { synth.resume(); } catch { /* noop */ }
    synth.speak(utter);
  };
  if (synth.speaking || synth.pending) {
    // cancel()+speak() in the same tick can swallow the new utterance
    // on iOS; give the queue a beat to clear.
    synth.cancel();
    window.setTimeout(begin, 80);
  } else {
    begin();
  }
  return true;
}

/* ---------- server-audio read-aloud (primary path) ----------
   speechSynthesis never starts inside the Muse in-app browser, so
   read-aloud renders MP3 on the server (synthesizeSpeech) and plays
   it through one shared <audio> element. The element is unlocked
   inside the tap gesture (silent clip) so the async play() after
   translation+synthesis is allowed. Rendered audio is cached by
   text+language+rate, so 「再听一遍」 replays instantly. System TTS
   remains only as a fallback (unsupported language / server failure
   / playback blocked). */

let speechGen = 0;
let sharedAudio: HTMLAudioElement | null = null;
let audioUnlocked = false;
const speechCache = new Map<string, Promise<string | null>>();

function getSharedAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
  }
  return sharedAudio;
}

const SILENT_WAV =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

/** Unlock audio playback inside a user gesture. Playback-only: unlike
 * the old silent speechSynthesis utterance, this does not seize the
 * microphone/audio session from recognition. */
function primeSpeech() {
  try {
    const audio = getSharedAudio();
    if (!audio.paused) return;
    if (!audioUnlocked) {
      audio.src = SILENT_WAV;
      const p = audio.play();
      if (p) {
        p.then(() => {
          audioUnlocked = true;
          audio.pause();
        }).catch(() => {});
      }
    }
  } catch {
    /* unlocking is best-effort */
  }
}

function fetchSpeechUrl(
  text: string,
  lang: string,
  rate: number,
): Promise<string | null> {
  const speed = Math.min(200, Math.max(50, Math.round(rate * 100)));
  const key = `${lang}|${speed}|${text}`;
  const cached = speechCache.get(key);
  if (cached) return cached;
  const promise = (async (): Promise<string | null> => {
    try {
      const r = await api.synthesizeSpeech({
        text: text.slice(0, 4000),
        lang: lang as Parameters<typeof api.synthesizeSpeech>[0]["lang"],
        speed,
      });
      if (!r.ok || !r.audioBase64) return null;
      const binary = atob(r.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return URL.createObjectURL(
        new Blob([bytes], { type: r.mimeType || "audio/mpeg" }),
      );
    } catch {
      return null;
    }
  })();
  speechCache.set(key, promise);
  // Failed renders are not cached: the next tap retries the server.
  void promise.then((url) => {
    if (!url && speechCache.get(key) === promise) speechCache.delete(key);
  });
  if (speechCache.size > 40) {
    const oldest = speechCache.keys().next().value;
    if (oldest && oldest !== key) {
      const evicted = speechCache.get(oldest);
      speechCache.delete(oldest);
      void evicted?.then((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    }
  }
  return promise;
}

/** Start rendering speech audio ahead of need (e.g. speculative
 * pre-translation) so playback can start the moment it is wanted. */
function prefetchSpeech(text: string, lang: string, rate: number) {
  if (text.trim()) void fetchSpeechUrl(text, lang, rate);
}

function stopPlayback() {
  if (sharedAudio && !sharedAudio.paused) sharedAudio.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function stopSpeaking() {
  speechGen += 1;
  stopPlayback();
}

/** Split read-aloud text into segments so the first segment can start
 * playing while the rest are still synthesizing. Short text stays one
 * segment (synthesis overhead dominates there anyway). */
function splitSpeechSegments(text: string): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= 70) return [trimmed];
  const pieces = trimmed
    .split(/(?<=[。！？.!?…；;])\s*|(?<=[，、,])\s*/)
    .map((x) => x.trim())
    .filter(Boolean);
  const segments: string[] = [];
  let current = "";
  for (const piece of pieces) {
    const limit = segments.length === 0 && !current ? 50 : 80;
    const joined = current
      ? `${current}${/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]$/.test(current) ? "" : " "}${piece}`
      : piece;
    if (current && joined.length > limit) {
      segments.push(current);
      current = piece;
    } else {
      current = joined;
    }
    while (current.length > 90) {
      segments.push(current.slice(0, 90));
      current = current.slice(90);
    }
  }
  if (current) segments.push(current);
  return segments.length > 0 ? segments : [trimmed];
}

function speak(
  text: string,
  lang: string,
  rate: number,
  voiceName: string,
  callbacks?: SpeakCallbacks | (() => void),
  bcp47Override?: string,
): boolean {
  const cb: SpeakCallbacks =
    typeof callbacks === "function" ? { onEnd: callbacks } : (callbacks ?? {});
  if (!text.trim()) {
    cb.onEnd?.();
    return false;
  }
  const gen = ++speechGen;
  stopPlayback();
  let started = false;
  let settled = false;
  const settle = (fn?: () => void) => {
    if (settled) return;
    settled = true;
    window.clearTimeout(noStartTimer);
    fn?.();
  };
  const fail = () =>
    settle(() => (cb.onError ? cb.onError("no-start") : cb.onEnd?.()));
  // Synthesis takes a few seconds; only declare failure if nothing
  // has started well past that.
  const noStartTimer = window.setTimeout(() => {
    if (!started && gen === speechGen) {
      stopPlayback();
      fail();
    }
  }, 30000);

  const fallbackToSystem = () => {
    if (gen !== speechGen || settled) return;
    const ok = speakSystem(text, lang, rate, voiceName, {
      onStart: () => {
        started = true;
        window.clearTimeout(noStartTimer);
        cb.onStart?.();
      },
      onEnd: () => settle(() => cb.onEnd?.()),
      onError: (reason) =>
        settle(() => (cb.onError ? cb.onError(reason) : cb.onEnd?.())),
    }, bcp47Override);
    if (!ok) fail();
  };

  // Segmented playback: synthesize all segments in parallel, start
  // playing the first as soon as it lands, queue the rest behind it.
  const segments = splitSpeechSegments(text);
  for (const segment of segments) prefetchSpeech(segment, lang, rate);
  const playSegment = (index: number) => {
    if (gen !== speechGen || settled) return;
    const segment = segments[index];
    if (segment === undefined) {
      settle(() => cb.onEnd?.());
      return;
    }
    void fetchSpeechUrl(segment, lang, rate).then((url) => {
      if (gen !== speechGen || settled) return;
      if (!url) {
        if (!started) {
          fallbackToSystem();
        } else {
          // Later segment failed: finish the rest with system TTS.
          const rest = segments.slice(index).join(" ");
          const ok = speakSystem(rest, lang, rate, voiceName, {
            onEnd: () => settle(() => cb.onEnd?.()),
            onError: () => settle(() => cb.onEnd?.()),
          }, bcp47Override);
          if (!ok) settle(() => cb.onEnd?.());
        }
        return;
      }
      const audio = getSharedAudio();
      audio.onplaying = () => {
        if (gen !== speechGen) return;
        if (!started) {
          started = true;
          window.clearTimeout(noStartTimer);
          cb.onStart?.();
        }
      };
      audio.onended = () => {
        if (gen === speechGen) playSegment(index + 1);
      };
      audio.onerror = () => {
        if (gen === speechGen && !started) fallbackToSystem();
        else if (gen === speechGen) playSegment(index + 1);
      };
      audio.src = url;
      const p = audio.play();
      if (p) {
        p.catch(() => {
          if (gen === speechGen && !started) fallbackToSystem();
        });
      }
    });
  };
  playSegment(0);
  return true;
}

/* ---------- recording fallback (server transcription) ----------
   Some in-app browsers expose webkitSpeechRecognition but never deliver
   microphone audio to it: it errors "no-speech" within a second or two
   while the user is talking. When that pattern is detected (or system
   recognition is missing entirely) we switch to recording with
   getUserMedia + MediaRecorder and upload the clip to the server
   transcription action, then reuse the same translate/speak chain.
   The choice is remembered per device so later turns go straight to
   the working path. */

const MIC_PERMISSION_MSG =
  "麦克风权限被拒绝。请到 iPhone「设置 → 隐私与安全性 → 麦克风」里允许 Muse 使用麦克风（或「设置 → Muse → 麦克风」打开），然后回来重试。也可以先打字输入。";

const STT_ENGINE_KEY = "stt-engine-v1";
let sttEngineCache: "webkit" | "recorder" | null = null;
function sttEngine(): "webkit" | "recorder" {
  if (sttEngineCache) return sttEngineCache;
  try {
    sttEngineCache =
      window.localStorage.getItem(STT_ENGINE_KEY) === "recorder"
        ? "recorder"
        : "webkit";
  } catch {
    sttEngineCache = "webkit";
  }
  return sttEngineCache;
}
function markWebkitDeaf() {
  sttEngineCache = "recorder";
  try {
    window.localStorage.setItem(STT_ENGINE_KEY, "recorder");
  } catch {
    /* preference is best-effort */
  }
}

function recorderSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== "undefined"
  );
}

interface RecordingResult {
  blob: Blob;
  mimeType: string;
  durationMs: number;
  /** Highest real input level seen (0..1); near 0 means no audio arrived. */
  peak: number;
}

interface RecorderSession {
  stop: () => Promise<RecordingResult>;
  cancel: () => void;
  startedAt: number;
  speechSeen: () => boolean;
  lastVoiceAt: () => number;
  peak: () => number;
}

/**
 * Start recording. onLevel receives the real microphone level (0..1)
 * and a rolling 24-bar history, throttled to ~11fps, so the user can
 * see whether their voice is actually arriving.
 */
async function startRecorder(
  onLevel: (level: number, bars: number[]) => void,
): Promise<RecorderSession> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      channelCount: 1,
      // Speech needs no more; smaller clips upload and transcribe faster.
      sampleRate: { ideal: 16000 },
    },
  });
  const mimeType = [
    "audio/mp4",
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
  ].find((m) => {
    try {
      return MediaRecorder.isTypeSupported(m);
    } catch {
      return false;
    }
  });
  const recorder = new MediaRecorder(
    stream,
    mimeType ? { mimeType, audioBitsPerSecond: 32000 } : undefined,
  );
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const startedAt = Date.now();
  let peak = 0;
  let lastVoice = 0;
  let audioCtx: AudioContext | null = null;
  let raf = 0;
  let stopped = false;
  const bars: number[] = Array.from({ length: 24 }, () => 0.08);
  try {
    audioCtx = new AudioContext();
    void audioCtx.resume().catch(() => {});
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let lastPaint = 0;
    const tick = (now: number) => {
      if (stopped) return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = ((data[i] ?? 128) - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      const level = Math.min(1, rms * 4);
      if (level > peak) peak = level;
      if (level > 0.045) lastVoice = Date.now();
      if (now - lastPaint >= 90) {
        lastPaint = now;
        bars.push(Math.max(0.08, level));
        bars.shift();
        onLevel(level, [...bars]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  } catch {
    /* level meter is best-effort; recording continues without it */
  }

  recorder.start(250);
  const cleanup = () => {
    stopped = true;
    cancelAnimationFrame(raf);
    stream.getTracks().forEach((t) => t.stop());
    void audioCtx?.close().catch(() => {});
  };
  return {
    startedAt,
    speechSeen: () => lastVoice > 0,
    lastVoiceAt: () => lastVoice,
    peak: () => peak,
    cancel: () => {
      try {
        if (recorder.state !== "inactive") recorder.stop();
      } catch {
        /* already stopped */
      }
      cleanup();
    },
    stop: () =>
      new Promise<RecordingResult>((resolve) => {
        const finish = () => {
          cleanup();
          resolve({
            blob: new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/mp4" }),
            mimeType: recorder.mimeType || mimeType || "audio/mp4",
            durationMs: Date.now() - startedAt,
            peak,
          });
        };
        if (recorder.state === "inactive") {
          finish();
          return;
        }
        recorder.onstop = finish;
        try {
          recorder.stop();
        } catch {
          finish();
        }
      }),
  };
}

async function transcribeRecording(
  rec: RecordingResult,
  hintLangs: Lang[] = [],
): Promise<{ text: string; language: string }> {
  const buf = await rec.blob.arrayBuffer();
  const r = await api.transcribeAudio({
    audioBase64: bytesToBase64(new Uint8Array(buf)),
    mimeType: rec.mimeType,
    hintLangs,
  });
  if (!r.ok) {
    throw new Error(r.error || "服务端转写不可用");
  }
  return { text: r.text.trim(), language: r.language };
}

function isMicPermissionError(e: unknown): boolean {
  return (
    e instanceof DOMException &&
    (e.name === "NotAllowedError" || e.name === "SecurityError")
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

async function shareText(text: string): Promise<"shared" | "copied" | "failed"> {
  const nav = navigator as Navigator & {
    share?: (data: { text: string }) => Promise<void>;
  };
  if (nav.share) {
    try {
      await nav.share({ text });
      return "shared";
    } catch {
      /* user cancelled or unsupported: fall through to copy */
    }
  }
  return (await copyText(text)) ? "copied" : "failed";
}

function useSpeechToText(onFinal: (chunk: string) => void) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [levels, setLevels] = useState<number[] | null>(null);
  const [recording, setRecording] = useState(false);
  const recRef = useRef<Recognition | null>(null);
  const recorderRef = useRef<RecorderSession | null>(null);
  const wantRef = useRef(false);
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;
  const restartRef = useRef<{ count: number; windowStart: number }>({ count: 0, windowStart: 0 });
  const restartTimerRef = useRef<number | null>(null);
  const deafStrikesRef = useRef(0);
  const sessionStartRef = useRef(0);
  const gotResultRef = useRef(false);
  const hintLangRef = useRef<Lang | null>(null);
  const supported =
    typeof window !== "undefined" &&
    (getRecognitionCtor() !== null || recorderSupported());

  const clearRestartTimer = () => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  const detachWebkit = () => {
    clearRestartTimer();
    const rec = recRef.current;
    recRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try { rec.stop(); } catch { /* already stopped */ }
    }
  };

  const startRecording = useCallback(async () => {
    setError(null);
    setInterim("正在录音，说完点停止…");
    try {
      const session = await startRecorder((_level, bars) => setLevels(bars));
      if (!wantRef.current) {
        session.cancel();
        return;
      }
      recorderRef.current = session;
      setRecording(true);
      setListening(true);
    } catch (e) {
      wantRef.current = false;
      setListening(false);
      setRecording(false);
      setInterim("");
      setError(
        isMicPermissionError(e)
          ? MIC_PERMISSION_MSG
          : "无法打开麦克风录音，请检查权限后重试，或直接打字输入。",
      );
    }
  }, []);

  const finishRecording = useCallback(async () => {
    const session = recorderRef.current;
    recorderRef.current = null;
    setRecording(false);
    setLevels(null);
    if (!session) {
      setListening(false);
      setInterim("");
      return;
    }
    const rec = await session.stop();
    if (rec.durationMs < 400 || rec.peak < 0.02) {
      setListening(false);
      setInterim("");
      setError(
        "录音里几乎没有声音（电平没动）。请确认麦克风没被遮挡、权限已允许，再靠近一点说话重试；也可以打字输入。",
      );
      return;
    }
    setInterim("正在识别录音…");
    try {
      const { text } = await transcribeRecording(
        rec,
        hintLangRef.current ? [hintLangRef.current] : [],
      );
      setListening(false);
      setInterim("");
      if (text) {
        onFinalRef.current(text);
      } else {
        setError("没听清这段录音，请再说一次，或打字输入。");
      }
    } catch {
      setListening(false);
      setInterim("");
      setError("录音转写暂时不可用（服务端识别失败）。请稍后再试，或先打字输入。");
    }
  }, []);

  const stop = useCallback(() => {
    wantRef.current = false;
    detachWebkit();
    if (recorderRef.current) {
      void finishRecording();
      return;
    }
    setListening(false);
    setInterim("");
    setLevels(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishRecording]);

  const start = useCallback(
    (lang: Lang) => {
      hintLangRef.current = lang;
      stopSpeaking();
      setError(null);
      setInterim("");
      setLevels(null);
      wantRef.current = true;
      deafStrikesRef.current = 0;
      gotResultRef.current = false;
      sessionStartRef.current = Date.now();
      const Ctor = getRecognitionCtor();
      if (!Ctor || sttEngine() === "recorder") {
        if (recorderSupported()) {
          void startRecording();
        } else {
          wantRef.current = false;
          setError("当前浏览器不支持语音识别和录音，请直接打字输入。");
        }
        return;
      }
      detachWebkit();
      restartRef.current = { count: 0, windowStart: Date.now() };

      const launch = () => {
        if (!wantRef.current) return;
        const rec = new Ctor();
        rec.lang = langBcp47(lang);
        // Segmented recognition: iOS hangs/ignores continuous=true, so
        // each segment is one run and onend splices the next segment.
        rec.continuous = false;
        rec.interimResults = true;
        const segmentStart = Date.now();
        let segmentGotResult = false;
        rec.onresult = (e) => {
          if (recRef.current !== rec) return;
          segmentGotResult = true;
          gotResultRef.current = true;
          deafStrikesRef.current = 0;
          restartRef.current = { count: 0, windowStart: Date.now() };
          let partial = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const result = e.results[i];
            if (!result) continue;
            const transcript = simplifyIfZh(result[0].transcript, lang);
            if (result.isFinal) {
              if (transcript.trim()) onFinalRef.current(transcript.trim());
            } else {
              partial += transcript;
            }
          }
          setInterim(partial);
        };
        rec.onerror = (e) => {
          if (recRef.current !== rec) return;
          if (e.error === "not-allowed" || e.error === "service-not-allowed") {
            wantRef.current = false;
            detachWebkit();
            setListening(false);
            setInterim("");
            setError(MIC_PERMISSION_MSG);
          }
          // no-speech / aborted / network: handled in onend. Never show
          // "没有听到声音" after 1-2 seconds — give the user real time,
          // and if the engine keeps reporting no-speech, switch to the
          // recording path instead of blaming the user's distance.
        };
        rec.onend = () => {
          if (recRef.current !== rec) return;
          recRef.current = null;
          if (!wantRef.current) return;
          const segmentMs = Date.now() - segmentStart;
          if (!segmentGotResult && segmentMs < 4000) {
            deafStrikesRef.current += 1;
          }
          const totalMs = Date.now() - sessionStartRef.current;
          const deaf =
            !gotResultRef.current &&
            (deafStrikesRef.current >= 3 || totalMs > 15000);
          if (deaf && recorderSupported()) {
            // System recognition is receiving no audio on this device.
            markWebkitDeaf();
            setInterim("系统识别没收到声音，已切换录音识别，请继续说…");
            void startRecording();
            return;
          }
          if (!gotResultRef.current && totalMs > 30000) {
            wantRef.current = false;
            setListening(false);
            setInterim("");
            setError("等了 30 秒还没听到声音。请确认麦克风权限已允许、靠近麦克风再试，或打字输入。");
            return;
          }
          const now = Date.now();
          if (now - restartRef.current.windowStart > 10000) {
            restartRef.current = { count: 0, windowStart: now };
          }
          restartRef.current.count += 1;
          if (restartRef.current.count > 20) {
            wantRef.current = false;
            setListening(false);
            setInterim("");
            setError("语音识别反复中断，已自动停止以释放麦克风。请检查网络与麦克风权限后重试。");
            return;
          }
          clearRestartTimer();
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            launch();
          }, 250);
        };
        recRef.current = rec;
        try {
          rec.start();
          setListening(true);
        } catch {
          recRef.current = null;
          if (recorderSupported()) {
            markWebkitDeaf();
            void startRecording();
          } else {
            wantRef.current = false;
            setError("语音识别启动失败，请重试，或打字输入。");
          }
        }
      };
      launch();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [startRecording],
  );

  // Release the mic when the page is backgrounded or unmounted: a kept-alive
  // tab must never hold a hot microphone in the background.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        wantRef.current = false;
        detachWebkit();
        recorderRef.current?.cancel();
        recorderRef.current = null;
        setListening(false);
        setRecording(false);
        setInterim("");
        setLevels(null);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      wantRef.current = false;
      detachWebkit();
      recorderRef.current?.cancel();
      recorderRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { supported, listening, interim, error, levels, recording, start, stop };
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- small UI pieces ---------- */

function IconButton({
  label,
  onClick,
  children,
  active,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`press inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
        active
          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
          : "text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
      }`}
    >
      {children}
    </button>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <IconButton
      label={label}
      onClick={() => {
        void copyText(text).then((ok) => {
          if (ok) {
            setDone(true);
            window.setTimeout(() => setDone(false), 1500);
          }
        });
      }}
    >
      {done ? <Check size={18} /> : <Copy size={18} />}
    </IconButton>
  );
}

function ToolbarButton({
  label,
  onClick,
  children,
  active,
  disabled,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`press inline-flex items-center gap-1.5 rounded-full border border-transparent px-3.5 py-2 text-sm font-medium disabled:opacity-50 ${
        active
          ? "chip-selected font-semibold"
          : "bg-[var(--surface-alt)] text-[var(--accent)]"
      }`}
    >
      {children}
      {label}
    </button>
  );
}

function CopyPill({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <ToolbarButton
      label={done ? "已复制" : label}
      onClick={() => {
        void copyText(text).then((ok) => {
          if (ok) {
            setDone(true);
            window.setTimeout(() => setDone(false), 1500);
          }
        });
      }}
    >
      {done ? <Check size={16} /> : <Copy size={16} />}
    </ToolbarButton>
  );
}

function SharePill({ text, label }: { text: string; label: string }) {
  const [note, setNote] = useState<string | null>(null);
  return (
    <ToolbarButton
      label={note ?? label}
      onClick={() => {
        void shareText(text).then((r) => {
          if (r === "copied") {
            setNote("已复制");
            window.setTimeout(() => setNote(null), 1500);
          }
        });
      }}
    >
      <Share2 size={16} />
    </ToolbarButton>
  );
}

function ChipRow<T extends string>({
  label,
  options,
  value,
  onChange,
  wrap,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  wrap?: boolean;
}) {
  return (
    <div className={`flex gap-2 ${wrap ? "items-start" : "items-center"}`}>
      <span
        className={`w-9 shrink-0 text-sm font-medium text-[var(--dim)] ${wrap ? "pt-2" : ""}`}
      >
        {label}
      </span>
      <div
        className={
          wrap
            ? "flex min-w-0 flex-1 flex-wrap gap-1.5"
            : "no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto"
        }
        role="group"
        aria-label={label}
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`press shrink-0 rounded-full px-3.5 py-2 text-sm transition-colors ${
              value === o.value
                ? "chip-selected font-semibold"
                : "card text-[var(--dim)]"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Language picker: 113 languages are unusable in a native <select>, so
 * this opens a searchable bottom sheet grouped by region （常用 first).
 * Search matches the Chinese name, the native name and the code.
 */
function LangSelect({
  label,
  value,
  onChange,
  includeAuto,
  autoLabel = "自动检测",
  compact,
}: {
  label: string;
  value: Lang | "auto";
  onChange: (v: Lang | "auto") => void;
  includeAuto?: boolean;
  autoLabel?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      const t = setTimeout(() => searchRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [open ]);

  const q = query.trim().toLowerCase();
  const matches = (l: (typeof LANGUAGES)[number]) =>
    !q ||
    l.label.includes(q) ||
    l.native.toLowerCase().includes(q) ||
    l.code.toLowerCase() === q;
  const showAuto = includeAuto && (!q || autoLabel.includes(q));

  const pick = (v: Lang | "auto") => {
    onChange(v);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={
          compact
            ? "press inline-flex items-center gap-1 rounded-full bg-[var(--surface)] px-3.5 py-2 text-sm border border-[var(--border)]"
            : "press min-w-0 flex-1 truncate rounded-2xl bg-[var(--surface-alt)] px-4 py-3 text-center text-base font-semibold text-[var(--text)] border border-[var(--border)]"
        }
      >
        {value === "auto" ? autoLabel : langLabel(value)}
        <span aria-hidden className="text-[var(--dim)]">▾</span>
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          onClick={() => setOpen(false)}
        >
          <div
            className="flex max-h-[86dvh] w-full max-w-lg flex-col rounded-t-[28px] bg-[var(--surface)] pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pb-2 pt-4">
              <h2 className="text-lg font-bold">{label}</h2>
              <IconButton label="关闭语言选择" onClick={() => setOpen(false)}>
                <X size={20} />
              </IconButton>
            </div>
            <div className="px-5 pb-3">
              <div className="flex items-center gap-2 rounded-full bg-[var(--surface-alt)] px-4 border border-[var(--border)]">
                <Search size={17} className="shrink-0 text-[var(--dim)]" />
                <input
                  ref={searchRef}
                  aria-label="搜索语言"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`搜索 ${LANGUAGES.length} 种语言，如：法语 / Français`}
                  className="w-full bg-transparent py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
                />
                {query && (
                  <IconButton label="清除搜索" onClick={() => setQuery("")}>
                    <X size={16} />
                  </IconButton>
                )}
              </div>
            </div>
            <div className="overflow-y-auto px-2 pb-4">
              {showAuto && (
                <button
                  type="button"
                  onClick={() => pick("auto")}
                  className="press flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left"
                >
                  <span className="text-base font-medium">{autoLabel}</span>
                  {value === "auto" && (
                    <Check size={18} className="text-[var(--accent)]" />
                  )}
                </button>
              )}
              {LANG_REGIONS.map((region) => {
                const items = LANGUAGES.filter(
                  (l) => l.region === region && matches(l),
                );
                if (items.length === 0) return null;
                return (
                  <div key={region}>
                    <p className="px-4 pb-1 pt-3 text-[13px] font-semibold tracking-[0.04em] text-[var(--dim)]">
                      {region}
                    </p>
                    {items.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        aria-pressed={value === l.code}
                        onClick={() => pick(l.code)}
                        className={`press flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left ${
                          value === l.code ? "bg-[var(--accent-soft)]" : ""
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="text-base font-medium">{l.label}</span>
                          <span className="ml-2 text-sm text-[var(--dim)]">
                            {l.native}
                          </span>
                        </span>
                        {value === l.code && (
                          <Check size={18} className="shrink-0 text-[var(--accent)]" />
                        )}
                      </button>
                    ))}
                  </div>
                );
              })}
              {!showAuto &&
                LANGUAGES.every((l) => !matches(l)) && (
                  <p className="px-4 py-8 text-center text-sm text-[var(--dim)]">
                    没有找到「{query}」，换个名称试试。
                  </p>
                )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2.5 mt-8 px-1 text-[13px] font-semibold tracking-[0.04em] text-[var(--dim)]">
      {children}
    </h2>
  );
}

function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <header className="mb-4 px-1 pt-1">
      <h1 className="text-[27px] font-bold leading-tight tracking-tight">
        {title}
      </h1>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{subtitle}</p>
    </header>
  );
}

/**
 * Live microphone level bars. Driven only by the real input level from
 * the active recorder session (passed in as `levels`); this component
 * never opens its own getUserMedia stream — a second microphone stream
 * alongside system speech recognition can starve it of audio on iOS.
 * Without real levels it shows an explicit listening state, never
 * simulated bars.
 */
function Waveform({
  active,
  levels,
  tone = "accent",
}: {
  active: boolean;
  levels?: number[] | null;
  tone?: "accent" | "light" | "warm";
}) {
  if (!active) return null;
  if (!levels) {
    return (
      <div
        className={`flex h-9 items-center justify-center gap-2 text-sm font-medium ${
          tone === "light"
            ? "text-white"
            : tone === "warm"
              ? "text-[var(--warm)]"
              : "text-[var(--accent)]"
        }`}
        aria-live="polite"
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-current" />
        正在听…
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex h-9 items-center justify-center gap-[3px]"
    >
      {levels.map((v, i) => (
        <span
          key={i}
          className={`wave-bar w-[3px] rounded-full ${
            tone === "light"
              ? "bg-white/90"
              : tone === "warm"
                ? "bg-[var(--warm)]"
                : "bg-[var(--accent-bright)]"
          }`}
          style={{ height: `${Math.round(6 + v * 28)}px` }}
        />
      ))}
    </div>
  );
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* ---------- word lookup (AI 学习） ---------- */

type WordResult = ApiResponse<typeof api, "lookupWord">;

function WordCard({
  result,
  settings,
  onRefresh,
  refreshing,
}: {
  result: WordResult;
  settings: AppSettings;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const snapshot = JSON.stringify({
    sourceType: result.sourceType,
    phonetic: result.phonetic,
    dictionary: result.dictionary
      ? {
          ...result.dictionary,
          definitions: result.dictionary.definitions.slice(0, 4).map((d) => ({
            partOfSpeech: d.partOfSpeech,
            definition: d.definition.slice(0, 300),
            example: d.example.slice(0, 200),
          })),
        }
      : null,
    ai: {
      definitionsZh: result.ai.definitionsZh.slice(0, 3),
      context: result.ai.context.slice(0, 300),
      usage: result.ai.usage.slice(0, 300),
      examples: result.ai.examples.slice(0, 2),
      synonyms: result.ai.synonyms.slice(0, 6),
      antonyms: result.ai.antonyms.slice(0, 6),
    },
  });
  const add = useMutation({
    mutationFn: () =>
      api.addVocab({
        word: result.word,
        lang: isLang(result.lang) ? result.lang : "en",
        phonetic: result.phonetic,
        meaning: result.ai.definitionsZh.join("；").slice(0, 500),
        example: (result.ai.examples[0]?.sentence ?? "").slice(0, 500),
        sourceType: result.sourceType,
        sourceLabel:
          result.sourceType === "dictionary"
            ? "词典释义 · Wiktionary（CC BY-SA）+ AI 中文解释"
            : "AI 解析 · 由 AI 生成",
        sourceUrl: result.dictionary?.sourceUrl ?? "",
        analysisSnapshot: snapshot,
      }),
    onSuccess: () => {
      setSaved(true);
      void queryClient.invalidateQueries({ queryKey: ["vocab"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-2xl font-semibold">{result.word}</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            {result.phonetic && <span>{result.phonetic} </span>}
            {result.partOfSpeech && <span>{result.partOfSpeech}</span>}
          </p>
          <p className="mt-1.5 inline-flex rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
            {result.sourceType === "dictionary"
              ? "词典 + AI 中文解释"
              : "AI 解析 · 由 AI 生成"}
            {result.cached ? " · 已缓存" : ""}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div className="flex items-center gap-1">
            <button type="button" aria-label="朗读单词" onClick={() => speak(result.word, result.lang, settings.speechRate, settings.voiceName)} className="press inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--accent)]">
              <Volume2 size={14} /> 朗读
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" disabled={refreshing} onClick={onRefresh} className="press inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--dim)] disabled:opacity-50">
              <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} /> 刷新解析
            </button>
            <button type="button" disabled={add.isPending || saved} onClick={() => add.mutate()} className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-medium text-[var(--accent)] disabled:opacity-60">
              {saved ? "已在生词本" : "加入生词本"}
            </button>
          </div>
        </div>
      </div>

      {result.dictionary && (
        <section aria-label="词典释义" className="mt-4">
          <h3 className="text-sm font-semibold">
            {result.dictionary.sourceLabel}{" "}
            <a href={result.dictionary.sourceUrl} target="_blank" rel="noreferrer" className="font-medium text-[var(--accent)] underline underline-offset-2">
              来源
            </a>
          </h3>
          <ul className="mt-2 space-y-2">
            {result.dictionary.definitions.map((d, i) => (
              <li key={i} className="text-[15px] leading-relaxed">
                {d.partOfSpeech && <span className="mr-1.5 text-sm italic text-[var(--dim)]">{d.partOfSpeech}</span>}
                {d.definition}
                {d.example && <span className="block text-sm text-[var(--dim)]">“{d.example}”</span>}
              </li>
            ))}
          </ul>
          {(result.dictionary.synonyms.length > 0 || result.dictionary.antonyms.length > 0) && (
            <p className="mt-2 text-sm text-[var(--dim)]">
              {result.dictionary.synonyms.length > 0 && <>同义词：{result.dictionary.synonyms.join("、")} </>}
              {result.dictionary.antonyms.length > 0 && <>反义词：{result.dictionary.antonyms.join("、")}</>}
            </p>
          )}
        </section>
      )}

      <section aria-label="AI 中文解释" className="mt-4 border-t border-[var(--border)] pt-3">
        <h3 className="text-sm font-semibold">AI 中文解释 · 由 AI 生成</h3>
        <ul className="mt-2 list-inside list-disc text-base leading-relaxed">
          {result.ai.definitionsZh.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        {result.ai.context && (
          <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]"><span className="font-medium text-[var(--text)]">语境：</span>{result.ai.context}</p>
        )}
        {result.ai.usage && (
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]"><span className="font-medium text-[var(--text)]">使用场景：</span>{result.ai.usage}</p>
        )}
        {result.ai.examples.length > 0 && (
          <div className="mt-3 space-y-2">
            {result.ai.examples.map((ex) => (
              <div key={ex.sentence} className="flex items-start gap-1">
                <div className="min-w-0 flex-1">
                  <p className="text-base">{ex.sentence}</p>
                  <p className="text-sm text-[var(--dim)]">{ex.translation}</p>
                </div>
                <IconButton label="朗读例句" onClick={() => speak(ex.sentence, result.lang, settings.speechRate, settings.voiceName)}>
                  <Volume2 size={16} />
                </IconButton>
              </div>
            ))}
          </div>
        )}
        {!result.dictionary && (result.ai.synonyms.length > 0 || result.ai.antonyms.length > 0) && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            {result.ai.synonyms.length > 0 && <>同义词：{result.ai.synonyms.join("、")} </>}
            {result.ai.antonyms.length > 0 && <>反义词：{result.ai.antonyms.join("、")}</>}
          </p>
        )}
      </section>
      <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
        发音为服务端合成语音，非词典音频。{result.sourceType === "ai" ? "词典未命中或不可用，本卡为 AI 解析。" : "英文释义来自词典，中文解释由 AI 生成，两者来源分开标注。"}
      </p>
    </div>
  );
}

function WordLookup({ settings }: { settings: AppSettings }) {
  const [word, setWord] = useState("");
  const [error, setError] = useState<string | null>(null);
  const lookup = useMutation({
    mutationFn: (args: { word: string; refresh: boolean }) => {
      if (!isReachable()) {
        probeOnce();
        return Promise.reject(new Error("offline"));
      }
      return withTimeout(api.lookupWord(args), 30000);
    },
    onError: (e) => {
      if (isNetworkError(e)) {
        setSuspectedOffline(true);
        setError("当前离线或网络超时，查词需要网络。恢复联网后点重试。");
      } else {
        setError("查词失败，服务暂时不可用，请稍后重试。");
      }
    },
    onSuccess: () => {
      markReachable();
      setError(null);
    },
  });
  const submit = (refresh = false) => {
    if (lookup.isPending) return;
    const w = (refresh ? lookup.data?.word : word)?.trim() ?? "";
    if (!w) {
      setError("先输入要查的单词。");
      return;
    }
    lookup.mutate({ word: w, refresh });
  };
  return (
    <div>
      <div className="flex items-center gap-2">
        <div className="card flex flex-1 items-center gap-2 rounded-full px-4">
          <Search size={17} className="shrink-0 text-[var(--dim)]" />
          <input
            {...FIELDS.lookupWord.word}
            aria-label="输入要查的单词"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
            }}
            placeholder="查单词：词典释义 + AI 中文解释…"
            className="w-full bg-transparent py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
          />
        </div>
        <button
          type="button"
          disabled={lookup.isPending}
          onClick={() => submit()}
          className="press btn-primary shrink-0 rounded-full px-5 py-2.5 font-semibold text-white disabled:opacity-50"
        >
          {lookup.isPending ? <Loader2 size={18} className="animate-spin" /> : "查词"}
        </button>
      </div>
      {error && (
        <p className="mt-2 flex items-center gap-2 text-sm text-[var(--warm)]" role="alert">
          {error}
          {word.trim() && (
            <button type="button" onClick={() => submit()} className="press inline-flex items-center gap-1 font-medium text-[var(--accent)]">
              <RefreshCw size={14} /> 重试
            </button>
          )}
        </p>
      )}
      {lookup.data && (
        <div className="mt-3">
          <WordCard result={lookup.data} settings={settings} onRefresh={() => submit(true)} refreshing={lookup.isPending} />
        </div>
      )}
    </div>
  );
}

/* ---------- text translation tab ---------- */

interface TranslateResult {
  translation: string;
  sentences: { source: string; translation: string }[];
  fromLang: Lang;
  toLang: Lang;
  source: string;
  versionLabel: string;
  scene: Scene;
  style: Style;
}

interface TranslationVersion {
  source: string;
  translation: string;
  label: string;
  scene: Scene;
  style: Style;
}

const MAX_AUTO_RETRIES = 4;


/* ---------- translation quality feedback （阶段 B-2) ----------
   One rating per exact translation: re-rating updates the same record
   server-side (feedback_id stable, updated_at moves), never duplicates.
   Stored in this app's Muse-hosted database with the text snapshot, so it
   works even when history auto-save is off; listed/deletable/exportable
   from 我的 → 翻译质量反馈 / 隐私与数据. */

type QualityRating = "accurate" | "inaccurate" | "unnatural" | "term_error";
const QUALITY_RATINGS: { value: QualityRating; label: string }[] = [
  { value: "accurate", label: "准确" },
  { value: "inaccurate", label: "不准确" },
  { value: "unnatural", label: "语气不自然" },
  { value: "term_error", label: "专业词汇错误" },
];
function qualityRatingLabel(rating: string): string {
  return QUALITY_RATINGS.find((r) => r.value === rating)?.label ?? rating;
}

function QualityFeedbackBar({
  sourceText,
  translatedText,
  fromLang,
  toLang,
  scene,
  style,
  translationId,
}: {
  sourceText: string;
  translatedText: string;
  fromLang: Lang;
  toLang: Lang;
  scene: Scene;
  style: Style;
  translationId: number | null;
}) {
  const queryClient = useQueryClient();
  const online = useOnline();
  const [selected, setSelected] = useState<QualityRating | null>(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncedId, setSyncedId] = useState<number | null>(null);

  const existing = useQuery({
    queryKey: [
      "quality-feedback",
      sourceText,
      translatedText,
      fromLang,
      toLang,
      scene,
      style,
    ],
    queryFn: () =>
      api.getQualityFeedback({
        sourceText,
        translatedText,
        fromLang,
        toLang,
        scene,
        style,
      }),
  });
  const feedback = existing.data?.feedback ?? null;

  // Prefill from the saved rating once it loads (component remounts per
  // translation via key, so this never overwrites typing on another text).
  useEffect(() => {
    if (feedback && syncedId !== feedback.feedbackId) {
      setSyncedId(feedback.feedbackId);
      setSelected(feedback.rating);
      setNote(feedback.note);
    }
  }, [feedback, syncedId]);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["quality-feedback"] });
    void queryClient.invalidateQueries({ queryKey: ["quality-feedback-list"] });
    void queryClient.invalidateQueries({ queryKey: ["stats"] });
    void queryClient.invalidateQueries({ queryKey: ["data-summary"] });
  };

  const submit = useMutation({
    mutationFn: (rating: QualityRating) => {
      if (!isReachable()) {
        probeOnce();
        return Promise.reject(new Error("offline"));
      }
      return withTimeout(
        api.submitQualityFeedback({
          translationId,
          sourceText,
          translatedText,
          fromLang,
          toLang,
          scene,
          style,
          rating,
          note: note.trim(),
        }),
        20000,
      );
    },
    onSuccess: (r) => {
      markReachable();
      setError(null);
      setMsg(
        r.created
          ? "评价已保存，谢谢反馈。"
          : "评价已更新，同一条译文只保留一条记录。",
      );
      invalidate();
    },
    onError: (e) => {
      if (e instanceof Error && e.message === "offline") {
        // Known offline before sending: nothing left the device.
        setError("当前离线，评价尚未提交。恢复联网后请再点一次。");
      } else if (isNetworkError(e) || e instanceof RequestTimeoutError) {
        // The request was sent but no response came back: the server may
        // or may not have saved it. Say so honestly instead of claiming
        // "not submitted"; re-submitting updates the same record (dedupe
        // key), so it can never create a duplicate.
        setSuspectedOffline(true);
        setError(
          "网络异常，未能确认评价是否提交成功。恢复联网后请再点一次，重复提交只会更新同一条记录，不会重复。",
        );
      } else {
        setError("评价提交失败，服务暂时不可用，请稍后重试。");
      }
      setMsg(null);
    },
  });

  const remove = useMutation({
    mutationFn: (feedbackId: number) =>
      api.deleteQualityFeedback({ feedbackId }),
    onSuccess: () => {
      setSelected(null);
      setNote("");
      setSyncedId(null);
      setError(null);
      setMsg("已撤销这条评价。");
      invalidate();
    },
    onError: () => setError("撤销失败，请检查网络后重试。"),
  });

  return (
    <div className="mt-4 border-t border-[var(--border)] pt-3.5">
      <p className="text-sm font-medium">
        这条译文怎么样？
        {feedback && (
          <span className="ml-2 font-normal text-[var(--dim)]">
            已评价「{qualityRatingLabel(feedback.rating)}」，可修改
          </span>
        )}
      </p>
      <div
        className="mt-2 flex flex-wrap gap-1.5"
        role="group"
        aria-label="翻译质量评价"
      >
        {QUALITY_RATINGS.map((r) => (
          <button
            key={r.value}
            type="button"
            aria-pressed={selected === r.value}
            onClick={() => {
              setSelected(r.value);
              setMsg(null);
              setError(null);
            }}
            className={`press rounded-full px-3.5 py-2 text-sm ${
              selected === r.value
                ? "chip-selected font-semibold"
                : "bg-[var(--surface)]/70 text-[var(--dim)]"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      {selected && (
        <div className="fade-swap mt-2.5">
          <input
            {...FIELDS.submitQualityFeedback.note}
            aria-label="评价补充说明（可选）"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="补充说明（可选）：哪里翻得不好？"
            className="w-full rounded-xl bg-[var(--surface)]/70 px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
          />
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              disabled={submit.isPending}
              onClick={() => submit.mutate(selected)}
              className="press rounded-full btn-primary px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {submit.isPending
                ? "提交中…"
                : feedback
                  ? "更新评价"
                  : "提交评价"}
            </button>
            {feedback && (
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => remove.mutate(feedback.feedbackId)}
                className="press rounded-full bg-[var(--surface)]/70 px-4 py-2 text-sm text-[var(--warm)] disabled:opacity-50"
              >
                {remove.isPending ? "撤销中…" : "撤销评价"}
              </button>
            )}
            {!online && (
              <span className="text-xs text-[var(--warm)]">
                当前离线，联网后才能提交
              </span>
            )}
          </div>
        </div>
      )}
      {msg && (
        <p className="mt-2 text-sm text-[var(--accent)]" role="status">
          {msg}
        </p>
      )}
      {error && (
        <p className="mt-2 text-sm text-[var(--warm)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function TranslateTab({
  input,
  setInput,
  settings,
  active,
}: {
  input: string;
  setInput: (v: string) => void;
  settings: AppSettings;
  active: boolean;
}) {
  const [from, setFrom] = useState<Lang | "auto">("auto");
  const [to, setTo] = useState<Lang | "auto">("auto");
  const [style, setStyle] = useState<Style>("natural");
  const [scene, setScene] = useState<Scene>("daily");
  const [sentenceMode, setSentenceMode] = useState(false);
  const [result, setResult] = useState<TranslateResult | null>(null);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enhanceMode, setEnhanceMode] = useState<
    "polish" | "correct" | "idiomatic" | null
  >(null);
  const [retry, setRetry] = useState(0);
  const [retryNote, setRetryNote] = useState<string | null>(null);
  const [versions, setVersions] = useState<TranslationVersion[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);
  const [favId, setFavId] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [favorited, setFavorited] = useState(false);
  const [clipMsg, setClipMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pasting, setPasting] = useState(false);
  const [favSentences, setFavSentences] = useState<ReadonlySet<number>>(new Set());
  const [sentenceIds, setSentenceIds] = useState<ReadonlyMap<number, number>>(new Map());
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const online = useOnline();
  const reqRef = useRef(0);
  // In-flight logical request: identical triggers (recovery + auto-retry
  // effect + manual retry) dedupe against this instead of double-sending.
  const inFlightRef = useRef<{ key: string; id: number } | null>(null);
  const failedKeyRef = useRef("");
  // Bounded automatic retries per exact request (text + languages + style
  // + scene + sentence mode). One timeout while the network is still
  // warming up must not exhaust recovery — the previous one-shot budget
  // did exactly that on a real iPhone: auto-retry timed out, probe later
  // proved reachability, but no further retry was ever sent. Manual retry
  // and any input/parameter change reset the count.
  const autoAttemptsRef = useRef<{ key: string; count: number }>({
    key: "",
    count: 0,
  });
  // Manual 重试 forces one dispatch even if we still believe we're offline
  // (stale suspectedOffline must not block the user's explicit retry).
  const manualForceRef = useRef(false);
  const prevOnlineRef = useRef(online);
  const savedKeyRef = useRef("");
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: (args: {
      sourceText: string;
      translatedText: string;
      fromLang: string;
      toLang: string;
      kind: "text" | "voice" | "photo";
    }) => api.saveTranslation(args),
    onSuccess: (r) => {
      setSavedId(r.id);
      void queryClient.invalidateQueries({ queryKey: ["history"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
  const saveRef = useRef(save.mutate);
  saveRef.current = save.mutate;

  const enhance = useMutation({
    mutationFn: (args: { text: string; mode: "polish" | "correct" | "idiomatic" }) => {
      if (!isReachable()) {
        probeOnce();
        return Promise.reject(new Error("offline"));
      }
      return withTimeout(api.enhance(args), 30000);
    },
    onError: (e) => {
      if (isNetworkError(e)) setSuspectedOffline(true);
    },
    onSuccess: () => markReachable(),
  });

  // Textarea grows with content (capped, then scrolls).
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 260)}px`;
  }, [input]);

  // Debounced as-you-type translation, with offline short-circuit, request
  // timeout, in-flight dedupe and bounded automatic retries after the
  // network is proven reachable again (probe success flips `online`).
  useEffect(() => {
    const recovered = online && !prevOnlineRef.current;
    prevOnlineRef.current = online;
    const manual = manualForceRef.current;
    manualForceRef.current = false;
    const text = input.trim();
    if (!text) {
      reqRef.current++;
      inFlightRef.current = null;
      failedKeyRef.current = "";
      autoAttemptsRef.current = { key: "", count: 0 };
      setResult(null);
      setTranslating(false);
      setError(null);
      setRetryNote(null);
      return;
    }
    // The exact original request: auto-retry reuses this key's text and
    // language/style/scene parameters, never whatever is current later.
    const key = JSON.stringify([text, from, to, style, scene, sentenceMode]);
    if (autoAttemptsRef.current.key !== key) {
      autoAttemptsRef.current = { key, count: 0 };
    }

    if (!online && !manual) {
      // Known/suspected offline: never send, release loading immediately
      // and show the failure state. Record the failed key even when no
      // request was in flight (e.g. pasted while already offline), and
      // start probing so recovery is detected by reachability, not by
      // the unreliable online event. The probe-success transition below
      // re-sends the original request.
      failedKeyRef.current = key;
      reqRef.current++;
      inFlightRef.current = null;
      setTranslating(false);
      setRetryNote(null);
      setError(
        (prev) => prev ?? "当前离线，翻译需要网络。恢复联网后会自动重试。",
      );
      setSuspectedOffline(true);
      return;
    }

    // A pending failed request for this exact key, now that we're online
    // (probe-verified) or the user forced a manual retry.
    const autoRetry =
      !manual && !!error && failedKeyRef.current === key;
    if (recovered && !autoRetry && !manual) {
      // Connectivity came back but nothing is pending (already translated,
      // or the failure was for different input): don't resend.
      return;
    }
    if (autoRetry && autoAttemptsRef.current.count >= MAX_AUTO_RETRIES) {
      // Bounded: stop auto-retrying, leave a clear final state and the
      // manual 重试 button (which resets the budget).
      setTranslating(false);
      setRetryNote(null);
      setError("自动重试多次仍未成功，请检查网络后点重试。");
      return;
    }

    // Same request already running (e.g. recovery resend + retry bump):
    // don't send a duplicate, keep the existing loading state.
    if (inFlightRef.current?.key === key) return;

    const reqId = ++reqRef.current;
    setTranslating(true);
    setError(null);
    const timer = window.setTimeout(
      () => {
        if (inFlightRef.current?.key === key) return;
        inFlightRef.current = { key, id: reqId };
        if (autoRetry) {
          // Count only attempts actually dispatched.
          autoAttemptsRef.current = {
            key,
            count: autoAttemptsRef.current.count + 1,
          };
          setRetryNote(
            `网络已恢复，正在自动重试（第 ${autoAttemptsRef.current.count} 次）…`,
          );
        }
        // If nothing comes back in 6s, probe reachability: offline
        // surfaces within ~10s instead of waiting out the full timeout.
        // That invalidation keeps the failed key recorded, so the next
        // probe-verified recovery dispatches the next attempt.
        const earlyProbe = window.setTimeout(() => {
          if (inFlightRef.current?.id === reqId) probeAndMarkOffline();
        }, 6000);
        const timeoutMs = sentenceMode || text.length > 500 ? 45000 : 20000;
        withTimeout(
          api.translate({
            text,
            from,
            to,
            style,
            scene,
            sentenceBySentence: sentenceMode,
          }),
          timeoutMs,
        )
          .then((r) => {
            if (reqRef.current !== reqId) return;
            markReachable();
            failedKeyRef.current = "";
            autoAttemptsRef.current = { key: "", count: 0 };
            const styleLabel =
              STYLES.find((x) => x.value === style)?.label ?? style;
            const sceneLabel =
              SCENES.find((x) => x.value === scene)?.label ?? scene;
            setResult({
              ...r,
              source: text,
              versionLabel:
                (scene === "daily"
                  ? styleLabel
                  : `${styleLabel} · ${sceneLabel}`) +
                (sentenceMode ? " · 逐句" : ""),
              scene,
              style,
            });
            setError(null);
            setRetryNote(null);
          })
          .catch((e: unknown) => {
            if (reqRef.current !== reqId) return;
            failedKeyRef.current = key;
            setRetryNote(null);
            const attemptsLeft =
              autoAttemptsRef.current.count < MAX_AUTO_RETRIES;
            if (e instanceof RequestTimeoutError) {
              setSuspectedOffline(true);
              setError(
                attemptsLeft
                  ? "请求超时，可能是网络已断开或服务响应太慢。恢复联网后会自动重试，也可以点重试。"
                  : "请求超时，自动重试多次仍未成功，请检查网络后点重试。",
              );
            } else if (isNetworkError(e)) {
              setSuspectedOffline(true);
              setError(
                attemptsLeft
                  ? "网络连接失败，可能是当前离线。恢复联网后会自动重试。"
                  : "网络连接失败，自动重试多次仍未成功，请检查网络后点重试。",
              );
            } else {
              setError("翻译失败，服务暂时不可用，请稍后重试。");
            }
          })
          .finally(() => {
            window.clearTimeout(earlyProbe);
            if (inFlightRef.current?.id === reqId) inFlightRef.current = null;
            if (reqRef.current === reqId) setTranslating(false);
          });
      },
      autoRetry || manual ? 200 : 400,
    );
    return () => window.clearTimeout(timer);
    // error is read to identify the pending failed request; including it
    // would re-run (and potentially re-send) on every error change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, from, to, style, scene, sentenceMode, retry, online]);

  // Auto-save to history once the input settles for 3s, unless the user
  // turned history auto-save off in 隐私与数据 (explicit 收藏 still saves).
  useEffect(() => {
    if (!settings.historyAutoSave) return;
    if (!result || result.source !== input.trim()) return;
    const key = `${result.source}→${result.translation}`;
    if (savedKeyRef.current === key) return;
    const timer = window.setTimeout(() => {
      savedKeyRef.current = key;
      saveRef.current({
        sourceText: result.source,
        translatedText: result.translation,
        fromLang: result.fromLang,
        toLang: result.toLang,
        kind: "text",
      });
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [result, input, settings.historyAutoSave]);

  // Keep every distinct rendering of the same source as a switchable version
  // (e.g. natural vs formal vs business), newest last.
  useEffect(() => {
    if (!result) return;
    setVersions((prev) => {
      const same = prev.filter((v) => v.source === result.source);
      if (same.some((v) => v.translation === result.translation)) return prev;
      // Cap kept versions so long sessions cannot grow memory unbounded.
      return [
        ...same.slice(-11),
        {
          source: result.source,
          translation: result.translation,
          label: result.versionLabel,
          scene: result.scene,
          style: result.style,
        },
      ];
    });
    setSelectedVersion(null);
    setFavId(null);
    setSavedId(null);
    setFavorited(false);
    setFavSentences(new Set());
    setSentenceIds(new Map());
  }, [result]);

  const sourceVersions = result
    ? versions.filter((v) => v.source === result.source)
    : [];
  const displayed =
    result && selectedVersion !== null
      ? (sourceVersions[selectedVersion]?.translation ?? result.translation)
      : (result?.translation ?? "");

  const toggleFavorite = async () => {
    if (!result) return;
    try {
      let id = favId;
      if (id === null) {
        const saved = await api.saveTranslation({
          sourceText: result.source,
          translatedText: displayed,
          fromLang: result.fromLang,
          toLang: result.toLang,
          kind: "text",
        });
        id = saved.id;
        setFavId(id);
      }
      await api.toggleFavorite({ id });
      setFavorited((v) => !v);
      void queryClient.invalidateQueries({ queryKey: ["history"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    } catch {
      setError("收藏失败，请检查网络后重试。");
    }
  };

  // 阶段 A-1 剪贴板快速翻译：only on explicit user tap (browser permission).
  const pasteFromClipboard = async () => {
    setClipMsg(null);
    if (!navigator.clipboard?.readText) {
      setClipMsg({
        ok: false,
        text: "当前浏览器不支持读取剪贴板，请长按输入框手动粘贴。",
      });
      return;
    }
    setPasting(true);
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setClipMsg({
          ok: false,
          text: "剪贴板是空的。先在其他应用复制文字，再回来点「粘贴翻译」。",
        });
        return;
      }
      const clipped = text.slice(0, 8000);
      setInput(clipped);
      // Base text only; the status suffix is composed at render from the
      // live translating/error/result state so it can never linger as
      // 「正在翻译…」 after failure or completion.
      setClipMsg({
        ok: true,
        text:
          text.length > 8000
            ? "已粘贴前 8000 字（单次翻译上限）"
            : `已从剪贴板粘贴 ${clipped.length} 字`,
      });
    } catch {
      setClipMsg({
        ok: false,
        text: "没有剪贴板读取权限。请在浏览器弹窗中点「允许」，或长按输入框手动粘贴。",
      });
    } finally {
      setPasting(false);
    }
  };

  // 阶段 A-2 双语对照单句收藏.
  const toggleSentenceFavorite = async (
    idx: number,
    s: { source: string; translation: string },
  ) => {
    if (!result) return;
    try {
      let id = sentenceIds.get(idx);
      if (id === undefined) {
        const saved = await api.saveTranslation({
          sourceText: s.source,
          translatedText: s.translation,
          fromLang: result.fromLang,
          toLang: result.toLang,
          kind: "text",
        });
        id = saved.id;
        const savedId = id as number;
        setSentenceIds((prev) => new Map(prev).set(idx, savedId));
      }
      const { favorite } = await api.toggleFavorite({ id });
      setFavSentences((prev) => {
        const next = new Set(prev);
        if (favorite) next.add(idx);
        else next.delete(idx);
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ["history"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    } catch {
      setError("单句收藏失败，请检查网络后重试。");
    }
  };

  const swap = () => {
    if (result) {
      setFrom(result.toLang);
      setTo(result.fromLang);
      setInput(result.translation);
    } else if (from !== "auto" && to !== "auto") {
      setFrom(to);
      setTo(from);
    }
  };

  const micLang: Lang = from === "auto" ? settings.myLang : from;
  const mic = useSpeechToText((chunk) => {
    setInput(input ? `${input}${chunk}` : chunk);
  });

  // Tabs stay mounted to preserve page state; never keep the mic hot
  // while this page is hidden.
  const stopMic = mic.stop;
  useEffect(() => {
    if (!active) stopMic();
  }, [active, stopMic]);

  // Auto-read the finished translation (settings toggle, default on).
  // Same translation is never read twice; a new source/language/style
  // produces a new result and reads again. While the mic is listening we
  // wait (recognition/TTS mutual exclusion) and read once it stops.
  const lastReadKeyRef = useRef("");
  const micListening = mic.listening;
  useEffect(() => {
    if (!result || !active || !settings.autoSpeak || micListening) return;
    if (document.hidden) return;
    const key = JSON.stringify([result.source, result.translation, result.toLang]);
    if (lastReadKeyRef.current === key) return;
    lastReadKeyRef.current = key;
    speak(result.translation, result.toLang, settings.speechRate, settings.voiceName);
  }, [result, active, settings.autoSpeak, settings.speechRate, settings.voiceName, micListening]);

  const runEnhance = (mode: "polish" | "correct" | "idiomatic") => {
    const text = input.trim();
    if (!text) {
      setError("先输入文字，再使用润色/纠错。");
      return;
    }
    setEnhanceMode(mode);
    enhance.mutate({ text, mode });
  };

  const enhanceButtons = [
    ["polish", "AI 润色", WandSparkles],
    ["correct", "语法纠错", SpellCheck],
    ["idiomatic", "地道表达", Sparkles],
  ] as const;

  return (
    <div>
      <PageHeader title="翻译" subtitle="全球 113 种语言互译 · 打字即译 · AI 理解上下文" />

      {/* language bar */}
      <div className="card flex items-center gap-2 p-2">
        <LangSelect label="源语言" value={from} onChange={setFrom} includeAuto />
        <button
          type="button"
          aria-label="交换语言"
          onClick={swap}
          className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)] transition-transform duration-300 active:rotate-180"
        >
          <ArrowLeftRight size={19} />
        </button>
        <LangSelect label="目标语言" value={to} onChange={setTo} includeAuto />
      </div>
      {from === "auto" && result && (
        <p className="fade-swap mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent)]">
          <Globe size={13} />
          已识别为{langLabel(result.fromLang)}，译为{langLabel(result.toLang)}
        </p>
      )}

      <div className="mt-3 space-y-2">
        <ChipRow label="场景" options={SCENES} value={scene} onChange={setScene} wrap />
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <ChipRow label="语气" options={STYLES} value={style} onChange={setStyle} wrap />
          </div>
          <button
            type="button"
            aria-pressed={sentenceMode}
            onClick={() => setSentenceMode((v) => !v)}
            className={`press shrink-0 rounded-full px-3.5 py-2 text-sm ${
              sentenceMode
                ? "chip-selected font-semibold"
                : "card text-[var(--dim)]"
            }`}
          >
            逐句对照
          </button>
        </div>
      </div>

      {/* input */}
      <section aria-label="原文" className="card mt-3 p-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-[13px] font-semibold text-[var(--dim)]">
            <Languages size={14} />
            {from === "auto" ? "自动检测" : langLabel(from)}
          </span>
          {input && (
            <IconButton
              label="清空原文"
              onClick={() => {
                setInput("");
                setClipMsg(null);
              }}
            >
              <X size={18} />
            </IconButton>
          )}
        </div>
        <textarea
          {...FIELDS.translate.text}
          ref={textareaRef}
          aria-label="输入要翻译的文字"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setClipMsg(null);
          }}
          placeholder="输入或粘贴文字，支持全球 113 种语言，打字即译…"
          rows={3}
          className="mt-2 w-full resize-none overflow-y-auto bg-transparent text-lg leading-relaxed outline-none placeholder:text-[var(--dim)]"
        />
        {mic.listening && (
          <div className="fade-swap py-1">
            <Waveform active={mic.listening} levels={mic.levels} />
            <p className="mt-1 text-center text-sm text-[var(--dim)]" aria-live="polite">
              {mic.interim ? `${mic.interim}…` : "正在听你说话…"}
            </p>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="shrink-0 text-xs text-[var(--dim)]">{input.length} 字</span>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <ToolbarButton
              label={pasting ? "读取中…" : "粘贴翻译"}
              disabled={pasting}
              onClick={() => void pasteFromClipboard()}
            >
              {pasting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ClipboardPaste size={16} />
              )}
            </ToolbarButton>
            <ToolbarButton
              label={mic.listening ? "停止" : "语音输入"}
              active={mic.listening}
              onClick={() => (mic.listening ? mic.stop() : mic.start(micLang))}
            >
              {mic.listening ? <Square size={16} /> : <Mic size={16} />}
            </ToolbarButton>
            <ToolbarButton
              label="朗读"
              onClick={() =>
                speak(input, result?.fromLang ?? micLang, settings.speechRate, settings.voiceName)
              }
            >
              <Volume2 size={16} />
            </ToolbarButton>
            {input && <CopyPill text={input} label="复制" />}
          </div>
        </div>
        {mic.error && (
          <p className="mt-2 text-sm text-[var(--warm)]" role="alert">
            {mic.error}
          </p>
        )}
        {clipMsg && (
          <p
            className={`mt-2 text-sm ${clipMsg.ok ? "text-[var(--accent)]" : "text-[var(--warm)]"}`}
            role={clipMsg.ok ? "status" : "alert"}
          >
            {clipMsg.text}
            {clipMsg.ok &&
              (translating
                ? "，正在翻译…"
                : error
                  ? "，翻译失败，可点下方重试"
                  : result && result.source === input.trim()
                    ? "，翻译完成"
                    : "")}
          </p>
        )}
      </section>

      {/* AI enhance */}
      <div className="mt-3 flex items-stretch gap-2" role="group" aria-label="AI 润色与纠错">
        {enhanceButtons.map(([mode, label, Icon]) => (
          <button
            key={mode}
            type="button"
            disabled={enhance.isPending}
            aria-pressed={enhanceMode === mode && !!enhance.data}
            onClick={() => runEnhance(mode)}
            className={`press flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl text-sm font-medium disabled:opacity-50 ${
              enhanceMode === mode && enhance.data
                ? "chip-selected font-semibold"
                : "card text-[var(--accent)]"
            }`}
          >
            {enhance.isPending && enhanceMode === mode ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Icon size={17} />
            )}
            {enhance.isPending && enhanceMode === mode ? "处理中…" : label}
          </button>
        ))}
      </div>
      {enhance.isError && (
        <p className="mt-2 flex items-center gap-2 text-sm text-[var(--warm)]" role="alert">
          {online ? "处理失败，服务暂时不可用。" : "当前离线，AI 润色需要网络。"}
          {enhanceMode && (
            <button
              type="button"
              onClick={() => runEnhance(enhanceMode)}
              className="press inline-flex items-center gap-1 font-medium text-[var(--accent)]"
            >
              <RefreshCw size={14} /> 重试
            </button>
          )}
        </p>
      )}
      {enhance.data && enhanceMode && (
        <section aria-label="润色结果" className="card fade-swap mt-3 p-5">
          <p className="whitespace-pre-wrap text-lg leading-relaxed">
            {enhance.data.result}
          </p>
          {enhance.data.explanation && (
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              {enhance.data.explanation}
            </p>
          )}
          {enhance.data.alternatives.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-medium text-[var(--dim)]">其他说法（点选替换原文）</p>
              <ul className="mt-1.5 space-y-1">
                {enhance.data.alternatives.map((alt) => (
                  <li key={alt}>
                    <button
                      type="button"
                      onClick={() => setInput(alt)}
                      className="press text-left text-base text-[var(--accent)]"
                    >
                      {alt}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-3 flex items-center justify-end gap-1.5">
            <ToolbarButton label="用这句替换原文" onClick={() => setInput(enhance.data.result)}>
              <Check size={16} />
            </ToolbarButton>
            <CopyPill text={enhance.data.result} label="复制" />
          </div>
        </section>
      )}

      {/* output */}
      <section aria-label="译文" className="card-accent mt-3 overflow-hidden p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)]/70 px-3 py-1 text-[13px] font-semibold text-[var(--accent)]">
            <Languages size={14} />
            {to === "auto" ? (result ? langLabel(result.toLang) : "译文") : langLabel(to)}
          </span>
          {translating ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)]" aria-live="polite">
              <Loader2 size={14} className="animate-spin" /> 翻译中
            </span>
          ) : error ? (
            <span className="text-[13px] font-medium text-[var(--warm)]">翻译失败</span>
          ) : result ? (
            <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--success)]">
              <Check size={14} /> 翻译完成
            </span>
          ) : null}
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-[var(--surface-alt)]" aria-hidden="true">
          {translating && (
            <div className="progress-indeterminate h-full w-1/3 rounded-full bg-[var(--accent-bright)]" />
          )}
        </div>

        {sourceVersions.length > 1 && (
          <div className="no-scrollbar -mr-5 mt-3 flex gap-1.5 overflow-x-auto pr-5" role="group" aria-label="译文版本">
            {sourceVersions.map((v, idx) => {
              const active =
                selectedVersion === idx ||
                (selectedVersion === null && idx === sourceVersions.length - 1);
              return (
                <button
                  key={`${v.label}-${idx}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedVersion(idx)}
                  className={`press shrink-0 rounded-full px-3 py-1.5 text-[13px] ${
                    active
                      ? "chip-selected font-semibold"
                      : "border border-transparent bg-[var(--surface)]/70 text-[var(--dim)]"
                  }`}
                >
                  {v.label}版
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-2 min-h-24">
          {result ? (
            sentenceMode && result.sentences.length > 0 && selectedVersion === null ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-[var(--dim)]">
                    共 {result.sentences.length} 句，逐句对应
                  </p>
                  <CopyPill
                    text={result.sentences
                      .map((s) => `${s.source}\n${s.translation}`)
                      .join("\n\n")}
                    label="复制全部双语"
                  />
                </div>
                {result.sentences.map((s, idx) => (
                  <div key={idx} className="flex gap-2.5">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface)]/70 text-[11px] font-semibold text-[var(--accent)]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[var(--dim)]">{s.source}</p>
                      <p className="text-lg leading-relaxed">{s.translation}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          aria-label={`朗读第 ${idx + 1} 句原文`}
                          onClick={() =>
                            speak(s.source, result.fromLang, settings.speechRate, settings.voiceName)
                          }
                          className="press inline-flex items-center gap-1 rounded-full bg-[var(--surface)]/70 px-2.5 py-1 text-[13px] text-[var(--dim)]"
                        >
                          <Volume2 size={14} /> 原文
                        </button>
                        <button
                          type="button"
                          aria-label={`朗读第 ${idx + 1} 句译文`}
                          onClick={() =>
                            speak(s.translation, result.toLang, settings.speechRate, settings.voiceName)
                          }
                          className="press inline-flex items-center gap-1 rounded-full bg-[var(--surface)]/70 px-2.5 py-1 text-[13px] text-[var(--accent)]"
                        >
                          <Volume2 size={14} /> 译文
                        </button>
                        <CopyPill text={`${s.source}\n${s.translation}`} label="复制双语" />
                        <button
                          type="button"
                          aria-label={`${favSentences.has(idx) ? "取消收藏" : "收藏"}第 ${idx + 1} 句`}
                          aria-pressed={favSentences.has(idx)}
                          onClick={() => void toggleSentenceFavorite(idx, s)}
                          className={`press inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] ${
                            favSentences.has(idx)
                              ? "chip-selected font-semibold"
                              : "bg-[var(--surface)]/70 text-[var(--dim)]"
                          }`}
                        >
                          <Star
                            size={14}
                            fill={favSentences.has(idx) ? "currentColor" : "none"}
                          />
                          {favSentences.has(idx) ? "已收藏" : "收藏单句"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p key={displayed} dir="auto" className="fade-swap whitespace-pre-wrap text-[21px] font-medium leading-relaxed">
                {displayed}
              </p>
            )
          ) : (
            <div className="flex min-h-24 flex-col items-center justify-center gap-2 text-center">
              <Languages size={30} className="text-[var(--accent)] opacity-60" />
              <p className="text-base text-[var(--dim)]">
                译文会显示在这里
                <span className="mt-0.5 block text-sm">
                  切换语气或场景，还能对比多个译文版本
                </span>
              </p>
            </div>
          )}
          {retryNote && translating && (
            <p
              className="mt-3 rounded-2xl bg-[var(--surface)]/70 px-3.5 py-2.5 text-sm text-[var(--accent)]"
              role="status"
              aria-live="polite"
            >
              {retryNote}
            </p>
          )}
          {error && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface)]/70 px-3.5 py-2.5" role="alert">
              <p className="text-sm text-[var(--warm)]">{error}</p>
              <button
                type="button"
                onClick={() => {
                  // Manual retry resets the auto-retry budget and forces
                  // one dispatch even if we still believe we're offline;
                  // a stale suspectedOffline must not block the user.
                  manualForceRef.current = true;
                  autoAttemptsRef.current = { key: "", count: 0 };
                  failedKeyRef.current = "";
                  probeOnce();
                  setError(null);
                  setRetryNote(null);
                  setRetry((r) => r + 1);
                }}
                className="press inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[var(--accent)]"
              >
                <RefreshCw size={15} /> 重试
              </button>
            </div>
          )}
        </div>

        {result && (
          <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5">
            <ToolbarButton
              label="朗读"
              onClick={() =>
                speak(displayed, result.toLang, settings.speechRate, settings.voiceName)
              }
            >
              <Volume2 size={16} />
            </ToolbarButton>
            <CopyPill text={displayed} label="复制" />
            <ToolbarButton
              label={favorited ? "已收藏" : "收藏"}
              active={favorited}
              onClick={() => void toggleFavorite()}
            >
              <Star size={16} fill={favorited ? "currentColor" : "none"} />
            </ToolbarButton>
            <SharePill text={displayed} label="分享" />
          </div>
        )}
        {result && !translating && (
          <QualityFeedbackBar
            key={`${result.source}\n${displayed}\n${result.fromLang}>${result.toLang}`}
            sourceText={result.source}
            translatedText={displayed}
            fromLang={result.fromLang}
            toLang={result.toLang}
            scene={
              selectedVersion !== null
                ? (sourceVersions[selectedVersion]?.scene ?? result.scene)
                : result.scene
            }
            style={
              selectedVersion !== null
                ? (sourceVersions[selectedVersion]?.style ?? result.style)
                : result.style
            }
            translationId={
              displayed === result.translation ? (favId ?? savedId) : null
            }
          />
        )}
      </section>

      <SectionTitle>AI 查词</SectionTitle>
      <WordLookup settings={settings} />
    </div>
  );
}

/* ---------- conversation tab ---------- */

type VoicePhase = "idle" | "listening" | "translating" | "reading" | "speaking";

function ConversationTab({
  settings,
  setSetting,
  active,
}: {
  settings: AppSettings;
  setSetting: (key: string, value: string) => void;
  active: boolean;
}) {
  const [mode, setMode] = useState<"voice" | "type" | "subtitle">("voice");
  const [visitedModes, setVisitedModes] = useState<Set<string>>(() => new Set(["voice"]));
  const switchMode = (m: "voice" | "type" | "subtitle") => {
    setMode(m);
    setVisitedModes((prev) => (prev.has(m) ? prev : new Set(prev).add(m)));
    stopSpeaking();
  };
  return (
    <div>
      <PageHeader
        title="对话"
        subtitle="不用选语言 · 谁开口自动识别，译完自动朗读"
      />
      <div
        className="flex rounded-full bg-[var(--surface-alt)] p-1"
        role="group"
        aria-label="对话方式"
      >
        {(
          [
            ["voice", "语音对话"],
            ["type", "打字对话"],
            ["subtitle", "双语字幕"],
          ] as ["voice" | "type" | "subtitle", string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => switchMode(value)}
            className={`press flex-1 rounded-full px-2 py-2.5 text-sm font-medium transition-colors ${
              mode === value
                ? "bg-[var(--surface)] font-semibold text-[var(--accent)] shadow-sm"
                : "text-[var(--dim)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Visited modes stay mounted (hidden) so switching modes never
          loses a live subtitle session, draft, or voice state; inactive
          modes release mic/TTS via their active prop. */}
      <div className="mt-3">
        {visitedModes.has("voice") && (
          <div className={mode === "voice" ? "" : "hidden"}>
            <VoiceConversation
              settings={settings}
              setSetting={setSetting}
              onUseType={() => switchMode("type")}
              active={active && mode === "voice"}
            />
          </div>
        )}
        {visitedModes.has("type") && (
          <div className={mode === "type" ? "" : "hidden"}>
            <TypeConversation settings={settings} setSetting={setSetting} active={active && mode === "type"} />
          </div>
        )}
        {visitedModes.has("subtitle") && (
          <div className={mode === "subtitle" ? "" : "hidden"}>
            <SubtitleConversation settings={settings} active={active && mode === "subtitle"} />
          </div>
        )}
      </div>
    </div>
  );
}

function VoiceConversation({
  settings,
  setSetting,
  onUseType,
  active,
}: {
  settings: AppSettings;
  setSetting: (key: string, value: string) => void;
  onUseType: () => void;
  active: boolean;
}) {
  // No language selection anywhere in this mode: whoever speaks, the AI
  // detects the language and the translation direction. myLang is the
  // user's own language (default Chinese); theirLang is only an internal
  // recognition preset that adapts itself when the other party turns out
  // to speak a different language — the user never picks it.
  const myLang = settings.myLang;
  const theirLang = settings.theirLang;
  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [liveText, setLiveText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<ChatMessage | null>(null);
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [levels, setLevels] = useState<number[] | null>(null);
  const [recordingMode, setRecordingMode] = useState(false);
  const queryClient = useQueryClient();

  const recRef = useRef<Recognition | null>(null);
  const recorderRef = useRef<RecorderSession | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const deafStrikesRef = useRef(0);
  const gotResultRef = useRef(false);
  const finalRef = useRef("");
  const interimRef = useRef("");
  const phaseRef = useRef<VoicePhase>("idle");
  const silenceRef = useRef<number | null>(null);
  const noResultRef = useRef<number | null>(null);
  const specTimerRef = useRef<number | null>(null);
  const listenStartRef = useRef(0);
  const activeRef = useRef(active);
  activeRef.current = active;
  // Incremented whenever the page is left/backgrounded so an async
  // translation that returns afterwards never speaks in the background.
  const speakGuardRef = useRef(0);
  const restartRef = useRef<{ count: number; windowStart: number }>({ count: 0, windowStart: 0 });
  const presetLangRef = useRef<Lang | null>(null);
  const triedOtherRef = useRef(false);
  // Speculative pre-translation started during the end-of-speech pause,
  // so the translation is often ready the moment listening finishes.
  const specRef = useRef<{
    text: string;
    promise: Promise<{
      translation: string;
      fromLang: Lang;
      toLang: Lang;
    }>;
  } | null>(null);

  const supported =
    typeof window !== "undefined" &&
    (getRecognitionCtor() !== null || recorderSupported());

  const messages = useQuery({
    queryKey: ["messages"],
    queryFn: () => api.listMessages({}),
  });
  const history = [...(messages.data?.messages ?? [])].reverse();

  const clear = useMutation({
    mutationFn: () => api.clearMessages({}),
    onSuccess: () => {
      setLast(null);
      setConfirmClear(false);
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });

  const setPhaseBoth = (p: VoicePhase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  const clearTimers = () => {
    if (silenceRef.current !== null) {
      window.clearTimeout(silenceRef.current);
      silenceRef.current = null;
    }
    if (noResultRef.current !== null) {
      window.clearTimeout(noResultRef.current);
      noResultRef.current = null;
    }
    if (specTimerRef.current !== null) {
      window.clearTimeout(specTimerRef.current);
      specTimerRef.current = null;
    }
  };

  const detachRecognition = () => {
    clearTimers();
    const rec = recRef.current;
    recRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
    }
  };

  const speakTranslation = useCallback(
    (message: ChatMessage) => {
      // "reading" = translation is out, TTS has not actually started.
      // Only the utterance's onstart may show 正在朗读; a no-start or
      // watchdog timeout clears the state and says so honestly.
      setPhaseBoth("reading");
      const ok = speak(
        message.translatedText,
        message.toLang,
        settings.speechRate,
        settings.voiceName,
        {
          onStart: () => {
            if (phaseRef.current === "reading") setPhaseBoth("speaking");
          },
          onEnd: () => {
            if (phaseRef.current === "reading" || phaseRef.current === "speaking") {
              setPhaseBoth("idle");
            }
          },
          onError: (reason) => {
            setPhaseBoth("idle");
            setError(
              reason === "timeout"
                ? "朗读超时，已自动停止。点「再听一遍」可以重听。"
                : "自动朗读没有发声。点「再听一遍」重试；若仍无声，请检查手机音量与静音开关。",
            );
          },
        },
      );
      if (!ok) {
        setPhaseBoth("idle");
        setError("朗读没有发声，译文已显示在屏幕上。点「再听一遍」重试。");
      }
    },
    [settings.speechRate, settings.voiceName],
  );

  const finishListening = useCallback(() => {
    if (phaseRef.current !== "listening") return;
    if (recorderRef.current) {
      void finishRecordingTurn();
      return;
    }
    detachRecognition();
    const text = (finalRef.current || interimRef.current).trim();
    setLiveText("");
    if (!text) {
      setPhaseBoth("idle");
      setError("没听清，请再说一次。");
      return;
    }
    setPhaseBoth("translating");
    const guard = speakGuardRef.current;
    const spec = specRef.current;
    specRef.current = null;
    const request = (async () => {
      // Reuse the speculative translation if it was for exactly this
      // text and the direction matches the pair; otherwise translate now.
      if (spec && spec.text === text) {
        try {
          const r = await spec.promise;
          const valid =
            (r.fromLang === myLang && r.toLang === theirLang) ||
            (r.fromLang !== myLang && r.toLang === myLang);
          if (valid) {
            const saved = await api.saveMessage({
              speaker: r.fromLang === myLang ? "me" : "them",
              sourceText: text,
              translatedText: r.translation,
              fromLang: r.fromLang,
              toLang: r.toLang,
            });
            return { message: saved.message, detectedLang: r.fromLang };
          }
        } catch {
          /* fall through to a fresh translation */
        }
      }
      return api.sendMessageAuto({ text, myLang, theirLang });
    })();
    request
      .then((r) => {
        setLast(r.message);
        setError(null);
        setDetectedLang(r.detectedLang);
        presetLangRef.current = r.detectedLang;
        // The other party speaks a language we had not paired yet:
        // re-pair automatically so the next turns recognize and
        // translate in the right direction without any selection.
        if (r.detectedLang !== myLang && r.detectedLang !== theirLang) {
          setSetting("theirLang", r.detectedLang);
        }
        void queryClient.invalidateQueries({ queryKey: ["messages"] });
        void queryClient.invalidateQueries({ queryKey: ["stats"] });
        // Conversation translations are read aloud the moment they are
        // ready — no extra tap, no toggle to remember.
        if (
          guard === speakGuardRef.current &&
          activeRef.current &&
          !document.hidden
        ) {
          speakTranslation(r.message);
        } else {
          setPhaseBoth("idle");
        }
      })
      .catch(() => {
        setPhaseBoth("idle");
        setError("翻译失败，请检查网络后重试。");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myLang, theirLang, setSetting, speakTranslation]);

  const clearRecordTimer = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  };

  // Recording path: one server call transcribes the clip (hinted with
  // both parties' languages), detects who spoke, translates and saves —
  // no second round-trip between transcription and translation.
  const finishRecordingTurn = async () => {
    const session = recorderRef.current;
    recorderRef.current = null;
    clearRecordTimer();
    setLevels(null);
    setRecordingMode(false);
    if (!session) return;
    setPhaseBoth("translating");
    setLiveText("正在识别并翻译…");
    const guard = speakGuardRef.current;
    try {
      const rec = await session.stop();
      if (rec.durationMs < 400 || rec.peak < 0.02) {
        setPhaseBoth("idle");
        setLiveText("");
        setError(
          "录音里几乎没有声音（电平没动）。请确认麦克风没被遮挡、权限已允许，再靠近一点说话重试；也可以打字对话。",
        );
        return;
      }
      const buf = await rec.blob.arrayBuffer();
      const r = await api.transcribeTranslateMessage({
        audioBase64: bytesToBase64(new Uint8Array(buf)),
        mimeType: rec.mimeType,
        myLang,
        theirLang,
      });
      if (!r.ok || !r.message || !r.detectedLang) {
        setPhaseBoth("idle");
        setLiveText("");
        setError(
          r.error === "empty"
            ? "没听清这段录音，请再说一次，或打字对话。"
            : "录音转写暂时不可用（服务端识别失败）。请稍后再试，或先打字对话。",
        );
        return;
      }
      setLast(r.message);
      setError(null);
      setDetectedLang(r.detectedLang);
      presetLangRef.current = r.detectedLang;
      if (r.detectedLang !== myLang && r.detectedLang !== theirLang) {
        setSetting("theirLang", r.detectedLang);
      }
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
      setLiveText("");
      if (guard === speakGuardRef.current && activeRef.current && !document.hidden) {
        speakTranslation(r.message);
      } else {
        setPhaseBoth("idle");
      }
    } catch {
      setPhaseBoth("idle");
      setLiveText("");
      setError("录音转写暂时不可用（服务端识别失败）。请稍后再试，或先打字对话。");
    }
  };

  const startRecordingTurn = async () => {
    setError(null);
    setLiveText("");
    setPhaseBoth("listening");
    setRecordingMode(true);
    try {
      const session = await startRecorder((_level, bars) => setLevels(bars));
      if (phaseRef.current !== "listening") {
        session.cancel();
        return;
      }
      recorderRef.current = session;
      // Auto-finish after speech + ~0.65s silence; cap at 30s; if the
      // level never moves for 20s, say so with the level evidence.
      clearRecordTimer();
      recordTimerRef.current = window.setInterval(() => {
        const s2 = recorderRef.current;
        if (!s2 || phaseRef.current !== "listening") return;
        const now = Date.now();
        if (s2.speechSeen() && now - s2.lastVoiceAt() > 650) {
          void finishRecordingTurn();
        } else if (now - s2.startedAt > 30000) {
          void finishRecordingTurn();
        } else if (!s2.speechSeen() && now - s2.startedAt > 20000) {
          recorderRef.current = null;
          clearRecordTimer();
          s2.cancel();
          setLevels(null);
          setRecordingMode(false);
          setPhaseBoth("idle");
          setError(
            "等了 20 秒，麦克风电平一直没动，没有收到声音。请确认麦克风权限已允许、没被遮挡，再重试；也可以打字对话。",
          );
        }
      }, 100);
    } catch (e) {
      setRecordingMode(false);
      setLevels(null);
      setPhaseBoth("idle");
      setError(
        isMicPermissionError(e)
          ? MIC_PERMISSION_MSG
          : "无法打开麦克风录音，请检查权限后重试，或先打字对话。",
      );
    }
  };

  const cancelListening = () => {
    detachRecognition();
    clearRecordTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    setLevels(null);
    setRecordingMode(false);
    specRef.current = null;
    setLiveText("");
    setPhaseBoth("idle");
  };

  const startListening = (presetLang?: Lang) => {
    if (phaseRef.current === "listening") {
      finishListening();
      return;
    }
    if (phaseRef.current === "translating") return;
    // Stop any read-aloud, but do NOT prime TTS here: speaking a silent
    // utterance at the same moment recognition starts can seize the iOS
    // audio session and leave recognition deaf. TTS was unlocked by the
    // first tap on the page; the finish tap primes again safely.
    stopSpeaking();
    setError(null);
    setLiveText("");
    setLevels(null);
    setRecordingMode(false);
    finalRef.current = "";
    interimRef.current = "";
    specRef.current = null;
    deafStrikesRef.current = 0;
    gotResultRef.current = false;
    listenStartRef.current = Date.now();

    const Ctor = getRecognitionCtor();
    if (!Ctor || sttEngine() === "recorder") {
      if (recorderSupported()) {
        void startRecordingTurn();
      } else {
        setError("当前浏览器不支持语音识别和录音，请先用打字对话。");
      }
      return;
    }
    // Recognition needs a preset language under the hood; start with the
    // language heard last (or the user's own) and silently switch to the
    // other party's if nothing is recognized — the user picks nothing.
    const speakLang = presetLang ?? presetLangRef.current ?? myLang;
    presetLangRef.current = speakLang;
    setPhaseBoth("listening");

    const launch = (lang: Lang) => {
      if (phaseRef.current !== "listening") return;
      const rec = new Ctor();
      rec.lang = langBcp47(lang);
      // Segmented recognition: iOS hangs/ignores continuous=true.
      rec.continuous = false;
      rec.interimResults = true;
      const segmentStart = Date.now();
      let segmentGotResult = false;
      rec.onresult = (e) => {
        if (recRef.current !== rec) return;
        segmentGotResult = true;
        gotResultRef.current = true;
        deafStrikesRef.current = 0;
        restartRef.current = { count: 0, windowStart: Date.now() };
        if (noResultRef.current !== null) {
          window.clearTimeout(noResultRef.current);
          noResultRef.current = null;
        }
        let partial = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const result = e.results[i];
          if (!result) continue;
          const transcript = simplifyIfZh(result[0].transcript, lang);
          if (result.isFinal) {
            const chunk = transcript.trim();
            if (chunk) {
              finalRef.current = finalRef.current
                ? `${finalRef.current}${lang === "zh" || lang === "ja" ? "" : " "}${chunk}`
                : chunk;
            }
          } else {
            partial += transcript;
          }
        }
        interimRef.current = partial.trim();
        setLiveText(
          [finalRef.current, interimRef.current].filter(Boolean).join(" "),
        );
        // Fast end-of-speech: ~0.6s of silence finishes the turn.
        if (silenceRef.current !== null) window.clearTimeout(silenceRef.current);
        silenceRef.current = window.setTimeout(() => finishListening(), 600);
        // Speculative pre-translation during the end-of-speech pause.
        // Target the OTHER party's language based on the recognition
        // preset: pre-translating into myLang when I am the one
        // speaking produced Chinese "translated" into Chinese under an
        // English label. If the other party actually spoke, the
        // direction check in finishListening rejects and re-translates.
        if (specTimerRef.current !== null) window.clearTimeout(specTimerRef.current);
        specTimerRef.current = window.setTimeout(() => {
          const text = (finalRef.current || interimRef.current).trim();
          if (text.length >= 2 && specRef.current?.text !== text) {
            specRef.current = {
              text,
              promise: api
                .translate({
                  text,
                  from: "auto",
                  to: lang === myLang ? theirLang : myLang,
                  style: "casual",
                  scene: "daily",
                  sentenceBySentence: false,
                })
                .then((r) => {
                  // Render the read-aloud audio in parallel so it can
                  // start the moment the turn finishes.
                  prefetchSpeech(r.translation, r.toLang, settings.speechRate);
                  return {
                    translation: r.translation,
                    fromLang: r.fromLang,
                    toLang: r.toLang,
                  };
                }),
            };
            specRef.current.promise.catch(() => {});
          }
        }, 200);
      };
      rec.onerror = (e) => {
        if (recRef.current !== rec) return;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          detachRecognition();
          setLiveText("");
          setPhaseBoth("idle");
          setError(MIC_PERMISSION_MSG);
        }
        // no-speech is handled in onend: never declare "没有听到声音"
        // after 1-2 seconds. The user gets real speaking time first.
      };
      rec.onend = () => {
        if (recRef.current !== rec || phaseRef.current !== "listening") return;
        recRef.current = null;
        if (finalRef.current.trim() || interimRef.current.trim()) {
          finishListening();
          return;
        }
        const segmentMs = Date.now() - segmentStart;
        if (!segmentGotResult && segmentMs < 4000) {
          deafStrikesRef.current += 1;
        }
        const totalMs = Date.now() - listenStartRef.current;
        // System recognition keeps reporting no-speech almost instantly:
        // it is receiving no audio on this device. Switch to recording
        // + server transcription instead of telling the user to move
        // closer, and remember it for the next turns.
        if (
          !gotResultRef.current &&
          deafStrikesRef.current >= 3 &&
          recorderSupported()
        ) {
          markWebkitDeaf();
          detachRecognition();
          setLiveText("系统识别没收到声音，已切换录音识别，请继续说…");
          void startRecordingTurn();
          return;
        }
        // Nothing heard for a while: the other party may be speaking the
        // other language — switch the preset once, keep listening.
        if (!triedOtherRef.current && totalMs > 8000) {
          triedOtherRef.current = true;
          const other = lang === myLang ? theirLang : myLang;
          presetLangRef.current = other;
          window.setTimeout(() => launch(other), 250);
          return;
        }
        if (totalMs > 30000) {
          detachRecognition();
          setLiveText("");
          setPhaseBoth("idle");
          setError(
            "等了 30 秒还没听到声音。请确认麦克风权限已允许、靠近麦克风再试，或先打字对话。",
          );
          return;
        }
        const now = Date.now();
        if (now - restartRef.current.windowStart > 10000) {
          restartRef.current = { count: 0, windowStart: now };
        }
        restartRef.current.count += 1;
        if (restartRef.current.count > 24) {
          detachRecognition();
          setPhaseBoth("idle");
          setError("语音识别反复中断，已自动停止以释放麦克风。请检查网络与权限后重试。");
          return;
        }
        window.setTimeout(() => launch(lang), 250);
      };
      recRef.current = rec;
      try {
        rec.start();
      } catch {
        recRef.current = null;
        if (recorderSupported()) {
          markWebkitDeaf();
          void startRecordingTurn();
        } else {
          setPhaseBoth("idle");
          setError("语音识别启动失败，请重试，或先打字对话。");
        }
      }
    };
    launch(speakLang);

    // Recognition may stay open silently on iOS with no events at all.
    // Give it a full 15 seconds, then switch to the recording path
    // (which shows the real mic level) instead of an instant error.
    noResultRef.current = window.setTimeout(() => {
      if (phaseRef.current !== "listening" || recorderRef.current) return;
      if (finalRef.current.trim() || interimRef.current.trim()) return;
      if (recorderSupported()) {
        markWebkitDeaf();
        detachRecognition();
        setLiveText("系统识别没收到声音，已切换录音识别，请继续说…");
        void startRecordingTurn();
      } else {
        detachRecognition();
        setLiveText("");
        setPhaseBoth("idle");
        setError("没有听到声音。请确认麦克风权限已允许、靠近麦克风再试，或先打字对话。");
      }
    }, 15000);
  };

  const replay = (message: ChatMessage) => {
    if (phaseRef.current === "listening" || phaseRef.current === "translating") return;
    primeSpeech();
    setError(null);
    setLast(message);
    speakTranslation(message);
  };

  useEffect(
    () => () => {
      clearTimers();
      recRef.current?.stop();
      stopSpeaking();
    },
    [],
  );

  // Tabs stay mounted to preserve page state; leaving this page releases
  // the mic and stops any read-aloud so nothing runs in the background.
  useEffect(() => {
    if (!active) {
      speakGuardRef.current += 1;
      cancelListening();
      stopSpeaking();
    }
    // cancelListening is stable in practice (refs + setters only).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        speakGuardRef.current += 1;
        cancelListening();
        stopSpeaking();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const status =
    phase === "listening"
      ? recordingMode
        ? "正在录音…电平动起来说明收到声音了，说完停顿一下自动翻译"
        : "正在听…你或对方说都可以，自动识别语言"
      : phase === "translating"
        ? "翻译中…"
        : phase === "reading"
          ? "译文已出，正在准备朗读…"
          : phase === "speaking"
            ? "正在朗读译文…点上面的按钮可以打断，接着说"
            : "点按钮，谁开口都可以，译完自动朗读";

  return (
    <div>
      {!supported && (
        <div className="card p-4">
          <p className="text-sm leading-relaxed">
            当前浏览器不支持语音识别和录音，没法听你说话。请换用 Chrome 或 Safari 打开，或先用打字对话。
          </p>
          <button
            type="button"
            onClick={onUseType}
            className="press btn-primary mt-3 rounded-full px-4 py-2 text-sm font-semibold text-white"
          >
            去打字对话
          </button>
        </div>
      )}

      <button
        type="button"
        aria-label={
          phase === "listening"
            ? "说完了，开始翻译"
            : phase === "speaking" || phase === "reading"
              ? "打断朗读，接着说话"
              : "点这里说话，自动识别语言"
        }
        aria-pressed={phase === "listening"}
        disabled={!supported || phase === "translating"}
        onClick={() => {
          if (phaseRef.current === "listening") {
            primeSpeech();
            finishListening();
          } else {
            // Unlock audio playback in this gesture so the translated
            // audio can autoplay when it returns seconds later.
            primeSpeech();
            triedOtherRef.current = false;
            startListening();
          }
        }}
        className={`press w-full rounded-[28px] px-6 py-9 text-center panel-me ${
          phase === "listening" ? "panel-listening-me" : ""
        } ${!supported || phase === "translating" ? "opacity-50" : ""}`}
      >
        <span
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] ${
            phase === "listening" ? "recording-ring" : ""
          }`}
        >
          {phase === "listening" ? (
            <Square size={32} />
          ) : phase === "translating" || phase === "reading" ? (
            <Loader2 size={32} className="animate-spin" />
          ) : phase === "speaking" ? (
            <Volume2 size={32} />
          ) : (
            <Mic size={32} />
          )}
        </span>
        <span className="mt-4 block text-[26px] font-bold leading-tight">
          {phase === "listening"
            ? "说完了，点这里"
            : phase === "translating"
              ? "翻译中…"
              : phase === "reading"
                ? "译文已出…"
                : phase === "speaking"
                  ? "正在朗读…"
                  : "点这里说话"}
        </span>
        <span className="mt-1.5 block text-sm leading-relaxed text-[var(--dim)]">
          不用选语言。你说{langLabel(myLang)}自动译给对方，
          对方说话自动译成{langLabel(myLang)}，译完直接读出来
        </span>
        {phase === "listening" && (
          <span className="fade-swap mt-3 block">
            <Waveform active levels={levels} tone="accent" />
            <span
              className="mt-1 block min-h-8 text-xl leading-snug"
              aria-live="polite"
            >
              {liveText ||
                (recordingMode
                  ? "请说话，电平动起来就是收到声音了…"
                  : "请说话…")}
            </span>
          </span>
        )}
      </button>
      {phase === "listening" && (
        <button
          type="button"
          onClick={cancelListening}
          className="press mt-1 w-full py-1.5 text-center text-sm text-[var(--dim)]"
        >
          取消这次录音
        </button>
      )}
      <p className="mt-2 px-1 text-center text-xs leading-relaxed text-[var(--dim)]">
        当前自动配对：{langLabel(myLang)} ↔ {langLabel(theirLang)}
        {detectedLang ? ` · 上次识别为${langLabel(detectedLang)}` : ""}
        。对方说其他语言时会自动切换配对，不用你选。
      </p>

      <section aria-label="最新译文" className="card-accent mt-3 p-5">
        <p className="text-center text-sm text-[var(--dim)]" aria-live="polite">
          {(phase === "translating" || phase === "reading") && (
            <Loader2 size={14} className="mr-1 inline animate-spin" />
          )}
          {status}
        </p>
        {last ? (
          <div key={last.id} className="bubble-in mt-3 text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)]/70 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              {langLabel(last.fromLang)} → {langLabel(last.toLang)}
              {last.speaker === "me" ? " · 说给对方听" : " · 说给你听"}
              {" · "}
              {formatTime(last.createdAt)}
            </p>
            <p dir="auto" className="mt-2.5 whitespace-pre-wrap text-[30px] font-bold leading-snug">
              {last.translatedText}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-base text-[var(--dim)]">
              原文：{last.sourceText}
            </p>
            <div className="mt-4 flex items-center justify-center gap-1.5">
              {phase === "speaking" || phase === "reading" ? (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setPhaseBoth("idle");
                  }}
                  className="press card inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-semibold text-[var(--warm)]"
                >
                  <Square size={18} /> 停止朗读
                </button>
              ) : (
                <ToolbarButton
                  label="再听一遍"
                  disabled={phase !== "idle"}
                  onClick={() => replay(last)}
                >
                  <Volume2 size={16} />
                </ToolbarButton>
              )}
              <CopyPill text={last.translatedText} label="复制" />
            </div>
          </div>
        ) : (
          <p className="mt-2 text-center text-base text-[var(--dim)]">
            译文会以大字显示在这里，并自动用语音说出来。
          </p>
        )}
        {error && (
          <p className="mt-3 text-center text-sm text-[var(--warm)]" role="alert">
            {error}
          </p>
        )}
      </section>

      <section aria-label="对话记录" className="mt-7">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-semibold">对话记录</h2>
          {history.length > 0 &&
            (confirmClear ? (
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => clear.mutate()}
                  className="press btn-warm rounded-full px-3 py-1.5 text-sm font-semibold text-white"
                >
                  确认清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="press text-sm text-[var(--dim)]"
                >
                  取消
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="press px-2 py-1.5 text-sm text-[var(--dim)]"
              >
                清空对话
              </button>
            ))}
        </div>
        {history.length === 0 ? (
          <div className="card mt-2 flex flex-col items-center gap-2 p-6 text-center">
            <Users size={30} className="text-[var(--accent)] opacity-60" />
            <p className="text-sm text-[var(--dim)]">
              还没有对话。点上面的按钮，说第一句吧。
            </p>
          </div>
        ) : (
          <ul className="card mt-2 flex max-h-96 flex-col gap-3 overflow-y-auto p-4">
            {history.map((m) => {
              const mine = m.speaker === "me";
              return (
                <li
                  key={m.id}
                  className={`bubble-in flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      mine
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "bg-[var(--warm-soft)] text-[var(--warm)]"
                    }`}
                  >
                    {mine ? <User size={16} /> : <Users size={16} />}
                  </span>
                  <div
                    className={`max-w-[82%] rounded-[20px] px-4 py-3 text-[var(--text)] ${
                      mine
                        ? "rounded-br-md border border-[color-mix(in_srgb,var(--accent-bright)_26%,transparent)] bg-[var(--accent-soft)]"
                        : "rounded-bl-md bg-[var(--surface-alt)]"
                    }`}
                  >
                    <p
                      className={`text-xs font-medium ${mine ? "text-[var(--accent)]" : "text-[var(--warm)]"}`}
                    >
                      {mine ? "我" : "对方"} · {langLabel(m.fromLang)} →{" "}
                      {langLabel(m.toLang)} · {formatTime(m.createdAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--dim)]">
                      {m.sourceText}
                    </p>
                    <p className="mt-0.5 whitespace-pre-wrap text-base font-medium leading-relaxed">
                      {m.translatedText}
                    </p>
                    <div className="mt-1 flex items-center justify-end">
                      <button
                        type="button"
                        aria-label="朗读这句译文"
                        onClick={() => replay(m)}
                        className={`press inline-flex h-8 w-8 items-center justify-center rounded-full ${
                          mine ? "text-[var(--accent)]" : "text-[var(--dim)]"
                        }`}
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ---------- real-time bilingual subtitles （实时双语字幕） ----------
   Segmented recognition (continuous=false) with auto-restart splicing:
   iOS ignores/hangs continuous=true, so each segment is one recognition
   run; onend restarts the next segment. A watchdog force-restarts a
   hung session (no result/end for 12s). Rapid-restart loops are bounded.
   Translation failures keep the recognized source line (status=failed,
   saved server-side) with a retry — recognized content is never lost.
   Optional read-aloud pauses recognition while speaking (mutual exclusion,
   because TTS playback can silently hang recognition on iOS). */

interface SubtitleLine {
  key: string;
  id: number | null;
  source: string;
  translation: string;
  status: "translating" | "done" | "failed";
  offsetMs: number;
}

function splitSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[。！？.!?…])\s+|(?<=[。！？])/)
    .map((x) => x.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text.trim()].filter(Boolean);
}

function formatOffset(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function SubtitleConversation({
  settings,
  active,
}: {
  settings: AppSettings;
  active: boolean;
}) {
  const fromLang = settings.theirLang;
  const toLang = settings.myLang;
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "ended">("idle");
  const [lines, setLines] = useState<SubtitleLine[]>([]);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(19);
  const [readAloud, setReadAloud] = useState(true);
  const [manual, setManual] = useState("");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [viewingId, setViewingId] = useState<number | null>(null);
  const [levels, setLevels] = useState<number[] | null>(null);
  const [recordingMode, setRecordingMode] = useState(false);
  const queryClient = useQueryClient();
  const supported =
    typeof window !== "undefined" &&
    (getRecognitionCtor() !== null || recorderSupported());

  const statusRef = useRef(status);
  statusRef.current = status;
  const activeRef = useRef(active);
  activeRef.current = active;
  const readAloudRef = useRef(readAloud);
  readAloudRef.current = readAloud;
  const recRef = useRef<Recognition | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const lastEventRef = useRef(0);
  const rapidRef = useRef<{ count: number; windowStart: number }>({ count: 0, windowStart: 0 });
  const startedAtRef = useRef(0);
  const pausedTotalRef = useRef(0);
  const pauseStartRef = useRef(0);
  const sessionIdRef = useRef<number | null>(null);
  const speakingRef = useRef(false);
  const recorderRef = useRef<RecorderSession | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const deafStrikesRef = useRef(0);
  const gotResultRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const keySeqRef = useRef(0);

  const sessions = useQuery({
    queryKey: ["subtitle-sessions"],
    queryFn: () => api.listSubtitleSessions({}),
  });

  const elapsedMs = () =>
    startedAtRef.current
      ? Date.now() - startedAtRef.current - pausedTotalRef.current -
        (statusRef.current === "paused" && pauseStartRef.current
          ? Date.now() - pauseStartRef.current
          : 0)
      : 0;

  const clearTimers = () => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (watchdogRef.current !== null) {
      window.clearInterval(watchdogRef.current);
      watchdogRef.current = null;
    }
  };

  const detachRec = () => {
    const rec = recRef.current;
    recRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try { rec.stop(); } catch { /* already stopped */ }
    }
  };

  const cancelRecorderSegment = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    recorderRef.current?.cancel();
    recorderRef.current = null;
    setLevels(null);
  };

  const persistLine = async (line: SubtitleLine) => {
    const sid = sessionIdRef.current;
    if (!sid) return line.id;
    try {
      if (line.id && line.status === "done") {
        await api.updateSubtitleLine({ id: line.id, translatedText: line.translation });
        return line.id;
      }
      if (!line.id) {
        const r = await api.addSubtitleLine({
          sessionId: sid,
          sourceText: line.source,
          translatedText: line.translation,
          status: line.status === "done" ? "done" : "failed",
          offsetMs: line.offsetMs,
        });
        void queryClient.invalidateQueries({ queryKey: ["subtitle-sessions"] });
        return r.id;
      }
    } catch {
      /* local line is kept regardless; history save retries on next line */
    }
    return line.id;
  };

  const translateLine = async (line: SubtitleLine) => {
    try {
      const r = await withTimeout(
        api.translate({
          text: line.source,
          from: "auto",
          to: toLang,
          style: "natural",
          scene: "daily",
          sentenceBySentence: false,
        }),
        25000,
      );
      markReachable();
      const done: SubtitleLine = { ...line, translation: r.translation, status: "done" };
      const id = await persistLine(done);
      setLines((prev) => prev.map((l) => (l.key === line.key ? { ...done, id } : l)));
      if (readAloudRef.current && statusRef.current === "running" && activeRef.current) {
        // Mutual exclusion: recognition is paused while TTS speaks, then
        // the next segment starts from the utterance end callback.
        speakingRef.current = true;
        detachRec();
        cancelRecorderSegment();
        const spoke = speak(r.translation, r.toLang, settings.speechRate, settings.voiceName, () => {
          speakingRef.current = false;
          if (statusRef.current === "running" && activeRef.current) startSegment();
        });
        if (!spoke) {
          speakingRef.current = false;
          if (statusRef.current === "running" && activeRef.current) startSegment();
        }
      }
    } catch (e) {
      if (isNetworkError(e)) setSuspectedOffline(true);
      const failed: SubtitleLine = { ...line, status: "failed" };
      const id = await persistLine(failed);
      setLines((prev) => prev.map((l) => (l.key === line.key ? { ...failed, id } : l)));
      setError("网络异常：已识别的原文已保留，译文待重试。恢复联网后点该行「重试翻译」。");
    }
  };

  const enqueueSource = (source: string) => {
    for (const sentence of splitSentences(simplifyIfZh(source, fromLang))) {
      const line: SubtitleLine = {
        key: `l${++keySeqRef.current}`,
        id: null,
        source: sentence,
        translation: "",
        status: "translating",
        offsetMs: Math.max(0, elapsedMs()),
      };
      setLines((prev) => [...prev.slice(-499), line]);
      void translateLine(line);
    }
  };

  const scheduleRestart = (delay = 300) => {
    if (restartTimerRef.current !== null) return;
    restartTimerRef.current = window.setTimeout(() => {
      restartTimerRef.current = null;
      if (statusRef.current === "running" && activeRef.current && !speakingRef.current) {
        startSegment();
      }
    }, delay);
  };

  // Recording segment: record until speech + ~1s silence (or 12s cap),
  // upload for server transcription, enqueue as a subtitle line, then
  // start the next segment. Silence-only segments roll over silently.
  const startRecordSegment = async () => {
    if (statusRef.current !== "running" || speakingRef.current) return;
    if (recorderRef.current) return;
    setRecordingMode(true);
    let session: RecorderSession;
    try {
      session = await startRecorder((_level, bars) => setLevels(bars));
    } catch (e) {
      setRecordingMode(false);
      setLevels(null);
      clearTimers();
      setStatus("idle");
      statusRef.current = "idle";
      setError(
        isMicPermissionError(e)
          ? MIC_PERMISSION_MSG
          : "无法打开麦克风录音，字幕已停止。检查权限后重试，或用下方手动补录。",
      );
      return;
    }
    if (statusRef.current !== "running" || speakingRef.current) {
      session.cancel();
      return;
    }
    recorderRef.current = session;
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
    }
    recordTimerRef.current = window.setInterval(() => {
      const s2 = recorderRef.current;
      if (!s2 || statusRef.current !== "running") return;
      const now = Date.now();
      const done =
        (s2.speechSeen() && now - s2.lastVoiceAt() > 700) ||
        now - s2.startedAt > 12000;
      if (!done) return;
      recorderRef.current = null;
      if (recordTimerRef.current !== null) {
        window.clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      void (async () => {
        const rec = await s2.stop();
        setLevels(null);
        if (rec.peak >= 0.02 && rec.durationMs >= 400) {
          setInterim("正在识别录音…");
          try {
            const { text } = await transcribeRecording(rec, [fromLang, toLang]);
            setInterim("");
            if (text) enqueueSource(text);
          } catch {
            setInterim("");
            setError("录音转写暂时不可用（服务端识别失败），这一段未生成字幕。稍后会自动继续下一段，也可以手动补录。");
          }
        }
        if (
          statusRef.current === "running" &&
          activeRef.current &&
          !speakingRef.current
        ) {
          startSegment();
        }
      })();
    }, 100);
  };

  const startSegment = () => {
    if (statusRef.current !== "running" || speakingRef.current) return;
    const Ctor = getRecognitionCtor();
    if (!Ctor || sttEngine() === "recorder") {
      if (recorderSupported()) {
        void startRecordSegment();
      } else {
        setStatus("idle");
        statusRef.current = "idle";
        setError("当前浏览器不支持语音识别和录音，无法生成字幕。请换用 Chrome 或 Safari，或用下方手动补录。");
      }
      return;
    }
    setRecordingMode(false);
    detachRec();
    const rec = new Ctor();
    rec.lang = langBcp47(fromLang);
    rec.continuous = false; // segmented recognition; restart splices segments
    rec.interimResults = true;
    lastEventRef.current = Date.now();
    rec.onresult = (e) => {
      if (recRef.current !== rec) return;
      lastEventRef.current = Date.now();
      gotResultRef.current = true;
      deafStrikesRef.current = 0;
      rapidRef.current = { count: 0, windowStart: Date.now() };
      let partial = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (!result) continue;
        if (result.isFinal) {
          const text = simplifyIfZh(result[0].transcript.trim(), fromLang);
          if (text) enqueueSource(text);
        } else {
          partial += simplifyIfZh(result[0].transcript, fromLang);
        }
      }
      setInterim(partial.trim());
      // Auto sentence break: a very long interim segment is finalized by
      // stopping this segment; onend starts the next one.
      if (partial.trim().length >= 90) {
        try { rec.stop(); } catch { /* already stopped */ }
      }
    };
    rec.onerror = (e) => {
      if (recRef.current !== rec) return;
      lastEventRef.current = Date.now();
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        clearTimers();
        detachRec();
        setStatus("idle");
        setInterim("");
        setError(`字幕已停止，未生成任何模拟字幕。${MIC_PERMISSION_MSG}`);
      }
      // no-speech / aborted / network: onend restart path handles recovery.
    };
    rec.onend = () => {
      if (recRef.current !== rec) return;
      recRef.current = null;
      lastEventRef.current = Date.now();
      setInterim("");
      if (statusRef.current !== "running" || speakingRef.current) return;
      const now = Date.now();
      if (now - rapidRef.current.windowStart > 10000) {
        rapidRef.current = { count: 0, windowStart: now };
      }
      rapidRef.current.count += 1;
      if (!gotResultRef.current) deafStrikesRef.current += 1;
      // System recognition keeps ending with no result: it is receiving
      // no audio on this device. Switch to recording segments + server
      // transcription instead of pausing or blaming the user.
      if (
        !gotResultRef.current &&
        deafStrikesRef.current >= 4 &&
        recorderSupported()
      ) {
        markWebkitDeaf();
        setError("系统识别没收到声音，已切换录音识别，电平动起来说明收到声音了。");
        void startRecordSegment();
        return;
      }
      if (rapidRef.current.count > 10) {
        if (recorderSupported()) {
          markWebkitDeaf();
          setError("系统识别反复中断，已切换录音识别继续字幕。");
          void startRecordSegment();
          return;
        }
        clearTimers();
        setStatus("paused");
        statusRef.current = "paused";
        pauseStartRef.current = Date.now();
        setError("语音识别反复中断，已自动暂停并释放麦克风。检查网络与权限后点「继续」。");
        return;
      }
      scheduleRestart(300);
    };
    recRef.current = rec;
    try {
      rec.start();
    } catch {
      recRef.current = null;
      scheduleRestart(800);
    }
  };

  const startWatchdog = () => {
    clearTimers();
    watchdogRef.current = window.setInterval(() => {
      if (statusRef.current !== "running" || speakingRef.current) return;
      // Hung session: no result/end for 12s while supposedly listening.
      if (recRef.current && Date.now() - lastEventRef.current > 12000) {
        detachRec();
        setInterim("");
        scheduleRestart(200);
      }
    }, 1000);
  };

  const start = async () => {
    stopSpeaking();
    setError(null);
    setLines([]);
    setInterim("");
    setViewingId(null);
    startedAtRef.current = Date.now();
    pausedTotalRef.current = 0;
    pauseStartRef.current = 0;
    rapidRef.current = { count: 0, windowStart: Date.now() };
    deafStrikesRef.current = 0;
    gotResultRef.current = false;
    try {
      const r = await api.createSubtitleSession({ fromLang, toLang });
      sessionIdRef.current = r.id;
      setSessionId(r.id);
      void queryClient.invalidateQueries({ queryKey: ["subtitle-sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    } catch {
      sessionIdRef.current = null;
      setSessionId(null);
      setError("字幕历史保存不可用（可能离线），字幕仍会在本页显示，可导出 TXT。");
    }
    setStatus("running");
    statusRef.current = "running";
    startWatchdog();
    startSegment();
  };

  const pause = () => {
    clearTimers();
    detachRec();
    cancelRecorderSegment();
    stopSpeaking();
    speakingRef.current = false;
    setInterim("");
    pauseStartRef.current = Date.now();
    setStatus("paused");
    statusRef.current = "paused";
  };

  const resume = () => {
    if (pauseStartRef.current) {
      pausedTotalRef.current += Date.now() - pauseStartRef.current;
      pauseStartRef.current = 0;
    }
    rapidRef.current = { count: 0, windowStart: Date.now() };
    setError(null);
    setStatus("running");
    statusRef.current = "running";
    startWatchdog();
    startSegment();
  };

  const end = () => {
    clearTimers();
    detachRec();
    cancelRecorderSegment();
    stopSpeaking();
    speakingRef.current = false;
    setInterim("");
    setStatus("ended");
    statusRef.current = "ended";
    void queryClient.invalidateQueries({ queryKey: ["subtitle-sessions"] });
  };

  // Leaving the page / backgrounding releases mic + TTS and pauses.
  useEffect(() => {
    if (!active && statusRef.current === "running") pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && statusRef.current === "running") pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      clearTimers();
      detachRec();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest subtitle in view (synchronized scrolling).
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, interim]);

  const retryLine = (line: SubtitleLine) => {
    setError(null);
    const retrying = { ...line, status: "translating" as const };
    setLines((prev) => prev.map((l) => (l.key === line.key ? retrying : l)));
    void translateLine(retrying);
  };

  const exportTxt = (exportLines: SubtitleLine[]) => {
    const body = exportLines
      .map((l) => `[${formatOffset(l.offsetMs)}] ${l.source}\n${l.translation || "（译文待重试）"}`)
      .join("\n\n");
    downloadText(
      `双语字幕-${new Date().toISOString().slice(0, 10)}.txt`,
      `双语字幕（${langLabel(fromLang)} → ${langLabel(toLang)}）\n\n${body}\n`,
    );
  };

  const openSession = async (id: number) => {
    try {
      const r = await api.getSubtitleSession({ id });
      if (!r.session) return;
      end();
      sessionIdRef.current = r.session.id;
      setSessionId(r.session.id);
      setViewingId(r.session.id);
      setLines(
        r.session.lines.map((l) => ({
          key: `s${l.id}`,
          id: l.id,
          source: l.sourceText,
          translation: l.translatedText,
          status: l.status,
          offsetMs: l.offsetMs,
        })),
      );
      setStatus("ended");
      statusRef.current = "ended";
    } catch {
      setError("字幕历史加载失败，请检查网络后重试。");
    }
  };

  const deleteSession = async (id: number) => {
    try {
      await api.deleteSubtitleSession({ id });
      if (viewingId === id) {
        setViewingId(null);
        setLines([]);
      }
      void queryClient.invalidateQueries({ queryKey: ["subtitle-sessions"] });
    } catch {
      setError("删除失败，请检查网络后重试。");
    }
  };

  return (
    <div>
      <div className="card flex items-center gap-2 p-3">
        <Captions size={20} className="shrink-0 text-[var(--accent)]" />
        <p className="min-w-0 flex-1 text-sm leading-relaxed">
          自动识别对方说的语言，译成{langLabel(toLang)}，原文与译文同步滚动，不用选语言。
          {status === "running"
            ? recordingMode
              ? " 正在录音识别，电平动起来说明收到声音了。"
              : " 正在听…"
            : status === "paused"
              ? " 已暂停，麦克风已释放。"
              : ""}
        </p>
        <span aria-live="polite" className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status === "running" ? "bg-[var(--warm-soft)] text-[var(--warm)]" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`}>
          {status === "running" ? "● 字幕中" : status === "paused" ? "已暂停" : status === "ended" ? "已结束" : "待开始"}
        </span>
      </div>

      {status === "running" && recordingMode && (
        <div className="card mt-3 px-4 py-2">
          <Waveform active levels={levels} />
        </div>
      )}

      {!supported && (
        <p className="card mt-3 p-4 text-sm leading-relaxed" role="alert">
          当前浏览器不支持语音识别和录音，无法生成实时字幕（不会用模拟字幕代替）。请换用 Chrome 或 Safari；也可以用下方手动补录逐句翻译。
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {status === "idle" || status === "ended" ? (
          <button type="button" onClick={() => void start()} className="press btn-primary inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full font-semibold text-white">
            <Play size={17} /> {status === "ended" ? "开始新字幕" : "开始字幕"}
          </button>
        ) : status === "running" ? (
          <>
            <button type="button" onClick={pause} className="press card inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full font-medium text-[var(--accent)]">
              <Pause size={17} /> 暂停
            </button>
            <button type="button" onClick={end} className="press card inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full font-medium text-[var(--warm)]">
              <Square size={15} /> 结束
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={resume} className="press btn-primary inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full font-semibold text-white">
              <Play size={17} /> 继续
            </button>
            <button type="button" onClick={end} className="press card inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full font-medium text-[var(--warm)]">
              <Square size={15} /> 结束
            </button>
          </>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-[var(--dim)]">字号</span>
        <button type="button" aria-label="减小字幕字号" onClick={() => setFontSize((v) => Math.max(15, v - 1))} className="press card inline-flex h-9 w-9 items-center justify-center rounded-full"><Minus size={16} /></button>
        <span className="num w-8 text-center">{fontSize}</span>
        <button type="button" aria-label="增大字幕字号" onClick={() => setFontSize((v) => Math.min(30, v + 1))} className="press card inline-flex h-9 w-9 items-center justify-center rounded-full"><Plus size={16} /></button>
        <button type="button" aria-pressed={readAloud} onClick={() => setReadAloud((v) => !v)} className={`press rounded-full px-3.5 py-2 ${readAloud ? "chip-selected font-semibold" : "card text-[var(--dim)]"}`}>
          朗读译文（与识别互斥）
        </button>
        <button type="button" disabled={lines.length === 0} onClick={() => exportTxt(lines)} className="press card inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-medium text-[var(--accent)] disabled:opacity-40">
          <Download size={15} /> 导出 TXT
        </button>
      </div>

      {error && <p className="mt-2 text-sm leading-relaxed text-[var(--warm)]" role="alert">{error}</p>}

      <div ref={listRef} aria-label="双语字幕" aria-live="polite" className="card mt-3 max-h-[52dvh] min-h-44 overflow-y-auto p-4">
        {lines.length === 0 && !interim ? (
          <p className="py-8 text-center text-sm leading-relaxed text-[var(--dim)]">
            点「开始字幕」后说话，原文与译文会逐句出现在这里并自动滚动。段与段之间可能有短暂间隙。
          </p>
        ) : (
          <div className="space-y-4">
            {lines.map((l) => (
              <div key={l.key} className="bubble-in">
                <p className="text-xs text-[var(--dim)]">{formatOffset(l.offsetMs)}</p>
                <p dir="auto" style={{ fontSize }} className="font-semibold leading-snug">{l.source}</p>
                {l.status === "translating" ? (
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--dim)]"><Loader2 size={14} className="animate-spin" /> 翻译中…</p>
                ) : l.status === "failed" ? (
                  <p className="mt-0.5 text-sm text-[var(--warm)]">
                    译文待重试（原文已保留）
                    <button type="button" onClick={() => retryLine(l)} className="press ml-2 font-medium text-[var(--accent)]">重试翻译</button>
                  </p>
                ) : (
                  <p dir="auto" style={{ fontSize: Math.max(14, fontSize - 2) }} className="mt-0.5 leading-snug text-[var(--dim)]">{l.translation}</p>
                )}
              </div>
            ))}
            {interim && (
              <p dir="auto" style={{ fontSize }} className="leading-snug text-[var(--dim)]">{interim}…</p>
            )}
          </div>
        )}
      </div>

      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const text = manual.trim();
          if (!text) return;
          if (!startedAtRef.current) startedAtRef.current = Date.now();
          setManual("");
          enqueueSource(text);
        }}
      >
        <input
          aria-label="手动补录一句字幕原文"
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          placeholder="手动补录一句（识别不可用时）"
          className="card min-w-0 flex-1 rounded-full px-4 py-2.5 text-base outline-none"
        />
        <button type="submit" disabled={!manual.trim()} className="press btn-primary shrink-0 rounded-full px-4 py-2.5 font-semibold text-white disabled:opacity-40">
          补录
        </button>
      </form>
      {sessionId !== null && status !== "idle" && (
        <p className="mt-1.5 px-1 text-xs text-[var(--dim)]">本场字幕自动保存到下方历史，可导出 TXT。</p>
      )}

      <section aria-label="字幕历史" className="mt-6">
        <h2 className="px-1 text-base font-semibold">字幕历史</h2>
        {sessions.isPending ? (
          <p className="mt-2 px-1 text-sm text-[var(--dim)]">加载中…</p>
        ) : sessions.isError ? (
          <p className="mt-2 px-1 text-sm text-[var(--warm)]">
            历史加载失败。
            <button type="button" onClick={() => void sessions.refetch()} className="press ml-2 font-medium text-[var(--accent)]">重试</button>
          </p>
        ) : (sessions.data?.items.length ?? 0) === 0 ? (
          <p className="mt-2 px-1 text-sm text-[var(--dim)]">还没有保存的字幕场次。</p>
        ) : (
          <ul className="card mt-2 divide-y divide-[var(--border)] overflow-hidden">
            {sessions.data?.items.map((s) => (
              <li key={s.id} className="flex items-center gap-2 px-4 py-3">
                <button type="button" onClick={() => void openSession(s.id)} className="min-w-0 flex-1 text-left">
                  <span className="block text-[15px] font-medium">
                    {langLabel(s.fromLang)} → {langLabel(s.toLang)} · {s.lineCount} 句
                    {viewingId === s.id ? "（查看中）" : ""}
                  </span>
                  <span className="block text-xs text-[var(--dim)]">{formatTime(s.createdAt)}</span>
                </button>
                <button type="button" aria-label="删除这场字幕" onClick={() => void deleteSession(s.id)} className="press shrink-0 rounded-full p-2 text-[var(--dim)]">
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function TypeConversation({
  settings,
  setSetting,
  active,
}: {
  settings: AppSettings;
  setSetting: (key: string, value: string) => void;
  active: boolean;
}) {
  const [presetLang, setPresetLang] = useState<Lang>(settings.myLang);
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const queryClient = useQueryClient();
  const listRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  const messages = useQuery({
    queryKey: ["messages"],
    queryFn: () => api.listMessages({}),
  });
  const items = messages.data?.messages ?? [];

  const send = useMutation({
    mutationFn: (text: string) =>
      api.sendMessageAuto({
        text,
        myLang: settings.myLang,
        theirLang: settings.theirLang,
      }),
    onSuccess: (r) => {
      setDraft("");
      setSendError(null);
      setPresetLang(r.detectedLang);
      if (
        r.detectedLang !== settings.myLang &&
        r.detectedLang !== settings.theirLang
      ) {
        setSetting("theirLang", r.detectedLang);
      }
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
      if (activeRef.current && !document.hidden) {
        speak(
          r.message.translatedText,
          r.message.toLang,
          settings.speechRate,
          settings.voiceName,
          {
            onError: () =>
              setSendError("译文已出，但自动朗读没有发声，点译文旁的喇叭重试。"),
          },
        );
      }
    },
    onError: () => setSendError("发送失败，请检查网络后重试。"),
  });
  const clear = useMutation({
    mutationFn: () => api.clearMessages({}),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["messages"] }),
  });

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items.length]);

  const mic = useSpeechToText((chunk) => {
    setDraft((d) => (d ? `${d} ${chunk}` : chunk));
  });

  const stopMic = mic.stop;
  useEffect(() => {
    if (!active) stopMic();
  }, [active, stopMic]);

  const submit = () => {
    const text = draft.trim();
    if (!text || send.isPending) return;
    mic.stop();
    primeSpeech();
    send.mutate(text);
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[var(--dim)]">
          不用选语言，直接输入你或对方的话，每句自动识别、译好并朗读。
        </p>
        {items.length > 0 &&
          (confirmClear ? (
            <span className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clear.mutate();
                  setConfirmClear(false);
                }}
                className="rounded-full btn-warm px-3 py-1.5 text-sm font-medium text-white"
              >
                确认清空
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-sm text-[var(--dim)]"
              >
                取消
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="shrink-0 px-2 py-1.5 text-sm text-[var(--dim)]"
            >
              清空对话
            </button>
          ))}
      </div>

      <div
        ref={listRef}
        aria-label="对话记录"
        className="card mt-3 max-h-[46vh] min-h-56 overflow-y-auto p-4"
      >
        {messages.isLoading ? (
          <p className="p-2 text-sm text-[var(--dim)]">加载中…</p>
        ) : items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
            <MessageCircle size={32} className="text-[var(--dim)]" />
            <p className="text-sm text-[var(--dim)]">
              还没有对话。在下面输入或点麦克风说话开始，不用选语言。
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {items.map((m) => {
              const mine = m.speaker === "me";
              return (
                <li
                  key={m.id}
                  className={`bubble-in flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      mine
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "bg-[var(--warm-soft)] text-[var(--warm)]"
                    }`}
                  >
                    {mine ? <User size={16} /> : <Users size={16} />}
                  </span>
                  <div
                    className={`max-w-[82%] rounded-[20px] px-4 py-3 text-[var(--text)] ${
                      mine
                        ? "rounded-br-md border border-[color-mix(in_srgb,var(--accent-bright)_26%,transparent)] bg-[var(--accent-soft)]"
                        : "rounded-bl-md bg-[var(--surface-alt)]"
                    }`}
                  >
                    <p
                      className={`text-xs font-medium ${mine ? "text-[var(--accent)]" : "text-[var(--warm)]"}`}
                    >
                      {mine ? "我" : "对方"} · {langLabel(m.fromLang)} →{" "}
                      {langLabel(m.toLang)} · {formatTime(m.createdAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-base leading-relaxed">
                      {m.sourceText}
                    </p>
                    <p
                      className={`mt-2 whitespace-pre-wrap border-t pt-2 text-lg leading-relaxed ${
                        "border-[var(--border)]"
                      }`}
                    >
                      {m.translatedText}
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        aria-label="朗读译文"
                        onClick={() =>
                          speak(m.translatedText, m.toLang, settings.speechRate, settings.voiceName)
                        }
                        className={`press inline-flex h-8 w-8 items-center justify-center rounded-full ${
                          mine ? "text-[var(--accent)]" : "text-[var(--dim)]"
                        }`}
                      >
                        <Volume2 size={16} />
                      </button>
                      <span>
                        <CopyButton text={m.translatedText} label="复制译文" />
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {mic.listening && (
        <div className="fade-swap mt-3">
          <Waveform active={mic.listening} levels={mic.levels} />
        </div>
      )}
      <div className="mt-3 flex items-end gap-2">
        <button
          type="button"
          aria-label={mic.listening ? "停止语音输入" : "语音输入"}
          onClick={() =>
            mic.listening
              ? mic.stop()
              : mic.start(presetLang)
          }
          className={`press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
            mic.listening
              ? "recording-ring bg-[var(--warm-soft)] text-[var(--warm)] ring-1 ring-[color-mix(in_srgb,var(--warm)_45%,transparent)]"
              : "card text-[var(--accent)]"
          }`}
        >
          {mic.listening ? <Square size={20} /> : <Mic size={20} />}
        </button>
        <div className="card flex-1 rounded-[24px] px-4 py-2">
          <textarea
            {...FIELDS.sendMessageAuto.text}
            aria-label="输入要翻译的文字，自动识别语言"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="输入文字，回车发送并翻译…"
            rows={2}
            className="w-full resize-none bg-transparent text-base outline-none placeholder:text-[var(--dim)]"
          />
          {mic.interim && <p className="text-sm text-[var(--dim)]">{mic.interim}…</p>}
        </div>
        <button
          type="button"
          aria-label="发送并翻译"
          disabled={!draft.trim() || send.isPending}
          onClick={submit}
          className="press btn-primary inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-40"
        >
          {send.isPending ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <ArrowUp size={20} />
          )}
        </button>
      </div>
      {mic.error && <p className="mt-2 text-sm text-[var(--warm)]">{mic.error}</p>}
      {sendError && <p className="mt-2 text-sm text-[var(--warm)]">{sendError}</p>}
    </div>
  );
}

/* ---------- photo translation tab ---------- */

type OcrResult = ApiResponse<typeof api, "ocrTranslate">;

/** Downscale to max 1600px JPEG so upload stays fast and within limits. */
function fileToJpegBase64(
  file: File,
): Promise<{ dataBase64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1600;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) {
        URL.revokeObjectURL(url);
        reject(new Error("图片处理失败"));
        return;
      }
      ctx2d.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      // Preview uses the downscaled JPEG blob, and the original file's
      // object URL is revoked immediately: keeping the full-size original
      // alive for the whole session was a per-photo memory leak.
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          canvas.width = 0;
          canvas.height = 0;
          resolve({
            dataBase64: dataUrl.split(",")[1] ?? "",
            mimeType: "image/jpeg",
            previewUrl: blob ? URL.createObjectURL(blob) : dataUrl,
          });
        },
        "image/jpeg",
        0.85,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("图片读取失败，请换一张试试"));
    };
    img.src = url;
  });
}

function PhotoTab({ settings }: { settings: AppSettings }) {
  const [to, setTo] = useState<Lang>("zh");
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<OcrResult | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [docPending, setDocPending] = useState(false);
  const [docProgress, setDocProgress] = useState<{ done: number; total: number } | null>(null);
  const previewRef = useRef<string | null>(null);
  const docGenRef = useRef(0);
  const setPreviewUrl = (next: string | null) => {
    if (previewRef.current?.startsWith("blob:")) {
      URL.revokeObjectURL(previewRef.current);
    }
    previewRef.current = next;
    setPreview(next);
  };
  useEffect(
    () => () => {
      if (previewRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(previewRef.current);
      }
      docGenRef.current += 1;
    },
    [],
  );
  // Real acquisition states: picker open (camera authorization / album /
  // file chooser), then reading the chosen file before OCR starts.
  const [picker, setPicker] = useState<"camera" | "album" | "doc" | null>(null);
  const [reading, setReading] = useState(false);
  const [lastSource, setLastSource] = useState<
    | { kind: "image"; dataBase64: string; mimeType: string }
    | { kind: "doc"; text: string; name: string }
    | null
  >(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const applyResult = (r: OcrResult) => {
    setResult(r);
    setSelected(r.segments.length > 0 ? 0 : null);
    setSaved(false);
    setError(
      r.segments.length === 0
        ? "没有识别到文字，请换一张更清晰的，或靠近文字重新拍。"
        : null,
    );
  };

  const ocr = useMutation({
    mutationFn: (args: { dataBase64: string; mimeType: string; toLang: Lang }) =>
      api.ocrTranslate({
        dataBase64: args.dataBase64,
        mimeType: args.mimeType,
        to: args.toLang,
      }),
    onSuccess: applyResult,
    onError: () => setError("识别失败，请检查网络后重试。"),
  });

  const save = useMutation({
    mutationFn: () => {
      if (!result) throw new Error("没有可保存的结果");
      return api.saveTranslation({
        sourceText: result.fullSource,
        translatedText: result.fullTranslation,
        fromLang: isLang(result.detectedLang) ? result.detectedLang : "en",
        toLang: to,
        kind: "photo",
      });
    },
    onSuccess: () => {
      setSaved(true);
      void queryClient.invalidateQueries({ queryKey: ["history"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  const translateDoc = async (text: string, toLang: Lang) => {
    const gen = ++docGenRef.current;
    setDocPending(true);
    setError(null);
    // Split into <=3000-char chunks on paragraph boundaries so long
    // documents translate progressively instead of failing at 8000 chars.
    const chunks: string[] = [];
    let current = "";
    for (const para of text.split(/\n{2,}/)) {
      const piece = para.trim();
      if (!piece) continue;
      if (piece.length > 3000) {
        if (current) { chunks.push(current); current = ""; }
        for (let i = 0; i < piece.length; i += 3000) chunks.push(piece.slice(i, i + 3000));
      } else if ((current + "\n\n" + piece).length > 3000) {
        chunks.push(current);
        current = piece;
      } else {
        current = current ? `${current}\n\n${piece}` : piece;
      }
    }
    if (current) chunks.push(current);
    setDocProgress({ done: 0, total: chunks.length });
    const segments: { source: string; translation: string }[] = [];
    let detected = "en";
    try {
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i] ?? "";
        const r = await withTimeout(
          api.translate({
            text: chunk,
            from: "auto",
            to: toLang,
            style: "natural",
            scene: "daily",
            sentenceBySentence: true,
          }),
          60000,
        );
        if (docGenRef.current !== gen) return; // superseded by a newer doc/lang
        detected = r.fromLang;
        if (r.sentences.length > 0) segments.push(...r.sentences);
        else segments.push({ source: chunk, translation: r.translation });
        setDocProgress({ done: i + 1, total: chunks.length });
        applyResult({
          detectedLang: detected,
          segments: [...segments],
          fullSource: text.slice(0, 8000),
          fullTranslation: segments.map((x) => x.translation).join("\n").slice(0, 8000),
        });
      }
      markReachable();
    } catch (e) {
      if (docGenRef.current !== gen) return;
      if (isNetworkError(e)) setSuspectedOffline(true);
      setError(
        segments.length > 0
          ? `文档翻译中断（已完成 ${segments.length} 段并保留在下方），检查网络后点重试可重新翻译。`
          : "文档翻译失败，请检查网络后重试。",
      );
    } finally {
      if (docGenRef.current === gen) {
        setDocPending(false);
        setDocProgress(null);
      }
    }
  };

  const openPicker = (
    kind: "camera" | "album" | "doc",
    ref: React.RefObject<HTMLInputElement | null>,
  ) => {
    setPicker(kind);
    // If the user cancels the system picker, focus returns with no file;
    // clear the "opening" state shortly after so it never sticks.
    const onFocus = () => {
      window.setTimeout(() => setPicker(null), 600);
    };
    window.addEventListener("focus", onFocus, { once: true });
    ref.current?.click();
  };

  const handleFile = (file: File | undefined) => {
    setPicker(null);
    if (!file) return;
    setError(null);
    setResult(null);
    setReading(true);
    fileToJpegBase64(file)
      .then(({ dataBase64, mimeType, previewUrl }) => {
        setPreviewUrl(previewUrl);
        setLastSource({ kind: "image", dataBase64, mimeType });
        ocr.mutate({ dataBase64, mimeType, toLang: to });
      })
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "图片处理失败"),
      )
      .finally(() => setReading(false));
  };

  const handleDoc = (file: File | undefined) => {
    setPicker(null);
    if (!file) return;
    setError(null);
    setResult(null);
    file
      .text()
      .then((raw) => {
        const text = raw.trim();
        if (!text) {
          setError("这个文档是空的，换一个有文字的文档试试。");
          return;
        }
        if (text.length > 30000) {
          setError("文档太长了（超过 30000 字），请拆成几部分分别导入翻译。");
          return;
        }
        setPreviewUrl(null);
        setLastSource({ kind: "doc", text, name: file.name });
        void translateDoc(text, to);
      })
      .catch(() => setError("文档读取失败，请换一个 TXT/MD/CSV 文档试试。"));
  };

  const changeTargetLang = (v: Lang | "auto") => {
    if (v === "auto") return;
    setTo(v);
    if (!lastSource) return;
    if (lastSource.kind === "image") {
      ocr.mutate({
        dataBase64: lastSource.dataBase64,
        mimeType: lastSource.mimeType,
        toLang: v,
      });
    } else {
      void translateDoc(lastSource.text, v);
    }
  };

  const retryLast = () => {
    if (!lastSource) return;
    setError(null);
    if (lastSource.kind === "image") {
      ocr.mutate({
        dataBase64: lastSource.dataBase64,
        mimeType: lastSource.mimeType,
        toLang: to,
      });
    } else {
      void translateDoc(lastSource.text, to);
    }
  };

  const busy = ocr.isPending || docPending;
  const selectedSegment =
    selected !== null ? result?.segments[selected] : undefined;

  const corners = [
    "left-4 top-4 rounded-tl-[14px] border-l-[3px] border-t-[3px]",
    "right-4 top-4 rounded-tr-[14px] border-r-[3px] border-t-[3px]",
    "bottom-4 left-4 rounded-bl-[14px] border-b-[3px] border-l-[3px]",
    "bottom-4 right-4 rounded-br-[14px] border-b-[3px] border-r-[3px]",
  ];

  return (
    <div>
      <PageHeader
        title="拍照翻译"
        subtitle="菜单、路牌、文件、截图 · 识别后逐段对照翻译"
      />

      <div className="card flex items-center gap-3 p-3">
        <span className="flex shrink-0 items-center gap-1.5 pl-1 text-sm font-medium text-[var(--dim)]">
          <Languages size={16} className="text-[var(--accent)]" />
          译为
        </span>
        <LangSelect label="拍照翻译目标语言" value={to} onChange={changeTargetLang} />
      </div>

      {/* viewfinder */}
      <div
        className="card relative mt-3 aspect-[4/3] w-full overflow-hidden"
        style={
          preview
            ? undefined
            : {
                backgroundImage:
                  "radial-gradient(90% 90% at 50% 0%, var(--bg-glow-1), transparent 65%), linear-gradient(160deg, var(--card-from), var(--card-to))",
              }
        }
        aria-label="相机取景框"
      >
        {preview ? (
          <img
            src={preview}
            alt="待识别的图片"
            className="absolute inset-0 h-full w-full bg-black/85 object-contain"
          />
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.13]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
                backgroundSize: "33.333% 33.333%",
              }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--border)]">
                {lastSource?.kind === "doc" ? (
                  <FileText size={30} />
                ) : (
                  <Camera size={30} />
                )}
              </span>
              <p className="text-lg font-semibold">
                {lastSource?.kind === "doc"
                  ? lastSource.name
                  : "把文字放进取景框"}
              </p>
              <p className="max-w-64 text-sm leading-relaxed text-[var(--dim)]">
                {lastSource?.kind === "doc"
                  ? "文档内容已导入，下方是逐句对照译文"
                  : "拍下外文菜单、路牌、商品说明或文件，自动识别全部文字并翻译"}
              </p>
            </div>
          </>
        )}

        {corners.map((c) => (
          <span
            key={c}
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 h-7 w-7 border-[var(--accent)] opacity-80 ${c}`}
          />
        ))}

        {busy && (
          <>
            <span
              aria-hidden="true"
              className="scan-line scan-beam pointer-events-none absolute left-5 right-5 z-10 h-[2px] rounded-full"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[var(--accent-bright)]/[0.04]"
            />
          </>
        )}

        <span
          className="absolute left-1/2 top-3 z-10 inline-flex max-w-[92%] -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur"
          aria-live="polite"
        >
          {picker === "camera" ? (
            <>
              <Loader2 size={13} className="animate-spin" />
              正在打开相机，请允许相机权限
            </>
          ) : picker === "album" ? (
            <>
              <Loader2 size={13} className="animate-spin" /> 正在打开相册…
            </>
          ) : picker === "doc" ? (
            <>
              <Loader2 size={13} className="animate-spin" /> 正在打开文件…
            </>
          ) : reading ? (
            <>
              <Loader2 size={13} className="animate-spin" /> 正在读取图片…
            </>
          ) : busy ? (
            <>
              <Loader2 size={13} className="animate-spin" />
              {docPending ? `文档翻译中${docProgress ? ` ${docProgress.done}/${docProgress.total}` : ""}` : "OCR 识别中"}
            </>
          ) : result && result.segments.length > 0 ? (
            <>
              <Check size={13} /> 识别完成 · 共 {result.segments.length} 段
            </>
          ) : (
            <>
              <ScanLine size={13} /> 对准文字后拍照
            </>
          )}
        </span>
      </div>

      {busy && (
        <div className="mt-3" aria-live="polite">
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-alt)]">
            <div className="progress-indeterminate h-full w-1/3 rounded-full bg-[var(--accent-bright)]" />
          </div>
          <p className="mt-2 text-center text-sm text-[var(--dim)]">
            {docPending
              ? `正在逐段翻译文档…${docProgress ? `（${docProgress.done}/${docProgress.total} 段）` : ""}`
              : "正在识别图片中的全部文字并翻译…"}
          </p>
        </div>
      )}

      {/* entry points */}
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {(
          [
            {
              kind: "camera" as const,
              ref: cameraRef,
              icon: <Camera size={21} />,
              label: "拍照翻译",
              sub: "打开相机",
              primary: true,
            },
            {
              kind: "album" as const,
              ref: albumRef,
              icon: <ImagePlus size={21} />,
              label: "从相册导入",
              sub: "截图、照片",
              primary: false,
            },
            {
              kind: "doc" as const,
              ref: docRef,
              icon: <FileText size={21} />,
              label: "文档导入",
              sub: "TXT/MD/CSV",
              primary: false,
            },
          ]
        ).map((entry) => (
          <button
            key={entry.kind}
            type="button"
            aria-busy={picker === entry.kind}
            onClick={() => openPicker(entry.kind, entry.ref)}
            className={`press card flex flex-col items-center gap-2 rounded-[20px] px-2 py-4 ${
              entry.primary
                ? "border-[color-mix(in_srgb,var(--accent-bright)_38%,transparent)]"
                : ""
            }`}
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                entry.primary
                  ? "btn-primary text-white"
                  : "bg-[var(--accent-soft)] text-[var(--accent)]"
              }`}
            >
              {picker === entry.kind ? (
                <Loader2 size={21} className="animate-spin" />
              ) : (
                entry.icon
              )}
            </span>
            <span className="text-[15px] font-semibold leading-tight text-[var(--text)]">
              {entry.label}
            </span>
            <span className="-mt-1 text-[11px] leading-tight text-[var(--dim)]">
              {picker === entry.kind ? "打开中…" : entry.sub}
            </span>
          </button>
        ))}
      </div>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        aria-label="拍照"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={albumRef}
        type="file"
        accept="image/*"
        aria-label="从相册选择图片"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={docRef}
        type="file"
        accept=".txt,.md,.csv,.json,.log,text/plain,text/markdown,text/csv,application/json"
        aria-label="导入文档"
        className="hidden"
        onChange={(e) => {
          handleDoc(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {/* shooting tips */}
      <div className="card mt-3 grid grid-cols-3 divide-x divide-[var(--border)] py-3">
        {[
          [Sun, "光线充足"],
          [Maximize2, "文字占满画面"],
          [ScanLine, "避免反光倾斜"],
        ].map(([Icon, label]) => {
          const TipIcon = Icon as typeof Sun;
          return (
            <div
              key={label as string}
              className="flex flex-col items-center gap-1.5 px-2 text-center"
            >
              <TipIcon size={19} className="text-[var(--accent)]" />
              <span className="text-xs text-[var(--dim)]">{label as string}</span>
            </div>
          );
        })}
      </div>

      {error && (
        <div
          className="card mt-3 flex items-center justify-between gap-2 px-4 py-3"
          role="alert"
        >
          <p className="text-sm text-[var(--warm)]">{error}</p>
          {lastSource && (
            <button
              type="button"
              onClick={retryLast}
              className="press inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[var(--accent)]"
            >
              <RefreshCw size={15} /> 重试
            </button>
          )}
        </div>
      )}

      {result && result.segments.length > 0 && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-base font-semibold">
              <Check size={17} className="text-[var(--success)]" />
              {lastSource?.kind === "doc" ? "文档译文" : "识别结果"}
              <span className="ml-2 text-sm font-normal text-[var(--dim)]">
                {langLabel(result.detectedLang)} → {langLabel(to)} · 共{" "}
                {result.segments.length} 段
              </span>
            </h2>
            <div className="flex items-center gap-1.5">
              <CopyPill text={result.fullTranslation} label="复制全部" />
              <ToolbarButton
                label="导出双语 TXT"
                onClick={() =>
                  downloadText(
                    `双语对照-${new Date().toISOString().slice(0, 10)}.txt`,
                    result.segments.map((x) => `${x.source}\n${x.translation}`).join("\n\n") + "\n",
                  )
                }
              >
                <Download size={16} />
              </ToolbarButton>
              <SharePill text={result.fullTranslation} label="分享" />
              <ToolbarButton
                label={saved ? "已保存" : "保存到历史"}
                active={saved}
                disabled={save.isPending || saved}
                onClick={() => save.mutate()}
              >
                <History size={16} />
              </ToolbarButton>
            </div>
          </div>
          <p className="mt-1 px-0.5 text-xs text-[var(--dim)]">
            点任意一段，查看它的原文与译文对照。
          </p>

          {selectedSegment && (
            <section
              aria-label="选中段落对照"
              className="card-accent bubble-in mt-3 p-5"
              key={selected ?? 0}
            >
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)]/70 px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                第 {(selected ?? 0) + 1} 段 · {langLabel(result.detectedLang)}
              </p>
              <p className="mt-2.5 whitespace-pre-wrap text-base text-[var(--dim)]">
                {selectedSegment.source}
              </p>
              <div className="my-3 h-px bg-[var(--border)]" aria-hidden="true" />
              <p dir="auto" className="whitespace-pre-wrap text-[21px] font-medium leading-relaxed">
                {selectedSegment.translation}
              </p>
              <div className="mt-3 flex items-center justify-end gap-1.5">
                <ToolbarButton
                  label="朗读"
                  onClick={() =>
                    speak(
                      selectedSegment.translation,
                      to,
                      settings.speechRate,
                      settings.voiceName,
                    )
                  }
                >
                  <Volume2 size={16} />
                </ToolbarButton>
                <CopyPill text={selectedSegment.translation} label="复制" />
              </div>
            </section>
          )}

          <ul className="card mt-3 divide-y divide-[var(--border)] overflow-hidden">
            {result.segments.map((seg, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => setSelected(i)}
                  className={`press flex w-full items-start gap-3 p-4 text-left transition-colors ${
                    selected === i ? "bg-[var(--accent-soft)]" : ""
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      selected === i
                        ? "btn-primary text-white"
                        : "bg-[var(--surface-alt)] text-[var(--dim)]"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-[var(--dim)]">
                      {seg.source}
                    </span>
                    <span className="mt-0.5 block text-base">{seg.translation}</span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="mt-1 shrink-0 text-[var(--dim)]"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------- 我的 tab ---------- */

type MineView =
  | "home" | "history" | "favorites" | "vocab" | "glossary"
  | "learn" | "practice" | "membership" | "settings" | "quality" | "feedback" | "help" | "privacy";

function MineRow({
  icon,
  label,
  detail,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  detail?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-[var(--accent-soft)]/50"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[var(--accent-soft)] text-[var(--accent)]">
        {icon}
      </span>
      <span className="min-w-0 flex-1 text-base">{label}</span>
      {detail && <span className="shrink-0 text-sm text-[var(--dim)]">{detail}</span>}
      <ChevronRight size={17} className="shrink-0 text-[var(--dim)]" />
    </button>
  );
}

function SubPage({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="page-enter">
      <div className="flex items-center gap-1 px-0.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回我的"
          className="press inline-flex items-center gap-0.5 py-1 pr-2 text-base font-medium text-[var(--accent)]"
        >
          <ChevronLeft size={20} /> 我的
        </button>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function HistoryList({
  favoritesOnly,
  settings,
  onLoad,
}: {
  favoritesOnly: boolean;
  settings: AppSettings;
  onLoad: (item: HistoryItem) => void;
}) {
  const [query, setQuery] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  // 阶段 A-3 历史筛选：语言 / 时间 / 收藏状态（关键词见上方搜索框）
  const [langFilter, setLangFilter] = useState("");
  const [timeRange, setTimeRange] = useState<"all" | "today" | "week" | "month">("all");
  const [favOnly, setFavOnly] = useState(false);
  const sinceMs = (() => {
    if (timeRange === "all") return 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    if (timeRange === "week") d.setDate(d.getDate() - 6);
    if (timeRange === "month") d.setDate(d.getDate() - 29);
    return d.getTime();
  })();
  const filtersActive = !!query || !!langFilter || timeRange !== "all" || favOnly;
  const clearFilters = () => {
    setQuery("");
    setLangFilter("");
    setTimeRange("all");
    setFavOnly(false);
  };
  const queryClient = useQueryClient();
  const history = useQuery({
    queryKey: ["history", favoritesOnly, query, langFilter, timeRange, favOnly],
    queryFn: () =>
      api.listHistory({
        favoritesOnly: favoritesOnly || favOnly,
        query,
        lang: langFilter,
        sinceMs,
      }),
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["history"] });
    void queryClient.invalidateQueries({ queryKey: ["stats"] });
  };
  const toggleFav = useMutation({
    mutationFn: (id: number) => api.toggleFavorite({ id }),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteHistory({ id }),
    onSuccess: invalidate,
  });
  const clear = useMutation({
    mutationFn: () => api.clearHistory({}),
    onSuccess: () => {
      setConfirmClear(false);
      invalidate();
    },
  });
  const items = history.data?.items ?? [];

  return (
    <div>
      <div className="flex items-center gap-2 rounded-full bg-[var(--surface)] px-4 border border-[var(--border)]">
        <Search size={17} className="shrink-0 text-[var(--dim)]" />
        <input
          {...FIELDS.listHistory.query}
          aria-label="搜索历史记录"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索原文或译文…"
          className="w-full bg-transparent py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
        />
        {query && (
          <IconButton label="清除搜索" onClick={() => setQuery("")}>
            <X size={16} />
          </IconButton>
        )}
      </div>

      {/* filters: language / time / favorites */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="历史筛选">
        <LangSelect
          label="按语言筛选"
          compact
          includeAuto
          autoLabel="全部语言"
          value={langFilter === "" ? "auto" : (langFilter as Lang)}
          onChange={(v) => setLangFilter(v === "auto" ? "" : v)}
        />
        {(
          [
            ["all", "全部时间"],
            ["today", "今天"],
            ["week", "近 7 天"],
            ["month", "近 30 天"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={timeRange === value}
            onClick={() => setTimeRange(value)}
            className={`press rounded-full px-3.5 py-2 text-sm ${
              timeRange === value
                ? "chip-selected font-semibold"
                : "card text-[var(--dim)]"
            }`}
          >
            {label}
          </button>
        ))}
        {!favoritesOnly && (
          <button
            type="button"
            aria-pressed={favOnly}
            onClick={() => setFavOnly((v) => !v)}
            className={`press inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm ${
              favOnly ? "chip-selected font-semibold" : "card text-[var(--dim)]"
            }`}
          >
            <Star size={14} fill={favOnly ? "currentColor" : "none"} /> 仅收藏
          </button>
        )}
      </div>
      {!history.isLoading && !history.isError && (
        <p className="mt-2 flex items-center gap-2 px-1 text-sm text-[var(--dim)]">
          共 {items.length} 条{filtersActive ? "（已筛选）" : ""}
          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="press font-medium text-[var(--accent)]"
            >
              清除筛选
            </button>
          )}
        </p>
      )}

      {!favoritesOnly && items.length > 0 && (
        <div className="mt-2 flex items-center justify-end gap-2">
          {confirmClear ? (
            <>
              <span className="text-xs text-[var(--dim)]">只清空未收藏的，收藏保留</span>
              <button
                type="button"
                onClick={() => clear.mutate()}
                className="rounded-full btn-warm px-3 py-1.5 text-sm font-medium text-white"
              >
                确认清空
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-sm text-[var(--dim)]"
              >
                取消
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-2 py-1.5 text-sm text-[var(--dim)]"
            >
              清空历史
            </button>
          )}
        </div>
      )}

      {history.isLoading ? (
        <p className="mt-4 text-sm text-[var(--dim)]">加载中…</p>
      ) : history.isError ? (
        <p className="mt-4 card flex items-center justify-between gap-2 p-4 text-sm text-[var(--warm)]" role="alert">
          历史记录加载失败，可能是网络问题。
          <button
            type="button"
            onClick={() => void history.refetch()}
            className="press inline-flex shrink-0 items-center gap-1 font-medium text-[var(--accent)]"
          >
            <RefreshCw size={15} /> 重试
          </button>
        </p>
      ) : items.length === 0 ? (
        <p className="mt-4 card p-4 text-sm text-[var(--dim)] border border-[var(--border)]">
          {filtersActive
            ? "没有符合筛选条件的记录，换个关键词或清除筛选试试。"
            : favoritesOnly
              ? "还没有收藏。在历史记录里点星星，就能把常用翻译收藏到这里。"
              : "还没有记录。翻译过的文字会自动保存到这里。"}
        </p>
      ) : (
        <ul className="mt-3 card divide-y divide-[var(--border)] overflow-hidden">
          {items.map((item) => (
            <li key={item.id} className="p-4">
              <button
                type="button"
                onClick={() => onLoad(item)}
                className="block w-full text-left"
                aria-label={`载入翻译：${item.sourceText}`}
              >
                <p className="line-clamp-2 text-base">{item.sourceText}</p>
                <p className="mt-1 line-clamp-2 text-base text-[var(--accent)]">
                  {item.translatedText}
                </p>
              </button>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-[var(--dim)]">
                  {langLabel(item.fromLang)} → {langLabel(item.toLang)}
                  {item.kind === "voice" ? " · 语音" : item.kind === "photo" ? " · 拍照" : ""}
                  {" · "}
                  {formatTime(item.createdAt)}
                </span>
                <div className="flex items-center gap-0.5">
                  <IconButton
                    label={item.favorite ? "取消收藏" : "收藏"}
                    active={item.favorite}
                    onClick={() => toggleFav.mutate(item.id)}
                  >
                    <Star size={17} fill={item.favorite ? "currentColor" : "none"} />
                  </IconButton>
                  <IconButton
                    label="朗读译文"
                    onClick={() =>
                      speak(item.translatedText, item.toLang, settings.speechRate, settings.voiceName)
                    }
                  >
                    <Volume2 size={17} />
                  </IconButton>
                  <CopyButton text={item.translatedText} label="复制译文" />
                  <IconButton label="删除这条记录" onClick={() => remove.mutate(item.id)}>
                    <Trash2 size={17} />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function VocabList({ settings }: { settings: AppSettings }) {
  const queryClient = useQueryClient();
  const vocab = useQuery({
    queryKey: ["vocab"],
    queryFn: () => api.listVocab({}),
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["vocab"] });
    void queryClient.invalidateQueries({ queryKey: ["stats"] });
  };
  const toggle = useMutation({
    mutationFn: (id: number) => api.toggleMastered({ id }),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteVocab({ id }),
    onSuccess: invalidate,
  });
  const items = vocab.data?.items ?? [];
  const masteredCount = items.filter((i) => i.mastered).length;

  return (
    <div>
      <p className="px-1 text-sm text-[var(--dim)]">
        共 {items.length} 个单词，已掌握 {masteredCount} 个。查词时点「加入生词本」即可收藏。
      </p>
      {vocab.isLoading ? (
        <p className="mt-4 text-sm text-[var(--dim)]">加载中…</p>
      ) : items.length === 0 ? (
        <p className="mt-4 card p-4 text-sm text-[var(--dim)] border border-[var(--border)]">
          生词本还是空的。在「翻译」页下方查一个单词，加入生词本开始积累。
        </p>
      ) : (
        <ul className="mt-3 card divide-y divide-[var(--border)] overflow-hidden">
          {items.map((item: VocabItem) => (
            <li key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-lg font-semibold ${item.mastered ? "text-[var(--dim)] line-through" : ""}`}>
                    {item.word}
                    {item.phonetic && (
                      <span className="ml-2 text-sm font-normal text-[var(--dim)]">
                        {item.phonetic}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-base">{item.meaning}</p>
                  {item.example && (
                    <p className="mt-1 text-sm text-[var(--dim)]">{item.example}</p>
                  )}
                  {item.sourceLabel && (
                    <p className="mt-1 text-xs text-[var(--dim)]">
                      来源：{item.sourceLabel}
                      {item.sourceUrl && (
                        <>
                          {" "}
                          <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--accent)] underline underline-offset-2">词条</a>
                        </>
                      )}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <IconButton
                    label="朗读单词"
                    onClick={() =>
                      speak(item.word, item.lang, settings.speechRate, settings.voiceName)
                    }
                  >
                    <Volume2 size={17} />
                  </IconButton>
                  <IconButton label="删除单词" onClick={() => remove.mutate(item.id)}>
                    <Trash2 size={17} />
                  </IconButton>
                </div>
              </div>
              <button
                type="button"
                aria-pressed={item.mastered}
                onClick={() => toggle.mutate(item.id)}
                className={`mt-2 rounded-full px-3 py-1 text-sm ${
                  item.mastered
                    ? "btn-primary font-medium text-white"
                    : "bg-[var(--surface-alt)] text-[var(--dim)]"
                }`}
              >
                {item.mastered ? "已掌握" : "标记为已掌握"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GlossaryList() {
  const [sourceTerm, setSourceTerm] = useState("");
  const [targetTerm, setTargetTerm] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const glossary = useQuery({
    queryKey: ["glossary"],
    queryFn: () => api.listGlossary({}),
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["glossary"] });
    void queryClient.invalidateQueries({ queryKey: ["stats"] });
  };
  const add = useMutation({
    mutationFn: () =>
      api.addGlossary({
        sourceTerm: sourceTerm.trim(),
        targetTerm: targetTerm.trim(),
        note: note.trim(),
      }),
    onSuccess: () => {
      setSourceTerm("");
      setTargetTerm("");
      setNote("");
      setError(null);
      invalidate();
    },
    onError: () => setError("保存失败，请重试。"),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteGlossary({ id }),
    onSuccess: invalidate,
  });
  const items = glossary.data?.items ?? [];

  const submit = () => {
    if (!sourceTerm.trim() || !targetTerm.trim()) {
      setError("原文词和译法都要填写。");
      return;
    }
    add.mutate();
  };

  return (
    <div>
      <p className="px-1 text-sm leading-relaxed text-[var(--dim)]">
        加入词库的词，翻译时都会严格按你定的译法翻译。适合公司名、产品名、专业术语。
      </p>
      <div className="mt-3 space-y-2 card p-4 border border-[var(--border)]">
        <div className="flex items-center gap-2">
          <input
            {...FIELDS.addGlossary.sourceTerm}
            aria-label="原文词"
            value={sourceTerm}
            onChange={(e) => setSourceTerm(e.target.value)}
            placeholder="原文词，如：逆命仙途"
            className="min-w-0 flex-1 rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
          />
          <ArrowLeftRight size={16} className="shrink-0 text-[var(--dim)]" />
          <input
            {...FIELDS.addGlossary.targetTerm}
            aria-label="固定译法"
            value={targetTerm}
            onChange={(e) => setTargetTerm(e.target.value)}
            placeholder="固定译法，如：Fate-Defying Immortal Path"
            className="min-w-0 flex-1 rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
          />
        </div>
        <input
          {...FIELDS.addGlossary.note}
          aria-label="备注（可选）"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="备注（可选）"
          className="w-full rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
        />
        {error && <p className="text-sm text-[var(--warm)]">{error}</p>}
        <button
          type="button"
          disabled={add.isPending}
          onClick={submit}
          className="inline-flex items-center gap-1.5 rounded-full btn-primary px-5 py-2.5 font-medium text-white disabled:opacity-50"
        >
          <Plus size={17} /> 加入词库
        </button>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 card p-4 text-sm text-[var(--dim)] border border-[var(--border)]">
          词库还是空的。
        </p>
      ) : (
        <ul className="mt-3 card divide-y divide-[var(--border)] overflow-hidden">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-2 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-base">
                  {item.sourceTerm}
                  <span className="mx-2 text-[var(--dim)]">→</span>
                  <span className="text-[var(--accent)]">{item.targetTerm}</span>
                </p>
                {item.note && (
                  <p className="mt-0.5 text-sm text-[var(--dim)]">{item.note}</p>
                )}
              </div>
              <IconButton label="删除词条" onClick={() => remove.mutate(item.id)}>
                <Trash2 size={17} />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LearnPage({ settings }: { settings: AppSettings }) {
  const today = new Date();
  const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const daily = useQuery({
    queryKey: ["dailyWord", dateKey],
    queryFn: () => api.dailyWord({ dateKey }),
    staleTime: Infinity,
  });
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const add = useMutation({
    mutationFn: () => {
      if (!daily.data) throw new Error("每日单词未加载");
      return api.addVocab({
        word: daily.data.word,
        lang: "en",
        phonetic: daily.data.phonetic,
        meaning: daily.data.meaning,
        example: daily.data.example,
      });
    },
    onSuccess: () => {
      setSaved(true);
      void queryClient.invalidateQueries({ queryKey: ["vocab"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  return (
    <div>
      <SectionTitle>每日单词</SectionTitle>
      <div className="card-accent p-5">
        {daily.isLoading ? (
          <p className="flex items-center gap-2 text-sm text-[var(--dim)]">
            <Loader2 size={16} className="animate-spin" /> 正在为你挑选今天的单词…
          </p>
        ) : daily.isError || !daily.data ? (
          <div>
            <p className="text-sm text-[var(--warm)]">每日单词加载失败。</p>
            <button
              type="button"
              onClick={() => void daily.refetch()}
              className="mt-2 rounded-full bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--accent)]"
            >
              重试
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-3xl font-bold">{daily.data.word}</p>
                <p className="mt-1 text-sm text-[var(--dim)]">{daily.data.phonetic}</p>
              </div>
              <IconButton
                label="朗读每日单词"
                onClick={() =>
                  speak(daily.data.word, "en", settings.speechRate, settings.voiceName)
                }
              >
                <Volume2 size={20} />
              </IconButton>
            </div>
            <p className="mt-2 text-lg">{daily.data.meaning}</p>
            <p className="mt-3 text-base">{daily.data.example}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {daily.data.exampleTranslation}
            </p>
            <button
              type="button"
              disabled={add.isPending || saved}
              onClick={() => add.mutate()}
              className="mt-4 rounded-full btn-primary px-5 py-2.5 font-medium text-white disabled:opacity-60"
            >
              {saved ? "已加入生词本" : "加入生词本"}
            </button>
          </div>
        )}
      </div>

      <SectionTitle>AI 查词</SectionTitle>
      <WordLookup settings={settings} />
          <ReviewCards settings={settings} />
    </div>
  );
}

/* ---------- AI speaking practice （口语陪练，阶段 C) ----------
   Text-based coaching only: feedback is based on recognized/typed text.
   No pronunciation score is shown or claimed (no acoustic assessment). */

interface PracticeTurn {
  role: "user" | "coach";
  text: string;
  correction: string;
  explanation: string;
  suggestedReply?: string;
}

const PRACTICE_TOPICS = ["日常聊天", "旅行问路", "餐厅点餐", "工作面试", "购物砍价", "看病就医"];

function PracticePage({ settings }: { settings: AppSettings }) {
  const [topic, setTopic] = useState("日常聊天");
  const [customTopic, setCustomTopic] = useState("");
  const [lang, setLang] = useState<Lang>(settings.theirLang);
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [turns, setTurns] = useState<PracticeTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const listRef = useRef<HTMLDivElement>(null);

  const sessions = useQuery({
    queryKey: ["practice-sessions"],
    queryFn: () => api.listPracticeSessions({}),
  });

  const mic = useSpeechToText((chunk) => {
    setDraft((d) => (d ? `${d} ${chunk}` : chunk));
  });

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, busy]);

  const effectiveTopic = customTopic.trim() || topic;

  const coachTurn = async (history: PracticeTurn[], userText: string, sid: number | null) => {
    setBusy(true);
    setError(null);
    try {
      const r = await withTimeout(
        api.practiceTurn({
          topic: effectiveTopic,
          lang,
          level,
          history: history.slice(-20).map((t) => ({ role: t.role, text: t.text })),
          userText,
        }),
        40000,
      );
      markReachable();
      const coach: PracticeTurn = {
        role: "coach",
        text: r.coachReply,
        correction: r.correction,
        explanation: r.explanation,
        suggestedReply: r.suggestedReply,
      };
      setTurns((prev) => [...prev, coach]);
      if (sid) {
        const toSave = userText
          ? [
              { role: "user" as const, text: userText, correction: "", explanation: "" },
              { role: "coach" as const, text: r.coachReply, correction: r.correction, explanation: r.explanation },
            ]
          : [{ role: "coach" as const, text: r.coachReply, correction: "", explanation: "" }];
        await api.appendPracticeTurns({ sessionId: sid, turns: toSave }).catch(() => undefined);
        void queryClient.invalidateQueries({ queryKey: ["practice-sessions"] });
      }
      if (settings.autoSpeak && !document.hidden) {
        speak(r.coachReply, lang, settings.speechRate, settings.voiceName);
      }
    } catch (e) {
      if (isNetworkError(e)) setSuspectedOffline(true);
      setError("陪练回复失败（可能离线），你的话已保留，恢复联网后点发送重试。");
      if (userText) setDraft(userText);
    } finally {
      setBusy(false);
    }
  };

  const start = async () => {
    if (busy) return;
    stopSpeaking();
    setTurns([]);
    setDraft("");
    let sid: number | null = null;
    try {
      const r = await api.createPracticeSession({ topic: effectiveTopic, lang, level });
      sid = r.id;
      setSessionId(r.id);
      void queryClient.invalidateQueries({ queryKey: ["practice-sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    } catch {
      setSessionId(null);
    }
    await coachTurn([], "", sid);
  };

  const send = () => {
    const text = draft.trim();
    if (!text || busy) return;
    mic.stop();
    setDraft("");
    const user: PracticeTurn = { role: "user", text, correction: "", explanation: "" };
    const history = [...turns, user];
    setTurns(history);
    void coachTurn(turns, text, sessionId);
  };

  const openSession = async (id: number) => {
    try {
      const r = await api.getPracticeSession({ id });
      if (!r.session) return;
      setSessionId(r.session.id);
      setTopic(r.session.topic);
      setCustomTopic("");
      if (isLang(r.session.lang)) setLang(r.session.lang);
      if (r.session.level === "beginner" || r.session.level === "intermediate" || r.session.level === "advanced") {
        setLevel(r.session.level);
      }
      setTurns(r.session.turns.map((t) => ({ role: t.role, text: t.text, correction: t.correction, explanation: t.explanation })));
    } catch {
      setError("陪练历史加载失败，请检查网络后重试。");
    }
  };

  const deleteSession = async (id: number) => {
    try {
      await api.deletePracticeSession({ id });
      if (sessionId === id) {
        setSessionId(null);
        setTurns([]);
      }
      void queryClient.invalidateQueries({ queryKey: ["practice-sessions"] });
    } catch {
      setError("删除失败，请检查网络后重试。");
    }
  };

  return (
    <div>
      <p className="px-1 text-sm leading-relaxed text-[var(--dim)]">
        和 AI 教练用{langLabel(lang)}对话练习。反馈基于识别/输入的文字（语法与表达），不提供发音评分——没有声学评测就不假装打分。
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="陪练话题">
        {PRACTICE_TOPICS.map((t) => (
          <button key={t} type="button" aria-pressed={topic === t && !customTopic} onClick={() => { setTopic(t); setCustomTopic(""); }} className={`press rounded-full px-3.5 py-2 text-sm ${topic === t && !customTopic ? "chip-selected font-semibold" : "card text-[var(--dim)]"}`}>
            {t}
          </button>
        ))}
      </div>
      <input
        {...FIELDS.practiceTurn.topic}
        aria-label="自定义陪练话题"
        value={customTopic}
        onChange={(e) => setCustomTopic(e.target.value)}
        placeholder="或输入自定义话题，如：和房东谈租房"
        className="card mt-2 w-full rounded-full px-4 py-2.5 text-base outline-none"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <div className="min-w-36 flex-1">
          <LangSelect label="陪练语言" value={lang} onChange={(v) => v !== "auto" && setLang(v)} />
        </div>
        <div className="flex rounded-full bg-[var(--surface-alt)] p-1" role="group" aria-label="陪练难度">
          {([["beginner", "入门"], ["intermediate", "进阶"], ["advanced", "高级"]] as const).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={level === v} onClick={() => setLevel(v)} className={`press rounded-full px-3 py-1.5 text-sm ${level === v ? "bg-[var(--surface)] font-semibold text-[var(--accent)] shadow-sm" : "text-[var(--dim)]"}`}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" disabled={busy} onClick={() => void start()} className="press btn-primary inline-flex h-11 items-center gap-2 rounded-full px-5 font-semibold text-white disabled:opacity-50">
          <Play size={16} /> {turns.length > 0 ? "重新开始" : "开始陪练"}
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-[var(--warm)]" role="alert">{error}</p>}

      <div ref={listRef} aria-label="陪练对话" className="card mt-3 max-h-[48dvh] min-h-36 overflow-y-auto p-4">
        {turns.length === 0 && !busy ? (
          <p className="py-8 text-center text-sm text-[var(--dim)]">选好话题点「开始陪练」，教练会先开口问你。</p>
        ) : (
          <div className="space-y-3">
            {turns.map((t, i) => (
              <div key={i} className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[86%] rounded-[20px] px-4 py-3 ${t.role === "user" ? "rounded-br-md bg-[var(--accent-soft)]" : "rounded-bl-md bg-[var(--surface-alt)]"}`}>
                  <p className="text-xs font-medium text-[var(--dim)]">{t.role === "user" ? "我" : "AI 教练"}</p>
                  <p dir="auto" className="mt-0.5 whitespace-pre-wrap text-base leading-relaxed">{t.text}</p>
                  {t.correction && (
                    <p className="mt-2 border-t border-[var(--border)] pt-2 text-sm leading-relaxed">
                      <span className="font-medium text-[var(--accent)]">更自然的说法：</span>{t.correction}
                    </p>
                  )}
                  {t.explanation && <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.explanation}</p>}
                  {t.suggestedReply && (
                    <button type="button" onClick={() => setDraft(t.suggestedReply ?? "")} className="press mt-2 rounded-full bg-[var(--surface)] px-3 py-1.5 text-left text-sm text-[var(--accent)]">
                      参考回复：{t.suggestedReply}
                    </button>
                  )}
                  {t.role === "coach" && (
                    <div className="mt-1 flex justify-end">
                      <IconButton label="朗读教练的话" onClick={() => speak(t.text, lang, settings.speechRate, settings.voiceName)}>
                        <Volume2 size={16} />
                      </IconButton>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <p className="flex items-center gap-2 text-sm text-[var(--dim)]"><Loader2 size={15} className="animate-spin" /> 教练思考中…</p>}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-end gap-2">
        <button
          type="button"
          aria-label={mic.listening ? "停止语音输入" : "语音输入"}
          onClick={() => (mic.listening ? mic.stop() : mic.start(lang))}
          className={`press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${mic.listening ? "recording-ring bg-[var(--warm-soft)] text-[var(--warm)] ring-1 ring-[color-mix(in_srgb,var(--warm)_45%,transparent)]" : "card text-[var(--accent)]"}`}
        >
          {mic.listening ? <Square size={20} /> : <Mic size={20} />}
        </button>
        <div className="card flex-1 rounded-[24px] px-4 py-2">
          <textarea
            {...FIELDS.practiceTurn.userText}
            aria-label={`用${langLabel(lang)}回复教练`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={`用${langLabel(lang)}说或打字回复…`}
            rows={2}
            className="w-full resize-none bg-transparent text-base outline-none placeholder:text-[var(--dim)]"
          />
          {mic.interim && <p className="text-sm text-[var(--dim)]">{mic.interim}…</p>}
        </div>
        <button type="button" aria-label="发送给教练" disabled={!draft.trim() || busy} onClick={send} className="press btn-primary inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-40">
          {busy ? <Loader2 size={20} className="animate-spin" /> : <ArrowUp size={20} />}
        </button>
      </div>
      {mic.error && <p className="mt-2 text-sm text-[var(--warm)]">{mic.error}</p>}
      {!mic.supported && <p className="mt-2 text-sm text-[var(--dim)]">当前浏览器不支持语音识别，可打字陪练。</p>}

      <section aria-label="陪练历史" className="mt-6">
        <h2 className="px-1 text-base font-semibold">陪练历史</h2>
        {(sessions.data?.items.length ?? 0) === 0 ? (
          <p className="mt-2 px-1 text-sm text-[var(--dim)]">还没有陪练记录。</p>
        ) : (
          <ul className="card mt-2 divide-y divide-[var(--border)] overflow-hidden">
            {sessions.data?.items.map((s) => (
              <li key={s.id} className="flex items-center gap-2 px-4 py-3">
                <button type="button" onClick={() => void openSession(s.id)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[15px] font-medium">{s.topic} · {langLabel(s.lang)} · {s.turnCount} 轮</span>
                  <span className="block text-xs text-[var(--dim)]">{formatTime(s.createdAt)}</span>
                </button>
                <button type="button" aria-label="删除这场陪练" onClick={() => void deleteSession(s.id)} className="press shrink-0 rounded-full p-2 text-[var(--dim)]">
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ---------- vocab review flashcards + study report （阶段 D 可行项） ---------- */

function ReviewCards({ settings }: { settings: AppSettings }) {
  const vocab = useQuery({ queryKey: ["vocab"], queryFn: () => api.listVocab({}) });
  const stats = useQuery({ queryKey: ["stats"], queryFn: () => api.stats({}) });
  const queryClient = useQueryClient();
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const items = (vocab.data?.items ?? []).filter((i) => !i.mastered);
  const card = items.length > 0 ? items[idx % items.length] : undefined;
  const toggle = useMutation({
    mutationFn: (id: number) => api.toggleMastered({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["vocab"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
      setFlipped(false);
    },
  });
  const s = stats.data;
  return (
    <div>
      <SectionTitle>学习报告</SectionTitle>
      <div className="card grid grid-cols-4 divide-x divide-[var(--border)] py-4">
        {[
          [s?.translations ?? 0, "翻译"],
          [s?.messages ?? 0, "对话"],
          [s?.subtitleSessions ?? 0, "字幕场次"],
          [s?.practiceSessions ?? 0, "陪练场次"],
        ].map(([n, label]) => (
          <div key={label} className="text-center">
            <p className="num text-xl font-semibold leading-tight">{n}</p>
            <p className="mt-1 text-xs text-[var(--dim)]">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 px-1 text-sm text-[var(--dim)]">
        生词 {s?.vocab ?? 0} 个，已掌握 {s?.mastered ?? 0} 个
        {s && s.vocab > 0 ? `（${Math.round((s.mastered / s.vocab) * 100)}%）` : ""}。数据来自你的真实使用记录。
      </p>

      <SectionTitle>生词复习</SectionTitle>
      {!card ? (
        <p className="card p-4 text-sm text-[var(--dim)]">
          {vocab.isPending ? "加载中…" : "没有待复习的生词。查词加入生词本后，这里会生成复习卡。"}
        </p>
      ) : (
        <div className="card-accent p-5 text-center">
          <p className="text-xs text-[var(--dim)]">待复习 {items.length} 个 · 第 {(idx % items.length) + 1} 张</p>
          <p className="mt-2 text-3xl font-bold">{card.word}</p>
          {card.phonetic && <p className="mt-1 text-sm text-[var(--dim)]">{card.phonetic}</p>}
          <button type="button" aria-label="朗读复习单词" onClick={() => speak(card.word, card.lang, settings.speechRate, settings.voiceName)} className="press mx-auto mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--accent)]">
            <Volume2 size={15} /> 朗读
          </button>
          {flipped ? (
            <div className="bubble-in mt-3">
              <p className="text-lg">{card.meaning}</p>
              {card.example && <p className="mt-1 text-sm text-[var(--dim)]">{card.example}</p>}
              {card.sourceLabel && <p className="mt-2 text-xs text-[var(--dim)]">来源：{card.sourceLabel}</p>}
            </div>
          ) : (
            <button type="button" onClick={() => setFlipped(true)} className="press mt-4 rounded-full bg-[var(--surface)] px-5 py-2 font-medium text-[var(--accent)]">
              显示释义
            </button>
          )}
          <div className="mt-4 flex justify-center gap-2">
            <button type="button" onClick={() => { setIdx((v) => v + 1); setFlipped(false); }} className="press card rounded-full px-4 py-2 text-sm font-medium">
              还不熟，下一张
            </button>
            <button type="button" disabled={toggle.isPending} onClick={() => toggle.mutate(card.id)} className="press btn-primary rounded-full px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              已掌握
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MembershipPage() {
  const stats = useQuery({
    queryKey: ["stats"],
    queryFn: () => api.stats({}),
  });
  const s = stats.data;
  return (
    <div>
      <div className="card-accent rounded-[24px] p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--border)]">
            <Crown size={21} />
          </span>
          <div>
            <p className="text-lg font-semibold leading-tight">免费版</p>
            <p className="text-[13px] text-[var(--dim)]">当前方案 · 全部功能开放</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
          网页版全部功能免费开放：全球 113 种语言互译、语音对话、拍照翻译、AI
          查词与润色、历史收藏、生词本和专业词库，没有使用额度限制。
        </p>
        {s && (
          <div className="mt-5 grid grid-cols-4 divide-x divide-[var(--border)] border-t border-[var(--border)] pt-4">
            {[
              [s.translations, "翻译"],
              [s.messages, "对话"],
              [s.favorites, "收藏"],
              [s.vocab, "生词"],
            ].map(([n, label]) => (
              <div key={label} className="text-center">
                <p className="num text-lg font-semibold leading-tight">{n}</p>
                <p className="mt-0.5 text-xs text-[var(--dim)]">{label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <SectionTitle>会员方案（上架后开通）</SectionTitle>
      <div className="space-y-3">
        {[
          {
            name: "月度 VIP",
            desc: "全部翻译功能、优先响应、更大单次翻译长度、云端同步",
          },
          {
            name: "年度 VIP",
            desc: "月度 VIP 全部权益，价格更划算，含专属客服支持",
          },
        ].map((plan) => (
          <div
            key={plan.name}
            className="card p-4 border border-[var(--border)]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-base font-semibold">{plan.name}</p>
              <span className="shrink-0 rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--dim)]">
                上架后开通
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
              {plan.desc}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 px-1 text-sm leading-relaxed text-[var(--dim)]">
        说明：付费订阅需要通过苹果 App Store 内购开通，要等 App
        正式上架后才能购买。现在的网页版不收费，也不需要绑定任何支付方式，全部功能直接用。
      </p>
    </div>
  );
}

function SettingsPage({
  settings,
  setSetting,
}: {
  settings: AppSettings;
  setSetting: (key: string, value: string) => void;
}) {
  const [name, setName] = useState(settings.profileName);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  return (
    <div className="space-y-3">
      <div className="card p-4">
        <p className="flex items-center gap-2 text-base font-medium">
          <Moon size={18} className="text-[var(--accent)]" /> 外观模式
        </p>
        <div
          className="mt-3 flex rounded-full bg-[var(--surface-alt)] p-1"
          role="group"
          aria-label="外观模式"
        >
          {(
            [
              ["auto", "跟随系统"],
              ["light", "浅色"],
              ["dark", "深色"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={settings.theme === value}
              onClick={() => setSetting("theme", value)}
              className={`press flex-1 rounded-full px-2 py-2 text-sm font-medium transition-colors ${
                settings.theme === value
                  ? "bg-[var(--surface)] font-semibold text-[var(--accent)] shadow-sm"
                  : "text-[var(--dim)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          深色为深空黑配冰川蓝，浅色为蓝灰底配白色卡片。
        </p>
      </div>

      <div className="card p-4">
        <label htmlFor="profile-name" className="text-sm font-medium text-[var(--dim)]">
          昵称
        </label>
        <div className="mt-1.5 flex items-center gap-2">
          <input
            id="profile-name"
            aria-label="昵称"
            value={name}
            maxLength={30}
            onChange={(e) => setName(e.target.value)}
            placeholder="给自己起个昵称"
            className="min-w-0 flex-1 rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
          />
          <button
            type="button"
            onClick={() => setSetting("profileName", name.trim())}
            className="shrink-0 rounded-full btn-primary px-4 py-2.5 text-sm font-medium text-white"
          >
            保存
          </button>
        </div>
      </div>

      <div className="card p-4 border border-[var(--border)]">
        <div className="flex items-center justify-between">
          <label htmlFor="speech-rate" className="text-base">
            朗读语速
          </label>
          <span className="text-sm text-[var(--dim)]">
            {settings.speechRate.toFixed(2)}x
          </span>
        </div>
        <input
          id="speech-rate"
          aria-label="朗读语速"
          type="range"
          min={0.5}
          max={1.5}
          step={0.05}
          value={settings.speechRate}
          onChange={(e) => setSetting("speechRate", e.target.value)}
          className="mt-2 w-full accent-[var(--accent)]"
        />
        <button
          type="button"
          onClick={() =>
            speak(
              "你好，这是朗读语速测试。Hello, this is a speech rate test.",
              "zh",
              settings.speechRate,
              settings.voiceName,
            )
          }
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent)]"
        >
          <Volume2 size={16} /> 试听
        </button>
      </div>

      <div className="card p-4 border border-[var(--border)]">
        <label htmlFor="voice-select" className="text-base">
          发音人
        </label>
        <select
          id="voice-select"
          aria-label="发音人"
          value={settings.voiceName}
          onChange={(e) => setSetting("voiceName", e.target.value)}
          className="mt-2 w-full rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 text-base outline-none"
        >
          <option value="">自动（按语言匹配）</option>
          {voices.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name}（{v.lang}）
            </option>
          ))}
        </select>
        <p className="mt-2 text-sm text-[var(--dim)]">
          朗读优先使用服务端合成语音；这里的发音人只在服务端语音不支持该语言时作兜底。
          {voices.length === 0 ? "当前浏览器没有提供可选发音人。" : ""}
        </p>
      </div>

      <div className="flex items-center justify-between card p-4 border border-[var(--border)]">
        <div>
          <p className="text-base">自动朗读译文</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            翻译页译文完成后自动朗读；对话页始终自动朗读
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.autoSpeak}
          aria-label="自动朗读译文"
          onClick={() => setSetting("autoSpeak", settings.autoSpeak ? "0" : "1")}
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
            settings.autoSpeak ? "btn-primary" : "bg-[var(--surface-alt)]"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
              settings.autoSpeak ? "left-7" : "left-1"
            }`}
          />
        </button>
      </div>
    </div>
  );
}


function QualityFeedbackPage() {
  const queryClient = useQueryClient();
  const [confirmClear, setConfirmClear] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const list = useQuery({
    queryKey: ["quality-feedback-list"],
    queryFn: () => api.listQualityFeedback({}),
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["quality-feedback-list"] });
    void queryClient.invalidateQueries({ queryKey: ["quality-feedback"] });
    void queryClient.invalidateQueries({ queryKey: ["stats"] });
    void queryClient.invalidateQueries({ queryKey: ["data-summary"] });
  };
  const remove = useMutation({
    mutationFn: (feedbackId: number) =>
      api.deleteQualityFeedback({ feedbackId }),
    onSuccess: () => {
      setMsg("已删除这条评价。");
      invalidate();
    },
    onError: () => setMsg("删除失败，请检查网络后重试。"),
  });
  const clearAll = useMutation({
    mutationFn: () => api.deleteDataCategory({ category: "qualityFeedback" }),
    onSuccess: (r) => {
      setConfirmClear(false);
      setMsg(`已删除全部 ${r.deleted} 条质量反馈。`);
      invalidate();
    },
    onError: () => setMsg("删除失败，请检查网络后重试。"),
  });

  if (list.isPending) {
    return <p className="py-8 text-center text-sm text-[var(--dim)]">加载中…</p>;
  }
  if (list.isError) {
    return (
      <div className="card p-4 text-center">
        <p className="text-sm text-[var(--warm)]">加载失败，可能是当前离线。</p>
        <button
          type="button"
          onClick={() => void list.refetch()}
          className="press mt-2 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]"
        >
          <RefreshCw size={15} /> 重试
        </button>
      </div>
    );
  }
  const items = list.data.items;
  return (
    <div>
      <p className="px-1 text-sm leading-relaxed text-[var(--dim)]">
        你对译文的评价保存在这个应用的数据库里，只在应用内可见，不会公开。
        修改同一条译文的评价只会更新原记录，不会重复。在「隐私与数据」里可以随全部数据一起导出。
      </p>
      {msg && (
        <p className="mt-2 px-1 text-sm text-[var(--accent)]" role="status">
          {msg}
        </p>
      )}
      {items.length === 0 ? (
        <div className="card mt-3 p-6 text-center">
          <ClipboardCheck size={28} className="mx-auto text-[var(--accent)] opacity-60" />
          <p className="mt-2 text-base">还没有评价过译文</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            翻译后在译文下方选「准确 / 不准确 / 语气不自然 / 专业词汇错误」即可评价。
          </p>
        </div>
      ) : (
        <>
          <ul className="card mt-3 divide-y divide-[var(--border)] overflow-hidden">
            {items.map((item) => (
              <li key={item.feedbackId} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
                      item.rating === "accurate"
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "bg-[var(--warm-soft)] text-[var(--warm)]"
                    }`}
                  >
                    {qualityRatingLabel(item.rating)}
                  </span>
                  <button
                    type="button"
                    aria-label={`删除评价：${item.sourceText}`}
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(item.feedbackId)}
                    className="press inline-flex items-center gap-1 text-sm text-[var(--warm)] disabled:opacity-50"
                  >
                    <Trash2 size={15} /> 删除
                  </button>
                </div>
                <p className="mt-2 text-sm text-[var(--dim)]">{item.sourceText}</p>
                <p className="mt-0.5 text-base">{item.translatedText}</p>
                {item.note && (
                  <p className="mt-1.5 text-sm text-[var(--dim)]">备注：{item.note}</p>
                )}
                <p className="mt-1.5 text-xs text-[var(--dim)]">
                  {langLabel(item.fromLang)} → {langLabel(item.toLang)} · 评价于{" "}
                  {formatTime(item.createdAt)}
                  {item.updatedAt !== item.createdAt &&
                    ` · 修改于 ${formatTime(item.updatedAt)}`}
                </p>
              </li>
            ))}
          </ul>
          {confirmClear ? (
            <div className="card mt-3 p-4">
              <p className="text-base font-medium">确定删除全部质量反馈？</p>
              <p className="mt-1 text-sm text-[var(--dim)]">
                共 {items.length} 条，删除后无法恢复。其他数据不受影响。
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={clearAll.isPending}
                  onClick={() => clearAll.mutate()}
                  className="flex-1 rounded-full btn-warm px-4 py-2.5 font-medium text-white disabled:opacity-50"
                >
                  确认全部删除
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="flex-1 rounded-full bg-[var(--surface-alt)] px-4 py-2.5 font-medium"
                >
                  取消
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="press mt-3 flex w-full items-center justify-center gap-2 card px-4 py-3.5 font-medium text-[var(--warm)]"
            >
              <Trash2 size={18} /> 删除全部质量反馈
            </button>
          )}
        </>
      )}
    </div>
  );
}

function FeedbackPage() {
  const [category, setCategory] = useState<"建议" | "问题" | "其他">("建议");
  const [content, setContent] = useState("");
  const [contact, setContact] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: ["feedback"],
    queryFn: () => api.listFeedback({}),
  });
  const submit = useMutation({
    mutationFn: () =>
      api.submitFeedback({ category, content: content.trim(), contact: contact.trim() }),
    onSuccess: () => {
      setContent("");
      setContact("");
      setSent(true);
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ["feedback"] });
    },
    onError: () => setError("提交失败，请检查网络后重试。"),
  });

  return (
    <div>
      <div className="card p-4 border border-[var(--border)]">
        <div className="flex gap-2" role="group" aria-label="反馈类型">
          {(["建议", "问题", "其他"] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-1.5 text-sm ${
                category === c
                  ? "btn-primary font-medium text-white"
                  : "bg-[var(--surface-alt)] text-[var(--dim)]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <textarea
          {...FIELDS.submitFeedback.content}
          aria-label="反馈内容"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="说说你的想法或遇到的问题…"
          rows={4}
          className="mt-3 w-full resize-none rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
        />
        <input
          {...FIELDS.submitFeedback.contact}
          aria-label="联系方式（可选）"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="联系方式（可选，方便回复你）"
          className="mt-2 w-full rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
        />
        {error && <p className="mt-2 text-sm text-[var(--warm)]">{error}</p>}
        {sent && (
          <p className="mt-2 text-sm text-[var(--accent)]">已收到，谢谢你的反馈！</p>
        )}
        <button
          type="button"
          disabled={submit.isPending}
          onClick={() => {
            if (!content.trim()) {
              setError("先写下反馈内容再提交。");
              return;
            }
            setSent(false);
            submit.mutate();
          }}
          className="mt-3 rounded-full btn-primary px-6 py-2.5 font-medium text-white disabled:opacity-50"
        >
          {submit.isPending ? "提交中…" : "提交反馈"}
        </button>
      </div>

      {(list.data?.items.length ?? 0) > 0 && (
        <>
          <SectionTitle>我提交过的反馈</SectionTitle>
          <ul className="card divide-y divide-[var(--border)] overflow-hidden">
            {list.data?.items.map((item) => (
              <li key={item.id} className="p-4">
                <p className="text-base">{item.content}</p>
                <p className="mt-1 text-xs text-[var(--dim)]">
                  {item.category} · {formatTime(item.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function HelpPage() {
  const faqs: [string, string][] = [
    [
      "语音对话怎么用？",
      "打开「对话」页，点中间的大按钮直接开口，不用选语言。你说中文，系统自动译成对方的语言并读出来；对方说话，自动译成中文读给你听。对方说的是其他语言时，配对会自动切换。译文一出来就自动朗读，不用再点朗读按钮。",
    ],
    [
      "为什么语音识别没反应？",
      "第一次使用需要允许麦克风权限。如果点了没反应，检查浏览器地址栏旁的权限设置，允许使用麦克风后刷新页面。语音识别需要 Chrome 或 Safari 等支持的浏览器。",
    ],
    [
      "支持哪些语言？",
      "支持全球 113 种语言，覆盖各国主要官方语言：中文（简体/繁体/粤语）、英语、日语、韩语、法语、德语、西班牙语、俄语、阿拉伯语、印地语、泰语、越南语等常用语言，以及荷兰语、瑞典语、波兰语、乌克兰语、希腊语、希伯来语、波斯语、乌尔都语、孟加拉语、缅甸语、蒙古语、斯瓦希里语、豪萨语、毛利语等，任意两种之间都能互译。点语言按钮可以搜索选择。文字翻译 113 种全支持；朗读由服务端合成语音播放（中文、英语、日语、韩语、法语、德语、西班牙语等 25 种常用语言），其余语言尝试用手机系统语音朗读，小语种可能只有文字翻译。语音识别取决于手机系统是否提供该语言的语音包。",
    ],
    [
      "拍照翻译拍什么效果好？",
      "菜单、路牌、商品说明、文件、截图都可以。尽量让文字占满画面、光线充足、不反光，识别会更准。识别后点任意一段查看对照翻译。",
    ],
    [
      "翻译历史保存在哪里？",
      "保存在这个应用的 Muse 托管数据库里（不是自有服务器，也没有账号同步）。在「我的 → 翻译历史」里可以搜索、收藏、删除；在「隐私与数据」里可以关闭自动保存、导出或删除全部数据。",
    ],
    [
      "专业词库有什么用？",
      "把公司名、产品名、术语和固定译法加入词库后，每次翻译都会严格按你的译法来，不会每次翻得不一样。",
    ],
    [
      "需要注册或付费吗？",
      "现在不需要。网页版全部功能免费开放，无需注册。等 App 上架 App Store 后，会推出可选的 VIP 订阅，免费版会继续保留。",
    ],
  ];
  const permissions: [string, string, string][] = [
    [
      "麦克风",
      "语音输入和双人对话翻译时，把你说的话转成文字。",
      "第一次点语音按钮时浏览器会弹窗询问，点「允许」。如果误点了拒绝，在浏览器地址栏旁的站点设置里把麦克风改为允许，再刷新页面。不用语音功能时不会录音。",
    ],
    [
      "相机",
      "拍照翻译时拍摄菜单、路牌、文件等文字。",
      "点「拍照」时系统会询问相机权限，点「允许」。拒绝后仍可从相册导入图片翻译。照片只用于识别文字，不会长期保存原图。",
    ],
    [
      "相册 / 文件",
      "从相册导入图片、从文件导入 TXT/MD/CSV 文档进行翻译。",
      "点「相册导入」或「文档导入」时在系统选择器里选文件即可，只读取你选中的那一个文件，不会扫描整个相册。",
    ],
    [
      "剪贴板",
      "点「粘贴翻译」时读取你刚复制的文字，快速进入翻译。",
      "只有你主动点「粘贴翻译」时才会读取，浏览器可能弹窗询问，点「允许」。不会在后台读取剪贴板；拒绝后也可以长按输入框手动粘贴。",
    ],
  ];
  return (
    <div>
      <div className="card divide-y divide-[var(--border)] overflow-hidden">
        {faqs.map(([q, a]) => (
          <details key={q} className="group px-4 py-3.5">
            <summary className="cursor-pointer list-none text-base font-medium">
              {q}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{a}</p>
          </details>
        ))}
      </div>

      <SectionTitle>权限说明</SectionTitle>
      <p className="px-1 text-sm leading-relaxed text-[var(--dim)]">
        以下权限都只在你主动使用对应功能时才会申请，拒绝任何一项都不影响其他功能。
      </p>
      <div className="card mt-2 divide-y divide-[var(--border)] overflow-hidden">
        {permissions.map(([name, purpose, how]) => (
          <div key={name} className="px-4 py-3.5">
            <p className="text-base font-medium">{name}</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
              用途：{purpose}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{how}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PrivacyPage({
  settings,
  setSetting,
}: {
  settings: AppSettings;
  setSetting: (key: string, value: string) => void;
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmCategory, setConfirmCategory] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const summary = useQuery({
    queryKey: ["data-summary"],
    queryFn: () => api.dataSummary({}),
  });
  const categories = summary.data?.categories ?? [];
  const total = categories.reduce((n, c) => n + c.count, 0);

  const exportData = useMutation({
    mutationFn: () => api.exportData({}),
    onSuccess: (r) => {
      const blob = new Blob([r.json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `翻译数据导出-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      const n = Object.values(r.counts).reduce((a: number, b) => a + (b as number), 0);
      setFailed(null);
      setDone(
        `已导出全部数据（共 ${n} 条记录，含历史、生词、词库、对话、字幕、陪练、单词解析缓存、质量反馈、意见反馈、设置与每日单词缓存）。导出文件保存在你的设备上，请自行保管。`,
      );
    },
    onError: () => {
      setDone(null);
      setFailed("导出失败，请检查网络后重试。");
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (category: (typeof categories)[number]["key"]) =>
      api.deleteDataCategory({ category }),
    onSuccess: (r, category) => {
      const label =
        categories.find((c) => c.key === category)?.label ?? category;
      setConfirmCategory(null);
      setFailed(null);
      setDone(`已从应用数据库删除「${label}」共 ${r.deleted} 条记录。`);
      void queryClient.invalidateQueries();
    },
    onError: () => {
      setDone(null);
      setFailed("删除失败，请检查网络后重试，数据未被删除。");
    },
  });

  const clearAll = useMutation({
    mutationFn: () => api.clearAllData({}),
    onSuccess: (r) => {
      setConfirmClear(false);
      setConfirmCategory(null);
      const parts = categories
        .filter((c) => (r.deleted[c.key] ?? 0) > 0)
        .map((c) => `${c.label} ${r.deleted[c.key]} 条`);
      setFailed(null);
      setDone(
        parts.length > 0
          ? `已删除应用数据库中的全部数据（${parts.join("、")}）。`
          : "应用数据库中已无数据。",
      );
      void queryClient.invalidateQueries();
    },
    onError: () => {
      setDone(null);
      setFailed("删除失败，请检查网络后重试，数据未被删除。");
    },
  });

  const boundaries: [React.ReactNode, string, string][] = [
    [
      <Smartphone key="i" size={18} />,
      "本地数据（你的设备）",
      "输入框内容、页面状态只存在当前页面内存里，关掉页面即消失。朗读时要读的文本会发送到服务端合成音频后在本地播放，合成的音频只缓存在当前页面内存里、不保存；系统语音识别不保存录音，录音识别时录音会上传服务端转写、不保存；剪贴板只在你点「粘贴翻译」时读取。你导出的 JSON 文件保存在你的设备上，属于外部文件：下方的删除无法删除已导出的文件，需你自行在设备上删除。这部分不在应用数据库里，删除功能也管不到浏览器与系统本身的数据。",
    ],
    [
      <Database key="i" size={18} />,
      "Muse 托管数据库（本应用）",
      "翻译历史、对话记录、双语字幕、口语陪练、生词本、专业词库、单词解析缓存、翻译质量反馈、意见反馈、设置和每日单词缓存保存在这个应用的 Muse 托管数据库里。这是应用内存储，不是自有服务器：没有管理后台、没有账号与跨设备同步。下方导出与删除作用的正是这部分数据。",
    ],
    [
      <Cpu key="i" size={18} />,
      "第三方 AI 服务",
      "翻译、查词、润色和拍照识别时，你输入的文本或图片会发送给平台 AI 模型处理并返回结果。已发送给 AI 服务的内容不由本应用控制，下方的删除无法删除那部分，其留存按服务方政策。请勿输入密码、证件号等敏感信息。",
    ],
    [
      <Clock3 key="i" size={18} />,
      "临时缓存",
      "拍照翻译的图片只在识别时传输，不保存原图；每日单词按天缓存在数据库里（可在下方单独删除），删除后再次打开「AI 学习」会重新生成当天的单词——那是重新生成，不是旧数据残留；切页保活的状态只在内存中。没有离线语言包，也不会在后台收集数据。",
    ],
  ];

  return (
    <div className="space-y-4">
      <div>
        <SectionTitle>数据存在哪里</SectionTitle>
        <div className="card divide-y divide-[var(--border)] overflow-hidden">
          {boundaries.map(([icon, title, body]) => (
            <div key={title} className="flex gap-3 px-4 py-3.5">
              <span className="mt-0.5 shrink-0 text-[var(--accent)]">{icon}</span>
              <div className="min-w-0">
                <p className="text-base font-medium">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between card p-4">
        <div className="min-w-0 pr-3">
          <p className="text-base">翻译历史自动保存</p>
          <p className="mt-0.5 text-sm leading-relaxed text-[var(--dim)]">
            关闭后，新翻译不会自动写入历史；你主动点「收藏」的译文仍会保存。
            对话记录与质量反馈不受此开关影响，可在下方单独删除。
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.historyAutoSave}
          aria-label="翻译历史自动保存"
          onClick={() =>
            setSetting("historyAutoSave", settings.historyAutoSave ? "0" : "1")
          }
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
            settings.historyAutoSave ? "btn-primary" : "bg-[var(--surface-alt)]"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
              settings.historyAutoSave ? "left-7" : "left-1"
            }`}
          />
        </button>
      </div>

      <div>
        <SectionTitle>我的数据</SectionTitle>
        {summary.isPending ? (
          <p className="py-4 text-center text-sm text-[var(--dim)]">
            正在统计数据…
          </p>
        ) : summary.isError ? (
          <div className="card p-4 text-center">
            <p className="text-sm text-[var(--warm)]">
              数据统计加载失败，可能是当前离线。
            </p>
            <button
              type="button"
              onClick={() => void summary.refetch()}
              className="press mt-2 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]"
            >
              <RefreshCw size={15} /> 重试
            </button>
          </div>
        ) : (
          <ul className="card divide-y divide-[var(--border)] overflow-hidden">
            {categories.map((c) => (
              <li key={c.key} className="px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-base font-medium">
                      {c.label}
                      <span className="num ml-2 text-sm font-normal text-[var(--dim)]">
                        {c.count} 条
                      </span>
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">
                      {c.description}
                    </p>
                  </div>
                  {c.count > 0 && confirmCategory !== c.key && (
                    <button
                      type="button"
                      aria-label={`删除${c.label}`}
                      onClick={() => setConfirmCategory(c.key)}
                      className="press shrink-0 rounded-full bg-[var(--warm-soft)] px-3.5 py-1.5 text-sm font-medium text-[var(--warm)]"
                    >
                      删除
                    </button>
                  )}
                </div>
                {confirmCategory === c.key && (
                  <div className="fade-swap mt-2.5 rounded-2xl bg-[var(--surface-alt)] px-3.5 py-3">
                    <p className="text-sm">
                      确定删除全部{c.label}（{c.count} 条）？删除后无法恢复，
                      其他类别不受影响。
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        disabled={deleteCategory.isPending}
                        onClick={() => deleteCategory.mutate(c.key)}
                        className="flex-1 rounded-full btn-warm px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                      >
                        {deleteCategory.isPending ? "删除中…" : "确认删除"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCategory(null)}
                        className="flex-1 rounded-full bg-[var(--surface)] px-4 py-2 text-sm font-medium"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        disabled={exportData.isPending}
        onClick={() => exportData.mutate()}
        className="press flex w-full items-center justify-center gap-2 card px-4 py-3.5 font-medium text-[var(--accent)] disabled:opacity-50"
      >
        <Download size={18} />
        {exportData.isPending ? "导出中…" : "导出我的全部数据"}
      </button>

      {confirmClear ? (
        <div className="card p-4">
          <p className="text-base font-medium">确定删除全部数据？</p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
            将删除应用数据库中的全部 {total} 条记录（历史、生词、词库、对话、
            字幕、陪练、单词解析缓存、质量反馈、意见反馈、设置、每日单词缓存），无法恢复。
            已导出的文件、已发送给 AI 服务处理的内容、浏览器与系统数据不在删除范围内。
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={clearAll.isPending}
              onClick={() => clearAll.mutate()}
              className="flex-1 rounded-full btn-warm px-4 py-2.5 font-medium text-white disabled:opacity-50"
            >
              {clearAll.isPending ? "删除中…" : "确认全部删除"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="flex-1 rounded-full bg-[var(--surface-alt)] px-4 py-2.5 font-medium"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          className="press flex w-full items-center justify-center gap-2 card px-4 py-3.5 font-medium text-[var(--warm)]"
        >
          <Trash2 size={18} /> 删除我的全部数据
        </button>
      )}
      {done && (
        <p className="text-center text-sm leading-relaxed text-[var(--accent)]" role="status">
          {done}
        </p>
      )}
      {failed && (
        <p className="text-center text-sm text-[var(--warm)]" role="alert">
          {failed}
        </p>
      )}
    </div>
  );
}

function MineTab({
  settings,
  setSetting,
  onLoadHistory,
}: {
  settings: AppSettings;
  setSetting: (key: string, value: string) => void;
  onLoadHistory: (item: HistoryItem) => void;
}) {
  const [view, setView] = useState<MineView>("home");
  const stats = useQuery({
    queryKey: ["stats"],
    queryFn: () => api.stats({}),
  });
  const s = stats.data;
  const back = () => setView("home");

  if (view !== "home") {
    const titles: Record<Exclude<MineView, "home">, string> = {
      history: "翻译历史",
      favorites: "我的收藏",
      vocab: "生词本",
      glossary: "专业词库",
      learn: "AI 学习",
      practice: "AI 口语陪练",
      membership: "会员中心",
      settings: "设置",
      quality: "翻译质量反馈",
      feedback: "意见反馈",
      help: "使用帮助",
      privacy: "隐私与数据",
    };
    return (
      <SubPage title={titles[view]} onBack={back}>
        {view === "history" && (
          <HistoryList favoritesOnly={false} settings={settings} onLoad={onLoadHistory} />
        )}
        {view === "favorites" && (
          <HistoryList favoritesOnly settings={settings} onLoad={onLoadHistory} />
        )}
        {view === "vocab" && <VocabList settings={settings} />}
        {view === "glossary" && <GlossaryList />}
        {view === "learn" && <LearnPage settings={settings} />}
        {view === "practice" && <PracticePage settings={settings} />}
        {view === "membership" && <MembershipPage />}
        {view === "settings" && (
          <SettingsPage settings={settings} setSetting={setSetting} />
        )}
        {view === "quality" && <QualityFeedbackPage />}
        {view === "feedback" && <FeedbackPage />}
        {view === "help" && <HelpPage />}
        {view === "privacy" && (
          <PrivacyPage settings={settings} setSetting={setSetting} />
        )}
      </SubPage>
    );
  }

  return (
    <div>
      <PageHeader title="我的" subtitle="历史、收藏、生词本与设置" />
      {/* profile header */}
      <div className="card flex items-center gap-3.5 p-5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--border)]">
          <User size={28} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">
            {settings.profileName || "访客用户"}
          </p>
          <p className="text-sm text-[var(--dim)]">
            免费版 · 全部功能开放
            {s ? ` · 已翻译 ${s.translations} 次` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setView("membership")}
          className="press shrink-0 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-sm font-semibold text-[var(--accent)]"
        >
          会员中心
        </button>
      </div>

      {s && (
        <div className="card mt-3 grid grid-cols-4 divide-x divide-[var(--border)] py-4">
          {[
            [s.translations, "翻译次数"],
            [s.favorites, "收藏"],
            [s.vocab, "生词"],
            [s.mastered, "已掌握"],
          ].map(([n, label]) => (
            <div key={label} className="text-center">
              <p className="num text-[22px] font-semibold leading-tight">{n}</p>
              <p className="mt-1 text-xs text-[var(--dim)]">{label}</p>
            </div>
          ))}
        </div>
      )}

      <SectionTitle>我的内容</SectionTitle>
      <div className="card divide-y divide-[var(--border)] overflow-hidden">
        <MineRow
          icon={<History size={18} />}
          label="翻译历史"
          detail={s ? `${s.translations} 条` : undefined}
          onClick={() => setView("history")}
        />
        <MineRow
          icon={<Star size={18} />}
          label="我的收藏"
          detail={s ? `${s.favorites} 条` : undefined}
          onClick={() => setView("favorites")}
        />
      </div>

      <SectionTitle>学习与词库</SectionTitle>
      <div className="card divide-y divide-[var(--border)] overflow-hidden">
        <MineRow
          icon={<BookOpen size={18} />}
          label="生词本"
          detail={s ? `${s.vocab} 个` : undefined}
          onClick={() => setView("vocab")}
        />
        <MineRow
          icon={<Languages size={18} />}
          label="专业词库"
          detail={s ? `${s.glossary} 条` : undefined}
          onClick={() => setView("glossary")}
        />
        <MineRow
          icon={<GraduationCap size={18} />}
          label="AI 学习"
          detail="每日单词 · 复习"
          onClick={() => setView("learn")}
        />
        <MineRow
          icon={<Mic size={18} />}
          label="AI 口语陪练"
          detail={s ? `${s.practiceSessions} 场` : "无假评分"}
          onClick={() => setView("practice")}
        />
      </div>

      <SectionTitle>服务与设置</SectionTitle>
      <div className="card divide-y divide-[var(--border)] overflow-hidden">
        <MineRow
          icon={<Crown size={18} />}
          label="会员中心"
          detail="免费版"
          onClick={() => setView("membership")}
        />
        <MineRow
          icon={<Settings size={18} />}
          label="设置"
          detail="语速、发音人"
          onClick={() => setView("settings")}
        />
        <MineRow
          icon={<Shield size={18} />}
          label="隐私与数据"
          onClick={() => setView("privacy")}
        />
        <MineRow
          icon={<ClipboardCheck size={18} />}
          label="翻译质量反馈"
          detail={s ? `${s.qualityFeedback} 条` : undefined}
          onClick={() => setView("quality")}
        />
        <MineRow
          icon={<MessageCircle size={18} />}
          label="意见反馈"
          onClick={() => setView("feedback")}
        />
        <MineRow
          icon={<HelpCircle size={18} />}
          label="使用帮助"
          onClick={() => setView("help")}
        />
      </div>
    </div>
  );
}

/* ---------- app shell: bottom tab bar ---------- */

const TABS: { value: Tab; label: string; icon: typeof Languages }[] = [
  { value: "translate", label: "翻译", icon: Languages },
  { value: "conversation", label: "对话", icon: MessageCircle },
  { value: "photo", label: "拍照", icon: Camera },
  { value: "mine", label: "我的", icon: User },
];

export function App() {
  const [tab, setTab] = useState<Tab>("translate");
  // Pages mount on first visit, then stay mounted (keep-alive). Mounting
  // all four up front fired hidden-page queries (messages/stats) and held
  // four DOM trees in memory before the user ever opened them.
  const [visitedTabs, setVisitedTabs] = useState<Set<Tab>>(() => new Set(["translate"]));
  const switchTab = (next: Tab) => {
    stopSpeaking();
    setTab(next);
    setVisitedTabs((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
    window.scrollTo({ top: 0 });
  };
  const [textInput, setTextInput] = useState("");
  const { settings, set: setSetting } = useSettings();
  const online = useOnline();

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) stopSpeaking();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    // Unlock audio playback on the first tap anywhere EXCEPT a
    // speak/mic button (those unlock in their own tap handler).
    const prime = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const label =
        target?.closest?.("button")?.getAttribute("aria-label") ?? "";
      if (label.includes("说话") || label.includes("语音")) return;
      primeSpeech();
      document.removeEventListener("pointerdown", prime);
    };
    document.addEventListener("pointerdown", prime);
    return () => document.removeEventListener("pointerdown", prime);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "auto") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", settings.theme);
    }
  }, [settings.theme]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      <main
        className="flex-1 px-4 pb-12"
        style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}
      >
        {!online && (
          <div
            role="alert"
            className="fade-swap mb-3 flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--warm-soft)] px-4 py-3 text-sm"
          >
            <WifiOff size={18} className="shrink-0 text-[var(--warm)]" />
            <p>
              当前离线。翻译、查词、拍照识别需要网络；已输入的内容不会丢失，
              恢复联网后翻译会自动重试。
            </p>
          </div>
        )}
        {/* Visited pages stay mounted (hidden when inactive) so switching
            tabs never loses page state or re-sends a translation. */}
        {visitedTabs.has("translate") && (
          <div className={tab === "translate" ? "page-enter" : "hidden"}>
            <TranslateTab
              input={textInput}
              setInput={setTextInput}
              settings={settings}
              active={tab === "translate"}
            />
          </div>
        )}
        {visitedTabs.has("conversation") && (
          <div className={tab === "conversation" ? "page-enter" : "hidden"}>
            <ConversationTab
              settings={settings}
              setSetting={setSetting}
              active={tab === "conversation"}
            />
          </div>
        )}
        {visitedTabs.has("photo") && (
          <div className={tab === "photo" ? "page-enter" : "hidden"}>
            <PhotoTab settings={settings} />
          </div>
        )}
        {visitedTabs.has("mine") && (
          <div className={tab === "mine" ? "page-enter" : "hidden"}>
            <MineTab
              settings={settings}
              setSetting={setSetting}
              onLoadHistory={(item) => {
                setTextInput(item.sourceText);
                switchTab("translate");
              }}
            />
          </div>
        )}
      </main>

      <nav
        aria-label="主导航"
        className="sticky bottom-0 z-10 border-t border-[var(--border)] shadow-[0_-10px_28px_-18px_rgba(0,0,0,0.55)] backdrop-blur-xl"
        style={{ backgroundColor: "var(--nav-bg)" }}
      >
        <div className="pb-safe mx-auto flex max-w-2xl px-2">
          {TABS.map(({ value, label, icon: Icon }) => {
            const active = tab === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                aria-label={label}
                onClick={() => switchTab(value)}
                className={`press flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs transition-colors ${
                  active
                    ? "font-semibold text-[var(--accent)]"
                    : "text-[var(--dim)]"
                }`}
              >
                <span
                  className={`flex items-center justify-center rounded-full px-4 py-1 transition-colors ${
                    active ? "bg-[var(--accent-soft)]" : ""
                  }`}
                >
                  <Icon size={23} strokeWidth={active ? 2.2 : 1.8} />
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
