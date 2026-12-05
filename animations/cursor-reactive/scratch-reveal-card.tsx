import React, { useCallback, useEffect, useRef, useState } from "react";

export interface ScratchRevealCardProps {
  secretText?: string;
  subtitle?: string;
  /** Increment to programmatically repaint the metallic foil layer. */
  resetTrigger?: number;
  /** Callback fired whenever the foil is reset. */
  onReset?: () => void;
  className?: string;
}

export function ScratchRevealCard({
  secretText = "VAULT-V2-UNLOCKED",
  subtitle = "Scratch foil to reveal",
  resetTrigger,
  onReset,
  className = "",
}: ScratchRevealCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const scratching = useRef(false);
  const strokesCount = useRef(0);

  const paintFoil = useCallback(
    (notify = false) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.globalCompositeOperation = "source-over";
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          grad.addColorStop(0, "#64748b");
          grad.addColorStop(0.5, "#cbd5e1");
          grad.addColorStop(1, "#475569");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "rgba(15,23,42,0.62)";
          ctx.font = "600 11px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(subtitle.toUpperCase(), canvas.width / 2, canvas.height / 2 + 4);
        }
      }
      strokesCount.current = 0;
      scratching.current = false;
      setRevealed(false);
      if (notify) onReset?.();
    },
    [subtitle, onReset]
  );

  useEffect(() => {
    paintFoil(false);
  }, [paintFoil, resetTrigger]);

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    strokesCount.current += 1;
    if (strokesCount.current >= 14 && !revealed) {
      scratching.current = false;
      setRevealed(true);
    }
  };

  return (
    <div
      className={className}
      data-revealed={revealed}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 260,
        height: 112,
        borderRadius: 12,
        border: "1px solid var(--fui-border, rgba(148,163,184,0.28))",
        background: "linear-gradient(135deg, rgba(56,189,248,0.18), rgba(167,139,250,0.18))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        userSelect: "none",
      }}
    >
      <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em" }}>
        {secretText}
      </span>
      <button
        type="button"
        onClick={() => paintFoil(true)}
        style={{
          marginTop: 6,
          fontSize: 10,
          border: "1px solid var(--fui-border, rgba(148,163,184,0.3))",
          borderRadius: 999,
          padding: "2px 8px",
          background: "transparent",
          color: "inherit",
          cursor: "pointer",
        }}
      >
        Reset Foil
      </button>
      <canvas
        ref={canvasRef}
        width={260}
        height={112}
        aria-label="Scratch off metallic foil"
        aria-hidden={revealed}
        onPointerDown={(e) => {
          if (revealed) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          scratching.current = true;
          scratch(e);
        }}
        onPointerMove={(e) => {
          if (scratching.current && !revealed) scratch(e);
        }}
        onPointerUp={() => {
          scratching.current = false;
        }}
        onPointerCancel={() => {
          scratching.current = false;
        }}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          cursor: revealed ? "default" : "crosshair",
          touchAction: "none",
          opacity: revealed ? 0 : 1,
          pointerEvents: revealed ? "none" : "auto",
          transition: "opacity 220ms ease",
        }}
      />
    </div>
  );
}

export default ScratchRevealCard;
