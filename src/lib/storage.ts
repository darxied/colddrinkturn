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

const DEFAULT_TOTALS: Totals = {
  Amir: 0,
  Shafee: 0,
  Raushan: 0,
  Shahid: 0,
};

const DEFAULT_STREAK: StreakData = {
  current: 0,
  best: 0,
  lastDate: "",
};

// ── Redis client ─────────────────────────────────────────

let redisInstance: Redis | null = null;
let redisInitAttempted = false;

export function getRedis(): Redis | null {
  if (redisInstance) return redisInstance;

  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL;

  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    if (!redisInitAttempted) {
      console.warn(
        "[Storage] Redis credentials not found. Please set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL and KV_REST_API_TOKEN)."
      );
      redisInitAttempted = true;
    }
    return null;
  }

  try {
    redisInstance = new Redis({ url, token });
    return redisInstance;
  } catch (err) {
    console.error("[Storage] Failed to initialize Redis client:", err);
    return null;
  }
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
  try {
    const client = getRedis();
    if (!client) return null;

    const row = await client.hgetall<Record<string, unknown>>(mkLogKey(date));
    if (!row || Object.keys(row).length === 0) return null;
    return rowToLog(row);
  } catch (err) {
    console.error(`[Storage] getLogEntry error for ${date}:`, err);
    return null;
  }
}

export async function setLogEntry(entry: LogEntry): Promise<void> {
  const client = getRedis();
  if (!client) {
    throw new Error(
      "Redis is not configured. Please set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in your environment variables."
    );
  }

  await client.hset(mkLogKey(entry.date), {
    date: entry.date,
    payer: entry.payer,
    done: entry.done ? 1 : 0,
    markedBy: entry.markedBy ?? "",
    markedAt: entry.markedAt ?? "",
  });
}

export async function getAllLogEntries(): Promise<LogEntry[]> {
  try {
    const client = getRedis();
    if (!client) return [];

    const keys = await client.keys("logs:*");
    if (!keys || keys.length === 0) return [];

    const p = client.pipeline();
    keys.forEach((k) => p.hgetall(k));
    const rows = (await p.exec()) as (Record<string, unknown> | null)[];

    return rows
      .filter(
        (row): row is Record<string, unknown> =>
          row !== null && typeof row === "object" && Object.keys(row).length > 0,
      )
      .map(rowToLog)
      .sort((a, b) => b.date.localeCompare(a.date)); // newest first
  } catch (err) {
    console.error("[Storage] getAllLogEntries error:", err);
    return [];
  }
}

// ── Meta (Totals & Streaks) ──────────────────────────────

async function readMeta<T>(key: string, fallback: T): Promise<T> {
  try {
    const client = getRedis();
    if (!client) return fallback;

    const raw = await client.get<T>(mkMetaKey(key));
    if (raw === null || raw === undefined) {
      return fallback;
    }

    return raw;
  } catch (err) {
    console.error(`[Storage] readMeta error for ${key}:`, err);
    return fallback;
  }
}

export async function writeMeta(key: string, value: unknown): Promise<void> {
  const client = getRedis();
  if (!client) {
    throw new Error(
      "Redis is not configured. Please set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in your environment variables."
    );
  }

  await client.set(mkMetaKey(key), value);
}

export async function getTotals(): Promise<Totals> {
  return readMeta<Totals>("totals", DEFAULT_TOTALS);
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
  return readMeta<StreakData>("streak", DEFAULT_STREAK);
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
