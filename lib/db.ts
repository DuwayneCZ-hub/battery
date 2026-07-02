import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

function createDb(): Database.Database {
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const db = new Database(path.join(dir, "battery-intel.db"));
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS searches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      params_json TEXT NOT NULL,
      result_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      search_id INTEGER,
      week_key TEXT NOT NULL,
      project_name TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      battery_type TEXT NOT NULL DEFAULT '',
      event_type TEXT NOT NULL DEFAULT '',
      investment TEXT NOT NULL DEFAULT '',
      capacity TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL DEFAULT '',
      source_url TEXT NOT NULL UNIQUE,
      source_title TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_projects_week ON projects(week_key);

    CREATE TABLE IF NOT EXISTS briefings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      week_key TEXT NOT NULL,
      title TEXT NOT NULL,
      filters_json TEXT NOT NULL DEFAULT '{}',
      content_md TEXT NOT NULL,
      project_count INTEGER NOT NULL DEFAULT 0
    );
  `);
  return db;
}

// 开发模式热更新时复用同一个连接
const globalForDb = globalThis as unknown as { __batteryIntelDb?: Database.Database };
export const db = globalForDb.__batteryIntelDb ?? (globalForDb.__batteryIntelDb = createDb());

/** ISO 周编号，如 2026-W27 */
export function getWeekKey(d: Date = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}
