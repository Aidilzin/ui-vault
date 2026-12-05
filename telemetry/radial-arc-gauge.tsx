import type { CSSProperties } from "react";

export interface RadialArcGaugeProps {
  value?: number;
  max?: number;
  label?: string;
  unit?: string;
  className?: string;
  style?: CSSProperties;
}

export function RadialArcGauge({
  value = 78,
  max = 100,
  label = "THROUGHPUT",
  unit = "%",
  className = "",
  style,
}: RadialArcGaugeProps) {
  const clamped = Math.max(0, Math.min(max, value));
  const pct = clamped / Math.max(1, max);
  const r = 42;
  const cx = 60;
  const cy = 58;
  const sweep = 240;
  const circum = 2 * Math.PI * r;
  const arcLen = (sweep / 360) * circum;
  const fillLen = arcLen * pct;
  const tone =
    pct >= 0.85
      ? "var(--tel-danger, var(--tel-fault, #f87171))"
      : pct >= 0.65
        ? "var(--tel-warn, #fbbf24)"
        : "var(--tel-accent, #38bdf8)";

  return (
    <div
      className={className}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        color: "var(--tel-ink, currentColor)",
        ...style,
      }}
    >
      <svg viewBox="0 0 120 96" width="120" height="96">
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--tel-grid, rgba(148,163,184,0.22))"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${arcLen} ${circum}`}
          transform={`rotate(150 ${cx} ${cy})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${fillLen} ${circum}`}
          transform={`rotate(150 ${cx} ${cy})`}
        />
        <text
          x={cx}
          y={cy + 2}
          textAnchor="middle"
          fontSize="18"
          fontWeight="700"
          fill="currentColor"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {clamped}
          {unit}
        </text>
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          fontSize="7.5"
          letterSpacing="0.12em"
          fill="var(--tel-muted, #94a3b8)"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}

export default RadialArcGauge;
