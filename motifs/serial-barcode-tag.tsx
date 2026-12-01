import React from "react";

export interface SerialBarcodeTagProps {
  code?: string;
  className?: string;
}

export function SerialBarcodeTag({
  code = "UV-200-X9",
  className = "",
}: SerialBarcodeTagProps) {
  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 2;
  for (let i = 0; i < code.length; i++) {
    const ch = code.charCodeAt(i);
    const w1 = (ch % 3) + 1;
    const gap1 = ((ch >> 2) % 2) + 1.5;
    const w2 = ((ch >> 3) % 2) + 1;
    const gap2 = 2;
    bars.push({ x: cursor, w: w1 });
    cursor += w1 + gap1;
    bars.push({ x: cursor, w: w2 });
    cursor += w2 + gap2;
  }

  const totalW = Math.max(88, cursor + 2);

  return (
    <div
      className={className}
      aria-label={`Serial tag ${code}`}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        gap: 3,
        color: "var(--mot-ink, currentColor)",
      }}
    >
      <svg viewBox={`0 0 ${totalW} 24`} width={totalW} height={24} aria-hidden="true">
        {bars.map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={2}
            width={b.w}
            height={20}
            fill={i % 7 === 0 ? "var(--mot-accent, currentColor)" : "currentColor"}
            fillOpacity={i % 7 === 0 ? 0.95 : 0.78}
          />
        ))}
      </svg>
      <span
        style={{
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 9.5,
          letterSpacing: "0.18em",
          opacity: 0.72,
        }}
      >
        {code}
      </span>
    </div>
  );
}

export default SerialBarcodeTag;
