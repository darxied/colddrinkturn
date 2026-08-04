/**
 * ColdDrinkTurn — Core Rotation Logic
 *
 * Deterministic rotation: computes whose turn it is based on date alone.
 * No manual entry needed — today's payer is always derivable.
 */

export const FRIENDS = ["Amir", "Shafee", "Raushan", "Shahid"] as const;
export type Friend = (typeof FRIENDS)[number];

/** The date the rotation started: day 0 = Amir */
export const ROTATION_START_DATE = new Date("2026-08-01");

/** Price per cold drink in INR */
export const DRINK_PRICE = 22;

/** IST timezone offset helper */
export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // UTC+5:30

/**
 * Get today's date in IST (YYYY-MM-DD).
 * In IST, "today" changes at midnight IST, not UTC.
 */
export function getTodayIST(): string {
  const now = new Date();
  const istTime = new Date(now.getTime() + IST_OFFSET_MS);
  return istTime.toISOString().slice(0, 10);
}

/**
 * Compute the number of full days between two YYYY-MM-DD date strings.
 */
export function daysBetween(a: string, b: string): number {
  const dateA = new Date(a + "T00:00:00Z");
  const dateB = new Date(b + "T00:00:00Z");
  return Math.floor((dateB.getTime() - dateA.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Given a date string (YYYY-MM-DD), return whose turn it is.
 */
export function getPayerForDate(dateStr: string): Friend {
  const startStr = ROTATION_START_DATE.toISOString().slice(0, 10);
  const diff = daysBetween(startStr, dateStr);
  const index = ((diff % FRIENDS.length) + FRIENDS.length) % FRIENDS.length;
  return FRIENDS[index];
}

/**
 * Get today's payer.
 */
export function getTodayPayer(): Friend {
  return getPayerForDate(getTodayIST());
}

/**
 * Get the rotation for the next N days starting from a given date.
 */
export function getUpcomingRotation(fromDate: string, days: number): { date: string; payer: Friend }[] {
  const result: { date: string; payer: Friend }[] = [];
  const start = new Date(fromDate + "T00:00:00Z");
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    const dateStr = d.toISOString().slice(0, 10);
    result.push({ date: dateStr, payer: getPayerForDate(dateStr) });
  }
  return result;
}

/**
 * Get the time until 9:30 PM IST today, in milliseconds.
 * Returns negative if past 9:30 PM IST.
 */
export function getTimeUntilReminder(): number {
  // Construct 9:30 PM IST as an absolute UTC timestamp, then subtract now
  const istNow = new Date(new Date().getTime() + IST_OFFSET_MS);
  const todayIST = istNow.toISOString().slice(0, 10); // YYYY-MM-DD in IST
  const reminderIST = new Date(todayIST + "T21:30:00.000+05:30");
  return reminderIST.getTime() - Date.now();
}

/**
 * Check if it's currently past 9:30 PM IST today.
 */
export function isPastReminderTime(): boolean {
  return getTimeUntilReminder() <= 0;
}

/**
 * Format a friendly day label.
 */
export function formatDayLabel(dateStr: string): string {
  const today = getTodayIST();
  if (dateStr === today) return "Today";
  const tomorrow = getDateOffset(today, 1);
  if (dateStr === tomorrow) return "Tomorrow";
  const d = new Date(dateStr + "T00:00:00Z");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

/**
 * Offset a YYYY-MM-DD date by N days.
 */
export function getDateOffset(dateStr: string, offsetDays: number): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}