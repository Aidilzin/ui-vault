---
id: docs-three-column
name: Docs Three Column
tier: production
regions: [header, navTree, prose, toc]
breakpoints: [820px, 560px]
---

# Docs Three Column (`layout-docs-three-column`)

Classic 3-column technical documentation shell combining a sticky left navigation tree, readable central prose column, and sticky right Table of Contents rail. Collapses TOC below `820px` and stacks cleanly below `560px` via `@container`.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ header                                                 │
├──────────────┬──────────────────────────┬──────────────┤
│ navTree      │ prose                    │ toc          │
│ (150-210px)  │ (minmax(0, 1fr))         │ (140-190px)  │
│ sticky       │ main reading column      │ sticky       │
└──────────────┴──────────────────────────┴──────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `header` | `ReactNode` | No | Docs top bar, version selector, or search trigger |
| `navTree` | `ReactNode` | Yes | Sticky left sidebar navigation tree (`aria-label="Documentation navigation"`) |
| `prose` | `ReactNode` | Yes | Central `<main>` documentation article content |
| `toc` | `ReactNode` | No | Optional sticky right "On this page" rail (`aria-label="On this page"`) |
| `className` | `string` | No | Extra class appended to `.lay-docs-three-col` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 820px` (`lay-docs`):** Full 3-column shell (`minmax(150px, 210px) minmax(0, 1fr) minmax(140px, 190px)`), both rails sticky.
- **`<= 820px` (`lay-docs`):** 2-column split (`navTree` + `prose`); `toc` spans full width (`grid-column: 1 / -1`) and becomes `position: static`.
- **`<= 560px` (`lay-docs`):** Single-column vertical stack (`minmax(0, 1fr)`); `navTree` also resets to `position: static`.

## CSS Tokens & Import
```css
@import "@/styles/layouts/docs-three-column.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-ink`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<DocsThreeColumn
  header={<div>UI Vault Docs</div>}
  navTree={<nav>Guides</nav>}
  prose={<article><h1>Getting Started</h1></article>}
  toc={<nav>On this page</nav>}
/>
```

## Anti-Patterns
- Never render `prose` without `min-width: 0` when embedding wide `<pre>` code blocks—overflow will break the 3-column track.
- Never duplicate `<main>` landmarks if the host page already wraps `<DocsThreeColumn />` in `<main>`.
- Never hardcode light/dark background hex colors; inherit from `--lay-canvas` and `--lay-surface`.
