import React from "react";

export interface EmptyGlyphFrameProps {
  size?: number;
  label?: string;
  className?: string;
}

export function EmptyGlyphFrame({
  size = 64,
  label = "Empty state emblem",
  className = "",
}: EmptyGlyphFrameProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={label}
      className={className}
      style={{ color: "var(--mot-ink, currentColor)" }}
    >
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        rx="8"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeDasharray="4 4"
        strokeWidth="1.2"
      />
      <rect
        x="16"
        y="20"
        width="32"
        height="24"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.3"
      />
      <line x1="22" y1="28" x2="36" y2="28" stroke="var(--mot-accent, currentColor)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="34" x2="42" y2="34" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="48" cy="16" r="3" fill="var(--mot-accent, currentColor)" />
    </svg>
  );
}

export default EmptyGlyphFrame;
