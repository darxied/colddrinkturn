"use client";

import { useState } from "react";
import LoginModal from "./LoginModal";
import type { Friend } from "@/lib/rotation";

interface MarkDoneButtonProps {
  onMarkDone: (markedBy: Friend) => void;
  onUndo: () => void;
  disabled: boolean;
  markedByName?: string;
  undoing?: boolean;
}

export default function MarkDoneButton({
  onMarkDone,
  onUndo,
  disabled,
  markedByName,
  undoing,
}: MarkDoneButtonProps) {
  const [showLogin, setShowLogin] = useState(false);
  const [loggedIn, setLoggedIn] = useState<Friend | null>(null);

  function handleLogin(name: string) {
    setLoggedIn(name as Friend);
    onMarkDone(name as Friend);
  }

  if (disabled) {
    return (
      <div className="px-4 py-6 max-w-lg mx-auto text-center">
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
          <p className="text-green-700 font-semibold text-lg">
            🎉 Done! Marked by {markedByName || "someone"}
          </p>
          <button
            onClick={onUndo}
            disabled={undoing}
            className="text-sm text-cola-gray-medium hover:text-red-500 mt-2 underline underline-offset-2 transition-colors disabled:opacity-50"
          >
            {undoing ? "Undoing..." : "Undo — oops, wrong tap!"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="px-4 py-6 max-w-lg mx-auto text-center">
        {loggedIn ? (
          <button
            onClick={() => onMarkDone(loggedIn)}
            className="btn-cola text-lg px-10 animate-pulse-soft"
          >
            🥤 Mark as Done — {loggedIn}
          </button>
        ) : (
          <button
            onClick={() => setShowLogin(true)}
            className="btn-cola text-lg px-10"
          >
            🥤 Mark as Done
          </button>
        )}
        <p className="text-cola-gray-medium text-xs mt-3">
          Any of the 4 can tap. Requires your PIN.
        </p>
      </div>

      <LoginModal
        open={showLogin}
        onClose={() => setShowLogin(false)}
        onLogin={handleLogin}
      />
    </>
  );
}