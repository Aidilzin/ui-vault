import type { CSSProperties, ReactNode, RefObject } from "react";

export interface StickyCurtainFooterProps {
  /** Primary document content gliding above the unveiled footer surface. */
  content?: ReactNode;
  /** Monumental footer revealed underneath as the reader reaches the bottom. */
  footer?: ReactNode;
  /** Optional scroll container reference (retained for API parity with scroll primitives). */
  scrollContainerRef?: RefObject<HTMLElement | null>;
  /** Disables sticky tucking and renders a standard bottom footer when true. */
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Clean-room monumental pinned footer tucked beneath the document surface (z-index: 1)
 * that unveils smoothly as the foreground canvas (z-index: 2) scrolls past the end.
 */
export function StickyCurtainFooter({
  content,
  footer,
  reducedMotion = false,
  className = "",
  style,
}: StickyCurtainFooterProps) {
  const prefersReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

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
      {content && (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            background: "var(--flow-bg, var(--fui-canvas, #0f1115))",
            boxShadow: prefersReduced ? "none" : "0 18px 42px rgba(0, 0, 0, 0.22)",
          }}
        >
          {content}
        </div>
      )}

      <footer
        style={{
          position: prefersReduced ? "relative" : "sticky",
          bottom: prefersReduced ? undefined : 0,
          zIndex: 1,
          padding: "24px 20px",
          background: "var(--flow-surface, var(--fui-elevated, #15181e))",
          borderTop: "1px solid var(--flow-border, var(--fui-border, rgba(148,163,184,0.22)))",
        }}
      >
        {footer ?? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div
              style={{
                fontFamily: "var(--font-mono, ui-monospace, monospace)",
                fontSize: 10,
                letterSpacing: "0.14em",
                color: "var(--flow-accent, var(--fui-accent, #38bdf8))",
              }}
            >
              NEXT CHAPTER // STUDIO COLOPHON
            </div>
            <div
              style={{
                fontSize: "clamp(1.35rem, 3vw, 2.25rem)",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
              }}
            >
              Start a Commission →
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}

export default StickyCurtainFooter;
