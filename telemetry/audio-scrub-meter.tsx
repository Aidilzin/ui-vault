import React, { useState } from "react";

export interface AudioScrubMeterProps {
  peaks?: number[];
  durationSec?: number;
  label?: string;
  className?: string;
}

const DEFAULT_PEAKS = [
  0.22, 0.35, 0.58, 0.72, 0.44, 0.88, 0.94, 0.61, 0.52, 0.78, 0.65, 0.38,
  0.49, 0.84, 0.91, 0.74, 0.55, 0.42, 0.68, 0.81, 0.59, 0.46, 0.33, 0.25,
];

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function AudioScrubMeter({
  peaks = DEFAULT_PEAKS,
  durationSec = 148,
  label = "AUDIO STREAM",
  className = "",
}: AudioScrubMeterProps) {
  const [progress, setProgress] = useState(0.42);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const w = 240;
  const h = 48;
  const gap = 3;
  const barW = (w - gap * (peaks.length - 1)) / peaks.length;

  return (
    <div
      className={className}
      role="group"
      aria-label={label}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        width: "100%",
        color: "var(--tel-ink, currentColor)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 10.5,
          fontVariantNumeric: "tabular-nums",
          color: "var(--tel-muted, currentColor)",
        }}
      >
        <span>{label}</span>
        <span>
          {fmtTime(progress * durationSec)} / {fmtTime(durationSec)}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="48"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const p = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
          setProgress(p);
        }}
        onMouseLeave={() => setHoverIdx(null)}
        style={{ cursor: "pointer", display: "block" }}
      >
        {peaks.map((amp, i) => {
          const ratio = (i + 0.5) / peaks.length;
          const played = ratio <= progress;
          const bh = Math.max(4, amp * (h - 6));
          const x = i * (barW + gap);
          const y = (h - bh) / 2;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={Math.max(2, barW)}
              height={bh}
              rx={1.5}
              fill={played ? "var(--tel-accent, #38bdf8)" : "var(--tel-grid, rgba(148,163,184,0.3))"}
              fillOpacity={hoverIdx === i ? 1 : played ? 0.92 : 0.65}
              onMouseEnter={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>
    </div>
  );
}

export default AudioScrubMeter;
