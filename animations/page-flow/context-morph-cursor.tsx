import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type CursorMorphMode = "default" | "view" | "drag" | "play" | "invert";

export interface ContextMorphCursorProps {
  /** Optional container ref — when provided, cursor tracks relative to this box and hides on pointerleave. */
  containerRef?: RefObject<HTMLElement | null>;
  /** Toggle cursor visibility programmatically. */
  enabled?: boolean;
  /** Explicit reduced-motion override for playground simulation. */
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

const MODE_LABELS: Record<CursorMorphMode, string> = {
  default: "",
  view: "VIEW",
  drag: "DRAG",
  play: "PLAY",
  invert: "",
};

/**
 * Clean-room spring-interpolated contextual cursor inspecting [data-cursor]
 * ("view" | "drag" | "play" | "invert") to morph into pill badges or a difference lens.
 * Auto-disables on coarse pointers and prefers-reduced-motion.
 */
export function ContextMorphCursor({
  containerRef,
  enabled = true,
  reducedMotion = false,
  className = "",
  style,
}: ContextMorphCursorProps) {
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMorphMode>("default");
  const cursorElRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      setVisible(false);
      return;
    }

    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const prefersReduced =
      reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || prefersReduced) {
      setVisible(false);
      return;
    }

    const host: HTMLElement | Window = containerRef?.current ?? window;
    const isContained = Boolean(containerRef?.current);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;
    let inside = false;

    const step = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      const el = cursorElRef.current;
      if (el) {
        el.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      const dx = Math.abs(targetX - currentX);
      const dy = Math.abs(targetY - currentY);
      if (inside || dx > 0.2 || dy > 0.2) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(step);
    };

    const onMove = (ev: Event) => {
      const e = ev as PointerEvent;
      if (e.pointerType === "touch") return;
      if (isContained && containerRef?.current) {
        const rect = containerRef.current.getBoundingClientRect();
        targetX = e.clientX - rect.left;
        targetY = e.clientY - rect.top;
      } else {
        targetX = e.clientX;
        targetY = e.clientY;
      }
      if (!inside) {
        inside = true;
        currentX = targetX;
        currentY = targetY;
        setVisible(true);
      }

      const targetEl = e.target as HTMLElement | null;
      const cursorHost = targetEl?.closest?.("[data-cursor]") as HTMLElement | null;
      const raw = cursorHost?.getAttribute("data-cursor") as CursorMorphMode | null;
      const nextMode: CursorMorphMode =
        raw === "view" || raw === "drag" || raw === "play" || raw === "invert"
          ? raw
          : "default";
      setMode((prev) => (prev === nextMode ? prev : nextMode));
      wake();
    };

    const onLeave = () => {
      inside = false;
      setVisible(false);
      setMode("default");
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [containerRef, enabled, reducedMotion]);

  const isPill = mode === "view" || mode === "drag" || mode === "play";
  const isInvert = mode === "invert";
  const isContained = Boolean(containerRef);

  return (
    <div
      ref={cursorElRef}
      className={className}
      aria-hidden="true"
      data-flow-cursor={mode}
      data-visible={visible}
      style={{
        position: isContained ? "absolute" : "fixed",
        top: 0,
        left: 0,
        zIndex: 60,
        pointerEvents: "none",
        opacity: visible ? 1 : 0,
        width: isPill ? 58 : isInvert ? 44 : 14,
        height: isPill ? 26 : isInvert ? 44 : 14,
        borderRadius: 999,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: isInvert
          ? "#ffffff"
          : isPill
            ? "var(--flow-accent, var(--fui-accent, #38bdf8))"
            : "transparent",
        color: isPill ? "var(--flow-accent-ink, #090b10)" : "transparent",
        border: isInvert
          ? "none"
          : isPill
            ? "1px solid transparent"
            : "1.5px solid var(--flow-accent, var(--fui-accent, #38bdf8))",
        mixBlendMode: isInvert ? "difference" : "normal",
        fontFamily: "var(--font-mono, ui-monospace, monospace)",
        fontSize: 9.5,
        fontWeight: 700,
        letterSpacing: "0.1em",
        transition:
          "width 180ms cubic-bezier(0.22, 1, 0.36, 1), height 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms ease, opacity 150ms ease",
        willChange: "transform",
        ...style,
      }}
    >
      {MODE_LABELS[mode]}
    </div>
  );
}

export default ContextMorphCursor;
