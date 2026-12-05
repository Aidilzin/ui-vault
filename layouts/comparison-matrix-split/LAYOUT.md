---
id: comparison-matrix-split
name: Comparison Matrix Split
tier: production
regions: [header, tierCards, rows]
breakpoints: [620px]
---

# Comparison Matrix Split (`layout-comparison-matrix-split`)

Structured tier cards above a multi-column feature comparison matrix with tabular alignment and automatic stacked mobile collapse below `620px` via `@container`.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ header                                                 │
├──────────────────┬──────────────────┬──────────────────┤
│ tierCards[0]     │ tierCards[1]     │ tierCards[2]     │
├──────────────────┴──────────────────┴──────────────────┤
│ feature label     │  val[0]  │  val[1]  │  val[2]      │
├───────────────────┼──────────┼──────────┼──────────────┤
│ feature label     │  val[0]  │  val[1]  │  val[2]      │
└───────────────────┴──────────┴──────────┴──────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `header` | `ReactNode` | No | Pricing or capability matrix heading and billing toggle |
| `tierCards` | `ReactNode[]` | Yes | 3-column summary tier cards rendered above the matrix |
| `rows` | `ComparisonRow[]` | Yes | Feature rows (`{ feature: string; values: ReactNode[] }`) |
| `className` | `string` | No | Extra class appended to `.lay-comparison-matrix` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 620px` (`lay-cmp`):** 3-column tier card grid (`repeat(3, minmax(0, 1fr))`) above a 2-part row (`1.3fr` feature label + `2fr` 3-column centered values).
- **`<= 620px` (`lay-cmp`):** Tier cards stack single-column (`minmax(0, 1fr)`), matrix rows stack feature label above left-aligned values.

## CSS Tokens & Import
```css
@import "@/styles/layouts/comparison-matrix-split.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<ComparisonMatrixSplit
  header={<h2>Plan Comparison</h2>}
  tierCards={[<div>Starter</div>, <div>Pro</div>, <div>Enterprise</div>]}
  rows={[{ feature: "SSO / SAML", values: ["—", "✓", "✓"] }]}
/>
```

## Anti-Patterns
- Never hardcode table border colors or tier highlight fills inside layout CSS; override via `--lay-surface` and `--lay-border`.
- Never pack more than 3–4 tiers into a single horizontal matrix without collapsible grouping.
- Never omit `tabular-nums` on price or quota comparison cells.
