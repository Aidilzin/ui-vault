---
id: cinema-media-stage
name: Cinema Media Stage
tier: viral
regions: [topBar, stage, utilityDock, captionRail]
breakpoints: [520px]
---

# Cinema Media Stage (`layout-cinema-media-stage`)

Widescreen visual showcase stage with a container-scoped floating bottom utility pill bar and compact caption rail. Zero `position: fixed` viewport traps.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ topBar                                                 │
├────────────────────────────────────────────────────────┤
│                                                        │
│                    stage (flex: 1)                     │
│                                                        │
│              ┌──────────────────────────┐              │
│              │   utilityDock (pill)     │              │
│              └──────────────────────────┘              │
├────────────────────────────────────────────────────────┤
│ captionRail                                            │
└────────────────────────────────────────────────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `topBar` | `ReactNode` | No | Compact metadata bar, media title, or aspect-ratio badge |
| `stage` | `ReactNode` | Yes | Centered widescreen media, canvas, or interactive showcase |
| `utilityDock` | `ReactNode` | No | Container-scoped pill toolbar anchored at bottom of viewport |
| `captionRail` | `ReactNode` | No | Footer caption, credits, or frame telemetry strip |
| `className` | `string` | No | Extra class appended to `.lay-cinema-stage` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 520px` (`lay-cinema`):** Full `18px` stage viewport padding with centered inline-flex utility pill dock.
- **`<= 520px` (`lay-cinema`):** Tightens viewport padding to `12px` while wrapping dock controls cleanly inside the container.

## CSS Tokens & Import
```css
@import "@/styles/layouts/cinema-media-stage.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-elevated`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-strong`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<CinemaMediaStage
  topBar={<span>REEL 04 // 2.39:1</span>}
  stage={<video muted playsInline />}
  utilityDock={<button type="button">Play</button>}
  captionRail={<span>Color Grade: Kodak 2383</span>}
/>
```

## Anti-Patterns
- Never use `position: fixed` for the utility dock—it breaks embedded preview frames and modal stages.
- Never place dense multi-paragraph prose inside `captionRail`; keep it to single-line metadata or controls.
- Never hardcode dark backdrop hex values in layout CSS; rely on `--lay-canvas` and `--lay-surface`.
