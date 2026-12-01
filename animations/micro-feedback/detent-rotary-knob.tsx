import React, { useRef, useState } from "react";

export interface DetentRotaryKnobProps {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  onChange?: (val: number) => void;
  className?: string;
}

export function DetentRotaryKnob({
  value: controlled,
  min = 0,
  max = 100,
  step = 5,
  label = "GAIN",
  onChange,
  className = "",
}: DetentRotaryKnobProps) {
  const [internal, setInternal] = useState(65);
  const val = controlled ?? internal;
  const dragStartY = useRef<number | null>(null);
  const startVal = useRef<number>(val);

  const commit = (next: number) => {
    const snapped = Math.round(Math.max(min, Math.min(max, next)) / step) * step;
    setInternal(snapped);
    onChange?.(snapped);
  };

  const ratio = (val - min) / Math.max(1, max - min);
  const angle = -135 + ratio * 270;
  const ticks = 13;

  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        userSelect: "none",
      }}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={val}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragStartY.current = e.clientY;
          startVal.current = val;
        }}
        onPointerMove={(e) => {
          if (dragStartY.current === null) return;
          const dy = dragStartY.current - e.clientY;
          commit(startVal.current + (dy / 1.5));
        }}
        onPointerUp={() => { dragStartY.current = null; }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); commit(val + step); }
          if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); commit(val - step); }
        }}
        style={{
          position: "relative",
          width: 92,
          height: 92,
          cursor: "ns-resize",
          touchAction: "none",
        }}
      >
        <svg viewBox="0 0 92 92" width="92" height="92" aria-hidden="true">
          {Array.from({ length: ticks }, (_, i) => {
            const deg = -135 + (i / (ticks - 1)) * 270;
            const rad = ((deg - 90) * Math.PI) / 180;
            const lit = i / (ticks - 1) <= ratio + 0.001;
            const x1 = 46 + Math.cos(rad) * 36;
            const y1 = 46 + Math.sin(rad) * 36;
            const x2 = 46 + Math.cos(rad) * 42;
            const y2 = 46 + Math.sin(rad) * 42;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={lit ? "#38bdf8" : "rgba(148,163,184,0.35)"}
                strokeWidth={lit ? 2 : 1.4}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx="46" cy="46" r="28" fill="rgba(17,21,29,0.95)" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
          <g transform={`rotate(${angle} 46 46)`}>
            <line x1="46" y1="46" x2="46" y2="23" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <circle cx="46" cy="46" r="4" fill="#e5eaf3" />
        </svg>
      </div>
      <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 11, fontVariantNumeric: "tabular-nums" }}>
        {label}: {val}%
      </span>
    </div>
  );
}

export default DetentRotaryKnob;
