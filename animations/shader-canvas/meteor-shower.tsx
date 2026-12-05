/**
 * Adapted from Velora UI (`https://velora.colorlib.com/r/meteors.json`).
 * License: MIT (Velora UI Open Registry).
 * Zero-dependency deterministic CSS meteor streaks with prefers-reduced-motion fallback.
 */
import type { CSSProperties, ReactNode } from "react";

export interface MeteorShowerProps {
  count?: number;
  color?: string;
  children?: ReactNode;
  style?: CSSProperties;
}

const KEYFRAMES = `
@keyframes uv-meteor-fall {
  0% { transform: rotate(215deg) translateX(0); opacity: 0; }
  8% { opacity: 0.92; }
  70% { opacity: 0.85; }
  100% { transform: rotate(215deg) translateX(-280px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .uv-meteor-streak {
    animation: none !important;
    transform: rotate(215deg) !important;
    opacity: 0.25 !important;
  }
}
`;

export function MeteorShower({
  count = 8,
  color = "#38bdf8",
  children,
  style,
}: MeteorShowerProps) {
  const streaks = Array.from({ length: count }, (_, i) => {
    const durationNum = 1.8 + (i % 4) * 0.55;
    // Negative delays distribute streaks mid-flight on frame 1 so none stall unrotated at top.
    const negativeDelay = -(((i + 0.35) / Math.max(1, count)) * durationNum);
    return {
      left: `${12 + ((i * 19) % 82)}%`,
      top: `${-8 + ((i * 13) % 36)}%`,
      delay: `${negativeDelay.toFixed(2)}s`,
      duration: `${durationNum.toFixed(2)}s`,
    };
  });

  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#07090f",
        border: "1px solid var(--fui-border, rgba(255,255,255,0.12))",
        borderRadius: 6,
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      {streaks.map((s, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="uv-meteor-streak"
          style={{
            position: "absolute",
            left: s.left,
            top: s.top,
            width: 58,
            height: 1.5,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${color}, transparent)`,
            transform: "rotate(215deg)",
            opacity: 0,
            animation: `uv-meteor-fall ${s.duration} linear ${s.delay} infinite both`,
            pointerEvents: "none",
          }}
        />
      ))}
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}
