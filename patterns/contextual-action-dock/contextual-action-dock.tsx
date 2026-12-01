import React, { useState } from "react";

export interface ContextualAction {
  id: string;
  label: string;
  shortcut?: string;
  tone?: "default" | "danger";
}

export interface ContextualActionDockProps {
  selectedCount?: number;
  actions?: ContextualAction[];
  onAction?: (actionId: string) => void;
  onClear?: () => void;
  className?: string;
}

const DEFAULT_ACTIONS: ContextualAction[] = [
  { id: "tag", label: "Tag", shortcut: "L" },
  { id: "export", label: "Export", shortcut: "E" },
  { id: "archive", label: "Archive", shortcut: "⌫", tone: "danger" },
];

export function ContextualActionDock({
  selectedCount: controlledCount,
  actions = DEFAULT_ACTIONS,
  onAction,
  onClear,
  className = "",
}: ContextualActionDockProps) {
  const [internalCount, setInternalCount] = useState(4);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const count = controlledCount ?? internalCount;

  const trigger = (action: ContextualAction) => {
    setLastAction(action.label);
    onAction?.(action.id);
  };

  if (count <= 0) {
    return (
      <button
        type="button"
        className={`pat-dock-restore ${className}`.trim()}
        onClick={() => setInternalCount(4)}
      >
        Select 4 Items to Preview Dock
      </button>
    );
  }

  return (
    <div className={`pat-dock-root ${className}`.trim()} role="toolbar" aria-label="Selection actions">
      <span className="pat-dock-count">
        <strong>{count}</strong> selected
      </span>
      <span className="pat-dock-sep" aria-hidden="true" />
      <div className="pat-dock-actions">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            className={`pat-dock-btn ${action.tone === "danger" ? "is-danger" : ""}`}
            onClick={() => trigger(action)}
          >
            <span>{action.label}</span>
            {action.shortcut && <kbd>{action.shortcut}</kbd>}
          </button>
        ))}
      </div>
      {lastAction && <span className="pat-dock-feedback">{lastAction} ✓</span>}
      <button
        type="button"
        className="pat-dock-clear"
        aria-label="Clear selection"
        onClick={() => {
          setInternalCount(0);
          setLastAction(null);
          onClear?.();
        }}
      >
        ×
      </button>
    </div>
  );
}

export default ContextualActionDock;
