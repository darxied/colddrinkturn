"use client";

import { formatDayLabel } from "@/lib/rotation";

interface WeeklyCalendarProps {
  upcoming: { date: string; payer: string }[];
  today: string;
}

export default function WeeklyCalendar({ upcoming, today }: WeeklyCalendarProps) {
  return (
    <section className="px-4 py-8 max-w-lg mx-auto">
      <h3 className="font-display text-2xl text-cola-red mb-4">
        This Week&apos;s Rotation
      </h3>

      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {upcoming.slice(0, 7).map((day) => {
          const isToday = day.date === today;
          return (
            <div
              key={day.date}
              className={`
                rounded-2xl p-3 text-center transition-all duration-200
                ${isToday
                  ? "bg-cola-red text-white shadow-lg scale-105 ring-2 ring-cola-red/30"
                  : "bg-white shadow-sm hover:shadow-md"
                }
              `}
            >
              <p className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${isToday ? "text-white/80" : "text-cola-gray-medium"}`}>
                {formatDayLabel(day.date)}
              </p>
              <p className={`text-sm font-bold ${isToday ? "text-white" : "text-cola-black"}`}>
                {day.payer}
              </p>
              {isToday && (
                <span className="inline-block mt-1 text-[10px] bg-white/20 text-white rounded-full px-2 py-0.5 font-medium">
                  NOW
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}