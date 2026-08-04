"use client";

import { useState } from "react";
import MarkDoneButton from "./MarkDoneButton";
import { getTodayIST } from "@/lib/rotation";
import type { Friend } from "@/lib/rotation";

interface MarkDoneClientProps {
  disabledToday: boolean;
  doneByName?: string;
}

export default function MarkDoneClient({ disabledToday, doneByName }: MarkDoneClientProps) {
  const [isDone, setIsDone] = useState(disabledToday);
  const [doneBy, setDoneBy] = useState<string | undefined>(doneByName);
  const [undoing, setUndoing] = useState(false);

  async function handleMarkDone(markedBy: Friend) {
    try {
      const res = await fetch("/api/mark-done", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markedBy }),
      });
      const data = await res.json();
      if (data.success) {
        setIsDone(true);
        setDoneBy(markedBy);
      } else {
        alert(data.error || "Failed to mark as done");
      }
    } catch {
      alert("Network error — try again!");
    }
  }

  async function handleUndo() {
    const today = getTodayIST();
    setUndoing(true);
    try {
      const res = await fetch("/api/undo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: today }),
      });
      const data = await res.json();
      if (data.success) {
        setIsDone(false);
        setDoneBy(undefined);
      } else {
        alert(data.error || "Failed to undo");
      }
    } catch {
      alert("Could not undo — try again!");
    } finally {
      setUndoing(false);
    }
  }

  return (
    <MarkDoneButton
      onMarkDone={handleMarkDone}
      onUndo={handleUndo}
      disabled={isDone}
      markedByName={doneBy}
      undoing={undoing}
    />
  );
}