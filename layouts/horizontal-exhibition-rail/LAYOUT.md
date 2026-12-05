---
id: horizontal-exhibition-rail
name: Horizontal Exhibition Rail
tier: experimental
pattern: sticky-exhibition-rail-plus-horizontal-runway
slots: [indexHeader, exhibitionRail, runway, detailOverlay]
pairsWith: [gallery-curated-sand, cinema-noir-motion, wide-kinetic-display, horizontal-scroll-track, expanding-frame-intro, clip-reveal-media, chapter-theme-morph]
clashesWith: [retro-web-96, triage-workbench]
---

# Horizontal Exhibition Rail (`layout-horizontal-exhibition-rail`)

Gallery exhibition shell pairing a sticky index header and metadata rail with a horizontal artwork runway and a container-scoped detail overlay slot. Zero `100vh` locks and zero viewport-breaking overflow.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ indexHeader (exhibition title · room counter · menu)   │
├────────────────┬───────────────────────────────────────┤
│ exhibitionRail │ runway (horizontal artwork track)     │
│ (170–230px)    │  ┌────────┐ ┌────────┐ ┌────────┐     │
│ sticky top:12  │  │ Work 1 │ │ Work 2 │ │ Work 3 │ ... │
│                │  └────────┘ └────────┘ └────────┘     │
├────────────────┴───────────────────────────────────────┤
│ detailOverlay (optional scoped artwork plaque/detail)  │
└────────────────────────────────────────────────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `indexHeader` | `ReactNode` | No | Top exhibition title, room index, or filter strip |
| `exhibitionRail` | `ReactNode` | No | Sticky left curatorial metadata, timeline, or room navigation |
| `runway` | `ReactNode` | Yes | Horizontal gallery strip (`HorizontalScrollTrack` or snapped cards) |
| `detailOverlay` | `ReactNode` | No | Scoped curatorial detail sheet or active work plaque |
| `className` | `string` | No | Extra class appended to `.lay-exhibition-rail` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 720px` (`lay-exhibition-rail`):** 2-column exhibition split (`minmax(170px, 230px) minmax(0, 1fr)`) with sticky metadata rail.
- **`<= 720px` (`lay-exhibition-rail`):** Collapses to single-column flow (`minmax(0, 1fr)`) and resets `.lay-her-rail` to `position: static`.
- **`<= 480px` (`lay-exhibition-rail`):** Tightens outer padding and panel spacing to `10px`.

## CSS Tokens & Import
```css
@import "@/styles/layouts/horizontal-exhibition-rail.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-elevated`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<HorizontalExhibitionRail
  indexHeader={<div>EXHIBITION 04 // FORM & LIGHT</div>}
  exhibitionRail={<nav>Room A · Room B · Room C</nav>}
  runway={<HorizontalScrollTrack />}
  detailOverlay={<div>Active Plaque: Solaris Study</div>}
/>
```

## Anti-Patterns
- Never let horizontal artwork runways expand the document's `scrollWidth`; always keep `min-width: 0` and `overflow-x: auto` scoped to `.lay-her-runway`.
- Never lock the container to `100vh`—breaks embedded sandboxes and mobile viewports.
- Never hardcode gallery wall hex colors in layout CSS; override via `--lay-canvas` and `--lay-surface`.
