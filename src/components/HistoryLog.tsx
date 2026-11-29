import type { LogEntry, StreakData } from "@/lib/storage";
import { formatDayLabel } from "@/lib/rotation";

interface HistoryLogProps {
  entries?: LogEntry[] | null;
  streak?: StreakData | null;
}

const INITIALS: Record<string, string> = {
  Amir: "A",
  Shafee: "S",
  Raushan: "R",
  Shahid: "Sh",
};

const COLORS: Record<string, string> = {
  Amir: "bg-red-500",
  Shafee: "bg-blue-500",
  Raushan: "bg-emerald-500",
  Shahid: "bg-amber-500",
};

const DEFAULT_STREAK: StreakData = {
  current: 0,
  best: 0,
  lastDate: "",
};

export default function HistoryLog({ entries, streak }: HistoryLogProps) {
  const safeEntries = entries ?? [];
  const safeStreak = streak ?? DEFAULT_STREAK;

  return (
    <section className="px-4 py-8 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-2xl text-cola-red">History</h3>

        {/* Streak badge */}
        {safeStreak.current > 0 && (
          <div className="flex items-center gap-1 bg-cola-red/10 rounded-full px-3 py-1">
            <span className="text-sm">🔥</span>
            <span className="text-cola-red font-bold text-sm">
              {safeStreak.current} day streak
            </span>
          </div>
        )}
      </div>

      {safeEntries.length === 0 ? (
        <div className="text-center py-10 text-cola-gray-medium">
          <p className="text-4xl mb-2">📝</p>
          <p className="font-medium">No history yet.</p>
          <p className="text-sm mt-1">
            Once someone marks today as done, it'll show up here!
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {safeEntries.map((entry) => (
            <div
              key={entry.date}
              className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-sm"
            >
              <div
                className={`w-8 h-8 rounded-full ${COLORS[entry.payer] || "bg-gray-500"} text-white flex items-center justify-center text-xs font-bold shrink-0`}
              >
                {INITIALS[entry.payer] || entry.payer?.slice(0, 2) || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-cola-black">
                  {entry.payer}
                </p>
                <p className="text-xs text-cola-gray-medium">
                  {formatDayLabel(entry.date)}
                  {!entry.done && (
                    <span className="text-cola-gray-medium ml-1">— pending</span>
                  )}
                </p>
              </div>
              <div className="text-right shrink-0">
                {entry.done ? (
                  <span className="text-green-600 text-xs font-medium">
                    ✓ ₹22
                  </span>
                ) : (
                  <span className="text-cola-gray-medium text-xs">—</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
