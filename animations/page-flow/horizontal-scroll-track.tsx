import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

export interface HorizontalTrackItem {
  id: string;
  label: string;
  title: string;
  meta?: string;
  content?: ReactNode;
}

export interface HorizontalScrollTrackProps {
  items?: HorizontalTrackItem[];
  scrollContainerRef?: RefObject<HTMLElement | null>;
  /**
   * "element" (default): scrub based on the track's own vertical height inside a multi-section scroller.
   * "container": scrub 0% -> 100% across the entire scrollable range of scrollContainerRef (for compact demos).
   */
  progressMode?: "element" | "container";
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_ITEMS: HorizontalTrackItem[] = [
  { id: "p1", label: "01 // FRAME", title: "Spatial Horizon", meta: "2.39:1" },
  { id: "p2", label: "02 // FRAME", title: "Ceramic Light", meta: "16:9" },
  { id: "p3", label: "03 // FRAME", title: "Swiss Module", meta: "4:3" },
  { id: "p4", label: "04 // FRAME", title: "Monolith Study", meta: "21:9" },
];

/**
 * Clean-room sticky vertical-to-horizontal scroll-driven gallery runway with progress bar.
 * Accepts optional scrollContainerRef and falls back cleanly to horizontal scroll-snap on
 * coarse touch devices or prefers-reduced-motion.
 */
export function HorizontalScrollTrack({
  items = DEFAULT_ITEMS,
  scrollContainerRef,
  progressMode = "element",
  reducedMotion = false,
  className = "",
  style,
}: HorizontalScrollTrackProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const prefersReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(hover: none) and (pointer: coarse)").matches));

  useEffect(() => {
    if (prefersReduced) {
      setProgress(0);
      return;
    }

    const scroller = scrollContainerRef?.current ?? null;
    const target: HTMLElement | Window = scroller ?? window;

    const update = () => {
      if (progressMode === "container" && scroller) {
        const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
        const next = Math.max(0, Math.min(1, scroller.scrollTop / maxScroll));
        setProgress(next);
        return;
      }

      const outer = outerRef.current;
      if (!outer) return;
      const rect = outer.getBoundingClientRect();
      const hostTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const hostHeight = scroller ? scroller.clientHeight : window.innerHeight;
      const totalScrollable = Math.max(1, rect.height - hostHeight * 0.55);
      const passed = hostTop - rect.top;
      const next = Math.max(0, Math.min(1, passed / totalScrollable));
      setProgress(next);
    };

    update();
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [prefersReduced, progressMode, scrollContainerRef]);

  if (prefersReduced) {
    return (
      <div
        className={className}
        data-cursor="drag"
        style={{
          width: "100%",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          display: "flex",
          gap: 12,
          paddingBottom: 8,
          color: "var(--flow-ink, var(--fui-ink, currentColor))",
          ...style,
        }}
      >
        {items.map((item) => (
          <article
            key={item.id}
            style={{
              flex: "0 0 230px",
              scrollSnapAlign: "start",
              padding: 14,
              borderRadius: "var(--fui-radius, 6px)",
              border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.22)))",
              background: "var(--flow-surface, var(--fui-surface, #15181e))",
            }}
          >
            <div style={{ fontFamily: "var(--font-mono, monospace)", fontSize: 9.5, color: "var(--flow-accent, var(--fui-accent, #38bdf8))" }}>
              {item.label}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 6 }}>{item.title}</div>
            {item.content}
          </article>
        ))}
      </div>
    );
  }

  const maxShiftPct = Math.max(0, (items.length - 1.6) * 28);

  return (
    <div
      ref={outerRef}
      className={className}
      data-cursor="drag"
      style={{
        position: "relative",
        minHeight: 280,
        width: "100%",
        color: "var(--flow-ink, var(--fui-ink, currentColor))",
        ...style,
      }}
    >
      <div style={{ position: "sticky", top: 4, overflow: "hidden" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
            fontFamily: "var(--font-mono, ui-monospace, monospace)",
            fontSize: 10,
            color: "var(--flow-muted, var(--fui-muted, #8b94a3))",
          }}
        >
          <span>HORIZONTAL RUNWAY</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {Math.round(progress * 100)}%
          </span>
        </div>

        <div
          style={{
            height: 2,
            width: "100%",
            background: "var(--flow-border, var(--fui-border, rgba(148,163,184,0.22)))",
            marginBottom: 10,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.max(8, progress * 100)}%`,
              background: "var(--flow-accent, var(--fui-accent, #38bdf8))",
              transition: "width 80ms linear",
            }}
          />
        </div>

        <div
          ref={railRef}
          style={{
            display: "flex",
            gap: 12,
            transform: `translate3d(-${(progress * maxShiftPct).toFixed(2)}%, 0, 0)`,
            transition: "transform 80ms linear",
            willChange: "transform",
          }}
        >
          {items.map((item) => (
            <article
              key={item.id}
              style={{
                flex: "0 0 210px",
                minHeight: 112,
                padding: 12,
                borderRadius: "var(--fui-radius, 6px)",
                border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.24)))",
                background: "var(--flow-surface, var(--fui-surface, #15181e))",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 6,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono, monospace)", fontSize: 9.5 }}>
                <span style={{ color: "var(--flow-accent, var(--fui-accent, #38bdf8))" }}>{item.label}</span>
                {item.meta && <span style={{ color: "var(--flow-muted, var(--fui-muted, #8b94a3))" }}>{item.meta}</span>}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{item.title}</div>
              {item.content}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HorizontalScrollTrack;
