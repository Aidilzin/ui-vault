---
id: inertia-scroll-frame
name: Inertia Scroll Frame
group: workspace-chrome
tier: experimental
pairsWith: [monochrome-gallery, cinema-noir-motion, gallery-curated-sand, tactile-studio-warm]
clashesWith: [retro-web-96, os-core, fui-tactical]
---

# Inertia Scroll Frame (`pattern-inertia-scroll-frame`)

Lightweight zero-dependency wheel-inertia scroll container using damped linear interpolation (`requestAnimationFrame`) while yielding immediately to touch devices, keyboard navigation, zoom gestures (`Ctrl`/`Cmd` + wheel), and `prefers-reduced-motion: reduce`.

## Keyboard & ARIA Contract
- Scroll viewport exposes `role="region"`, `aria-label="Inertia scroll viewport"`, and `tabIndex={0}` so keyboard users can focus and scroll natively with `ArrowDown`, `ArrowUp`, `PageDown`, `PageUp`, `Home`, and `End`.
- Header includes an accessible `aria-pressed` toggle allowing users to switch between damped inertia and native scrolling at any time.
- Automatically bypasses wheel interception when `prefers-reduced-motion: reduce`, `(pointer: coarse)`, or `Ctrl`/`Meta` pinch-zoom is active.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/inertia-scroll-frame.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<InertiaScrollFrame damping={0.12} height={360}>
  <article>Long-form showcase stream...</article>
</InertiaScrollFrame>
```

## Anti-Patterns
- Never hijack global `window` scroll on dense SaaS dashboards or code editors—scope wheel inertia to editorial or exhibition containers.
- Never intercept `Ctrl` / `Cmd` + wheel events (breaks browser pinch-to-zoom accessibility).
- Never ignore `prefers-reduced-motion: reduce` or coarse touch pointers.
