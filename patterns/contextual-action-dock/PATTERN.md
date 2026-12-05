---
id: contextual-action-dock
name: Contextual Action Dock
group: workspace-chrome
tier: viral
pairsWith: [command-dark, liquid-glass, bento-grid, tactile-toggle-thock]
clashesWith: [retro-web-96]
---

# Contextual Action Dock (`pattern-contextual-action-dock`)

Floating bulk-selection command toolbar (`role="toolbar"`) with tabular selection count, shortcut hints, danger action tone, and clear-selection escape hatch.

## Keyboard & ARIA Contract
- Root bar exposes `role="toolbar"` with a descriptive `aria-label` reflecting the active bulk-selection context.
- Every action button and the clear-selection control are native `<button type="button">` elements reachable via `Tab` and triggered with `Enter` / `Space`.
- Decorative shortcut hint badges carry `aria-hidden="true"` so screen readers announce clean action labels without duplicate key strings.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/contextual-action-dock.css";
```
Tokens: `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`.

## Usage
```tsx
<ContextualActionDock
  selectedCount={4}
  actions={[
    { id: "archive", label: "Archive", shortcut: "E" },
    { id: "delete", label: "Delete", shortcut: "⌫", tone: "danger" },
  ]}
  onAction={(id) => runBulkAction(id)}
  onClear={() => clearSelection()}
/>
```

## Anti-Patterns
- Never render a bulk action dock when `selectedCount === 0`—hide or unmount it until at least one item is selected.
- Never place destructive actions (`tone: "danger"`) adjacent to primary safe actions without visual separation or undo recovery (`InlineUndoBar`).
- Never omit `tabular-nums` on the live selection count badge.
