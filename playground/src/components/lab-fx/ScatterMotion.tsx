import {
  useRef,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useScrollVelocity } from "./scroll-velocity";
import { useScatterOptional } from "./ScatterProvider";

const NULL_REF: RefObject<HTMLElement | null> = { current: null };

/**
 * Per-instance scroll-velocity skew. Only THIS element skews (never the whole page).
 * Writes style.transform directly from the shared scroll store; will-change only while moving.
 */
export function ScatterSkew({
  amp,
  children,
  style,
}: {
  /** Signed amplitude in degrees (2..6, random sign). */
  amp: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const ctx = useScatterOptional();
  const enabled = Boolean(ctx && ctx.scrollRef && !ctx.reducedMotion);

  useScrollVelocity(
    ctx?.scrollRef ?? NULL_REF,
    ({ velocity }) => {
      const el = ref.current;
      if (!el) return;
      const deg = (velocity * amp) / 5;
      if (Math.abs(deg) < 0.01) {
        el.style.transform = "";
        el.style.willChange = "";
      } else {
        el.style.transform = `skewY(${deg.toFixed(3)}deg)`;
        el.style.willChange = "transform";
      }
    },
    enabled
  );

  return (
    <div ref={ref} style={style} data-fx="velocity-skew">
      {children}
    </div>
  );
}

/**
 * Per-instance scroll-sticky-scale: scales this element 0.9x..1 with scroll progress.
 */
export function ScatterScale({
  from,
  children,
  style,
}: {
  from: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const ctx = useScatterOptional();
  const enabled = Boolean(ctx && ctx.scrollRef && !ctx.reducedMotion);

  useScrollVelocity(
    ctx?.scrollRef ?? NULL_REF,
    ({ progress }) => {
      const el = ref.current;
      if (!el) return;
      const scale = from + (1 - from) * Math.max(0.15, progress);
      el.style.transform = scale >= 0.999 ? "" : `scale(${scale.toFixed(3)})`;
    },
    enabled
  );

  return (
    <div ref={ref} style={{ transformOrigin: "top center", ...style }} data-fx="scroll-sticky-scale">
      {children}
    </div>
  );
}

/**
 * Magnetic pull for any element (button, chip, nav item). Wrapper-based, so it never
 * nests a <button> inside a <button>. Writes transform directly (no React state).
 */
export function ScatterMagnet({
  strength,
  children,
  style,
  reducedMotion,
}: {
  strength: number;
  children: ReactNode;
  style?: CSSProperties;
  reducedMotion?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    el.style.transition = "transform 80ms linear";
    el.style.transform = `translate3d(${(dx * strength).toFixed(1)}px, ${(dy * strength).toFixed(1)}px, 0)`;
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = "";
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ display: "inline-block", ...style }}
      data-fx="magnetic-button"
    >
      {children}
    </div>
  );
}
