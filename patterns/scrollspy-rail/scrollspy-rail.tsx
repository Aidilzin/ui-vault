import { useRef, useState } from "react";

export interface ScrollspySection {
  id: string;
  label: string;
  body: string;
}

export interface ScrollspyRailProps {
  sections?: ScrollspySection[];
  /** Controlled active section ID when syncing against an external scroll container. */
  activeId?: string;
  /** External jump handler — when provided, renders only the sticky TOC rail without an internal demo scroller. */
  onJump?: (id: string) => void;
  className?: string;
}

const DEFAULT_SECTIONS: ScrollspySection[] = [
  { id: "overview", label: "01. Architecture", body: "Nine composable layers scoped cleanly to container tokens without global leaks." },
  { id: "tokens", label: "02. Adaptive Tokens", body: "Every pattern consumes --pat-* variables with automatic dark and light ground fallbacks." },
  { id: "keyboard", label: "03. Keyboard A11y", body: "Full Tab, Arrow, Home/End, Enter, and Escape parity verified across interactive regions." },
  { id: "motion", label: "04. Reduced Motion", body: "Smooth scroll degrades instantly to direct anchor jumps when prefers-reduced-motion is active." },
];

export function ScrollspyRail({
  sections = DEFAULT_SECTIONS,
  activeId: controlledActiveId,
  onJump,
  className = "",
}: ScrollspyRailProps) {
  const [internalActiveId, setInternalActiveId] = useState(sections[0]?.id ?? "");
  const activeId = controlledActiveId ?? internalActiveId;
  const scrollerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const container = scrollerRef.current;
    if (!container) return;
    const top = container.scrollTop + 28;
    for (let i = sections.length - 1; i >= 0; i--) {
      const el = container.querySelector<HTMLElement>(`[data-spy-id="${sections[i].id}"]`);
      if (el && el.offsetTop <= top) {
        setInternalActiveId(sections[i].id);
        break;
      }
    }
  };

  const jumpTo = (id: string) => {
    if (onJump) {
      setInternalActiveId(id);
      onJump(id);
      return;
    }
    const container = scrollerRef.current;
    const el = container?.querySelector<HTMLElement>(`[data-spy-id="${id}"]`);
    if (container && el) {
      const reduce =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      container.scrollTo({
        top: el.offsetTop - 8,
        behavior: reduce ? "auto" : "smooth",
      });
      setInternalActiveId(id);
    }
  };

  if (onJump) {
    return (
      <nav className={`pat-spy-rail ${className}`.trim()} aria-label="On this page">
        {sections.map((sec) => {
          const active = sec.id === activeId;
          return (
            <button
              key={sec.id}
              type="button"
              className="pat-spy-link"
              data-active={active}
              aria-current={active ? "location" : undefined}
              onClick={() => jumpTo(sec.id)}
            >
              {sec.label}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <div className={`pat-spy-root ${className}`.trim()}>
      <nav className="pat-spy-rail" aria-label="On this page">
        {sections.map((sec) => {
          const active = sec.id === activeId;
          return (
            <button
              key={sec.id}
              type="button"
              className="pat-spy-link"
              data-active={active}
              aria-current={active ? "location" : undefined}
              onClick={() => jumpTo(sec.id)}
            >
              {sec.label}
            </button>
          );
        })}
      </nav>
      <div
        ref={scrollerRef}
        className="pat-spy-body"
        onScroll={handleScroll}
        tabIndex={0}
        aria-label="Document sections"
      >
        {sections.map((sec) => (
          <section key={sec.id} data-spy-id={sec.id} className="pat-spy-section">
            <h5>{sec.label}</h5>
            <p>{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export default ScrollspyRail;
