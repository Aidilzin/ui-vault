---
id: split-hero-feed
name: Split Hero Feed
tier: viral
regions: [pinnedHero, feedItems, footer]
breakpoints: [680px]
---

# Split Hero Feed (`layout-split-hero-feed`)

50/50 asymmetric pinned editorial or product hero column paired with an independent vertical feed column. Collapses into a single-column reading flow below `680px` via `@container`.

## Grid Anatomy

```text
┌───────────────────────────┬───────────────────────────┐
│                           │  feedItems[0]             │
│   pinnedHero              ├───────────────────────────┤
│   (sticky, top: 12px)     │  feedItems[1]             │
│                           ├───────────────────────────┤
│                           │  feedItems[2]             │
├───────────────────────────┴───────────────────────────┤
│ footer                                                │
└───────────────────────────────────────────────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `pinnedHero` | `ReactNode` | Yes | Sticky left-hand hero statement, media, or CTA panel |
| `feedItems` | `ReactNode[]` | Yes | Independent vertical stack of cards/articles rendered on the right |
| `footer` | `ReactNode` | No | Full-width colophon or pagination footer below the split |
| `className` | `string` | No | Extra class appended to `.lay-split-hero-feed` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 680px` (`lay-shf`):** Equal 2-column split (`repeat(2, minmax(0, 1fr))`) with `.lay-shf-pinned` sticking at `top: 12px`.
- **`<= 680px` (`lay-shf`):** Collapses to a single column (`minmax(0, 1fr)`) and resets `.lay-shf-pinned` to `position: static`.

## CSS Tokens & Import
```css
@import "@/styles/layouts/split-hero-feed.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<SplitHeroFeed
  pinnedHero={<h1>Release Notes</h1>}
  feedItems={[<div key="1">Entry 1</div>, <div key="2">Entry 2</div>]}
  footer={<span>Updated daily</span>}
/>
```

## Anti-Patterns
- Never apply `overflow: hidden` on an ancestor of `.lay-shf-pinned` if you expect `position: sticky` to stick; use `overflow: clip` when clipping is required.
- Never overload `pinnedHero` with tall scrollable forms that exceed the viewport height.
- Never hardcode surface or border colors inside layout CSS; drive them with `--lay-surface` and `--lay-border`.
