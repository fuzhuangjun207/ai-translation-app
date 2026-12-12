// SQLite via Bun's built-in driver + Drizzle. DB file: DATABASE_PATH
// (default ./data/app.db). Migrations in ../../drizzle run once, tracked
// in _migrations. NOTE: single-user data model (as in the original app):
// no accounts table; protect a public deployment with APP_PASSWORD.
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as schema from "./schema";

const dbPath = process.env.DATABASE_PATH || "./data/app.db";
mkdirSync(dirname(dbPath), { recursive: true });
const sqlite = new Database(dbPath, { create: true });
sqlite.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;");
sqlite.exec("CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)");

const here = dirname(fileURLToPath(import.meta.url));
const migDir = [join(here, "../../drizzle"), join(process.cwd(), "drizzle")].find((d) => existsSync(d));
if (migDir) {
  const applied = new Set(
    (sqlite.query("SELECT name FROM _migrations").all() as any[]).map((r) => r.name),
  );
  for (const file of readdirSync(migDir).filter((f) => f.endsWith(".sql")).sort()) {
    if (applied.has(file)) continue;
    const sqlText = readFileSync(join(migDir, file), "utf8");
    sqlite.exec("BEGIN");
    try {
      for (const stmt of sqlText.split("--> statement-breakpoint")) {
        if (stmt.trim()) sqlite.exec(stmt);
      }
      sqlite.query("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(file, Date.now());
      sqlite.exec("COMMIT");
    } catch (e) {
      sqlite.exec("ROLLBACK");
      throw new Error(`Migration ${file} failed: ${e}`);
    }
  }
}
export const db = drizzle(sqlite, { schema });
export { sqlite };
