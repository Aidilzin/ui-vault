---
id: command-palette
name: Command Palette
group: navigation-and-command
tier: production
pairsWith: [command-dark, monolith-dark, fui-tactical, tactile-kbd-cap, mechanical-key-tick]
clashesWith: [retro-web-96]
---

# Command Palette (`pattern-command-palette`)

Zero-dependency `⌘K` fuzzy-filterable command menu with grouped actions, full keyboard traversal (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), and ARIA `dialog`/`listbox` semantics.

## Adaptive Tokens
- `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Keyboard Contract
- `⌘K` / `Ctrl+K`: Toggle modal mode when `inline={false}`.
- `ArrowDown` / `ArrowUp`: Move active option selection.
- `Enter`: Execute highlighted command.
- `Escape`: Clear active query or close palette.
