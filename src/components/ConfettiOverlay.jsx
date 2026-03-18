const CONFETTI_COLORS = ["is-mint", "is-sky", "is-sun", "is-coral"];
const CONFETTI_PIECE_COUNT = 26;

function createConfettiPieces() {
  return Array.from({ length: CONFETTI_PIECE_COUNT }, (_, index) => {
    const left = ((index * 37 + 13) % 100) + Math.floor(index / 6);
    const delay = (index % 8) * 120;
    const duration = 900 + (index % 5) * 180;
    const rotation = (index % 2 === 0 ? 1 : -1) * (14 + (index % 6) * 8);
    const colorClass = CONFETTI_COLORS[index % CONFETTI_COLORS.length];

    return {
      id: `confetti-piece-${index}`,
      left: Math.min(left, 98),
      delay,
      duration,
      rotation,
      colorClass,
    };
  });
}

const CONFETTI_PIECES = createConfettiPieces();

export function ConfettiOverlay({ isVisible = false }) {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="confetti-overlay" aria-hidden="true">
      {CONFETTI_PIECES.map((piece) => (
        <span
          key={piece.id}
          className={`confetti-piece ${piece.colorClass}`}
          style={{
            "--confetti-left": `${piece.left}%`,
            "--confetti-delay": `${piece.delay}ms`,
            "--confetti-duration": `${piece.duration}ms`,
            "--confetti-rotate": `${piece.rotation}deg`,
          }}
        />
      ))}
    </div>
  );
}
