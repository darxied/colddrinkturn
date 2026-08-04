/**
 * Telegram Bot API integration for ColdDrinkTurn reminders.
 *
 * Sends the daily "whose turn" message to the designated Telegram group chat.
 */

const TELEGRAM_API = "https://api.telegram.org";

/**
 * Send a message to the Telegram group via the bot.
 * Reads TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID from environment variables.
 */
export async function sendTelegramMessage(text: string): Promise<{ ok: boolean; description?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID env vars");
    return { ok: false, description: "Missing env vars" };
  }

  try {
    const res = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
      }),
    });

    const json = await res.json();
    if (!json.ok) {
      console.error("Telegram API error:", json.description);
    }
    return json;
  } catch (err) {
    console.error("Telegram fetch failed:", err);
    return { ok: false, description: String(err) };
  }
}

/**
 * Build the daily reminder message for today's payer.
 */
export function buildReminderMessage(payer: string): string {
  return [
    "🥤 <b>9:30 PM — Cold Drink Reminder!</b>",
    "",
    `It's <b>${payer}</b>'s turn for the cold drink today!`,
    "💰 ₹22 incoming. Stay chill! 🧊",
  ].join("\n");
}