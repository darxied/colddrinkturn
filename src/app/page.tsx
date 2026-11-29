import { getTodayIST, getTodayPayer, getUpcomingRotation } from "@/lib/rotation";
import {
  getAllLogEntries,
  getTotals,
  getStreak,
  getLogEntry,
  type LogEntry,
  type Totals,
  type StreakData,
} from "@/lib/storage";
import HeroSection from "@/components/HeroSection";
import WeeklyCalendar from "@/components/WeeklyCalendar";
import RunningTotals from "@/components/RunningTotals";
import HistoryLog from "@/components/HistoryLog";
import MarkDoneClient from "@/components/MarkDoneClient";

// Force dynamic — data depends on the current day
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const today = getTodayIST();
  const todayPayer = getTodayPayer();
  const upcoming = getUpcomingRotation(today, 7);

  let todayLog: LogEntry | null = null;
  let isTodayDone = false;
  let entries: LogEntry[] = [];
  let totals: Totals = { Amir: 0, Shafee: 0, Raushan: 0, Shahid: 0 };
  let streak: StreakData = { current: 0, best: 0, lastDate: "" };

  try {
    todayLog = await getLogEntry(today);
    isTodayDone = todayLog?.done ?? false;
  } catch (err) {
    console.error("[HomePage] Error getting today log entry:", err);
  }

  try {
    entries = await getAllLogEntries();
  } catch (err) {
    console.error("[HomePage] Error getting log entries:", err);
  }

  try {
    totals = await getTotals();
  } catch (err) {
    console.error("[HomePage] Error getting totals:", err);
  }

  try {
    streak = await getStreak();
  } catch (err) {
    console.error("[HomePage] Error getting streak:", err);
  }

  return (
    <main className="min-h-screen bg-cola-cream pb-20">
      <HeroSection
        todayPayer={todayPayer}
        isTodayDone={isTodayDone}
        doneByName={todayLog?.markedBy}
      />

      <MarkDoneClient disabledToday={isTodayDone} doneByName={todayLog?.markedBy} />

      <WeeklyCalendar upcoming={upcoming} today={today} />

      <RunningTotals totals={totals} />

      <HistoryLog entries={entries} streak={streak} />

      {/* Footer */}
      <footer className="text-center py-8 text-cola-gray-medium text-xs">
        <p>🥤 ColdDrinkTurn — Amir · Shafee · Raushan · Shahid</p>
        <p className="mt-1">₹22/day · Reminders at 9:30 PM IST</p>
      </footer>
    </main>
  );
}
