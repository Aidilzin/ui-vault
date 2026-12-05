import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CounterCurtainIntroProps {
  /** Increment to replay the 00 -> 100% preloader curtain sequence. */
  replayKey?: number;
  /** Mount strictly inside a relative container (true) or full viewport (false). */
  contained?: boolean;
  /** Brand or studio wordmark displayed beside the tabular counter. */
  brandLabel?: string;
  /** Explicit reduced-motion override for playground simulation. */
  reducedMotion?: boolean;
  /** Callback fired once curtains finish opening. */
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * Clean-room choreographed 00 -> 100% tabular-nums preloader whose split top/bottom
 * curtains lift smoothly to reveal the hero.
 */
export function CounterCurtainIntro({
  replayKey = 0,
  contained = false,
  brandLabel = "KINETIK STUDIO",
  reducedMotion = false,
  onComplete,
  className = "",
  style,
}: CounterCurtainIntroProps) {
  const [count, setCount] = useState(0);
  const [splitting, setSplitting] = useState(false);
  const [done, setDone] = useState(false);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced) {
      setCount(100);
      setSplitting(false);
      setDone(true);
      completeRef.current?.();
      return;
    }

    setCount(0);
    setSplitting(false);
    setDone(false);

    let rafId = 0;
    let splitTimer = 0;
    let doneTimer = 0;
    const start = performance.now();
    const countDuration = 820;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / countDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        splitTimer = window.setTimeout(() => {
          setSplitting(true);
          doneTimer = window.setTimeout(() => {
            setDone(true);
            completeRef.current?.();
          }, 520);
        }, 90);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [replayKey, reducedMotion]);

  if (done) return null;

  return (
    <div
      className={className}
      role="status"
      aria-label={`Loading ${count}%`}
      data-flow-intro="counter-curtain"
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        zIndex: 52,
        overflow: "hidden",
        pointerEvents: splitting ? "none" : "all",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "0 0 50% 0",
          background: "var(--flow-curtain, var(--fui-ink, #0f1115))",
          borderBottom: "1px solid var(--flow-border, var(--fui-border, rgba(255,255,255,0.12)))",
          transform: splitting ? "translate3d(0, -102%, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 480ms cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "50% 0 0 0",
          background: "var(--flow-curtain, var(--fui-ink, #0f1115))",
          borderTop: "1px solid var(--flow-border, var(--fui-border, rgba(255,255,255,0.12)))",
          transform: splitting ? "translate3d(0, 102%, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 480ms cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          color: "var(--flow-curtain-ink, var(--fui-canvas, #e8ecf2))",
          opacity: splitting ? 0 : 1,
          transition: "opacity 180ms ease",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono, ui-monospace, monospace)",
            fontSize: 10,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            opacity: 0.72,
          }}
        >
          {brandLabel}
        </span>
        <span
          style={{
            fontFamily: "var(--font-mono, ui-monospace, monospace)",
            fontSize: "clamp(2rem, 6vw, 3.5rem)",
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          {String(count).padStart(2, "0")}%
        </span>
      </div>
    </div>
  );
}

export default CounterCurtainIntro;
