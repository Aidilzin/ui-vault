---
id: chapter-theme-morph
name: Chapter Theme Morph
group: resilience-and-states
tier: production
pairsWith: [gallery-curated-sand, warm-manuscript, cinema-noir-motion, monochrome-gallery, sticky-scrollytelling]
clashesWith: [retro-web-96]
---

# Chapter Theme Morph (`pattern-chapter-theme-morph`)

`IntersectionObserver`-driven chapter wrapper that smoothly interpolates scoped canvas, surface, ink, muted, border, and accent CSS custom properties as sections scroll into view—with zero global `:root` mutation.

## Keyboard & ARIA Contract
- Chapter quick-jump strip renders a `role="tablist"` with `role="tab"` controls exposing `aria-selected` for the active chapter.
- Clicking or pressing `Enter`/`Space` on any chapter tab immediately updates the active palette and scrolls the target section into view.
- `prefers-reduced-motion: reduce` disables color transition animations for instant accessible contrast switches.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/chapter-theme-morph.css";
```
Scoped variables updated on `.pat-ctm-root`: `--pat-canvas`, `--pat-surface`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-border`, `--pat-radius`.

## Usage
```tsx
<ChapterThemeMorph
  scrollContainerRef={viewportRef}
  chapters={[
    { id: "noir", label: "01 // NOIR", title: "Opening", body: "...", canvas: "#0e1015", surface: "#161a22", ink: "#eef2f8", muted: "#94a3b8", accent: "#38bdf8", border: "rgba(148,163,184,0.24)" },
  ]}
/>
```

## Anti-Patterns
- Never write chapter theme variables to `document.documentElement` (`:root`)—always scope them to the local container so surrounding app chrome stays untouched.
- Never transition between palettes that fail WCAG AA contrast (`>= 4.5:1`) for body copy.
- Never omit a `scrollContainerRef` when nesting inside a custom scrolling preview viewport.
