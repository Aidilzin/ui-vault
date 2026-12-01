import React, { useState } from "react";

export interface LiquidFillButtonProps {
  children?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function LiquidFillButton({
  children = "Deploy Release",
  onClick,
  className = "",
}: LiquidFillButtonProps) {
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const updateOrigin = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin({
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
    });
  };

  return (
    <button
      type="button"
      className={`uv-liq-btn ${className}`.trim()}
      onMouseEnter={(e) => {
        updateOrigin(e);
        setHovered(true);
      }}
      onMouseLeave={(e) => {
        updateOrigin(e);
        setHovered(false);
      }}
      onClick={onClick}
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "10px 20px",
        borderRadius: 999,
        border: "1px solid var(--accent, #38bdf8)",
        background: "transparent",
        color: hovered ? "#081018" : "currentColor",
        fontWeight: 600,
        fontSize: 13,
        cursor: "pointer",
        transition: "color 220ms ease",
      }}
    >
      <style>{`
        .uv-liq-blob {
          transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (prefers-reduced-motion: reduce) {
          .uv-liq-btn, .uv-liq-blob { transition: none !important; }
        }
      `}</style>
      <span
        className="uv-liq-blob"
        aria-hidden="true"
        style={{
          position: "absolute",
          left: `${origin.x}%`,
          top: `${origin.y}%`,
          width: 260,
          height: 260,
          borderRadius: "50%",
          background: "var(--accent, #38bdf8)",
          transform: `translate(-50%, -50%) scale(${hovered ? 1.15 : 0})`,
          pointerEvents: "none",
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </button>
  );
}

export default LiquidFillButton;
