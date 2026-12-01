import React, { useState } from "react";

export interface PullCordSwitchProps {
  onToggle?: (on: boolean) => void;
  className?: string;
}

export function PullCordSwitch({ onToggle, className = "" }: PullCordSwitchProps) {
  const [on, setOn] = useState(false);
  const [pullY, setPullY] = useState(0);
  const startY = React.useRef<number | null>(null);

  const commitToggle = () => {
    setOn((prev) => {
      const next = !prev;
      onToggle?.(next);
      return next;
    });
  };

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
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Pull cord switch"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          startY.current = e.clientY;
        }}
        onPointerMove={(e) => {
          if (startY.current === null) return;
          setPullY(Math.max(0, Math.min(30, e.clientY - startY.current)));
        }}
        onPointerUp={() => {
          if (pullY > 12 || startY.current !== null) {
            commitToggle();
          }
          startY.current = null;
          setPullY(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            commitToggle();
          }
        }}
        style={{
          border: 0,
          background: "transparent",
          cursor: "grab",
          padding: 4,
          touchAction: "none",
        }}
      >
        <svg width="44" height="84" viewBox="0 0 44 84" aria-hidden="true">
          <rect x="14" y="2" width="16" height="8" rx="3" fill="rgba(148,163,184,0.45)" />
          <line
            x1="22"
            y1="10"
            x2="22"
            y2={46 + pullY}
            stroke={on ? "#38bdf8" : "rgba(148,163,184,0.65)"}
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <circle
            cx="22"
            cy={52 + pullY}
            r="8"
            fill={on ? "#38bdf8" : "#475569"}
            stroke="#e5eaf3"
            strokeWidth="1.5"
          />
        </svg>
      </button>
      <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10.5 }}>
        {on ? "ENGAGED" : "PULL CORD"}
      </span>
    </div>
  );
}

export default PullCordSwitch;
