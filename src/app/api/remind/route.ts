import { getTodayPayer } from "@/lib/rotation";
import { sendTelegramMessage, buildReminderMessage } from "@/lib/telegram";

/**
 * GET /api/remind
 *
 * Triggered by Vercel Schedules daily at 9:00 PM IST.
 * Computes today's payer and sends a Telegram message to the group.
 * Protected by CRON_SECRET via the Authorization Bearer header.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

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

// Must run on Node.js runtime
export const runtime = "nodejs";