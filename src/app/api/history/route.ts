import { getAllLogEntries, getTotals, getStreak } from "@/lib/storage";
import { getTodayIST, getTodayPayer, getUpcomingRotation } from "@/lib/rotation";

/**
 * GET /api/history
 *
 * Returns full dashboard data: log entries, totals, streak, today's payer, upcoming rotation.
 */
export async function GET() {
  try {
    const today = getTodayIST();
    const todayPayer = getTodayPayer();
    const entries = await getAllLogEntries();
    const totals = await getTotals();
    const streak = await getStreak();
    const upcoming = getUpcomingRotation(today, 7);

    return Response.json({
      today,
      todayPayer,
      entries,
      totals,
      streak,
      upcoming,
    });
  } catch (err) {
    console.error("history error:", err);
    return Response.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";