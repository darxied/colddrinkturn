"use client";

import { useState, useEffect } from "react";
import { getTimeUntilReminder } from "@/lib/rotation";

export default function CountdownTimer() {
  const [msLeft, setMsLeft] = useState(0);
  const [past, setPast] = useState(false);

  useEffect(() => {
    function tick() {
      const remaining = getTimeUntilReminder();
      setMsLeft(remaining);
      setPast(remaining <= 0);
    }
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);

  const hours = Math.floor(Math.abs(msLeft) / 3600000);
  const minutes = Math.floor((Math.abs(msLeft) % 3600000) / 60000);
  const seconds = Math.floor((Math.abs(msLeft) % 60000) / 1000);

  return (
    <div className="flex items-center gap-3 justify-center">
      {past ? (
        <p className="text-green-600 font-semibold text-lg animate-fade-in">
          ✅ Done for today — time to chill!
        </p>
      ) : (
        <>
          <TimeBox value={hours} label="hrs" />
          <span className="text-cola-red text-3xl font-bold -mt-4">:</span>
          <TimeBox value={minutes} label="min" />
          <span className="text-cola-red text-3xl font-bold -mt-4">:</span>
          <TimeBox value={seconds} label="sec" />
          <p className="text-cola-red font-semibold text-sm animate-pulse-soft ml-1">
            until 9:30 PM IST
          </p>
        </>
      )}
    </div>
  );
}

function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="bg-cola-red text-white text-3xl font-bold rounded-lg px-3 py-1 min-w-[3.5rem] text-center tabular-nums font-mono">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-cola-gray-dark text-xs font-medium mt-0.5 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}