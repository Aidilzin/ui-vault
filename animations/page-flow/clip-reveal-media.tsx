import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

export interface ClipRevealMediaProps {
  scrollContainerRef?: RefObject<HTMLElement | null>;
  /**
   * "element" (default): scrub as the figure enters and travels through the viewport/container.
   * "container": scrub 0% -> 100% across the entire scrollable range of scrollContainerRef (for compact demos).
   */
  progressMode?: "element" | "container";
  direction?: "up" | "left" | "center";
  aspectRatio?: string;
  caption?: string;
  reducedMotion?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Clean-room scroll-scrubbed clip-path: inset(...) reveal with gentle inner de-zoom
 * (scale(1.12) -> scale(1)). Falls back to a static full reveal under reduced motion.
 */
export function ClipRevealMedia({
  scrollContainerRef,
  progressMode = "element",
  direction = "up",
  aspectRatio = "16 / 9",
  caption = "FIG. 01 // SCROLL-SCRUBBED CLIP REVEAL",
  reducedMotion = false,
  children,
  className = "",
  style,
}: ClipRevealMediaProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = useState(progressMode === "container" ? 0 : 0.75);

  const prefersReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (prefersReduced) {
      setReveal(1);
      return;
    }

    const scroller = scrollContainerRef?.current ?? null;
    const target: HTMLElement | Window = scroller ?? window;

    const update = () => {
      if (progressMode === "container" && scroller) {
        const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
        const t = scroller.scrollTop / maxScroll;
        setReveal(Math.max(0, Math.min(1, t)));
        return;
      }

      const el = frameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const hostRect = scroller
        ? scroller.getBoundingClientRect()
        : { top: 0, height: window.innerHeight };
      const relTop = rect.top - hostRect.top;
      const start = hostRect.height * 0.96;
      const end = hostRect.height * 0.24;
      const t = (start - relTop) / Math.max(1, start - end);
      setReveal(Math.max(0.15, Math.min(1, t)));
    };

    update();
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [prefersReduced, progressMode, scrollContainerRef]);

  const insetPct = Math.round((1 - reveal) * 28);
  const clipPath =
    direction === "left"
      ? `inset(0% ${insetPct}% 0% 0% round 6px)`
      : direction === "center"
        ? `inset(${Math.round(insetPct * 0.6)}% ${insetPct}% ${Math.round(insetPct * 0.6)}% ${insetPct}% round 6px)`
        : `inset(${insetPct}% 0% 0% 0% round 6px)`;

  const innerScale = prefersReduced ? 1 : 1 + (1 - reveal) * 0.12;

  return (
    <figure
      ref={frameRef}
      className={className}
      style={{
        margin: 0,
        width: "100%",
        color: "var(--flow-ink, var(--fui-ink, currentColor))",
        ...style,
      }}
    >
      <div
        data-cursor="view"
        style={{
          width: "100%",
          aspectRatio,
          overflow: "hidden",
          clipPath: prefersReduced ? "none" : clipPath,
          borderRadius: "var(--fui-radius, 6px)",
          border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.24)))",
          background:
            "linear-gradient(135deg, color-mix(in srgb, var(--flow-accent, var(--fui-accent, #38bdf8)) 26%, transparent), var(--flow-surface, var(--fui-surface, #15181e)))",
          transition: prefersReduced ? "none" : "clip-path 90ms linear",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "grid",
            placeItems: "center",
            transform: `scale(${innerScale.toFixed(3)})`,
            transition: prefersReduced ? "none" : "transform 90ms linear",
          }}
        >
          {children ?? (
            <div style={{ textAlign: "center", padding: 16 }}>
              <div
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, monospace)",
                  fontSize: 10,
                  letterSpacing: "0.12em",
                  color: "var(--flow-accent, var(--fui-accent, #38bdf8))",
                }}
              >
                CLIP-PATH INSET // {Math.round(reveal * 100)}%
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>
                Optical Frame Reveal
              </div>
            </div>
          )}
        </div>
      </div>
      {caption && (
        <figcaption
          style={{
            marginTop: 6,
            fontFamily: "var(--font-mono, ui-monospace, monospace)",
            fontSize: 9.5,
            letterSpacing: "0.08em",
            color: "var(--flow-muted, var(--fui-muted, #8b94a3))",
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export default ClipRevealMedia;
