export default function Loading() {
  return (
    <div className="min-h-screen bg-cola-cream flex items-center justify-center">
      <div className="text-center animate-fade-in">
        {/* Coca-Cola inspired loading: fizzing bubble dots */}
        <div className="flex items-center gap-2 mb-4 justify-center">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-4 h-4 rounded-full bg-cola-red animate-bubble"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
        <p className="font-display text-2xl text-cola-red">Chilling...</p>
      </div>
    </div>
  );
}