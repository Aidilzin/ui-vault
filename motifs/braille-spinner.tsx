import React from "react";

export interface BrailleSpinnerProps {
  size?: number;
  label?: string;
  className?: string;
}

const DOTS = [
  { cx: 5, cy: 4, delay: "0ms" },
  { cx: 11, cy: 4, delay: "90ms" },
  { cx: 11, cy: 9, delay: "180ms" },
  { cx: 11, cy: 14, delay: "270ms" },
  { cx: 11, cy: 19, delay: "360ms" },
  { cx: 5, cy: 19, delay: "450ms" },
  { cx: 5, cy: 14, delay: "540ms" },
  { cx: 5, cy: 9, delay: "630ms" },
];

export function BrailleSpinner({
  size = 22,
  label = "Loading",
  className = "",
}: BrailleSpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--mot-accent, currentColor)" }}
    >
      <style>{`
        @keyframes motBraillePulse {
          0%, 100% { opacity: 0.2; }
          35% { opacity: 1; }
        }
        .mot-braille-dot {
          animation: motBraillePulse 720ms steps(2, end) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .mot-braille-dot { animation: none; opacity: 0.85; }
        }
      `}</style>
      <svg width={size * 0.72} height={size} viewBox="0 0 16 23" aria-hidden="true">
        {DOTS.map((d, idx) => (
          <circle
            key={idx}
            cx={d.cx}
            cy={d.cy}
            r={1.7}
            fill="currentColor"
            className="mot-braille-dot"
            style={{ animationDelay: d.delay }}
          />
        ))}
      </svg>
    </span>
  );
}

export default BrailleSpinner;
