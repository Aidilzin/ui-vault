import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

export interface SharedElementItem {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  summary: string;
  accent?: string;
}

export interface SharedElementMorphProps {
  items?: SharedElementItem[];
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
  contained?: boolean;
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_ITEMS: SharedElementItem[] = [
  {
    id: "aether-01",
    tag: "01 // SPATIAL",
    title: "Aether Instrument",
    subtitle: "Industrial Telemetry Interface",
    summary: "Zero-latency instrumentation deck built on hairline grids and damped spatial choreography.",
    accent: "linear-gradient(135deg, rgba(56,189,248,0.28), rgba(15,23,42,0.55))",
  },
  {
    id: "monolith-02",
    tag: "02 // EDITORIAL",
    title: "Monolith Press",
    subtitle: "Kinetic Foundry Archive",
    summary: "Fluid typographic archive pairing optical serif display scales with tactile gallery index rows.",
    accent: "linear-gradient(135deg, rgba(167,139,250,0.28), rgba(15,23,42,0.55))",
  },
  {
    id: "solaris-03",
    tag: "03 // HARDWARE",
    title: "Solaris Deck",
    subtitle: "Optical Motion System",
    summary: "High-contrast modular exhibition system with scroll-scrubbed reveals and hardware accents.",
    accent: "linear-gradient(135deg, rgba(52,211,153,0.28), rgba(15,23,42,0.55))",
  },
];

/**
 * Clean-room zero-dependency FLIP shared-element morph smoothly expanding a clicked
 * gallery thumbnail into a full-bleed detail hero and collapsing back cleanly.
 */
export function SharedElementMorph({
  items = DEFAULT_ITEMS,
  activeId: controlledId,
  onActiveChange,
  contained = true,
  reducedMotion = false,
  className = "",
  style,
}: SharedElementMorphProps) {
  const [internalId, setInternalId] = useState<string | null>(null);
  const activeId = controlledId !== undefined ? controlledId : internalId;
  const activeItem = items.find((i) => i.id === activeId) ?? null;

  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const heroRef = useRef<HTMLDivElement>(null);
  const lastRectRef = useRef<DOMRect | null>(null);

  const selectItem = (id: string | null) => {
    if (id) {
      const card = cardRefs.current.get(id);
      if (card) lastRectRef.current = card.getBoundingClientRect();
    } else if (heroRef.current) {
      lastRectRef.current = heroRef.current.getBoundingClientRect();
    }
    if (controlledId === undefined) setInternalId(id);
    onActiveChange?.(id);
  };

  useLayoutEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (prefersReduced) return;

    const first = lastRectRef.current;
    if (!first) return;
    lastRectRef.current = null;

    const target = activeId
      ? heroRef.current
      : cardRefs.current.values().next().value ?? null;
    if (!target || !activeId) return;

    const last = target.getBoundingClientRect();
    if (!last.width || !last.height) return;

    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const sx = first.width / last.width;
    const sy = first.height / last.height;

    target.animate(
      [
        {
          transformOrigin: "top left",
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
          opacity: 0.72,
        },
        {
          transformOrigin: "top left",
          transform: "translate3d(0, 0, 0) scale(1, 1)",
          opacity: 1,
        },
      ],
      {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      }
    );
  }, [activeId, reducedMotion]);

  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        color: "var(--flow-ink, var(--fui-ink, currentColor))",
        ...style,
      }}
    >
      {!activeItem ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 10,
          }}
        >
          {items.map((item) => (
            <button
              key={item.id}
              ref={(el) => {
                if (el) cardRefs.current.set(item.id, el);
                else cardRefs.current.delete(item.id);
              }}
              type="button"
              data-cursor="view"
              onClick={() => selectItem(item.id)}
              style={{
                appearance: "none",
                textAlign: "left",
                padding: 12,
                borderRadius: "var(--fui-radius, 6px)",
                border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.24)))",
                background: "var(--flow-surface, var(--fui-surface, #15181e))",
                color: "inherit",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <div
                style={{
                  height: 54,
                  borderRadius: "var(--fui-radius, 4px)",
                  background:
                    item.accent ??
                    "linear-gradient(135deg, color-mix(in srgb, var(--flow-accent, var(--fui-accent, #38bdf8)) 28%, transparent), transparent)",
                  border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.18)))",
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, monospace)",
                  fontSize: 9.5,
                  letterSpacing: "0.08em",
                  color: "var(--flow-accent, var(--fui-accent, #38bdf8))",
                }}
              >
                {item.tag}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{item.title}</span>
            </button>
          ))}
        </div>
      ) : (
        <div
          ref={heroRef}
          style={{
            position: contained ? "relative" : "fixed",
            inset: contained ? undefined : 0,
            zIndex: contained ? 2 : 50,
            padding: 16,
            borderRadius: "var(--fui-radius, 6px)",
            border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.28)))",
            background: "var(--flow-surface, var(--fui-surface, #15181e))",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontFamily: "var(--font-mono, ui-monospace, monospace)",
                fontSize: 10,
                letterSpacing: "0.08em",
                color: "var(--flow-accent, var(--fui-accent, #38bdf8))",
              }}
            >
              {activeItem.tag} · CASE STUDY
            </span>
            <button
              type="button"
              onClick={() => selectItem(null)}
              style={{
                appearance: "none",
                padding: "4px 10px",
                borderRadius: "var(--fui-radius, 4px)",
                border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.28)))",
                background: "var(--flow-bg, var(--fui-elevated, #1c212b))",
                color: "inherit",
                fontFamily: "var(--font-mono, ui-monospace, monospace)",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              ← Collapse
            </button>
          </div>
          <div
            style={{
              height: 82,
              borderRadius: "var(--fui-radius, 4px)",
              background:
                activeItem.accent ??
                "linear-gradient(135deg, color-mix(in srgb, var(--flow-accent, var(--fui-accent, #38bdf8)) 32%, transparent), transparent)",
              border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.18)))",
              padding: 12,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 700 }}>{activeItem.title}</div>
            <div style={{ fontSize: 11.5, opacity: 0.8 }}>{activeItem.subtitle}</div>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: 1.5,
              color: "var(--flow-muted, var(--fui-muted, #8b94a3))",
            }}
          >
            {activeItem.summary}
          </p>
        </div>
      )}
    </div>
  );
}

export default SharedElementMorph;
