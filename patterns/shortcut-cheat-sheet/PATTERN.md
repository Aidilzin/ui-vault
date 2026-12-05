---
id: shortcut-cheat-sheet
name: Shortcut Cheat Sheet
group: navigation-and-command
tier: production
pairsWith: [code-forge, command-dark, tactile-kbd-cap, mechanical-key-tick]
clashesWith: [pastel-playful]
---

# Shortcut Cheat Sheet (`pattern-shortcut-cheat-sheet`)

Categorized `?` keyboard shortcut reference matrix with live key-press highlighting and Escape dismissal.

## Keyboard & ARIA Contract
- Renders a `role="dialog"` overlay with `aria-label="Keyboard shortcuts"` when `inline={false}` (or an embedded reference card when `inline={true}`).
- `?`: Toggles the cheat sheet open/closed in modal mode (ignoring keystrokes inside `<input>` or `<textarea>`).
- `Escape`: Dismisses the open dialog cleanly and calls `onOpenChange(false)`.
- Pressing any documented key highlights matching shortcut rows live for immediate visual feedback.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/shortcut-cheat-sheet.css";
```
Tokens: `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<ShortcutCheatSheet
  inline={false}
  shortcuts={[
    { group: "Navigation", keys: ["G", "I"], label: "Go to Inbox" },
    { group: "Actions", keys: ["⌘", "K"], label: "Open Command Palette" },
  ]}
/>
```

## Anti-Patterns
- Never hijack `?` while the user is typing in an `<input>`, `<textarea>`, or `contentEditable` element.
- Never list undocumented or broken keybindings—generate the `shortcuts` array from the same command map that binds your hotkeys.
- Never hardcode keycap borders or dark modal fills; drive them via `--pat-elevated`, `--pat-border`, and `--pat-ink`.
