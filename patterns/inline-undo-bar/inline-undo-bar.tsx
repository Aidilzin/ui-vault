import React, { useEffect, useState } from "react";

export interface InlineUndoBarProps {
  message?: string;
  durationMs?: number;
  onUndo?: () => void;
  onCommit?: () => void;
  className?: string;
}

export function InlineUndoBar({
  message = "Archived 3 stale snapshots",
  durationMs = 5000,
  onUndo,
  onCommit,
  className = "",
}: InlineUndoBarProps) {
  const [status, setStatus] = useState<"pending" | "undone" | "committed">("pending");
  const [remainingMs, setRemainingMs] = useState(durationMs);

  useEffect(() => {
    if (status !== "pending") return;
    const started = performance.now();
    const id = window.setInterval(() => {
      const elapsed = performance.now() - started;
      const next = Math.max(0, durationMs - elapsed);
      setRemainingMs(next);
      if (next === 0) {
        window.clearInterval(id);
        setStatus("committed");
        onCommit?.();
      }
    }, 80);
    return () => window.clearInterval(id);
  }, [status, durationMs, onCommit]);

  const pct = Math.max(0, Math.min(100, (remainingMs / durationMs) * 100));

  const restart = () => {
    setRemainingMs(durationMs);
    setStatus("pending");
  };

  return (
    <div className={`pat-undo-root ${className}`.trim()} role="status" aria-live="polite">
      <div className="pat-undo-row">
        <span className="pat-undo-dot" data-status={status} aria-hidden="true" />
        <span className="pat-undo-msg">
          {status === "pending"
            ? message
            : status === "undone"
              ? "Action reverted cleanly"
              : "Changes permanently committed"}
        </span>
        {status === "pending" ? (
          <button
            type="button"
            className="pat-undo-btn"
            onClick={() => {
              setStatus("undone");
              onUndo?.();
            }}
          >
            Undo ({Math.ceil(remainingMs / 1000)}s)
          </button>
        ) : (
          <button type="button" className="pat-undo-btn" onClick={restart}>
            Replay
          </button>
        )}
      </div>
      <div className="pat-undo-track" aria-hidden="true">
        <div
          className="pat-undo-fill"
          style={{ width: status === "pending" ? `${pct}%` : "0%" }}
        />
      </div>
    </div>
  );
}

export default InlineUndoBar;
