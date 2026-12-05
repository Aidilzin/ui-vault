---
id: scrollspy-rail
name: Scrollspy Rail
group: navigation-and-command
tier: production
pairsWith: [docs-three-column, warm-manuscript, editorial-mono, measurement-ruler]
clashesWith: [eight-bit-arcade]
---

# Scrollspy Rail (`pattern-scrollspy-rail`)

Interactive section-aware table-of-contents rail with active indicator tracking and reduced-motion-safe smooth anchor jumping.

## Keyboard & ARIA Contract
- Navigation rail uses `<nav aria-label="On this page">` semantics with interactive section buttons marking the active heading via `aria-current="location"`.
- Keyboard users can `Tab` through rail entries and press `Enter` or `Space` to jump directly to the target section.
- Respects `prefers-reduced-motion: reduce` by switching `scrollIntoView` behavior from `"smooth"` to `"auto"`.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/scrollspy-rail.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<ScrollspyRail
  sections={[
    { id: "overview", title: "Overview", body: "Architecture summary..." },
    { id: "tokens", title: "Tokens", body: "Adaptive CSS custom properties..." },
  ]}
/>
```

## Anti-Patterns
- Never confuse `ScrollspyRail` with a passive `scroll-progress-bar`; every rail item must be an interactive jump target with clear active state.
- Never force smooth scrolling when `prefers-reduced-motion: reduce` is enabled.
- Never populate a scrollspy rail with 20+ deeply nested sub-headings; cap at H2/H3 landmarks for scannability.
