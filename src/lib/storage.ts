/**
 * Redis storage layer using @upstash/redis.
 *
 * Keys:
 *   logs:{date}    — hash  { date, payer, done, markedBy, markedAt }
 *   meta:totals    — string JSON  { Amir, Shafee, Raushan, Shahid }
 *   meta:streak    — string JSON  { current, best, lastDate }
 */

import { Redis } from "@upstash/redis";
import { DRINK_PRICE, type Friend } from "./rotation";

// ── Redis client ─────────────────────────────────────────

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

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

// ── Helpers ──────────────────────────────────────────────

function mkLogKey(date: string): string {
  return `logs:${date}`;
}

function mkMetaKey(key: string): string {
  return `meta:${key}`;
}

function rowToLog(row: Record<string, unknown>): LogEntry {
  return {
    date: row.date as string,
    payer: row.payer as string,
    done: !!(row.done as string | number),
    markedBy: (row.markedBy as string) || undefined,
    markedAt: (row.markedAt as string) || undefined,
  };
}

// ── Log Entries ──────────────────────────────────────────

export async function getLogEntry(date: string): Promise<LogEntry | null> {
  const row = await redis.hgetall<Record<string, unknown>>(mkLogKey(date));
  if (!row || Object.keys(row).length === 0) return null;
  return rowToLog(row);
}

export async function setLogEntry(entry: LogEntry): Promise<void> {
  await redis.hset(mkLogKey(entry.date), {
    date: entry.date,
    payer: entry.payer,
    done: entry.done ? 1 : 0,
    markedBy: entry.markedBy ?? "",
    markedAt: entry.markedAt ?? "",
  });
}

export async function getAllLogEntries(): Promise<LogEntry[]> {
  const keys = await redis.keys("logs:*");
  if (keys.length === 0) return [];

  const p = redis.pipeline();
  keys.forEach((k) => p.hgetall(k));
  const rows = (await p.exec()) as (Record<string, unknown> | null)[];

  return rows
    .filter(
      (row): row is Record<string, unknown> =>
        row !== null && Object.keys(row).length > 0,
    )
    .map(rowToLog)
    .sort((a, b) => b.date.localeCompare(a.date)); // newest first
}

// ── Meta (Totals & Streaks) ──────────────────────────────

async function readMeta<T>(key: string, fallback: T): Promise<T> {
  const raw = await redis.get<string>(mkMetaKey(key));
  if (raw === null || raw === undefined) return fallback;
  return JSON.parse(raw) as T;
}

export async function writeMeta(key: string, value: unknown): Promise<void> {
  await redis.set(mkMetaKey(key), JSON.stringify(value));
}

export async function getTotals(): Promise<Totals> {
  return readMeta<Totals>("totals", {
    Amir: 0,
    Shafee: 0,
    Raushan: 0,
    Shahid: 0,
  });
}

export async function addToTotal(friend: Friend): Promise<Totals> {
  const totals = await getTotals();
  const k = friend as keyof Totals;
  totals[k] = (totals[k] || 0) + DRINK_PRICE;
  await writeMeta("totals", totals);
  return totals;
}

// ── Streaks ──────────────────────────────────────────────

export async function getStreak(): Promise<StreakData> {
  return readMeta<StreakData>("streak", {
    current: 0,
    best: 0,
    lastDate: "",
  });
}

export async function updateStreak(date: string): Promise<StreakData> {
  const streak = await getStreak();
  const last = streak.lastDate
    ? new Date(streak.lastDate + "T00:00:00Z")
    : null;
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
  await writeMeta("streak", streak);
  return streak;
}