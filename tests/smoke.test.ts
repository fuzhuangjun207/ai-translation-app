// Smoke tests that need no API key: DB CRUD actions + honest unconfigured
// behaviour for AI/speech (no fabricated translations).
import { expect, test } from "bun:test";
process.env.DATABASE_PATH = "./data/test.db";
delete process.env.LLM_API_KEY;
const { Actions } = await import("../server/src/actions");
const { db } = await import("../server/src/db");
const { inferenceComplete } = await import("../server/src/inference");
const { transcribeAudio, synthesizeSpeech } = await import("../server/src/speech");
const ctx: any = {
  db: () => db,
  inference: { complete: inferenceComplete },
  executePrivileged: async (c: any, a: any) =>
    c.name === "transcribeAudio" ? transcribeAudio(a) : synthesizeSpeech(a),
  invalidateQueries: () => {},
};
const call = (name: string, args: any = {}) => {
  const def: any = (Actions as any)[name];
  return def.handler(ctx, def.request.parse(args));
};
test("history save/list/favorite/delete", async () => {
  const saved = await call("saveTranslation", { sourceText: "hello", translatedText: "你好", fromLang: "en", toLang: "zh", kind: "text" });
  expect(saved.id).toBeGreaterThan(0);
  const list = await call("listHistory", {});
  expect(JSON.stringify(list)).toContain("你好");
  await call("deleteHistory", { id: saved.id });
});
test("glossary + vocab + settings round-trip", async () => {
  const g = await call("addGlossary", { sourceTerm: "Muse", targetTerm: "缪斯", note: "" });
  expect(JSON.stringify(await call("listGlossary"))).toContain("缪斯");
  await call("deleteGlossary", { id: g.id ?? g.term?.id });
  await call("setSetting", { key: "test-key", value: "v1" });
  expect(JSON.stringify(await call("getSettings"))).toContain("v1");
});
test("subtitle session lines + export data", async () => {
  const s = await call("createSubtitleSession", { title: "测试字幕", fromLang: "en", toLang: "zh" });
  const sid = s.id ?? s.session?.id;
  await call("addSubtitleLine", { sessionId: sid, sourceText: "Hello", translatedText: "你好", status: "done", offsetMs: 0 });
  expect(JSON.stringify(await call("getSubtitleSession", { id: sid }))).toContain("你好");
  expect(JSON.stringify(await call("exportData"))).toContain("双语字幕");
  await call("deleteSubtitleSession", { id: sid });
});
test("unconfigured AI/speech fail honestly, never fabricate", async () => {
  await expect(call("translate", { text: "hello", from: "en", to: "zh" })).rejects.toThrow(/LLM_API_KEY/);
  expect((await transcribeAudio({ audioBase64: "AAAA", mimeType: "audio/mp4", hintLangs: [] })).ok).toBe(false);
  expect((await synthesizeSpeech({ text: "hi", lang: "en", speed: 100 })).ok).toBe(false);
});
