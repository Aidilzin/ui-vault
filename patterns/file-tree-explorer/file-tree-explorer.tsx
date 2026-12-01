import React, { useState } from "react";

export interface FileTreeNode {
  id: string;
  name: string;
  kind: "folder" | "file";
  meta?: string;
  children?: FileTreeNode[];
}

export interface FileTreeExplorerProps {
  nodes?: FileTreeNode[];
  onSelect?: (node: FileTreeNode) => void;
  className?: string;
}

const DEFAULT_TREE: FileTreeNode[] = [
  {
    id: "patterns",
    name: "patterns",
    kind: "folder",
    children: [
      { id: "cmd", name: "command-palette.tsx", kind: "file", meta: "4.2 KB" },
      { id: "tree", name: "file-tree-explorer.tsx", kind: "file", meta: "3.1 KB" },
    ],
  },
  {
    id: "motifs",
    name: "motifs",
    kind: "folder",
    children: [
      { id: "hud", name: "hud-corner-brackets.tsx", kind: "file", meta: "1.4 KB" },
      { id: "braille", name: "braille-spinner.tsx", kind: "file", meta: "1.1 KB" },
    ],
  },
  { id: "relations", name: "relations.json", kind: "file", meta: "v2.0.0" },
];

export function FileTreeExplorer({
  nodes = DEFAULT_TREE,
  onSelect,
  className = "",
}: FileTreeExplorerProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ patterns: true });
  const [selectedId, setSelectedId] = useState<string>("cmd");

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const renderNodes = (list: FileTreeNode[], depth: number): React.ReactNode =>
    list.map((node) => {
      const isFolder = node.kind === "folder";
      const isOpen = Boolean(expanded[node.id]);
      const isSelected = selectedId === node.id;

      const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (isFolder && e.key === "ArrowRight" && !isOpen) {
          e.preventDefault();
          toggle(node.id);
        } else if (isFolder && e.key === "ArrowLeft" && isOpen) {
          e.preventDefault();
          toggle(node.id);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (isFolder) toggle(node.id);
          setSelectedId(node.id);
          onSelect?.(node);
        }
      };

      return (
        <li
          key={node.id}
          role="treeitem"
          aria-expanded={isFolder ? isOpen : undefined}
          aria-selected={isSelected}
          className="pat-tree-li"
        >
          <button
            type="button"
            className="pat-tree-row"
            data-selected={isSelected}
            style={{ paddingLeft: `${10 + depth * 16}px` }}
            onKeyDown={onKeyDown}
            onClick={() => {
              if (isFolder) toggle(node.id);
              setSelectedId(node.id);
              onSelect?.(node);
            }}
          >
            <span className="pat-tree-caret" aria-hidden="true">
              {isFolder ? (isOpen ? "▾" : "▸") : "·"}
            </span>
            <span className="pat-tree-name">{node.name}</span>
            {node.meta && <span className="pat-tree-meta">{node.meta}</span>}
          </button>
          {isFolder && isOpen && node.children && (
            <ul role="group" className="pat-tree-group">
              {renderNodes(node.children, depth + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <div className={`pat-tree-root ${className}`.trim()}>
      <div className="pat-tree-head">WORKSPACE TREE</div>
      <ul role="tree" aria-label="File tree explorer" className="pat-tree-list">
        {renderNodes(nodes, 0)}
      </ul>
    </div>
  );
}

export default FileTreeExplorer;
