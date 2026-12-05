/**
 * Clean-room depth-stacked toast deck inspired by Sonner.
 * Collapsed stack fans out smoothly on hover, adapts to light & dark --fui-* tokens,
 * and supports controlled/external toast stacks or standalone demo mode.
 */
import { useState, type CSSProperties } from "react";

export interface ToastItem {
  id: string;
  title: string;
  tag: string;
  color: string;
}

export interface StackedToastDeckProps {
  /** Optional controlled list of toasts (e.g., starts empty in Labs until Deploy/Fire Toast). */
  toasts?: ToastItem[];
  onDismiss?: (id: string) => void;
  /** Hide the restore button when empty in controlled overlay mode. */
  hideEmptyRestore?: boolean;
  className?: string;
  style?: CSSProperties;
}

const INITIAL_TOASTS: ToastItem[] = [
  { id: "t1", title: "Registry validated (253 items)", tag: "OK", color: "var(--fui-signal-ok, #34d399)" },
  { id: "t2", title: "Copied CLI add command", tag: "CLI", color: "var(--fui-accent, #38bdf8)" },
  { id: "t3", title: "Pages deployment queued", tag: "CI", color: "var(--fui-signal-warn, #f59e0b)" },
];

export function StackedToastDeck({
  toasts: controlledToasts,
  onDismiss,
  hideEmptyRestore = false,
  className = "",
  style,
}: StackedToastDeckProps = {}) {
  const [internalToasts, setInternalToasts] = useState<ToastItem[]>(INITIAL_TOASTS);
  const [expanded, setExpanded] = useState(false);

  const toasts = controlledToasts ?? internalToasts;

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const dismiss = (id: string) => {
    if (controlledToasts) {
      onDismiss?.(id);
    } else {
      setInternalToasts((prev) => prev.filter((t) => t.id !== id));
    }
  };

  if (toasts.length === 0) {
    if (hideEmptyRestore) return null;
    return (
      <button
        type="button"
        onClick={() => setInternalToasts(INITIAL_TOASTS)}
        style={{
          padding: "6px 12px",
          borderRadius: 4,
          border: "1px solid color-mix(in srgb, var(--fui-accent, #38bdf8) 45%, transparent)",
          background: "color-mix(in srgb, var(--fui-accent, #38bdf8) 14%, transparent)",
          color: "var(--fui-accent, #38bdf8)",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 10,
          cursor: "pointer",
        }}
      >
        RESTORE TOAST DECK
      </button>
    );
  }

  return (
    <div
      className={className}
      data-testid="stacked-toast-deck"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 310,
        height: expanded ? Math.max(52, toasts.length * 46) : Math.max(48, 42 + (toasts.length - 1) * 10),
        transition: reduced ? "none" : "height 200ms ease",
        ...style,
      }}
    >
      {toasts.map((t, idx) => {
        const y = expanded ? idx * 44 : idx * 10;
        const scale = expanded ? 1 : 1 - idx * 0.05;
        return (
          <div
            key={t.id}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 4,
              zIndex: toasts.length - idx,
              padding: "9px 12px",
              borderRadius: "var(--fui-radius, 6px)",
              background: "var(--fui-surface, #15181e)",
              color: "var(--fui-ink, #e8ecf2)",
              border: "1px solid var(--fui-border-strong, var(--fui-border, rgba(255,255,255,0.14)))",
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              transformOrigin: "top center",
              transform: `translate3d(0, ${y}px, 0) scale(${scale.toFixed(3)})`,
              opacity: expanded ? 1 : Math.max(0.6, 1 - idx * 0.18),
              transition: reduced
                ? "none"
                : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
              <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 9, fontWeight: 700, color: t.color }}>
                [{t.tag}]
              </span>
              <span style={{ fontSize: 11, color: "var(--fui-ink, #e8ecf2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {t.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label={`Dismiss ${t.title}`}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--fui-muted, var(--fui-ink-muted, #8b94a3))",
                fontSize: 12,
                cursor: "pointer",
                padding: "0 2px",
              }}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
