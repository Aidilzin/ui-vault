---
id: hard-state-surface
name: Hard State Surface
group: resilience-and-states
tier: production
pairsWith: [monolith-dark, telemetry-fault, empty-glyph-frame, subtle-fault-thud]
clashesWith: [acid-y2k]
---

# Hard State Surface (`pattern-hard-state-surface`)

Coordinated state-machine container handling `loading` (skeleton shimmer), `empty`, `error` (with retry recovery), and hydrated `ready` views with `aria-live` announcements.

## Keyboard & ARIA Contract
- State container uses `role="region"` with `aria-live="polite"` and toggles `aria-busy="true"` while in `loading` mode.
- Error recovery view uses `role="alert"` with a focusable `Retry` `<button type="button">` wired to `onRetry`.
- When `allowSwitch` is enabled (for design-system sandboxes), the mode bar renders a `role="tablist"` with `role="tab"` and `aria-selected` states.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/hard-state-surface.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<HardStateSurface
  mode={queryState}
  allowSwitch={false}
  onRetry={() => refetch()}
>
  <DataPanel />
</HardStateSurface>
```

## Anti-Patterns
- Never leave `allowSwitch={true}` in production application views—it is strictly for interactive previews and Storybook/Playground demos.
- Never show an error state without a clear recovery action (`onRetry` or support link).
- Never animate skeleton shimmer aggressively when `prefers-reduced-motion: reduce` is active.
