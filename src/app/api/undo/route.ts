import { getLogEntry, setLogEntry, getTotals, getAllLogEntries, writeMeta } from "@/lib/storage";
import { DRINK_PRICE } from "@/lib/rotation";

/**
 * POST /api/undo
 *
 * Undo a "mark as done" for a specific date.
 * Body: { date: "2026-08-04" }
 */
export async function POST(request: Request) {
  try {
    const { date }: { date?: string } = await request.json();

    if (!date) {
      return Response.json(
        { success: false, error: "Missing date parameter" },
        { status: 400 }
      );
    }

    const entry = await getLogEntry(date);
    if (!entry || !entry.done) {
      return Response.json(
        { success: false, error: `No completed entry found for ${date}` },
        { status: 404 }
      );
    }

    const payer = entry.payer;

    // 1. Unmark the log entry
    await setLogEntry({ date, payer, done: false });

    // 2. Deduct ₹22 from totals
    const totals = await getTotals();
    const key = payer as keyof typeof totals;
    totals[key] = Math.max(0, (totals[key] || 0) - DRINK_PRICE);
    await writeMeta("totals", totals);

    // 3. Recalculate streak from remaining completed entries
    const allEntries = await getAllLogEntries();
    const completed = allEntries
      .filter((e) => e.done)
      .sort((a, b) => a.date.localeCompare(b.date)); // oldest first

    const streak = { current: 0, best: 0, lastDate: "" };

    if (completed.length > 0) {
      streak.current = 1;
      streak.best = 1;
      streak.lastDate = completed[0].date;

      for (let i = 1; i < completed.length; i++) {
        const prev = new Date(completed[i - 1].date + "T00:00:00Z");
        const curr = new Date(completed[i].date + "T00:00:00Z");
        if ((curr.getTime() - prev.getTime()) / 86400000 === 1) {
          streak.current++;
          streak.best = Math.max(streak.best, streak.current);
        } else {
          streak.current = 1;
        }
      }
    }

    await writeMeta("streak", streak);

    return Response.json({ success: true, undone: { date, payer }, totals, streak });
  } catch (err) {
    console.error("undo error:", err);
    return Response.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";