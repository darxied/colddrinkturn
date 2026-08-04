import { getTodayPayer } from "@/lib/rotation";
import { sendTelegramMessage, buildReminderMessage } from "@/lib/telegram";

/**
 * GET /api/remind
 *
 * Triggered by Vercel Cron daily at 9:30 PM IST (16:00 UTC).
 * Computes today's payer and sends a Telegram message to the group.
 * Also callable manually via browser for testing.
 */
export async function GET() {
  try {
    const payer = getTodayPayer();
    const message = buildReminderMessage(payer);
    const result = await sendTelegramMessage(message);

    if (!result.ok) {
      return Response.json(
        { success: false, payer, error: result.description },
        { status: 500 }
      );
    }

    return Response.json({ success: true, payer, message });
  } catch (err) {
    console.error("remind error:", err);
    return Response.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}

// Cron also sends POST; just route to the same handler
export const POST = GET;

// Must run on Node.js runtime for better-sqlite3 compatibility
export const runtime = "nodejs";