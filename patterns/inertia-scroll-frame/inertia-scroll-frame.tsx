import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface InertiaScrollFrameProps {
  /** Scrollable content inside the damped inertia container. */
  children?: ReactNode;
  /** Lerp damping factor (0.06–0.22). Default 0.12. */
  damping?: number;
  /** Wheel delta multiplier. Default 1.0. */
  wheelMultiplier?: number;
  /** Container height. Default 220px for embedded sandboxes. */
  height?: number | string;
  /** Explicit reduced-motion override for playground simulation. */
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Clean-room lightweight damped wheel-inertia scroll container that yields cleanly
 * to touch input, keyboard scrolling, scrollbar drags, and prefers-reduced-motion.
 * Import `@/styles/patterns/inertia-scroll-frame.css` once in your app stylesheet.
 */
export function InertiaScrollFrame({
  children,
  damping = 0.12,
  wheelMultiplier = 1,
  height = 220,
  reducedMotion = false,
  className = "",
  style,
}: InertiaScrollFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [inertiaEnabled, setInertiaEnabled] = useState(true);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof window === "undefined") return;

    const prefersReduced =
      reducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (prefersReduced || !inertiaEnabled) return;

    let target = el.scrollTop;
    let current = el.scrollTop;
    let rafId = 0;

    const step = () => {
      current += (target - current) * damping;
      el.scrollTop = current;
      if (Math.abs(target - current) > 0.35) {
        rafId = requestAnimationFrame(step);
      } else {
        el.scrollTop = target;
        rafId = 0;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      if (maxScroll <= 0) return;
      e.preventDefault();
      if (!rafId) {
        current = el.scrollTop;
        target = el.scrollTop;
      }
      target = Math.max(0, Math.min(maxScroll, target + e.deltaY * wheelMultiplier));
      if (!rafId) rafId = requestAnimationFrame(step);
    };

    const onManualScroll = () => {
      if (!rafId) {
        current = el.scrollTop;
        target = el.scrollTop;
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", onManualScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", onManualScroll);
    };
  }, [damping, inertiaEnabled, reducedMotion, wheelMultiplier]);

  return (
    <div className={`pat-isf-shell ${className}`.trim()} style={style}>
      <div className="pat-isf-bar">
        <span className="pat-isf-meta">WHEEL INERTIA // DAMPING {damping.toFixed(2)}</span>
        <button
          type="button"
          className="pat-isf-toggle"
          aria-pressed={inertiaEnabled}
          onClick={() => setInertiaEnabled((v) => !v)}
        >
          {inertiaEnabled ? "Inertia: ON" : "Native Scroll"}
        </button>
      </div>
      <div
        ref={frameRef}
        tabIndex={0}
        role="region"
        aria-label="Inertia scroll viewport"
        className="pat-isf-viewport"
        style={{ height }}
      >
        {children ?? (
          <div className="pat-isf-demo-stack">
            {["01 // Momentum Envelope", "02 // Touch & Keyboard Yield", "03 // Reduced-Motion Safe", "04 // Zero Dependencies"].map(
              (title, idx) => (
                <article key={title} className="pat-isf-card">
                  <span className="pat-isf-idx">CHAPTER 0{idx + 1}</span>
                  <h4>{title}</h4>
                  <p>
                    Wheel scroll eases smoothly inside this scoped viewport while keyboard
                    PageDown, scrollbar drag, and touch gestures remain completely native.
                  </p>
                </article>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default InertiaScrollFrame;
