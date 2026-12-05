---
id: cascader-select
name: Cascader Select
group: query-and-filtering
tier: production
pairsWith: [neo-swiss, motion-slate-minimal, ceramic-soft-tap]
clashesWith: [eight-bit-arcade]
---

# Cascader Select (`pattern-cascader-select`)

Multi-column hierarchical drill-down picker with live breadcrumb path readout and zero external popover dependencies.

## Keyboard & ARIA Contract
- Root container exposes `role="region"` with a descriptive `aria-label` and an `aria-live="polite"` breadcrumb bar announcing the active path.
- Each hierarchy column renders a `role="listbox"` containing selectable `role="option"` rows with `aria-selected` synced to the current drill-down branch.
- Standard `Tab` / `Shift+Tab` moves focus across columns and options; `Enter` or `Space` selects an option and reveals its child column when present.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/cascader-select.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<CascaderSelect
  options={[{ id: "us", label: "US-East", children: [{ id: "va", label: "Virginia" }] }]}
  onChange={(path) => console.log(path.join(" / "))}
/>
```

## Anti-Patterns
- Never nest more than 3–4 hierarchy levels without search or breadcrumb truncation—wide multi-column cascades overflow narrow viewports.
- Never hide the active path breadcrumb when a leaf node is chosen; users need immediate confirmation of the full selected hierarchy.
- Never hardcode background or highlight hex colors; override via `--pat-surface`, `--pat-elevated`, and `--pat-accent`.
