import { z } from "zod";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
export { z };
export interface InferenceOptions {
  system?: string;
  schema: z.ZodType;
  timeout_secs?: number;
  images?: { dataBase64: string; mimeType: string }[];
}
export interface Ctx {
  db: <T extends Record<string, unknown>>() => BunSQLiteDatabase<T>;
  inference: {
    complete: <S extends z.ZodType>(prompt: string, opts: InferenceOptions & { schema: S }) => Promise<z.infer<S>>;
  };
  executePrivileged: (contract: { name: string }, args: any) => Promise<any>;
  invalidateQueries: () => void;
}
export interface ActionDef<Req extends z.ZodType = z.ZodType, Res extends z.ZodType = z.ZodType> {
  description?: string;
  request: Req;
  response: Res;
  privileged?: unknown[];
  // Return is validated against `response` at runtime in server/src/index.ts.
  handler: (ctx: Ctx, args: z.infer<Req>) => Promise<any>;
}
export function defineAction<Req extends z.ZodType, Res extends z.ZodType>(
  def: ActionDef<Req, Res>,
): ActionDef<Req, Res> { return def; }

export type ActionsModule = Record<string, ActionDef<any, any>>;
