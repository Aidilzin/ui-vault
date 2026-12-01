import React, { useEffect, useMemo, useRef, useState } from "react";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  description?: string;
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  items?: CommandItem[];
  placeholder?: string;
  open?: boolean;
  defaultOpen?: boolean;
  inline?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: CommandItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: CommandItem[] = [
  { id: "deploy-prod", label: "Deploy to Production", group: "Actions", shortcut: "⌘D", description: "Promote staging build to edge cluster" },
  { id: "toggle-theme", label: "Toggle Color Scheme", group: "Actions", shortcut: "⌘J", description: "Switch between dark and light tokens" },
  { id: "open-traces", label: "Inspect Agent Traces", group: "Navigation", shortcut: "G T", description: "Jump to live reasoning & tool-call rail" },
  { id: "open-tokens", label: "Export Design Tokens", group: "Navigation", shortcut: "G E", description: "Copy scoped CSS custom properties" },
  { id: "clear-cache", label: "Purge Edge Cache", group: "System", shortcut: "⇧⌘K", description: "Invalidate stale PoP snapshots globally" },
];

export function CommandPalette({
  items = DEFAULT_ITEMS,
  placeholder = "Type a command or search...",
  open: controlledOpen,
  defaultOpen = true,
  inline = true,
  onOpenChange,
  onSelect,
  className = "",
}: CommandPaletteProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [lastExecuted, setLastExecuted] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isOpen = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (inline) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!isOpen);
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inline, isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Array<{ item: CommandItem; flatIdx: number }>>();
    filtered.forEach((item, flatIdx) => {
      const list = map.get(item.group) ?? [];
      list.push({ item, flatIdx });
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const execute = (item: CommandItem) => {
    setLastExecuted(item.label);
    item.onSelect?.();
    onSelect?.(item);
    if (!inline) setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      execute(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) setQuery("");
      else if (!inline) setOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className={`pat-cmd-trigger ${className}`.trim()}
        onClick={() => setOpen(true)}
      >
        <span>Command Palette</span>
        <kbd>⌘K</kbd>
      </button>
    );
  }

  return (
    <div
      className={`pat-cmd-root ${inline ? "is-inline" : "is-modal"} ${className}`.trim()}
      role="dialog"
      aria-label="Command palette"
    >
      <div className="pat-cmd-header">
        <span className="pat-cmd-prompt" aria-hidden="true">⌘</span>
        <input
          ref={inputRef}
          type="text"
          className="pat-cmd-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Filter commands"
          aria-controls="pat-cmd-listbox"
          aria-activedescendant={filtered[activeIndex] ? `pat-cmd-opt-${filtered[activeIndex].id}` : undefined}
        />
        <kbd className="pat-cmd-esc">ESC</kbd>
      </div>

      <div id="pat-cmd-listbox" className="pat-cmd-list" role="listbox">
        {grouped.length === 0 ? (
          <div className="pat-cmd-empty">No commands matching &ldquo;{query}&rdquo;</div>
        ) : (
          grouped.map(([group, entries]) => (
            <div key={group} className="pat-cmd-group" role="group" aria-label={group}>
              <div className="pat-cmd-group-label">{group}</div>
              {entries.map(({ item, flatIdx }) => {
                const active = flatIdx === activeIndex;
                return (
                  <button
                    key={item.id}
                    id={`pat-cmd-opt-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className="pat-cmd-item"
                    data-active={active}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => execute(item)}
                  >
                    <span className="pat-cmd-item-main">
                      <span className="pat-cmd-item-label">{item.label}</span>
                      {item.description && (
                        <span className="pat-cmd-item-desc">{item.description}</span>
                      )}
                    </span>
                    {item.shortcut && <kbd className="pat-cmd-kbd">{item.shortcut}</kbd>}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="pat-cmd-footer">
        <span>↑↓ Navigate · ↵ Run</span>
        <span>{lastExecuted ? `Ran: ${lastExecuted}` : `${filtered.length} commands`}</span>
      </div>
    </div>
  );
}

export default CommandPalette;
