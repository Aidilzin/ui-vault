import React, { useRef, useState } from "react";

export interface ResizableSplitPaneProps {
  left?: React.ReactNode;
  right?: React.ReactNode;
  defaultRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  className?: string;
}

export function ResizableSplitPane({
  left,
  right,
  defaultRatio = 42,
  minRatio = 22,
  maxRatio = 78,
  className = "",
}: ResizableSplitPaneProps) {
  const [ratio, setRatio] = useState(defaultRatio);
  const [dragging, setDragging] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const clamp = (v: number) => Math.min(maxRatio, Math.max(minRatio, Math.round(v)));

  const updateFromClientX = (clientX: number) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    setRatio(clamp(((clientX - rect.left) / rect.width) * 100));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setRatio((r) => clamp(r - 4));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setRatio((r) => clamp(r + 4));
    } else if (e.key === "Home") {
      e.preventDefault();
      setRatio(minRatio);
    } else if (e.key === "End") {
      e.preventDefault();
      setRatio(maxRatio);
    } else if (e.key === "Enter") {
      e.preventDefault();
      setRatio(50);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`pat-split-root ${className}`.trim()}
      data-dragging={dragging}
    >
      <div className="pat-split-pane" style={{ width: `${ratio}%` }}>
        {left ?? (
          <div className="pat-split-demo-pane">
            <span className="pat-split-label">EXPLORER · {ratio}%</span>
            <p className="pat-split-copy">Drag divider or focus &amp; press ← / → keys.</p>
          </div>
        )}
      </div>

      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Resize panes"
        aria-valuemin={minRatio}
        aria-valuemax={maxRatio}
        aria-valuenow={ratio}
        className="pat-split-handle"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={() => setRatio(50)}
        onKeyDown={onKeyDown}
      >
        <span className="pat-split-grip" aria-hidden="true" />
      </div>

      <div className="pat-split-pane" style={{ width: `${100 - ratio}%` }}>
        {right ?? (
          <div className="pat-split-demo-pane">
            <span className="pat-split-label">INSPECTOR · {100 - ratio}%</span>
            <p className="pat-split-copy">Double-click divider or press Enter to snap 50/50.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResizableSplitPane;
