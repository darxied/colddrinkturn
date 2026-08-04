import { getTodayIST, getTodayPayer } from "@/lib/rotation";
import { getLogEntry, setLogEntry, addToTotal, updateStreak } from "@/lib/storage";
import type { Friend } from "@/lib/rotation";

/**
 * POST /api/mark-done
 *
 * Marks today's drink as "done" — any of the 4 friends can tap it.
 * Body: { markedBy: string } — name of the friend who tapped
 */
export async function POST(request: Request) {
  try {
    const { markedBy }: { markedBy?: string } = await request.json();
    const validNames: Friend[] = ["Amir", "Shafee", "Raushan", "Shahid"];

    if (!markedBy || !validNames.includes(markedBy as Friend)) {
      return Response.json(
        { success: false, error: "Must be logged in to mark as done" },
        { status: 400 }
      );
    }

    const today = getTodayIST();
    const payer = getTodayPayer();

    // Check if already marked (better-sqlite3 is sync)
    const existing = getLogEntry(today);
    if (existing?.done) {
      return Response.json(
        { success: false, error: `Already marked as done by ${existing.markedBy}! 🎉` },
        { status: 409 }
      );
    }

    const entry = {
      date: today,
      payer,
      done: true,
      markedBy: markedBy as Friend,
      markedAt: new Date().toISOString(),
    };

    setLogEntry(entry);
    const totals = addToTotal(payer);
    const streak = updateStreak(today);

    return Response.json({ success: true, entry, totals, streak });
  } catch (err) {
    console.error("mark-done error:", err);
    return Response.json(
      { success: false, error: "Failed to mark as done" },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";