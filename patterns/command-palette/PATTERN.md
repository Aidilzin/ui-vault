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

## Keyboard & ARIA Contract
- `⌘K` / `Ctrl+K`: Toggle modal mode (`role="dialog"`) when `inline={false}`.
- `ArrowDown` / `ArrowUp`: Move active option selection across grouped `role="listbox"` / `role="option"` items.
- `Enter`: Execute highlighted command and invoke `onSelect`.
- `Escape`: Clear active query or close the palette.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/command-palette.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<CommandPalette
  inline={false}
  items={[{ id: "deploy", label: "Deploy to Edge", group: "Actions", shortcut: "⌘D" }]}
  onSelect={(item) => executeCommand(item.id)}
/>
```

## Anti-Patterns
- Never trap `⌘K` without providing an obvious `Escape` dismissal and close button for pointer users.
- Never omit empty-search feedback when fuzzy filtering returns zero matches.
- Never hardcode dark modal backgrounds; drive elevation via `--pat-surface`, `--pat-elevated`, and `--pat-border`.
