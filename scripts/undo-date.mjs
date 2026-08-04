/**
 * Quick script: undo a "mark as done" for a specific date.
 *
 * Usage:
 *   node scripts/undo-date.mjs 2026-08-04
 *   node scripts/undo-date.mjs          (undoes today in IST)
 */

import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "colddrinkturn.db");
const DRINK_PRICE = 22;

function main() {
  const date = process.argv[2] || getTodayIST();

  console.log(`\n🥤 ColdDrinkTurn — Undo`);
  console.log(`   Date: ${date}\n`);

  const db = new Database(DB_PATH);

  // Check if entry exists
  const entry = db.prepare("SELECT * FROM logs WHERE date = ?").get(date);

  if (!entry || !entry.done) {
    console.log(`❌ No completed entry found for ${date}`);
    db.close();
    process.exit(1);
  }

  const payer = entry.payer;
  console.log(`   Payer was: ${payer} (₹22)`);

  // 1. Reset the log entry
  db.prepare("UPDATE logs SET done = 0, marked_by = NULL, marked_at = NULL WHERE date = ?").run(date);
  console.log("   ✅ Log entry reset");

  // 2. Deduct from totals
  let totals = JSON.parse(db.prepare("SELECT value FROM meta WHERE key = 'totals'").get()?.value || '{"Amir":0,"Shafee":0,"Raushan":0,"Shahid":0}');
  totals[payer] = Math.max(0, (totals[payer] || 0) - DRINK_PRICE);
  db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('totals', ?)").run(JSON.stringify(totals));
  console.log(`   ✅ Totals updated: ${JSON.stringify(totals)}`);

  // 3. Recalculate streak
  const completed = db
    .prepare("SELECT * FROM logs WHERE done = 1 ORDER BY date ASC")
    .all();

  let streak = { current: 0, best: 0, lastDate: "" };

  if (completed.length > 0) {
    streak.current = 1;
    streak.best = 1;
    streak.lastDate = completed[0].date;

    for (let i = 1; i < completed.length; i++) {
      const prev = new Date(completed[i - 1].date + "T00:00:00Z");
      const curr = new Date(completed[i].date + "T00:00:00Z");
      if ((curr - prev) / 86400000 === 1) {
        streak.current++;
        streak.best = Math.max(streak.best, streak.current);
      } else {
        streak.current = 1;
      }
    }
  }

  db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('streak', ?)").run(JSON.stringify(streak));
  console.log(`  ✅ Streak reset: ${JSON.stringify(streak)}`);

  db.close();
  console.log("\n🎉 Done! Today is unmarked. Refresh the page.\n");
}

function getTodayIST() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

main();