import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface StairShutterTransitionProps {
  /** Flip true to trigger staggered vertical shutter blinds across route change. */
  active: boolean;
  /** Number of vertical shutter columns (default 5). */
  columns?: number;
  /** Mount as position:absolute inside a preview shell instead of viewport fixed. */
  contained?: boolean;
  /** Total duration in milliseconds. */
  durationMs?: number;
  /** Explicit reduced-motion override for playground simulation. */
  reducedMotion?: boolean;
  /** Fires at full shutter coverage so the view can swap cleanly. */
  onMidpoint?: () => void;
  /** Fires once all blinds have retracted. */
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

type Phase = "idle" | "closing" | "opening";

/**
 * Clean-room staggered vertical shutter blinds sweeping in/out across route changes.
 * Adaptive to --flow-* / --fui-* tokens with <= 120ms opacity fallback.
 */
export function StairShutterTransition({
  active,
  columns = 5,
  contained = false,
  durationMs = 740,
  reducedMotion = false,
  onMidpoint,
  onComplete,
  className = "",
  style,
}: StairShutterTransitionProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const midpointRef = useRef(onMidpoint);
  const completeRef = useRef(onComplete);
  midpointRef.current = onMidpoint;
  completeRef.current = onComplete;

  useEffect(() => {
    if (!active) return;

    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced) {
      setPhase("closing");
      const t1 = window.setTimeout(() => midpointRef.current?.(), 45);
      const t2 = window.setTimeout(() => {
        setPhase("idle");
        completeRef.current?.();
      }, 115);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const half = Math.max(240, Math.round(durationMs * 0.5));
    setPhase("closing");
    const tMid = window.setTimeout(() => {
      midpointRef.current?.();
      setPhase("opening");
    }, half);
    const tEnd = window.setTimeout(() => {
      setPhase("idle");
      completeRef.current?.();
    }, half * 2 + 40);

    return () => {
      window.clearTimeout(tMid);
      window.clearTimeout(tEnd);
    };
  }, [active, durationMs, reducedMotion]);

  if (phase === "idle") return null;

  const prefersReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const count = Math.max(3, Math.min(9, columns));
  const stepMs = 36;
  const colDur = Math.max(180, Math.round(durationMs * 0.42) - stepMs * (count - 1));

  return (
    <div
      className={className}
      aria-hidden="true"
      data-flow-shutter={phase}
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        zIndex: 55,
        pointerEvents: "all",
        display: "grid",
        gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
        overflow: "hidden",
        ...style,
      }}
    >
      <style>{`
        @keyframes flowShutterClose {
          from { transform: scaleY(0); }
          to { transform: scaleY(1); }
        }
        @keyframes flowShutterOpen {
          from { transform: scaleY(1); }
          to { transform: scaleY(0); }
        }
      `}</style>
      {Array.from({ length: count }, (_, idx) => {
        const delay =
          phase === "closing" ? idx * stepMs : (count - 1 - idx) * stepMs;
        return (
          <div
            key={idx}
            style={{
              width: "100%",
              height: "100%",
              background: "var(--flow-curtain, var(--fui-ink, #0f1115))",
              borderRight:
                idx < count - 1
                  ? "1px solid var(--flow-border, var(--fui-border, rgba(255,255,255,0.08)))"
                  : "none",
              transformOrigin: phase === "closing" ? "top center" : "bottom center",
              opacity: prefersReduced ? 0.9 : 1,
              animation: prefersReduced
                ? "none"
                : `${phase === "closing" ? "flowShutterClose" : "flowShutterOpen"} ${colDur}ms cubic-bezier(0.76, 0, 0.24, 1) ${delay}ms both`,
            }}
          />
        );
      })}
    </div>
  );
}

export default StairShutterTransition;
