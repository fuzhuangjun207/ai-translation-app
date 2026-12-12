// Server-side LLM proxy. The browser NEVER sees the API key: it only calls
// POST /api/actions on this server, and this module calls the configured
// OpenAI-compatible provider with the key from environment variables.
//
// Env: LLM_API_KEY (required for AI features), LLM_BASE_URL
// (default https://api.openai.com/v1), LLM_MODEL (default gpt-4o-mini),
// LLM_VISION_MODEL (default = LLM_MODEL; used when images are attached).
import { z } from "zod";
import type { InferenceOptions } from "./runtime";

export function llmConfigured(): boolean {
  return Boolean(process.env.LLM_API_KEY);
}

function baseUrl(): string {
  return (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
}

// Describe a zod object schema's shape to the model in plain JSON terms.
function shapeHint(schema: z.ZodTypeAny): string {
  try {
    const json = (z as any).toJSONSchema?.(schema);
    if (json) return JSON.stringify(json);
  } catch { /* fall through */ }
  return "a JSON object matching the fields described in the instructions";
}

export async function inferenceComplete(prompt: string, opts: InferenceOptions): Promise<any> {
  const key = process.env.LLM_API_KEY;
  if (!key) {
    throw new Error(
      "服务端尚未配置翻译模型：请在部署环境设置 LLM_API_KEY（见 .env.example 与 DEPLOY.md）。未配置时不会用模拟数据代替翻译。",
    );
  }
  const hasImages = Boolean(opts.images?.length);
  const model = hasImages
    ? process.env.LLM_VISION_MODEL || process.env.LLM_MODEL || "gpt-4o-mini"
    : process.env.LLM_MODEL || "gpt-4o-mini";
  const system =
    (opts.system || "") +
    `\n\nRespond with ONLY a single JSON object (no markdown fences, no commentary) matching this JSON Schema: ${shapeHint(opts.schema)}`;
  const userContent: any = hasImages
    ? [
        { type: "text", text: prompt },
        ...opts.images!.map((im) => ({
          type: "image_url",
          image_url: { url: `data:${im.mimeType};base64,${im.dataBase64}` },
        })),
      ]
    : prompt;

  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), (opts.timeout_secs ?? 60) * 1000);
    try {
      const res = await fetch(`${baseUrl()}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: userContent },
          ],
          response_format: { type: "json_object" },
          temperature: 0.2,
        }),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        const body = (await res.text()).slice(0, 500);
        throw new Error(`翻译服务返回 ${res.status}：${body}`);
      }
      const data: any = await res.json();
      const content: string = data?.choices?.[0]?.message?.content ?? "";
      const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      const parsed = opts.schema.parse(JSON.parse(cleaned));
      return parsed;
    } catch (e: any) {
      lastError = e?.name === "AbortError" ? "翻译服务超时，请重试" : String(e?.message || e);
      // Auth / quota errors will not heal on retry.
      if (/返回 (401|403|429)/.test(lastError)) break;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastError || "翻译服务不可用");
}
