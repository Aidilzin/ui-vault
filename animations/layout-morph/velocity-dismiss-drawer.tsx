/**
 * Clean-room velocity drag-to-dismiss drawer inspired by Vaul.
 * Supports both standalone preview frame and controlled bottom-sheet overlay mode
 * with touch-action: none on the drag handle and adaptive --fui-* tokens.
 */
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export interface VelocityDismissDrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** When true, renders as a centered bottom-anchored sheet + backdrop scrim inside a relative container. */
  overlay?: boolean;
  title?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function VelocityDismissDrawer({
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  overlay = false,
  title = "Velocity Dismiss Sheet",
  description = "Drag handle down to dismiss (rubber-band upward).",
  children,
  className = "",
  style,
}: VelocityDismissDrawerProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const [offsetY, setOffsetY] = useState(0);
  const dragRef = useRef<{ active: boolean; startY: number; startTime: number }>({
    active: false,
    startY: 0,
    startTime: 0,
  });

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, startY: e.clientY, startTime: performance.now() };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dy = e.clientY - dragRef.current.startY;
    setOffsetY(dy < 0 ? dy * 0.2 : dy);
  };

  const onUp = () => {
    if (!dragRef.current.active) return;
    const elapsed = Math.max(1, performance.now() - dragRef.current.startTime);
    const velocity = offsetY / elapsed;
    dragRef.current.active = false;
    if (offsetY > 44 || velocity > 0.35) {
      setOpen(false);
    }
    setOffsetY(0);
  };

  const sheetSurface = (
    <div
      role="dialog"
      aria-label={title}
      data-testid="velocity-dismiss-sheet"
      style={{
        position: "absolute",
        left: overlay ? "50%" : 8,
        right: overlay ? undefined : 8,
        bottom: 0,
        width: overlay ? "min(440px, calc(100% - 24px))" : undefined,
        background: "var(--fui-surface, #15181e)",
        color: "var(--fui-ink, #e8ecf2)",
        border: "1px solid var(--fui-border-strong, var(--fui-border, rgba(255,255,255,0.18)))",
        borderBottom: "none",
        borderRadius: "12px 12px 0 0",
        padding: "8px 16px 16px",
        boxShadow: "0 -12px 32px rgba(0, 0, 0, 0.22)",
        transform: overlay
          ? open
            ? `translate3d(-50%, ${offsetY.toFixed(1)}px, 0)`
            : "translate3d(-50%, 115%, 0)"
          : open
            ? `translate3d(0, ${offsetY.toFixed(1)}px, 0)`
            : "translate3d(0, 115%, 0)",
        transition:
          dragRef.current.active || reduced
            ? "none"
            : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: open ? "auto" : "none",
        ...style,
      }}
    >
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{
          padding: "4px 0 10px",
          display: "grid",
          placeItems: "center",
          cursor: "grab",
          touchAction: "none",
        }}
      >
        <span
          style={{
            width: 38,
            height: 4,
            borderRadius: 999,
            background: "var(--fui-border-strong, rgba(148,163,184,0.45))",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--fui-ink, #e8ecf2)" }}>
          {title}
        </div>
        {overlay && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close sheet"
            style={{
              appearance: "none",
              padding: "2px 8px",
              borderRadius: 4,
              border: "1px solid var(--fui-border, rgba(148,163,184,0.28))",
              background: "var(--fui-elevated, transparent)",
              color: "var(--fui-muted, var(--fui-ink-muted, #8b94a3))",
              fontFamily: "var(--font-mono, ui-monospace, monospace)",
              fontSize: 10,
              cursor: "pointer",
            }}
          >
            Close
          </button>
        )}
      </div>
      <div
        style={{
          fontSize: 11.5,
          color: "var(--fui-muted, var(--fui-ink-muted, #8b94a3))",
          marginTop: 4,
        }}
      >
        {description}
      </div>
      {children}
    </div>
  );

  if (overlay) {
    if (!open) return null;
    return (
      <div
        className={className}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 48,
          background: "rgba(15, 23, 42, 0.28)",
          backdropFilter: "blur(2px)",
          pointerEvents: "auto",
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        {sheetSurface}
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 320,
        height: 158,
        overflow: "hidden",
        background: "var(--fui-canvas, #090a0c)",
        border: "1px solid var(--fui-border, rgba(255,255,255,0.12))",
        borderRadius: 6,
        display: "grid",
        placeItems: "center",
      }}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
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
        OPEN DRAWER SHEET
      </button>

      {sheetSurface}
    </div>
  );
}
