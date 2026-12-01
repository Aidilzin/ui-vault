import React, { useState } from "react";

export interface TerminalTab {
  id: string;
  label: string;
  command: string;
}

export interface CopyableTerminalProps {
  tabs?: TerminalTab[];
  title?: string;
  onCopy?: (command: string) => void;
  className?: string;
}

const DEFAULT_TABS: TerminalTab[] = [
  { id: "npm", label: "npm", command: "npx shadcn@latest add Aidilzin/ui-vault/pattern-command-palette" },
  { id: "pnpm", label: "pnpm", command: "pnpm dlx shadcn@latest add Aidilzin/ui-vault/pattern-command-palette" },
  { id: "bun", label: "bun", command: "bunx --bun shadcn@latest add Aidilzin/ui-vault/pattern-command-palette" },
];

export function CopyableTerminal({
  tabs = DEFAULT_TABS,
  title = "install.sh",
  onCopy,
  className = "",
}: CopyableTerminalProps) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "npm");
  const [copied, setCopied] = useState(false);

  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];

  const handleCopy = () => {
    if (!active) return;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(active.command).catch(() => {});
    }
    onCopy?.(active.command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={`pat-term-root ${className}`.trim()}>
      <div className="pat-term-bar">
        <div className="pat-term-tabs" role="tablist" aria-label="Package manager">
          {tabs.map((tab) => {
            const selected = tab.id === active?.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className="pat-term-tab"
                data-active={selected}
                onClick={() => setActiveId(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="pat-term-title">{title}</span>
        <button
          type="button"
          className="pat-term-copy"
          onClick={handleCopy}
          aria-live="polite"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <pre className="pat-term-code">
        <code>
          <span className="pat-term-dollar" aria-hidden="true">$ </span>
          {active?.command}
        </code>
      </pre>
    </div>
  );
}

export default CopyableTerminal;
