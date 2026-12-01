import React, { useEffect, useState } from "react";

export interface ShortcutEntry {
  keys: string[];
  label: string;
  category: string;
}

export interface ShortcutCheatSheetProps {
  shortcuts?: ShortcutEntry[];
  open?: boolean;
  defaultOpen?: boolean;
  inline?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const DEFAULT_SHORTCUTS: ShortcutEntry[] = [
  { keys: ["⌘", "K"], label: "Open Command Palette", category: "Global" },
  { keys: ["?"], label: "Toggle Shortcut Sheet", category: "Global" },
  { keys: ["/"], label: "Focus Search Filter", category: "Global" },
  { keys: ["G", "L"], label: "Jump to Labs Studio", category: "Navigation" },
  { keys: ["G", "R"], label: "Jump to Relations Graph", category: "Navigation" },
  { keys: ["⌘", "Z"], label: "Undo Destructive Action", category: "Editing" },
];

export function ShortcutCheatSheet({
  shortcuts = DEFAULT_SHORTCUTS,
  open: controlledOpen,
  defaultOpen = true,
  inline = true,
  onOpenChange,
  className = "",
}: ShortcutCheatSheetProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const isOpen = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      setPressedKey(e.key.toUpperCase());
      if (!inline && e.key === "?" && !typing) {
        e.preventDefault();
        setOpen(!isOpen);
      } else if (!inline && e.key === "Escape" && isOpen) {
        setOpen(false);
      }
    };
    const onKeyUp = () => setPressedKey(null);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [inline, isOpen]);

  const categories = Array.from(new Set(shortcuts.map((s) => s.category)));

  if (!isOpen) {
    return (
      <button
        type="button"
        className={`pat-kbd-trigger ${className}`.trim()}
        onClick={() => setOpen(true)}
      >
        Shortcuts <kbd>?</kbd>
      </button>
    );
  }

  return (
    <section
      className={`pat-kbd-root ${className}`.trim()}
      role="dialog"
      aria-label="Keyboard shortcuts"
    >
      <header className="pat-kbd-head">
        <div>
          <h4 className="pat-kbd-title">Keyboard Shortcuts</h4>
          <span className="pat-kbd-sub">
            {pressedKey ? `Active key: ${pressedKey}` : "Press any chord to highlight"}
          </span>
        </div>
        {!inline && (
          <button
            type="button"
            className="pat-kbd-close"
            onClick={() => setOpen(false)}
            aria-label="Close shortcuts"
          >
            ×
          </button>
        )}
      </header>

      <div className="pat-kbd-grid">
        {categories.map((cat) => (
          <div key={cat} className="pat-kbd-cat">
            <div className="pat-kbd-cat-label">{cat}</div>
            <ul className="pat-kbd-list">
              {shortcuts
                .filter((s) => s.category === cat)
                .map((entry) => {
                  const isHighlighted =
                    pressedKey !== null &&
                    entry.keys.some((k) => k.toUpperCase() === pressedKey);
                  return (
                    <li
                      key={`${cat}-${entry.label}`}
                      className="pat-kbd-row"
                      data-active={isHighlighted}
                    >
                      <span>{entry.label}</span>
                      <span className="pat-kbd-chord">
                        {entry.keys.map((k, idx) => (
                          <kbd key={`${entry.label}-${idx}`} className="pat-kbd-key">
                            {k}
                          </kbd>
                        ))}
                      </span>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ShortcutCheatSheet;
