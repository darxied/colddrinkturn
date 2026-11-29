import CountdownTimer from "./CountdownTimer";

interface HeroSectionProps {
  todayPayer: string;
  isTodayDone: boolean;
  doneByName?: string;
}

const BUBBLES = [
  { size: 64, left: "10%", top: "20%", delay: "0s", duration: "3.5s" },
  { size: 96, left: "75%", top: "15%", delay: "0.7s", duration: "4.2s" },
  { size: 48, left: "25%", top: "65%", delay: "1.4s", duration: "3.8s" },
  { size: 80, left: "85%", top: "70%", delay: "2.1s", duration: "4.5s" },
  { size: 56, left: "50%", top: "40%", delay: "2.8s", duration: "3.2s" },
  { size: 72, left: "38%", top: "82%", delay: "3.5s", duration: "4.0s" },
];

export default function HeroSection({ todayPayer, isTodayDone, doneByName }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-cola-red text-white">
      {/* Animated fizzing background circles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {BUBBLES.map((bubble, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white/10"
            style={{
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              left: bubble.left,
              top: bubble.top,
              animationDelay: bubble.delay,
              animation: `bubble ${bubble.duration} ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* Wave top edge */}
      <div className="cola-wave absolute top-0 left-0 right-0" />

      <div className="relative z-10 px-4 pt-16 pb-12 text-center max-w-lg mx-auto">
        {/* Coke-bottle silhouette accent */}
        <div className="text-5xl mb-3 animate-fade-in" aria-hidden="true">
          🥤
        </div>

        <h1 className="font-display text-4xl sm:text-5xl mb-2 animate-slide-up">
          ColdDrinkTurn
        </h1>

        <p className="text-white/70 text-sm mb-8 font-light tracking-wide animate-fade-in">
          The Daily After-Dinner Rotation
        </p>

        {/* Today's Payer Card */}
        <div className="glass-card text-cola-black rounded-3xl p-6 sm:p-8 mb-6 animate-slide-up">
          <p className="text-cola-gray-dark text-sm font-medium uppercase tracking-wider mb-2">
            Today&apos;s Round
          </p>
          <h2 className="font-display text-4xl sm:text-5xl text-cola-red mb-3">
            {todayPayer}
          </h2>
          <p className="text-cola-gray-dark mb-4">₹22 — one cold drink</p>

          {isTodayDone && doneByName ? (
            <p className="text-green-600 font-semibold text-sm animate-fade-in">
              ✓ Marked done by {doneByName}
            </p>
          ) : (
            <CountdownTimer />
          )}
        </div>

        <p className="text-white/60 text-xs">
          Rotation: Amir → Shafee → Raushan → Shahid
        </p>
      </div>

      {/* Wave bottom edge */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-cola-cream rounded-t-[50%] scale-x-150" />
    </section>
  );
}
