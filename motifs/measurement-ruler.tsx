import React from "react";

export interface MeasurementRulerProps {
  ticks?: number;
  unit?: string;
  className?: string;
}

export function MeasurementRuler({
  ticks = 40,
  unit = "px",
  className = "",
}: MeasurementRulerProps) {
  const width = ticks * 6;
  return (
    <div
      className={className}
      aria-label={`Calibration ruler (${ticks} divisions in ${unit})`}
      style={{ width: "100%", color: "var(--mot-ink, currentColor)" }}
    >
      <svg viewBox={`0 0 ${width} 26`} width="100%" height="26" preserveAspectRatio="none">
        <line x1="0" y1="25" x2={width} y2="25" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const isMajor = i % 10 === 0;
          const isMid = i % 5 === 0 && !isMajor;
          const x = i * 6;
          const h = isMajor ? 14 : isMid ? 9 : 5;
          return (
            <g key={i}>
              <line
                x1={x}
                y1={25 - h}
                x2={x}
                y2={25}
                stroke={isMajor ? "var(--mot-accent, currentColor)" : "currentColor"}
                strokeOpacity={isMajor ? 0.9 : 0.4}
                strokeWidth={isMajor ? 1.2 : 0.8}
              />
              {isMajor && i < ticks && (
                <text
                  x={x + 2}
                  y={9}
                  fill="currentColor"
                  fillOpacity="0.58"
                  fontSize="7"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {i * 10}
                  {i === 0 ? unit : ""}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default MeasurementRuler;
