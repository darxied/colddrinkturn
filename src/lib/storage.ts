/**
 * SQLite storage layer using better-sqlite3.
 *
 * Tables:
 *   logs  — (date TEXT PK, payer TEXT, done INT, marked_by TEXT, marked_at TEXT)
 *   meta  — (key TEXT PK, value TEXT)
 *
 * Meta keys:
 *   totals  → JSON { Amir: number, Shafee: number, Raushan: number, Shahid: number }
 *   streak  → JSON { current: number, best: number, lastDate: string }
 */

import Database from "better-sqlite3";
import path from "path";
import { DRINK_PRICE, type Friend } from "./rotation";

// ── DB Singleton ─────────────────────────────────────────

const DB_PATH = path.join(process.cwd(), "data", "colddrinkturn.db");

let _db: Database.Database | null = null;

function db(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initTables(_db);
  }
  return _db;
}

function initTables(d: Database.Database): void {
  d.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      date      TEXT PRIMARY KEY,
      payer     TEXT NOT NULL,
      done      INTEGER NOT NULL DEFAULT 0,
      marked_by TEXT,
      marked_at TEXT
    );

    CREATE TABLE IF NOT EXISTS meta (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

// ── Types ────────────────────────────────────────────────

export interface LogEntry {
  date: string;
  payer: string;
  done: boolean;
  markedBy?: string;
  markedAt?: string;
}

export interface Totals {
  Amir: number;
  Shafee: number;
  Raushan: number;
  Shahid: number;
}

export interface StreakData {
  current: number;
  best: number;
  lastDate: string;
}

// ── Log Entries ──────────────────────────────────────────

function rowToLog(row: Record<string, unknown>): LogEntry {
  return {
    date: row.date as string,
    payer: row.payer as string,
    done: !!(row.done as number),
    markedBy: (row.marked_by as string) || undefined,
    markedAt: (row.marked_at as string) || undefined,
  };
}

export function getLogEntry(date: string): LogEntry | null {
  const row = db().prepare("SELECT * FROM logs WHERE date = ?").get(date) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToLog(row) : null;
}

export function setLogEntry(entry: LogEntry): void {
  db()
    .prepare(
      `INSERT OR REPLACE INTO logs (date, payer, done, marked_by, marked_at)
       VALUES (@date, @payer, @done, @marked_by, @marked_at)`
    )
    .run({
      date: entry.date,
      payer: entry.payer,
      done: entry.done ? 1 : 0,
      marked_by: entry.markedBy ?? null,
      marked_at: entry.markedAt ?? null,
    });
}

export function getAllLogEntries(): LogEntry[] {
  const rows = db()
    .prepare("SELECT * FROM logs ORDER BY date DESC")
    .all() as Record<string, unknown>[];
  return rows.map(rowToLog);
}

// ── Totals ───────────────────────────────────────────────

function readMeta<T>(key: string, fallback: T): T {
  const row = db()
    .prepare("SELECT value FROM meta WHERE key = ?")
    .get(key) as { value: string } | undefined;
  return row ? (JSON.parse(row.value) as T) : fallback;
}

export function writeMeta(key: string, value: unknown): void {
  db()
    .prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)")
    .run(key, JSON.stringify(value));
}

export function getTotals(): Totals {
  return readMeta<Totals>("totals", { Amir: 0, Shafee: 0, Raushan: 0, Shahid: 0 });
}

export function addToTotal(friend: Friend): Totals {
  const totals = getTotals();
  const k = friend as keyof Totals;
  totals[k] = (totals[k] || 0) + DRINK_PRICE;
  writeMeta("totals", totals);
  return totals;
}

// ── Streaks ──────────────────────────────────────────────

export function getStreak(): StreakData {
  return readMeta<StreakData>("streak", { current: 0, best: 0, lastDate: "" });
}

export function updateStreak(date: string): StreakData {
  const streak = getStreak();
  const last = streak.lastDate ? new Date(streak.lastDate + "T00:00:00Z") : null;
  const curr = new Date(date + "T00:00:00Z");

  if (!last) {
    streak.current = 1;
    streak.best = 1;
  } else if (curr.getTime() - last.getTime() === 86400000) {
    streak.current += 1;
  } else if (curr.getTime() === last.getTime()) {
    // Same day — no change
  } else {
    streak.current = 1;
  }

  streak.best = Math.max(streak.best, streak.current);
  streak.lastDate = date;
  writeMeta("streak", streak);
  return streak;
}