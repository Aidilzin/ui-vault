import React, { useState } from "react";

export interface SlopeSeries {
  id: string;
  label: string;
  before: number;
  after: number;
}

export interface SlopeComparisonChartProps {
  series?: SlopeSeries[];
  beforeLabel?: string;
  afterLabel?: string;
  unit?: string;
  className?: string;
}

const DEFAULT_SERIES: SlopeSeries[] = [
  { id: "p95", label: "p95 API", before: 84, after: 41 },
  { id: "ttfb", label: "TTFB", before: 62, after: 28 },
  { id: "cold", label: "Cold Start", before: 48, after: 58 },
];

export function SlopeComparisonChart({
  series = DEFAULT_SERIES,
  beforeLabel = "v1.7",
  afterLabel = "v2.0",
  unit = "ms",
  className = "",
}: SlopeComparisonChartProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const maxVal = Math.max(...series.flatMap((s) => [s.before, s.after]), 1);
  const mapY = (v: number) => 16 + (1 - v / maxVal) * 68;

  return (
    <div
      className={className}
      role="img"
      aria-label={`Slope comparison ${beforeLabel} vs ${afterLabel}`}
      style={{ width: "100%", color: "var(--tel-ink, currentColor)" }}
    >
      <svg viewBox="0 0 240 102" width="100%" height="102" style={{ display: "block" }}>
        <line x1="56" y1="12" x2="56" y2="88" stroke="var(--tel-grid, rgba(148,163,184,0.28))" strokeWidth="1" />
        <line x1="184" y1="12" x2="184" y2="88" stroke="var(--tel-grid, rgba(148,163,184,0.28))" strokeWidth="1" />
        <text x="56" y="99" textAnchor="middle" fontSize="9" fill="var(--tel-muted, #94a3b8)" fontFamily="ui-monospace, monospace">
          {beforeLabel}
        </text>
        <text x="184" y="99" textAnchor="middle" fontSize="9" fill="var(--tel-muted, #94a3b8)" fontFamily="ui-monospace, monospace">
          {afterLabel}
        </text>

        {series.map((s) => {
          const y1 = mapY(s.before);
          const y2 = mapY(s.after);
          const improved = s.after <= s.before;
          const active = hovered === null || hovered === s.id;
          const stroke = improved ? "var(--tel-ok, #34d399)" : "var(--tel-warn, #fbbf24)";
          return (
            <g
              key={s.id}
              opacity={active ? 1 : 0.25}
              onMouseEnter={() => setHovered(s.id)}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor: "pointer" }}
            >
              <line x1="56" y1={y1} x2="184" y2={y2} stroke={stroke} strokeWidth={hovered === s.id ? 2.4 : 1.7} />
              <circle cx="56" cy={y1} r="3" fill={stroke} />
              <circle cx="184" cy={y2} r="3" fill={stroke} />
              <text x="50" y={y1 + 3} textAnchor="end" fontSize="8.5" fill="currentColor" fontFamily="ui-monospace, monospace">
                {s.before}{unit}
              </text>
              <text x="190" y={y2 + 3} textAnchor="start" fontSize="8.5" fill="currentColor" fontFamily="ui-monospace, monospace">
                {s.after}{unit}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default SlopeComparisonChart;
