import React, { useState } from "react";

export interface FlutedGlassPanelProps {
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
  className?: string;
}

export function FlutedGlassPanel({
  title = "Optical Fluted Surface",
  subtitle = "Move cursor to refract specular light ribs",
  children,
  className = "",
}: FlutedGlassPanelProps) {
  const [pos, setPos] = useState(50);

  return (
    <div
      className={className}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100);
      }}
      style={{
        position: "relative",
        width: "100%",
        minHeight: 120,
        padding: 16,
        borderRadius: 12,
        border: "1px solid var(--fui-border, rgba(148,163,184,0.28))",
        overflow: "hidden",
        background: `radial-gradient(circle at ${pos}% 50%, rgba(56,189,248,0.28), rgba(167,139,250,0.12) 45%, rgba(15,20,30,0.75) 85%)`,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.02) 3px, rgba(0,0,0,0.24) 6px, rgba(255,255,255,0.09) 9px)",
          backdropFilter: "blur(6px)",
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>
        {children ?? (
          <>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
            <div style={{ fontSize: 11.5, opacity: 0.78, marginTop: 4 }}>{subtitle}</div>
          </>
        )}
      </div>
    </div>
  );
}

export default FlutedGlassPanel;
