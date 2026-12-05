---
id: signature-ink-pad
name: Signature Ink Pad
group: capture-and-input
tier: viral
pairsWith: [archival-paper, warm-manuscript, tactile-studio-warm, harmonic-confirm-chime]
clashesWith: [phosphor-terminal]
---

# Signature Ink Pad (`pattern-signature-ink-pad`)

Pointer-captured SVG vector ink capture surface with undo stroke stack, clear action, and clean SVG markup export.

## Keyboard & ARIA Contract
- Drawing surface exposes `role="img"` with `aria-label` reflecting stroke state, plus pointer capture (`touch-action: none`) for smooth mouse, trackpad, and stylus capture.
- Toolbar buttons (`Undo`, `Clear`, `Export SVG`) are native `<button type="button">` elements reachable via `Tab` and triggered with `Enter` / `Space`.
- Disabled states prevent empty undo/export operations while keeping focus order predictable.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/signature-ink-pad.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<SignatureInkPad
  height={180}
  onExport={(svgMarkup) => saveSignature(svgMarkup)}
/>
```

## Anti-Patterns
- Never omit `touch-action: none` on the ink capture surface—mobile browsers will scroll the page mid-stroke.
- Never couple stroke color to a hardcoded black hex; inherit `--pat-ink` so dark and light themes preserve high contrast.
- Never require a signature capture without offering an accessible typed-name fallback in legal or form flows.
