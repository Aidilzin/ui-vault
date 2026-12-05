import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

export interface MorphChapter {
  id: string;
  label: string;
  title: string;
  body: string;
  canvas: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

export interface ChapterThemeMorphProps {
  chapters?: MorphChapter[];
  scrollContainerRef?: RefObject<HTMLElement | null>;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_CHAPTERS: MorphChapter[] = [
  {
    id: "obsidian",
    label: "CHAPTER 01 // NOIR",
    title: "Deep Contrast Opening",
    body: "Scoped CSS custom properties transition smoothly without mutating global :root.",
    canvas: "#0e1015",
    surface: "#161a22",
    ink: "#eef2f8",
    muted: "#94a3b8",
    accent: "#38bdf8",
    border: "rgba(148, 163, 184, 0.24)",
  },
  {
    id: "sand",
    label: "CHAPTER 02 // GALLERY SAND",
    title: "Warm Daylight Exhibition",
    body: "Scrolling or selecting a chapter shifts canvas, surface, ink, and accent in unison.",
    canvas: "#f4efe6",
    surface: "#fcfaf5",
    ink: "#1c1917",
    muted: "#57534e",
    accent: "#b45309",
    border: "rgba(28, 25, 23, 0.16)",
  },
  {
    id: "slate",
    label: "CHAPTER 03 // STUDIO SLATE",
    title: "Architectural Colophon",
    body: "Every chapter preserves WCAG contrast ratios and honors prefers-reduced-motion.",
    canvas: "#141923",
    surface: "#1d2432",
    ink: "#f1f5f9",
    muted: "#94a3b8",
    accent: "#34d399",
    border: "rgba(148, 163, 184, 0.24)",
  },
];

/**
 * IntersectionObserver-driven chapter wrapper smoothly transitioning scoped
 * canvas, surface, ink, muted, border, and accent CSS variables across chapters.
 * Import `@/styles/patterns/chapter-theme-morph.css` once in your app stylesheet.
 */
export function ChapterThemeMorph({
  chapters = DEFAULT_CHAPTERS,
  scrollContainerRef,
  className = "",
  style,
}: ChapterThemeMorphProps) {
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? "");
  const localScrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const wheelLockUntilRef = useRef(0);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const root = scrollContainerRef?.current ?? localScrollRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.chapterId;
            if (id) setActiveId(id);
          }
        }
      },
      { root, threshold: 0.55 }
    );

    itemRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters, scrollContainerRef]);

  useEffect(() => {
    if (scrollContainerRef) return;
    const el = localScrollRef.current;
    if (!el || chapters.length <= 1) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (Math.abs(e.deltaY) < 4) return;

      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;

      const currentIdx = Math.max(
        0,
        chapters.findIndex((c) => c.id === activeIdRef.current)
      );
      const step = e.deltaY > 0 ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(chapters.length - 1, currentIdx + step));
      if (nextIdx === currentIdx) return;

      wheelLockUntilRef.current = now + 260;
      const nextChapter = chapters[nextIdx];
      if (!nextChapter) return;
      setActiveId(nextChapter.id);

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({
        top: nextIdx * el.clientHeight,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [chapters, scrollContainerRef]);

  const active = chapters.find((c) => c.id === activeId) ?? chapters[0];

  const scopedVars: CSSProperties = active
    ? ({
        "--pat-canvas": active.canvas,
        "--pat-surface": active.surface,
        "--pat-ink": active.ink,
        "--pat-muted": active.muted,
        "--pat-accent": active.accent,
        "--pat-border": active.border,
      } as CSSProperties)
    : {};

  return (
    <div
      className={`pat-ctm-root ${className}`.trim()}
      data-active-chapter={active?.id}
      style={{ ...scopedVars, ...style }}
    >
      <div className="pat-ctm-bar" role="tablist" aria-label="Chapter themes">
        {chapters.map((ch) => (
          <button
            key={ch.id}
            type="button"
            role="tab"
            aria-selected={ch.id === active?.id}
            className="pat-ctm-tab"
            data-active={ch.id === active?.id}
            onClick={() => {
              setActiveId(ch.id);
              const target = itemRefs.current.get(ch.id);
              target?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }}
          >
            {ch.label.split("//")[1]?.trim() ?? ch.label}
          </button>
        ))}
      </div>

      <div
        ref={localScrollRef}
        className="pat-ctm-stream"
        data-nested={!scrollContainerRef}
      >
        {chapters.map((ch) => (
          <section
            key={ch.id}
            data-chapter-id={ch.id}
            ref={(el) => {
              if (el) itemRefs.current.set(ch.id, el);
              else itemRefs.current.delete(ch.id);
            }}
            className="pat-ctm-section"
          >
            <div className="pat-ctm-eyebrow">{ch.label}</div>
            <h4 className="pat-ctm-title">{ch.title}</h4>
            <p className="pat-ctm-body">{ch.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export default ChapterThemeMorph;
