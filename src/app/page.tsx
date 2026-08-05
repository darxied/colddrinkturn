import { getTodayIST, getTodayPayer, getUpcomingRotation } from "@/lib/rotation";
import { getAllLogEntries, getTotals, getStreak, getLogEntry } from "@/lib/storage";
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
  const todayLog = await getLogEntry(today);
  const isTodayDone = todayLog?.done ?? false;

  const upcoming = getUpcomingRotation(today, 7);
  const entries = await getAllLogEntries();
  const totals = await getTotals();
  const streak = await getStreak();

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