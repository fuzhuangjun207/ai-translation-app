// Speech: server-side transcription (STT) and synthesis (TTS).
//
// STT options, in order:
//  1. Local whisper.cpp when WHISPER_BIN + WHISPER_MODEL point at a binary
//     and ggml model (audio never leaves your server; needs ffmpeg).
//  2. OpenAI-compatible /audio/transcriptions using STT_API_KEY
//     (falls back to LLM_API_KEY), STT_BASE_URL (falls back to
//     LLM_BASE_URL), STT_MODEL (default whisper-1).
// TTS: OpenAI-compatible /audio/speech using TTS_API_KEY / TTS_BASE_URL /
// TTS_MODEL (default tts-1) / TTS_VOICE (default alloy). The client also
// falls back to the browser's built-in speechSynthesis when this returns
// ok:false. Nothing is fabricated: unconfigured => ok:false with a reason.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const fail = (error: string) => ({ ok: false, text: "", language: "", error });

function run(cmd: string, args: string[], timeoutMs: number) {
  return new Promise<{ code: number; stdout: string; stderr: string }>((resolve) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    const timer = setTimeout(() => { try { child.kill("SIGKILL"); } catch {} }, timeoutMs);
    child.stdout.on("data", (d) => { stdout = (stdout + d).slice(-20000); });
    child.stderr.on("data", (d) => { stderr = (stderr + d).slice(-4000); });
    child.on("error", (e) => { clearTimeout(timer); resolve({ code: -1, stdout, stderr: String(e) }); });
    child.on("close", (code) => { clearTimeout(timer); resolve({ code: code ?? -1, stdout, stderr }); });
  });
}

async function transcribeLocal(args: any) {
  const bin = process.env.WHISPER_BIN!, model = process.env.WHISPER_MODEL!;
  const ffmpeg = process.env.FFMPEG_PATH || "ffmpeg";
  const dir = await mkdtemp(join(tmpdir(), "stt-"));
  try {
    const ext = args.mimeType?.includes("webm") ? "webm" : args.mimeType?.includes("ogg") ? "ogg" : args.mimeType?.includes("wav") ? "wav" : "m4a";
    const input = join(dir, `input.${ext}`), wav = join(dir, "audio.wav");
    await writeFile(input, Buffer.from(args.audioBase64, "base64"));
    const dec = await run(ffmpeg, ["-y", "-v", "error", "-i", input, "-ar", "16000", "-ac", "1", wav], 20000);
    if (dec.code !== 0) return fail("录音解码失败（请确认服务器已安装 ffmpeg）");
    const hint = (args.hintLangs || [])[0];
    const cliArgs = ["-m", model, "-f", wav, "--no-timestamps", "-otxt", "-of", join(dir, "out")];
    if (hint) cliArgs.push("-l", String(hint).split("-")[0]);
    const r = await run(bin, cliArgs, 110000);
    if (r.code !== 0) return fail("本地语音识别失败");
    const text = (await readFile(join(dir, "out.txt"), "utf8")).trim();
    if (!text) return fail("没有识别到语音，请靠近麦克风再试");
    return { ok: true, text, language: hint || "", error: "" };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

async function transcribeRemote(args: any) {
  const key = process.env.STT_API_KEY || process.env.LLM_API_KEY;
  if (!key) return fail("服务端语音识别未配置：设置 STT_API_KEY（或 LLM_API_KEY），或配置本地 WHISPER_BIN/WHISPER_MODEL。浏览器自带识别仍可使用。");
  const base = (process.env.STT_BASE_URL || process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const ext = args.mimeType?.includes("webm") ? "webm" : args.mimeType?.includes("ogg") ? "ogg" : args.mimeType?.includes("wav") ? "wav" : "m4a";
  const form = new FormData();
  form.append("file", new Blob([Buffer.from(args.audioBase64, "base64")], { type: args.mimeType || "audio/mp4" }), `audio.${ext}`);
  form.append("model", process.env.STT_MODEL || "whisper-1");
  const hint = (args.hintLangs || [])[0];
  if (hint) form.append("language", String(hint).split("-")[0]);
  form.append("response_format", "json");
  const res = await fetch(`${base}/audio/transcriptions`, {
    method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form,
  });
  if (!res.ok) return fail(`语音识别服务返回 ${res.status}：${(await res.text()).slice(0, 300)}`);
  const data: any = await res.json();
  const text = String(data?.text || "").trim();
  if (!text) return fail("没有识别到语音，请靠近麦克风再试");
  return { ok: true, text, language: data?.language || hint || "", error: "" };
}

export async function transcribeAudio(args: any) {
  try {
    if (process.env.WHISPER_BIN && process.env.WHISPER_MODEL &&
        existsSync(process.env.WHISPER_BIN) && existsSync(process.env.WHISPER_MODEL)) {
      return await transcribeLocal(args);
    }
    return await transcribeRemote(args);
  } catch (e: any) {
    return fail(String(e?.message || e));
  }
}

const ttsCache = new Map<string, string>();
export async function synthesizeSpeech(args: any) {
  const key = process.env.TTS_API_KEY || process.env.LLM_API_KEY;
  if (!key) return { ok: false, audioBase64: "", mimeType: "", error: "服务端朗读未配置（TTS_API_KEY / LLM_API_KEY），将使用浏览器自带朗读" };
  const cacheKey = `${args.lang}|${args.speed}|${args.text}`;
  const hit = ttsCache.get(cacheKey);
  if (hit) return { ok: true, audioBase64: hit, mimeType: "audio/mpeg", error: "" };
  try {
    const base = (process.env.TTS_BASE_URL || process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const res = await fetch(`${base}/audio/speech`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.TTS_MODEL || "tts-1",
        voice: process.env.TTS_VOICE || "alloy",
        input: args.text,
        speed: Math.min(2, Math.max(0.5, (args.speed || 100) / 100)),
        response_format: "mp3",
      }),
    });
    if (!res.ok) return { ok: false, audioBase64: "", mimeType: "", error: `朗读服务返回 ${res.status}：${(await res.text()).slice(0, 300)}` };
    const buf = Buffer.from(await res.arrayBuffer());
    const b64 = buf.toString("base64");
    ttsCache.set(cacheKey, b64);
    if (ttsCache.size > 100) ttsCache.delete(ttsCache.keys().next().value as string);
    return { ok: true, audioBase64: b64, mimeType: "audio/mpeg", error: "" };
  } catch (e: any) {
    return { ok: false, audioBase64: "", mimeType: "", error: String(e?.message || e) };
  }
}
