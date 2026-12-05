---
id: faceted-filter-bar
name: Faceted Filter Bar
group: query-and-filtering
tier: production
pairsWith: [neo-swiss, monolith-dark, triage-workbench, ceramic-soft-tap]
clashesWith: [avant-poster]
---

# Faceted Filter Bar (`pattern-faceted-filter-bar`)

Composable attribute/operator/value filter chip bar adapted from ReUI's custom filter pattern — zero data-table bloat, instant operator toggling, value cycling, and rule builder.

## Keyboard & ARIA Contract
- Root container exposes `role="region"` with `aria-label="Faceted filters"`, and each active filter pill groups its attribute, operator, value, and remove controls inside `role="group"`.
- The `+ Filter` rule picker button exposes `aria-expanded` reflecting popover visibility.
- Every operator toggle (`is` / `is not`), value cycler, and chip dismiss button is a native `<button type="button">` reachable via `Tab` and activated with `Enter` / `Space`.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/faceted-filter-bar.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<FacetedFilterBar
  fields={[
    { id: "status", label: "Status", options: ["healthy", "degraded", "fault"] },
    { id: "region", label: "Region", options: ["us-east", "eu-west", "ap-sg"] },
  ]}
  onChange={(facets) => applyQueryFilters(facets)}
/>
```

## Anti-Patterns
- Never bundle a heavy third-party data-table dependency just to render structured query chips.
- Never hide the active operator (`is` vs. `is not`)—inverted filters must remain visually distinct at a glance.
- Never hardcode chip backgrounds or focus rings; inherit from `--pat-surface`, `--pat-elevated`, and `--pat-accent`.
