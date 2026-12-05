import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

export interface CurtainChapter {
  id: string;
  tag: string;
  title: string;
  body: string;
  extra?: ReactNode;
}

export interface CurtainStackSectionsProps {
  sections?: CurtainChapter[];
  scrollContainerRef?: RefObject<HTMLElement | null>;
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_SECTIONS: CurtainChapter[] = [
  {
    id: "ch-1",
    tag: "CHAPTER 01",
    title: "Surface Depth & Hierarchy",
    body: "Incoming sections glide smoothly over receding panels with restrained scale compression.",
  },
  {
    id: "ch-2",
    tag: "CHAPTER 02",
    title: "Container-Scoped Rhythm",
    body: "Works inside Labs scroll viewports or standalone full-window narratives without 100vh traps.",
  },
  {
    id: "ch-3",
    tag: "CHAPTER 03",
    title: "Zero-Dependency Precision",
    body: "Pure React scroll math with crisp CSS transforms and automatic reduced-motion stacking.",
  },
];

/**
 * Clean-room overlapping sticky chapter panels where each incoming section slides
 * over the receding prior section with subtle scale & opacity depth.
 */
export function CurtainStackSections({
  sections = DEFAULT_SECTIONS,
  scrollContainerRef,
  reducedMotion = false,
  className = "",
  style,
}: CurtainStackSectionsProps) {
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [depths, setDepths] = useState<number[]>(() => sections.map(() => 0));

  const prefersReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (prefersReduced) {
      setDepths(sections.map(() => 0));
      return;
    }

    const scroller = scrollContainerRef?.current ?? null;
    const target: HTMLElement | Window = scroller ?? window;

    const update = () => {
      const hostTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const next = sections.map((_, idx) => {
        const nextCard = cardRefs.current[idx + 1];
        if (!nextCard) return 0;
        const nextTop = nextCard.getBoundingClientRect().top - hostTop;
        const progress = Math.max(0, Math.min(1, 1 - nextTop / 260));
        return progress;
      });
      setDepths(next);
    };

    update();
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [prefersReduced, scrollContainerRef, sections]);

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        width: "100%",
        color: "var(--flow-ink, var(--fui-ink, currentColor))",
        ...style,
      }}
    >
      {sections.map((section, idx) => {
        const depth = prefersReduced ? 0 : (depths[idx] ?? 0);
        const scale = 1 - depth * 0.055;
        const opacity = 1 - depth * 0.28;
        return (
          <section
            key={section.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            style={{
              position: prefersReduced ? "relative" : "sticky",
              top: prefersReduced ? undefined : 12 + idx * 10,
              scrollSnapAlign: "start",
              zIndex: idx + 1,
              padding: 18,
              borderRadius: "var(--fui-radius, 6px)",
              border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.26)))",
              background: "var(--flow-surface, var(--fui-surface, #15181e))",
              transform: `scale(${scale.toFixed(3)})`,
              transformOrigin: "top center",
              opacity: Number(opacity.toFixed(2)),
              transition: prefersReduced ? "none" : "transform 100ms ease-out, opacity 100ms ease-out",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono, ui-monospace, monospace)",
                fontSize: 10,
                letterSpacing: "0.1em",
                color: "var(--flow-accent, var(--fui-accent, #38bdf8))",
              }}
            >
              {section.tag}
            </div>
            <h3 style={{ margin: "6px 0", fontSize: 16, fontWeight: 700 }}>{section.title}</h3>
            <p
              style={{
                margin: 0,
                fontSize: 12.5,
                lineHeight: 1.5,
                color: "var(--flow-muted, var(--fui-muted, #8b94a3))",
              }}
            >
              {section.body}
            </p>
            {section.extra}
          </section>
        );
      })}
    </div>
  );
}

export default CurtainStackSections;
