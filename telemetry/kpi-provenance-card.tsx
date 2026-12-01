import React from "react";

export interface KpiProvenanceCardProps {
  label?: string;
  value?: string;
  delta?: string;
  baselineRatio?: number;
  currentRatio?: number;
  source?: string;
  className?: string;
}

export function KpiProvenanceCard({
  label = "EDGE CACHE HIT",
  value = "96.4%",
  delta = "+3.2%",
  baselineRatio = 0.88,
  currentRatio = 0.964,
  source = "42 PoPs · 5m window",
  className = "",
}: KpiProvenanceCardProps) {
  const isPositive = delta.startsWith("+");

  return (
    <div
      className={className}
      role="region"
      aria-label={label}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        width: "100%",
        color: "var(--tel-ink, currentColor)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.08em", color: "var(--tel-muted, #94a3b8)" }}>
          {label}
        </span>
        <span
          style={{
            fontFamily: "ui-monospace, monospace",
            fontSize: 10.5,
            fontWeight: 600,
            color: isPositive ? "var(--tel-ok, #34d399)" : "var(--tel-fault, #f87171)",
          }}
        >
          {delta}
        </span>
      </div>

      <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 22, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
        {value}
      </div>

      <svg viewBox="0 0 200 12" width="100%" height="12" aria-hidden="true">
        <rect x="0" y="3" width="200" height="6" rx="3" fill="var(--tel-grid, rgba(148,163,184,0.2))" />
        <rect x="0" y="3" width={Math.round(currentRatio * 200)} height="6" rx="3" fill="var(--tel-accent, #38bdf8)" />
        <line
          x1={Math.round(baselineRatio * 200)}
          y1="0"
          x2={Math.round(baselineRatio * 200)}
          y2="12"
          stroke="var(--tel-ink, currentColor)"
          strokeWidth="1.5"
        />
      </svg>

      <div style={{ fontSize: 10, color: "var(--tel-muted, #94a3b8)", fontFamily: "ui-monospace, monospace" }}>
        {source}
      </div>
    </div>
  );
}

export default KpiProvenanceCard;
