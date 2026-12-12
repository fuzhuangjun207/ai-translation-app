// Typed RPC client for the standalone server. POSTs {action,args} to
// /api/actions; the API key never reaches the browser.
type Actions = typeof import("../../server/src/actions").Actions;
import type { z } from "zod";
type Handler<A> = A extends { request: any; response: any }
  ? (args: z.input<A["request"]>) => Promise<z.infer<A["response"]>>
  : never;
export type ApiResponse<A, K extends keyof A> =
  A[K] extends (...args: any[]) => Promise<infer R> ? R
  : A[K] extends { response: any } ? z.infer<A[K]["response"]> : never;
export const api = new Proxy({} as { [K in keyof Actions]: Handler<Actions[K]> }, {
  get(_t, prop: string) {
    return async (args: unknown = {}) => {
      const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: prop, args }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `请求失败 (${res.status})`);
      return data.result;
    };
  },
});
