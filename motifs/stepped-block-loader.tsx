import React from "react";

export interface SteppedBlockLoaderProps {
  size?: number;
  label?: string;
  className?: string;
}

export function SteppedBlockLoader({
  size = 28,
  label = "Processing",
  className = "",
}: SteppedBlockLoaderProps) {
  const cells: Array<{ x: number; y: number; delay: number }> = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      cells.push({ x: col * 6, y: row * 6, delay: (row + col) * 90 });
    }
  }

  return (
    <span
      role="status"
      aria-label={label}
      className={className}
      style={{ display: "inline-flex", color: "var(--mot-accent, currentColor)" }}
    >
      <style>{`
        @keyframes motStepBlock {
          0%, 100% { opacity: 0.16; }
          45% { opacity: 1; }
        }
        .mot-step-cell {
          animation: motStepBlock 1100ms steps(2, end) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .mot-step-cell { animation: none; opacity: 0.65; }
        }
      `}</style>
      <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
        {cells.map((c, idx) => (
          <rect
            key={idx}
            x={c.x}
            y={c.y}
            width={4}
            height={4}
            rx={0.8}
            fill="currentColor"
            className="mot-step-cell"
            style={{ animationDelay: `${c.delay}ms` }}
          />
        ))}
      </svg>
    </span>
  );
}

export default SteppedBlockLoader;
