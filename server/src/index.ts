// Standalone server (Bun). Serves the built client from client/dist and
// the action API at POST /api/actions. All provider keys stay server-side.
//
// Optional protection for public deployments: set APP_PASSWORD to require
// HTTP Basic auth (any username) for the whole site, so strangers cannot
// spend your API quota or read your history.
import { existsSync } from "node:fs";
import { join, normalize } from "node:path";
import { Actions } from "./actions";
import { db } from "./db";
import { inferenceComplete, llmConfigured } from "./inference";
import { synthesizeSpeech, transcribeAudio } from "./speech";
import type { Ctx } from "./runtime";

const port = Number(process.env.PORT || 3000);
const distDir = join(process.cwd(), "client", "dist");
const MAX_BODY = 16 * 1024 * 1024; // OCR images / audio clips are base64

const ctx: Ctx = {
  db: () => db as any,
  inference: { complete: inferenceComplete },
  executePrivileged: async (contract, args) => {
    if (contract.name === "transcribeAudio") return transcribeAudio(args);
    if (contract.name === "synthesizeSpeech") return synthesizeSpeech(args);
    throw new Error(`Unknown privileged contract: ${contract.name}`);
  },
  invalidateQueries: () => {},
};

function authorized(req: Request): boolean {
  const pw = process.env.APP_PASSWORD;
  if (!pw) return true;
  const header = req.headers.get("authorization") || "";
  if (!header.startsWith("Basic ")) return false;
  try {
    const decoded = atob(header.slice(6));
    return decoded.slice(decoded.indexOf(":") + 1) === pw;
  } catch { return false; }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

const server = Bun.serve({
  port,
  hostname: process.env.HOST || "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    if (!authorized(req)) {
      return new Response("需要访问密码", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="AI Translation"' },
      });
    }
    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        llmConfigured: llmConfigured(),
        sttConfigured: Boolean(process.env.STT_API_KEY || process.env.LLM_API_KEY || process.env.WHISPER_BIN),
        ttsConfigured: Boolean(process.env.TTS_API_KEY || process.env.LLM_API_KEY),
        passwordProtected: Boolean(process.env.APP_PASSWORD),
      });
    }
    if (url.pathname === "/api/actions" && req.method === "POST") {
      const len = Number(req.headers.get("content-length") || 0);
      if (len > MAX_BODY) return json({ error: "请求体过大" }, 413);
      let payload: any;
      try { payload = await req.json(); } catch { return json({ error: "请求格式错误" }, 400); }
      const def: any = (Actions as any)[payload?.action];
      if (!def) return json({ error: `未知操作：${payload?.action}` }, 404);
      try {
        const args = def.request.parse(payload.args ?? {});
        const result = await def.handler(ctx, args);
        return json({ result: def.response ? def.response.parse(result) : result });
      } catch (e: any) {
        const msg = e?.issues
          ? e.issues.map((i: any) => i.message).join("；")
          : String(e?.message || e);
        return json({ error: msg }, 400);
      }
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "Not found" }, 404);
    // Static client (SPA fallback)
    const rel = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
    const filePath = join(distDir, rel === "/" || rel === "." ? "index.html" : rel);
    if (filePath.startsWith(distDir) && existsSync(filePath)) {
      return new Response(Bun.file(filePath));
    }
    const index = join(distDir, "index.html");
    if (existsSync(index)) return new Response(Bun.file(index));
    return new Response("前端尚未构建：先运行 bun run build", { status: 503 });
  },
});
console.log(`AI 全场景智能翻译 listening on http://${server.hostname}:${server.port}`);
if (!llmConfigured()) console.warn("WARN: LLM_API_KEY 未设置，AI 翻译/OCR/润色等功能将返回配置提示（不会用模拟数据代替）。");
