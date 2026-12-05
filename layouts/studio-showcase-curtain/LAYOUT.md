---
id: studio-showcase-curtain
name: Studio Showcase Curtain
tier: viral
pattern: corner-header-hero-index-curtain-footer
slots: [cornerHeader, heroStage, projectIndex, showcaseGrid, curtainFooter]
pairsWith: [cinema-noir-motion, monochrome-gallery, kinetic-studio-white, editorial-didone, curtain-wipe-transition, sticky-curtain-footer, fullscreen-editorial-menu]
clashesWith: [floating-os-desktop, retro-web-96]
---

# Studio Showcase Curtain (`layout-studio-showcase-curtain`)

Media-first creative studio shell pairing a minimal corner-pinned header, monumental hero stage, editorial project index + showcase grid split, and a curtain-reveal bottom footer slot.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ cornerHeader (brand left · menu / route pill right)    │
├────────────────────────────────────────────────────────┤
│ heroStage (monumental media + kinetic display title)   │
├──────────────────────┬─────────────────────────────────┤
│ projectIndex         │ showcaseGrid                    │
│ (sticky, 0.9fr)      │ (media cards / case studies)    │
├──────────────────────┴─────────────────────────────────┤
│ curtainFooter (sticky z-index: 1 reveal underneath)    │
└────────────────────────────────────────────────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `cornerHeader` | `ReactNode` | No | Minimal top studio bar hosting wordmark and `MENU` trigger |
| `heroStage` | `ReactNode` | Yes | Monumental opening reel, headline, and route showcase |
| `projectIndex` | `ReactNode` | No | Sticky left editorial index or `CursorMediaList` |
| `showcaseGrid` | `ReactNode` | No | Right-hand case-study media cards or detail hero |
| `curtainFooter` | `ReactNode` | No | Monumental bottom footer tucked beneath `.lay-ssc-surface` |
| `className` | `string` | No | Extra class appended to `.lay-studio-curtain` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 760px` (`lay-studio-curtain`):** Asymmetric 2-column body (`minmax(210px, 0.9fr) minmax(0, 1.4fr)`) with sticky `projectIndex`.
- **`<= 760px` (`lay-studio-curtain`):** Collapses to single-column stack (`minmax(0, 1fr)`) and resets `projectIndex` to `position: static`.
- **`<= 480px` (`lay-studio-curtain`):** Tightens outer padding and gaps to `10px` and card padding to `12px`.

## CSS Tokens & Import
```css
@import "@/styles/layouts/studio-showcase-curtain.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-elevated`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<StudioShowcaseCurtain
  cornerHeader={<nav>KINETIK · MENU</nav>}
  heroStage={<h1>Spatial Design Practice</h1>}
  projectIndex={<div>01–04 Index</div>}
  showcaseGrid={<div>Case Studies</div>}
  curtainFooter={<div>Start a Commission →</div>}
/>
```

## Anti-Patterns
- Never lock `.lay-studio-curtain` to `100vh`—it breaks embedded previews and prevents the curtain footer reveal from scrolling naturally.
- Never hardcode dark hex backgrounds inside layout CSS; always inherit `--lay-canvas` and `--lay-surface`.
- Never forget `prefers-reduced-motion` fallback resetting sticky curtain footers to static flow.
