import React, { useRef, useState } from "react";

interface Point {
  x: number;
  y: number;
}

export interface SignatureInkPadProps {
  height?: number;
  onExport?: (svgMarkup: string) => void;
  className?: string;
}

export function SignatureInkPad({
  height = 140,
  onExport,
  className = "",
}: SignatureInkPadProps) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [activeStroke, setActiveStroke] = useState<Point[] | null>(null);
  const [exported, setExported] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const getPoint = (e: React.PointerEvent<SVGSVGElement>): Point | null => {
    const el = svgRef.current ?? e.currentTarget;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      x: Math.round((e.clientX - rect.left) * 10) / 10,
      y: Math.round((e.clientY - rect.top) * 10) / 10,
    };
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    if (!pt) return;
    setExported(false);
    setActiveStroke([pt]);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!activeStroke) return;
    const pt = getPoint(e);
    if (!pt) return;
    setActiveStroke((prev) => (prev ? [...prev, pt] : null));
  };

  const finishStroke = () => {
    if (activeStroke && activeStroke.length > 0) {
      setStrokes((prev) => [...prev, activeStroke]);
    }
    setActiveStroke(null);
  };

  const toPath = (pts: Point[]) => {
    if (pts.length === 0) return "";
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y} l 0.5 0.5`;
    return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  };

  const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes;

  const handleExport = () => {
    if (!svgRef.current) return;
    const markup = svgRef.current.outerHTML;
    setExported(true);
    onExport?.(markup);
  };

  return (
    <div className={`pat-sig-root ${className}`.trim()}>
      <svg
        ref={svgRef}
        className="pat-sig-canvas"
        style={{ height }}
        role="img"
        aria-label="Signature ink pad"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
      >
        <line
          x1="14"
          y1={height - 26}
          x2="95%"
          y2={height - 26}
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeDasharray="4 4"
        />
        {allStrokes.map((pts, idx) => (
          <path
            key={idx}
            d={toPath(pts)}
            fill="none"
            stroke="var(--pat-accent, #38bdf8)"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>

      <div className="pat-sig-bar">
        <span className="pat-sig-hint">
          {allStrokes.length === 0
            ? "Draw signature above"
            : exported
              ? "SVG exported"
              : `${strokes.length} stroke${strokes.length === 1 ? "" : "s"}`}
        </span>
        <div className="pat-sig-actions">
          <button
            type="button"
            className="pat-sig-btn"
            disabled={strokes.length === 0}
            onClick={() => setStrokes((s) => s.slice(0, -1))}
          >
            Undo
          </button>
          <button
            type="button"
            className="pat-sig-btn"
            disabled={strokes.length === 0}
            onClick={() => {
              setStrokes([]);
              setExported(false);
            }}
          >
            Clear
          </button>
          <button
            type="button"
            className="pat-sig-btn is-primary"
            disabled={strokes.length === 0}
            onClick={handleExport}
          >
            Export SVG
          </button>
        </div>
      </div>
    </div>
  );
}

export default SignatureInkPad;
