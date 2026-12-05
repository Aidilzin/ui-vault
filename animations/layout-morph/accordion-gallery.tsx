/**
 * Adapted from @000h-cojeev (`https://cojeev.com/ui/r/accordion-gallery.json`).
 * License: MIT.
 * Zero-dependency horizontal flex-ratio expanding strip where active panel widens smoothly.
 */
import { useState } from "react";

export interface AccordionGalleryItem {
  id: string;
  title: string;
  subtitle: string;
  bg?: string;
  accent?: string;
}

export interface AccordionGalleryProps {
  items?: AccordionGalleryItem[];
  onSelect?: (item: AccordionGalleryItem) => void;
}

const PANELS: AccordionGalleryItem[] = [
  { id: "01", title: "PRECISION", subtitle: "1px hairlines", accent: "var(--fui-accent-text, var(--fui-accent, #38bdf8))" },
  { id: "02", title: "CERAMIC", subtitle: "Soft halo orbs", accent: "var(--fui-accent-text, var(--fui-accent, #f59e0b))" },
  { id: "03", title: "EDITORIAL", subtitle: "Pure wordmark", accent: "var(--fui-accent-text, var(--fui-accent, #34d399))" },
  { id: "04", title: "ARCADE", subtitle: "8-bit pixels", accent: "var(--fui-accent-text, var(--fui-accent, #f43f5e))" },
];

export function AccordionGallery({ items = PANELS, onSelect }: AccordionGalleryProps = {}) {
  const [active, setActive] = useState(0);

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div style={{ display: "flex", gap: 8, width: "100%", height: 152 }}>
      {items.map((panel, idx) => {
        const isOpen = idx === active;
        const accentColor = panel.accent ?? "var(--fui-accent-text, var(--fui-accent, #38bdf8))";
        return (
          <button
            key={panel.id}
            type="button"
            onMouseEnter={() => setActive(idx)}
            onClick={() => {
              if (isOpen) onSelect?.(panel);
              else setActive(idx);
            }}
            style={{
              flex: isOpen ? 3.2 : 1,
              minWidth: 0,
              padding: "12px 10px",
              borderRadius: "var(--fui-radius, 4px)",
              border: `1px solid ${isOpen ? accentColor : "var(--fui-border, rgba(255,255,255,0.12))"}`,
              background: panel.bg ?? (isOpen ? "var(--fui-surface, #15181e)" : "var(--fui-elevated, #11141a)"),
              color: "var(--fui-ink, #e8ecf2)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              textAlign: "left",
              overflow: "hidden",
              cursor: "pointer",
              transition: reduced ? "none" : "flex 280ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease",
            }}
          >
            <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 10, color: accentColor, fontWeight: 600 }}>
              {panel.id}
            </span>
            <div style={{ whiteSpace: "nowrap", overflow: "hidden" }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{panel.title}</div>
              {isOpen && <div style={{ fontSize: 10.5, color: "var(--fui-muted, var(--fui-ink-muted, #8b94a3))", marginTop: 2 }}>{panel.subtitle}</div>}
            </div>
          </button>
        );
      })}
    </div>
  );
}
