import { useState } from "react";

export interface CoverflowItem {
  id: string;
  title: string;
  subtitle: string;
  accent?: string;
}

export interface CoverflowCarouselProps {
  items?: CoverflowItem[];
  initialIndex?: number;
  onSelect?: (item: CoverflowItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: CoverflowItem[] = [
  { id: "c1", title: "Spatial Prism", subtitle: "04 · Optics", accent: "#38bdf8" },
  { id: "c2", title: "Monolith Dark", subtitle: "05 · Craft", accent: "#a78bfa" },
  { id: "c3", title: "FUI Tactical", subtitle: "01 · Precision", accent: "#34d399" },
  { id: "c4", title: "Cinema Noir", subtitle: "04 · Motion", accent: "#f472b6" },
  { id: "c5", title: "Orbital Ceramic", subtitle: "04 · Ceramic", accent: "#fbbf24" },
];

export function CoverflowCarousel({
  items = DEFAULT_ITEMS,
  initialIndex = 2,
  onSelect,
  className = "",
}: CoverflowCarouselProps) {
  const [active, setActive] = useState(Math.min(initialIndex, items.length - 1));

  const step = (delta: number) =>
    setActive((prev) => Math.max(0, Math.min(items.length - 1, prev + delta)));

  return (
    <div
      className={className}
      tabIndex={0}
      role="region"
      aria-label="Coverflow carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      }}
      style={{
        position: "relative",
        width: "100%",
        height: 170,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: "900px",
        overflow: "hidden",
        outline: "none",
      }}
    >
      <style>{`
        .uv-cf-card {
          transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease;
        }
        @media (prefers-reduced-motion: reduce) {
          .uv-cf-card { transition: none; }
        }
      `}</style>
      {items.map((item, idx) => {
        const offset = idx - active;
        const abs = Math.abs(offset);
        if (abs > 2) return null;
        const tx = offset * 74;
        const tz = -abs * 90;
        const ry = offset * -34;
        const scale = Math.max(0.76, 1 - abs * 0.12);
        return (
          <button
            key={item.id}
            type="button"
            className="uv-cf-card"
            onClick={() => {
              if (offset === 0) onSelect?.(item);
              else setActive(idx);
            }}
            aria-current={offset === 0 ? "true" : undefined}
            style={{
              position: "absolute",
              width: 148,
              height: 132,
              borderRadius: "var(--fui-radius, 12px)",
              border: `1px solid ${offset === 0 ? (item.accent ?? "var(--fui-accent, #38bdf8)") : "var(--fui-border-strong, rgba(148,163,184,0.28))"}`,
              background: `linear-gradient(145deg, color-mix(in srgb, ${item.accent ?? "var(--fui-accent, #38bdf8)"} 18%, var(--fui-surface, #15181e)), var(--fui-elevated, #0f131c))`,
              color: "var(--fui-ink, #e5eaf3)",
              padding: 12,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              textAlign: "left",
              cursor: "pointer",
              zIndex: 10 - abs,
              opacity: Math.max(0.35, 1 - abs * 0.28),
              transform: `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${scale})`,
              boxShadow: offset === 0 ? "0 16px 32px -12px rgba(0,0,0,0.42)" : "none",
            }}
          >
            <span style={{ fontSize: 10, opacity: 0.72, fontFamily: "ui-monospace, monospace" }}>
              {item.subtitle}
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>{item.title}</span>
          </button>
        );
      })}
    </div>
  );
}

export default CoverflowCarousel;
