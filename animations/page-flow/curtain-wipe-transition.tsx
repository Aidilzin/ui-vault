import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CurtainWipeTransitionProps {
  /** Increment or flip true to play a wipe sweep across the container. */
  active: boolean;
  /** Optional route or chapter label centered on the curtain. */
  label?: string;
  /** Mount as position:absolute inside a relative preview shell instead of viewport fixed. */
  contained?: boolean;
  /** Total sweep duration in milliseconds (ignored when reduced motion is active). */
  durationMs?: number;
  /** Optionally wrap midpoint state swap in document.startViewTransition when standalone. */
  useViewTransition?: boolean;
  /** Explicit reduced-motion override for playground simulation. */
  reducedMotion?: boolean;
  /** Invoked at full coverage midpoint so caller can swap views cleanly. */
  onMidpoint?: () => void;
  /** Invoked after curtain finishes lifting out. */
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

type Phase = "idle" | "entering" | "hold" | "leaving";

/**
 * Clean-room curved SVG Bezier curtain sweep masking route/view swaps.
 * Adaptive to --flow-* / --fui-* tokens with <= 120ms opacity crossfade fallback.
 */
export function CurtainWipeTransition({
  active,
  label = "TRANSITION",
  contained = false,
  durationMs = 760,
  useViewTransition = false,
  reducedMotion = false,
  onMidpoint,
  onComplete,
  className = "",
  style,
}: CurtainWipeTransitionProps) {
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

    const runSwap = () => {
      const doc = typeof document !== "undefined" ? (document as Document & { startViewTransition?: (cb: () => void) => void }) : null;
      if (!contained && useViewTransition && doc?.startViewTransition) {
        doc.startViewTransition(() => midpointRef.current?.());
      } else {
        midpointRef.current?.();
      }
    };

    if (prefersReduced) {
      setPhase("hold");
      const t1 = window.setTimeout(() => {
        runSwap();
      }, 45);
      const t2 = window.setTimeout(() => {
        setPhase("idle");
        completeRef.current?.();
      }, 115);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const half = Math.max(220, Math.round(durationMs * 0.48));
    const holdMs = Math.max(60, Math.round(durationMs * 0.08));

    setPhase("entering");
    const tMid = window.setTimeout(() => {
      setPhase("hold");
      runSwap();
    }, half);
    const tLeave = window.setTimeout(() => {
      setPhase("leaving");
    }, half + holdMs);
    const tDone = window.setTimeout(() => {
      setPhase("idle");
      completeRef.current?.();
    }, half * 2 + holdMs);

    return () => {
      window.clearTimeout(tMid);
      window.clearTimeout(tLeave);
      window.clearTimeout(tDone);
    };
  }, [active, contained, durationMs, reducedMotion, useViewTransition]);

  if (phase === "idle") return null;

  const prefersReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const half = Math.max(220, Math.round(durationMs * 0.48));
  const translateY =
    prefersReduced
      ? "0%"
      : phase === "entering"
        ? "0%"
        : phase === "hold"
          ? "0%"
          : "-115%";

  const curveD =
    phase === "entering"
      ? "M 0 12 Q 50 0 100 12 L 100 100 L 0 100 Z"
      : phase === "leaving"
        ? "M 0 0 L 100 0 L 100 88 Q 50 100 0 88 Z"
        : "M 0 0 L 100 0 L 100 100 L 0 100 Z";

  return (
    <div
      className={className}
      aria-hidden="true"
      data-flow-curtain={phase}
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        zIndex: 55,
        pointerEvents: "all",
        overflow: "hidden",
        display: "grid",
        placeItems: "center",
        opacity: prefersReduced ? 0.92 : 1,
        transform: `translate3d(0, ${translateY}, 0)`,
        transition: prefersReduced
          ? "opacity 110ms ease"
          : `transform ${half}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        ...style,
      }}
    >
      <style>{`
        @keyframes flowCurtainIn {
          from { transform: translate3d(0, 110%, 0); }
          to { transform: translate3d(0, 0%, 0); }
        }
      `}</style>
      <div
        style={{
          position: "absolute",
          inset: "-10% 0",
          animation:
            !prefersReduced && phase === "entering"
              ? `flowCurtainIn ${half}ms cubic-bezier(0.76, 0, 0.24, 1) forwards`
              : "none",
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <path
            d={curveD}
            fill="var(--flow-curtain, var(--fui-ink, #0f1115))"
            style={{ transition: prefersReduced ? "none" : `d ${half}ms ease` }}
          />
        </svg>
      </div>
      <span
        style={{
          position: "relative",
          zIndex: 2,
          fontFamily: "var(--font-mono, ui-monospace, monospace)",
          fontSize: 12,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "var(--flow-curtain-ink, var(--fui-canvas, #e8ecf2))",
          opacity: phase === "leaving" ? 0 : 0.95,
          transition: "opacity 140ms ease",
        }}
      >
        {label}
      </span>
    </div>
  );
}

export default CurtainWipeTransition;
