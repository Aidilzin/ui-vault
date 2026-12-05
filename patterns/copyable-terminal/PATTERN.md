---
id: copyable-terminal
name: Copyable Terminal
group: workspace-chrome
tier: production
pairsWith: [code-forge, phosphor-terminal, monolith-dark, mechanical-key-tick, status-beacon-pill]
clashesWith: [pastel-playful]
---

# Copyable Terminal (`pattern-copyable-terminal`)

Multi-package-manager tabbed CLI snippet box (`npm` / `pnpm` / `bun`) with ARIA `tablist` navigation and instant clipboard feedback.

## Keyboard & ARIA Contract
- Package-manager switcher uses `role="tablist"` with `role="tab"` buttons exposing `aria-selected` for the active runner.
- Copy button provides `aria-live="polite"` feedback (`Copied` confirmation) and is keyboard-activatable with `Enter` / `Space`.
- Decorative prompt prefixes (`$`) are marked `aria-hidden="true"` so screen readers and manual text selection copy only the runnable command.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/copyable-terminal.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<CopyableTerminal
  title="Install primitive"
  tabs={[
    { id: "npm", label: "npm", command: "npx shadcn@latest add Aidilzin/ui-vault/scramble-text" },
    { id: "pnpm", label: "pnpm", command: "pnpm dlx shadcn@latest add Aidilzin/ui-vault/scramble-text" },
  ]}
  onCopy={(cmd) => notify(cmd)}
/>
```

## Anti-Patterns
- Never include the `$ ` prompt character inside the copied clipboard string.
- Never disable horizontal scrolling (`overflow-x: auto`) on long CLI strings—wrapping mid-flag breaks copy-paste readability.
- Never hardcode neon terminal colors; drive surface and command accent via `--pat-canvas`, `--pat-ink`, and `--pat-accent`.
