---
id: kanban-swimlanes
name: Kanban Swimlanes
tier: production
regions: [header, lanes]
breakpoints: [640px]
---

# Kanban Swimlanes (`layout-kanban-swimlanes`)

Multi-column horizontal workflow and pipeline swimlane board with tabular item counters and `@container` vertical stacking below `640px`.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ header                                                 │
├──────────────────┬──────────────────┬──────────────────┤
│ lane[0] (count)  │ lane[1] (count)  │ lane[2] (count)  │
│  ┌────────────┐  │  ┌────────────┐  │  ┌────────────┐  │
│  │ card       │  │  │ card       │  │  │ card       │  │
│  └────────────┘  │  └────────────┘  │  └────────────┘  │
└──────────────────┴──────────────────┴──────────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `header` | `ReactNode` | No | Top board toolbar, sprint title, or filter bar |
| `lanes` | `KanbanLane[]` | Yes | Columns with `{ id, title, count?, cards: ReactNode[] }` |
| `className` | `string` | No | Extra class appended to `.lay-kanban-swimlanes` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 640px` (`lay-kanban`):** 3-column equal-width board (`repeat(3, minmax(0, 1fr))`) with top-aligned lanes.
- **`<= 640px` (`lay-kanban`):** Collapses into a single-column vertical stack (`minmax(0, 1fr)`) so cards never clip horizontally.

## CSS Tokens & Import
```css
@import "@/styles/layouts/kanban-swimlanes.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-elevated`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<KanbanSwimlanes
  header={<div>Sprint 14</div>}
  lanes={[{ id: "todo", title: "Queued", cards: [<div>Task A</div>] }]}
/>
```

## Anti-Patterns
- Never hardcode hex palette colors inside layout CSS; drive lane and card elevation via `--lay-surface`, `--lay-elevated`, and `--lay-border`.
- Never force horizontal scrollbars on narrow containers when `@container` can stack lanes cleanly.
- Never omit `tabular-nums` on lane item counters.
