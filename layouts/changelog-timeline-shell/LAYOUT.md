---
id: changelog-timeline-shell
name: Changelog Timeline Shell
tier: production
pattern: sticky-version-rail-plus-release-cards
slots: [header, rail, entries]
pairsWith: [editorial-mono, monolith-dark, code-forge, copyable-terminal, scrollspy-rail]
clashesWith: [floating-os-desktop]
---

# Changelog Timeline Shell (`layout-changelog-timeline-shell`)

Container-query (`@container`) two-column release-notes layout pairing a sticky left version/date rail with structured diff & changelog cards. Collapses cleanly into a top version header below `640px` and tightens spacing below `480px`.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ header                                                 │
├─────────────────┬──────────────────────────────────────┤
│ rail (180px)    │ entries[0]                           │
│ sticky top:12px ├──────────────────────────────────────┤
│ version & dates │ entries[1]                           │
│                 ├──────────────────────────────────────┤
│                 │ entries[2]                           │
└─────────────────┴──────────────────────────────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `header` | `ReactNode` | No | Top release feed heading, filter pills, or RSS/subscribe action |
| `rail` | `ReactNode` | No | Sticky `180px` left rail for version tags, dates, or `ScrollspyRail` |
| `entries` | `ReactNode` | No | Vertical stack of release note cards, diffs, and media embeds |
| `className` | `string` | No | Extra class appended to `.lay-changelog-timeline-shell` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 640px` (`lay-changelog`):** 2-column grid (`180px minmax(0, 1fr)`) with sticky version rail (`top: 12px`).
- **`<= 640px` (`lay-changelog`):** Collapses to single-column stack (`minmax(0, 1fr)`) and resets `.lay-ctl-rail` to `position: static`.
- **`<= 480px` (`lay-changelog`):** Tightens outer padding and grid gaps to `10px` for compact mobile embeds.

## CSS Tokens & Import
```css
@import "@/styles/layouts/changelog-timeline-shell.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-ink`, `--lay-muted`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<ChangelogTimelineShell
  header={<h1>Changelog</h1>}
  rail={<nav>v2.4 · v2.3 · v2.2</nav>}
  entries={<article><h2>v2.4.0</h2><p>Container-query timeline shell.</p></article>}
/>
```

## Anti-Patterns
- Never hardcode hex or rgba borders in layout CSS; inherit via `--lay-border`, `--lay-border-width`, and `--lay-surface`.
- Never place long prose descriptions inside `rail`; keep it to compact version badges, dates, or anchor links.
- Never omit `min-width: 0` on `.lay-ctl-entries` when rendering code diffs or `CopyableTerminal` blocks.
