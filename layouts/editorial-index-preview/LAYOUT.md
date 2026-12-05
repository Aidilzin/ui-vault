---
id: editorial-index-preview
name: Editorial Index Preview
tier: experimental
regions: [header, items, previewStage]
breakpoints: [640px]
---

# Editorial Index Preview (`layout-editorial-index-preview`)

Stark hairline typographic index rows paired with a sticky live hover-preview specimen stage. Keyboard focusable (`onFocus`, `onMouseEnter`, `onClick`) and container-queried below `640px`.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ header (bottom hairline)                               │
├───────────────────────────────────┬────────────────────┤
│ 01  Title                    Meta │                    │
│ ───────────────────────────────── │   previewStage     │
│ 02  Title [active]           Meta │   (sticky, 1fr)    │
│ ───────────────────────────────── │                    │
│ 03  Title                    Meta │                    │
└───────────────────────────────────┴────────────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `header` | `ReactNode` | No | Masthead or archive index label above the hairline rule |
| `items` | `EditorialIndexItem[]` | Yes | Array of `{ id, index, title, meta, preview: ReactNode }` |
| `className` | `string` | No | Extra class appended to `.lay-editorial-index` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 640px` (`lay-ei`):** Asymmetric 2-column split (`minmax(0, 1.35fr)` index list + `minmax(200px, 1fr)` sticky preview stage).
- **`<= 640px` (`lay-ei`):** Collapses to single-column stack (`minmax(0, 1fr)`) and resets `.lay-ei-stage` to `position: static`.

## CSS Tokens & Import
```css
@import "@/styles/layouts/editorial-index-preview.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<EditorialIndexPreview
  header={<h2>Archive 2026</h2>}
  items={[{ id: "01", index: "01", title: "Monolith", meta: "SYSTEM", preview: <div /> }]}
/>
```

## Anti-Patterns
- Never attach hover-only preview switching without `onFocus` and `onClick` handlers—keyboard and touch users must be able to inspect every item.
- Never replace hairline row separators with heavy drop shadows; the aesthetic depends on crisp 1px structural rules.
- Never omit `tabular-nums` on index numbers and metadata dates.
