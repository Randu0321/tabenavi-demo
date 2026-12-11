import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
mkdirSync(dirname(resolve(process.env.SQLITE_DB_PATH || "./data/tabenavi.db")), { recursive: true });
export default defineConfig({ schema: "./drizzle/schema.ts", out: "./drizzle/sqlite-migrations", dialect: "sqlite", dbCredentials: { url: process.env.SQLITE_DB_PATH || "./data/tabenavi.db" } });
