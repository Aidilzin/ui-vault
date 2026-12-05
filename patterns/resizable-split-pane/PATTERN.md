---
id: resizable-split-pane
name: Resizable Split Pane
group: workspace-chrome
tier: production
pairsWith: [split-ai-ide, code-forge, industrial-hardware, measurement-ruler]
clashesWith: [risograph-print]
---

# Resizable Split Pane (`pattern-resizable-split-pane`)

Pointer- and keyboard-adjustable dual-pane divider with min/max clamping, 50/50 snap (`Enter` or double-click), and ARIA `separator` semantics.

## Keyboard & ARIA Contract
- Divider handle renders `role="separator"` with `aria-orientation="vertical"`, `aria-label`, `aria-valuemin`, `aria-valuemax`, and live `aria-valuenow` percentage.
- `ArrowLeft` / `ArrowRight`: Nudge split ratio by 5% within `[minRatio, maxRatio]`.
- `Home` / `End`: Jump immediately to `minRatio` or `maxRatio`.
- `Enter` (or pointer double-click): Snap divider back to `50% / 50%`.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/resizable-split-pane.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<ResizableSplitPane
  defaultRatio={42}
  minRatio={24}
  maxRatio={76}
  left={<div>Explorer</div>}
  right={<div>Diff Preview</div>}
/>
```

## Anti-Patterns
- Never ship a pointer-only drag handle without keyboard `ArrowLeft`/`ArrowRight` and `role="separator"` support.
- Never allow `minRatio` to drop to `0` without an explicit collapse/reopen toggle—panes become unreachable.
- Never omit `min-width: 0` on child panes; wide code blocks will fight the grid split ratio.
