"use client";

import { useState, useEffect } from "react";

const PINS: Record<string, string> = {
  Amir: "1111",
  Shafee: "2222",
  Raushan: "3333",
  Shahid: "4444",
};

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: (name: string) => void;
}

export default function LoginModal({ open, onClose, onLogin }: LoginModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setPin("");
      setError("");
    }
  }, [open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const friend = Object.entries(PINS).find(([, p]) => p === pin)?.[0];

    if (!friend) {
      setError("Wrong PIN! Check with the group.");
      return;
    }

    onLogin(friend);
    onClose();
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-xs p-6 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-2xl text-cola-red text-center mb-1">
          Who are you?
        </h3>
        <p className="text-cola-gray-dark text-sm text-center mb-6">
          Enter your 4-digit PIN
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, "").slice(0, 4));
              setError("");
            }}
            placeholder="••••"
            autoFocus
            className="w-full text-center text-3xl font-mono tracking-[0.5em] py-3 px-4 rounded-xl border-2 border-cola-gray-light focus:border-cola-red focus:outline-none mb-3 bg-transparent"
          />

          {error && (
            <p className="text-red-500 text-sm text-center mb-3">{error}</p>
          )}

          <button
            type="submit"
            disabled={pin.length !== 4}
            className="btn-cola w-full text-center"
          >
            Confirm
          </button>
        </form>

        <button
          onClick={onClose}
          className="w-full mt-2 text-center text-sm text-cola-gray-medium hover:text-cola-black py-2"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}