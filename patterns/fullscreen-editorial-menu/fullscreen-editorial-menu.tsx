import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface EditorialMenuLink {
  id: string;
  index: string;
  label: string;
  caption: string;
  accent?: string;
}

export interface FullscreenEditorialMenuProps {
  links?: EditorialMenuLink[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (link: EditorialMenuLink) => void;
  /** Render inside a relative container (position: absolute; inset: 0) instead of viewport fixed. */
  contained?: boolean;
  /** Hide built-in trigger pill when the host header renders its own MENU button. */
  hideTrigger?: boolean;
  brandLabel?: string;
  /** Optional custom keyboard cap badge rendered inside the CLOSE button (e.g. TactileKbdCap). */
  closeKeyBadge?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_LINKS: EditorialMenuLink[] = [
  {
    id: "home",
    index: "01",
    label: "Selected Work",
    caption: "Featured spatial & editorial commissions (2024–2026)",
    accent: "linear-gradient(135deg, rgba(56,189,248,0.35), rgba(15,23,42,0.55))",
  },
  {
    id: "work:aether-01",
    index: "02",
    label: "Aether 01",
    caption: "Zero-latency instrumentation deck & fluid telemetry",
    accent: "linear-gradient(135deg, rgba(167,139,250,0.35), rgba(15,23,42,0.55))",
  },
  {
    id: "work:monolith-02",
    index: "03",
    label: "Monolith Press",
    caption: "Optical serif specimen & gallery index choreography",
    accent: "linear-gradient(135deg, rgba(52,211,153,0.35), rgba(15,23,42,0.55))",
  },
  {
    id: "archive",
    index: "04",
    label: "Index Archive",
    caption: "Complete chronological catalog of systems & prototypes",
    accent: "linear-gradient(135deg, rgba(251,191,36,0.35), rgba(15,23,42,0.55))",
  },
];

/**
 * Fullscreen creative navigation takeover with staggered oversized typographic links,
 * live hover/focus preview pane, Escape dismissal, and Tab focus trap.
 * Import `@/styles/patterns/fullscreen-editorial-menu.css` once in your app stylesheet.
 */
export function FullscreenEditorialMenu({
  links = DEFAULT_LINKS,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  contained = true,
  hideTrigger = false,
  brandLabel = "KINETIK // MENU",
  closeKeyBadge,
  className = "",
  style,
}: FullscreenEditorialMenuProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const [hoveredId, setHoveredId] = useState(links[0]?.id ?? "");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.hasAttribute("disabled"));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const activeLink = links.find((l) => l.id === hoveredId) ?? links[0];

  return (
    <>
      {!hideTrigger && (
        <button
          type="button"
          className={`pat-fem-trigger ${className}`.trim()}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          onClick={() => setOpen(!isOpen)}
        >
          <span className="pat-fem-dot" aria-hidden="true" />
          <span>{isOpen ? "CLOSE" : "MENU"}</span>
        </button>
      )}

      {isOpen && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation menu"
          data-contained={contained}
          data-testid="fullscreen-editorial-menu-dialog"
          className={`pat-fem-overlay ${className}`.trim()}
          style={style}
        >
          <div className="pat-fem-top">
            <span className="pat-fem-brand">{brandLabel}</span>
            <button
              ref={closeBtnRef}
              type="button"
              className="pat-fem-close"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              style={closeKeyBadge ? { display: "inline-flex", alignItems: "center", gap: 6 } : undefined}
            >
              {closeKeyBadge ? (
                <>
                  <span>CLOSE</span>
                  {closeKeyBadge}
                </>
              ) : (
                "CLOSE · ESC"
              )}
            </button>
          </div>

          <div className="pat-fem-body">
            <nav className="pat-fem-nav" aria-label="Primary studio routes">
              {links.map((link, idx) => (
                <button
                  key={link.id}
                  type="button"
                  className="pat-fem-link"
                  data-active={activeLink?.id === link.id}
                  style={{ animationDelay: `${idx * 48}ms` }}
                  onMouseEnter={() => setHoveredId(link.id)}
                  onFocus={() => setHoveredId(link.id)}
                  onClick={() => {
                    onSelect?.(link);
                    setOpen(false);
                  }}
                >
                  <span className="pat-fem-idx">{link.index}</span>
                  <span className="pat-fem-label">{link.label}</span>
                </button>
              ))}
            </nav>

            {activeLink && (
              <aside className="pat-fem-preview" aria-live="polite">
                <div
                  className="pat-fem-preview-art"
                  style={{
                    background:
                      activeLink.accent ??
                      "linear-gradient(135deg, color-mix(in srgb, var(--pat-accent, #38bdf8) 28%, transparent), transparent)",
                  }}
                >
                  <span className="pat-fem-preview-idx">{activeLink.index} // PREVIEW</span>
                  <div className="pat-fem-preview-title">{activeLink.label}</div>
                </div>
                <p className="pat-fem-preview-caption">{activeLink.caption}</p>
              </aside>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default FullscreenEditorialMenu;
