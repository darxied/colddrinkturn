"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-cola-cream flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-4">🧊</div>
        <h1 className="font-display text-3xl text-cola-red mb-2">
          Meltdown!
        </h1>
        <p className="text-cola-gray-dark mb-6">
          Something went wrong. Let's try again.
        </p>
        <button onClick={reset} className="btn-cola">
          Try Again
        </button>
      </div>
    </div>
  );
}