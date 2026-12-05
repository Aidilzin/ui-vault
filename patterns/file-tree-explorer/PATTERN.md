---
id: file-tree-explorer
name: File Tree Explorer
group: navigation-and-command
tier: production
pairsWith: [code-forge, split-ai-ide, editorial-mono, tactile-toggle-thock]
clashesWith: [acid-y2k]
---

# File Tree Explorer (`pattern-file-tree-explorer`)

Hierarchical ARIA `tree` / `treeitem` explorer with keyboard Left/Right expand-collapse, Enter/Space selection, and file metadata badges.

## Keyboard & ARIA Contract
- Implements WAI-ARIA Tree View semantics: root `role="tree"` (`aria-label`), branch/leaf rows `role="treeitem"` with `aria-selected` and `aria-expanded` on directories, and nested children inside `role="group"`.
- `ArrowRight`: Expands a collapsed folder.
- `ArrowLeft`: Collapses an expanded folder.
- `Enter` / `Space`: Selects a file or toggles folder expansion.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/file-tree-explorer.css";
```
Tokens: `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<FileTreeExplorer
  nodes={[{ id: "src", name: "src", type: "folder", children: [{ id: "app", name: "App.tsx", type: "file" }] }]}
  onSelect={(node) => openFile(node.id)}
/>
```

## Anti-Patterns
- Never render clickable `<div>` rows without `role="treeitem"` and keyboard handlers—screen readers lose hierarchy depth.
- Never omit indentation guides or folder state indicators when nesting 3+ levels deep.
- Never hardcode monospace dark-IDE colors; inherit surface and selection highlight from `--pat-surface`, `--pat-elevated`, and `--pat-accent`.
