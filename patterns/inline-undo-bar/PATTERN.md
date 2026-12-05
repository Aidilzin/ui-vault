---
id: inline-undo-bar
name: Inline Undo Bar
group: resilience-and-states
tier: production
pairsWith: [motion-slate-minimal, tactile-soft, harmonic-confirm-chime, subtle-fault-thud]
clashesWith: [retro-web-96]
---

# Inline Undo Bar (`pattern-inline-undo-bar`)

Countdown-bar reversible destructive action pill with tabular countdown, `role="status"` announcements, and one-click revert.

## Keyboard & ARIA Contract
- Container announces state transitions using `role="status"` and `aria-live="polite"` so screen readers hear deletion, countdown, and undo confirmation without stealing focus.
- Primary `Undo` and `Replay` triggers are native `<button type="button">` controls navigable via `Tab` and activated with `Enter` / `Space`.
- Decorative progress tracks carry `aria-hidden="true"` and respect `prefers-reduced-motion` without jarring motion.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/inline-undo-bar.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<InlineUndoBar
  message="Archived 3 deployments"
  durationMs={6000}
  onUndo={() => restoreItems()}
  onCommit={() => finalizeArchive()}
/>
```

## Anti-Patterns
- Never set `durationMs` below `4000ms` for destructive actions—users need enough reaction time to locate and trigger `Undo`.
- Never fire irreversible server mutations before `onCommit` settles when an undo window is promised.
- Never omit `tabular-nums` on the live countdown readout (causes horizontal pill jitter).
