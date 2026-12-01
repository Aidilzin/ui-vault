import React from "react";

export interface OrbitalRingLoaderProps {
  size?: number;
  label?: string;
  className?: string;
}

export function OrbitalRingLoader({
  size = 30,
  label = "Syncing",
  className = "",
}: OrbitalRingLoaderProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={className}
      style={{ display: "inline-flex", color: "var(--mot-accent, currentColor)" }}
    >
      <style>{`
        @keyframes motOrbitCw { to { transform: rotate(360deg); } }
        @keyframes motOrbitCcw { to { transform: rotate(-360deg); } }
        .mot-orbit-outer { transform-origin: 18px 18px; animation: motOrbitCw 2.6s linear infinite; }
        .mot-orbit-inner { transform-origin: 18px 18px; animation: motOrbitCcw 1.8s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .mot-orbit-outer, .mot-orbit-inner { animation: none; }
        }
      `}</style>
      <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.2" />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="24 70"
          strokeLinecap="round"
          className="mot-orbit-outer"
        />
        <circle
          cx="18"
          cy="18"
          r="9.5"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.7"
          strokeWidth="1.3"
          strokeDasharray="16 44"
          strokeLinecap="round"
          className="mot-orbit-inner"
        />
        <circle cx="18" cy="18" r="2.2" fill="currentColor" />
      </svg>
    </span>
  );
}

export default OrbitalRingLoader;
