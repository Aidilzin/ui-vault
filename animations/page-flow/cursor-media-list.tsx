import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

export interface CursorMediaItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  palette?: string;
}

export interface CursorMediaListProps {
  items?: CursorMediaItem[];
  onSelect?: (item: CursorMediaItem) => void;
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_ITEMS: CursorMediaItem[] = [
  {
    id: "aether-01",
    index: "01",
    title: "Aether Instrument",
    category: "Spatial Telemetry",
    year: "2026",
    palette: "linear-gradient(135deg, rgba(56,189,248,0.42), rgba(15,23,42,0.8))",
  },
  {
    id: "monolith-02",
    index: "02",
    title: "Monolith Foundry",
    category: "Editorial System",
    year: "2026",
    palette: "linear-gradient(135deg, rgba(167,139,250,0.42), rgba(15,23,42,0.8))",
  },
  {
    id: "solaris-03",
    index: "03",
    title: "Solaris Exhibition",
    category: "Kinetic Archive",
    year: "2025",
    palette: "linear-gradient(135deg, rgba(52,211,153,0.42), rgba(15,23,42,0.8))",
  },
  {
    id: "forma-04",
    index: "04",
    title: "Forma Journal",
    category: "Type Specimen",
    year: "2025",
    palette: "linear-gradient(135deg, rgba(251,191,36,0.42), rgba(15,23,42,0.8))",
  },
];

/**
 * Clean-room editorial index rows where hovering spawns a velocity-tilted
 * floating preview card clamped strictly within list bounds.
 */
export function CursorMediaList({
  items = DEFAULT_ITEMS,
  onSelect,
  reducedMotion = false,
  className = "",
  style,
}: CursorMediaListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const lastXRef = useRef<number | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, tilt: 0 });

  const prefersReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const activeItem = items.find((i) => i.id === activeId) ?? null;

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !listRef.current) return;
    const rect = listRef.current.getBoundingClientRect();
    const cardW = 148;
    const cardH = 92;
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const clampedX = Math.max(cardW / 2 + 8, Math.min(rect.width - cardW / 2 - 8, rawX));
    const clampedY = Math.max(cardH / 2 + 6, Math.min(rect.height - cardH / 2 - 6, rawY));
    const vx = lastXRef.current !== null ? rawX - lastXRef.current : 0;
    lastXRef.current = rawX;
    const tilt = Math.max(-8, Math.min(8, vx * 0.45));
    setPos({ x: clampedX, y: clampedY, tilt });
  };

  return (
    <div
      ref={listRef}
      className={className}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        setActiveId(null);
        lastXRef.current = null;
      }}
      style={{
        position: "relative",
        width: "100%",
        overflow: "hidden",
        color: "var(--flow-ink, var(--fui-ink, currentColor))",
        ...style,
      }}
    >
      <div role="list" style={{ display: "flex", flexDirection: "column" }}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="listitem"
              data-cursor="view"
              onMouseEnter={() => setActiveId(item.id)}
              onFocus={() => setActiveId(item.id)}
              onClick={() => onSelect?.(item)}
              style={{
                appearance: "none",
                width: "100%",
                display: "grid",
                gridTemplateColumns: "32px minmax(0, 1fr) auto auto",
                alignItems: "baseline",
                gap: 10,
                padding: "11px 8px",
                border: "none",
                borderBottom:
                  "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.22)))",
                background: isActive
                  ? "color-mix(in srgb, var(--flow-accent, var(--fui-accent, #38bdf8)) 10%, transparent)"
                  : "transparent",
                color: "inherit",
                textAlign: "left",
                cursor: "pointer",
                transition: "background-color 140ms ease",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, monospace)",
                  fontSize: 10,
                  fontVariantNumeric: "tabular-nums",
                  color: "var(--flow-muted, var(--fui-muted, #8b94a3))",
                }}
              >
                {item.index}
              </span>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.title}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, monospace)",
                  fontSize: 10,
                  color: "var(--flow-muted, var(--fui-muted, #8b94a3))",
                }}
              >
                {item.category}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, monospace)",
                  fontSize: 10,
                  fontVariantNumeric: "tabular-nums",
                  color: "var(--flow-accent, var(--fui-accent, #38bdf8))",
                }}
              >
                {item.year}
              </span>
            </button>
          );
        })}
      </div>

      {activeItem && !prefersReduced && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 148,
            height: 92,
            borderRadius: "var(--fui-radius, 6px)",
            border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.35)))",
            background: activeItem.palette ?? "var(--flow-surface, var(--fui-surface, #15181e))",
            boxShadow: "0 12px 28px rgba(0,0,0,0.32)",
            pointerEvents: "none",
            zIndex: 6,
            padding: 10,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            color: "#ffffff",
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) rotate(${pos.tilt.toFixed(1)}deg)`,
            transition: "transform 90ms ease-out",
          }}
        >
          <span style={{ fontFamily: "var(--font-mono, monospace)", fontSize: 9, opacity: 0.85 }}>
            {activeItem.index} // PREVIEW
          </span>
          <span style={{ fontSize: 12, fontWeight: 700 }}>{activeItem.title}</span>
        </div>
      )}

      {activeItem && prefersReduced && (
        <div
          style={{
            marginTop: 8,
            padding: "8px 10px",
            borderRadius: "var(--fui-radius, 4px)",
            border: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.22)))",
            background: "var(--flow-surface, var(--fui-surface, #15181e))",
            fontSize: 11,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <strong>{activeItem.title}</strong>
          <span style={{ color: "var(--flow-muted, var(--fui-muted, #8b94a3))" }}>
            {activeItem.category} · {activeItem.year}
          </span>
        </div>
      )}
    </div>
  );
}

export default CursorMediaList;
