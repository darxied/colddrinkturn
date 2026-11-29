interface RunningTotalsProps {
  totals?: { Amir: number; Shafee: number; Raushan: number; Shahid: number } | null;
}

const COLORS: Record<string, string> = {
  Amir: "bg-red-500",
  Shafee: "bg-blue-500",
  Raushan: "bg-emerald-500",
  Shahid: "bg-amber-500",
};

const INITIALS: Record<string, string> = {
  Amir: "A",
  Shafee: "S",
  Raushan: "R",
  Shahid: "Sh",
};

const DEFAULT_TOTALS = {
  Amir: 0,
  Shafee: 0,
  Raushan: 0,
  Shahid: 0,
};

export default function RunningTotals({ totals }: RunningTotalsProps) {
  const safeTotals = totals ?? DEFAULT_TOTALS;
  const maxPaid = Math.max(...Object.values(safeTotals), 1);

  return (
    <section className="px-4 py-8 max-w-lg mx-auto">
      <h3 className="font-display text-2xl text-cola-red mb-4">
        Running Totals
      </h3>

      <div className="space-y-3">
        {(Object.entries(safeTotals) as [string, number][]).map(([name, amount]) => {
          const width = (amount / maxPaid) * 100;
          const drinks = amount / 22;

          return (
            <div key={name} className="flex items-center gap-3">
              {/* Avatar */}
              <div
                className={`w-10 h-10 rounded-full ${COLORS[name] || "bg-gray-500"} text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm`}
              >
                {INITIALS[name] || name.slice(0, 2)}
              </div>

              {/* Bar + info */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-semibold text-cola-black text-sm">
                    {name}
                  </span>
                  <span className="text-cola-gray-dark text-xs">
                    ₹{amount} ({drinks} drinks)
                  </span>
                </div>
                <div className="h-2 bg-cola-gray-light rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${COLORS[name] || "bg-gray-500"}`}
                    style={{ width: `${Math.max(width, 4)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
