import React, { useEffect, useRef } from "react";

export interface CausticsShaderBgProps {
  accent?: string;
  className?: string;
}

export function CausticsShaderBg({
  accent = "#38bdf8",
  className = "",
}: CausticsShaderBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const render = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = time * 0.0008;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < 6; i++) {
        const cx = w * (0.2 + 0.6 * (Math.sin(t + i * 1.3) * 0.5 + 0.5));
        const cy = h * (0.2 + 0.6 * (Math.cos(t * 0.8 + i * 1.7) * 0.5 + 0.5));
        const r = Math.min(w, h) * (0.28 + (i % 3) * 0.12);
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        grad.addColorStop(0, `${accent}44`);
        grad.addColorStop(0.55, `${accent}14`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    render(0);
    return () => cancelAnimationFrame(raf);
  }, [accent]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={160}
      aria-hidden="true"
      className={className}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        borderRadius: "inherit",
        pointerEvents: "none",
      }}
    />
  );
}

export default CausticsShaderBg;
