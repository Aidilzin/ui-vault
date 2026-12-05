---
id: fullscreen-editorial-menu
name: Fullscreen Editorial Menu
group: navigation-and-command
tier: viral
pairsWith: [cinema-noir-motion, monochrome-gallery, kinetic-studio-white, editorial-didone, ceramic-soft-tap]
clashesWith: [retro-web-96, os-core]
---

# Fullscreen Editorial Menu (`pattern-fullscreen-editorial-menu`)

Fullscreen creative navigation takeover featuring staggered oversized typographic links, a live hover/focus-swapped visual preview pane, `contained` preview-frame scoping, `Escape` dismissal, and keyboard focus trapping.

## Keyboard & ARIA Contract
- Trigger button exposes `aria-expanded` and `aria-haspopup="dialog"`.
- Open menu renders `role="dialog"` with `aria-modal="true"` and `aria-label="Site navigation menu"`, moving initial focus onto the `CLOSE · ESC` button.
- `Tab` / `Shift+Tab` wraps cleanly inside the open menu (focus trap) so background links cannot be accidentally tabbed.
- `Escape`: Closes the takeover immediately and invokes `onOpenChange(false)`.
- Hovering or keyboard-focusing any route link updates the `aria-live="polite"` preview pane.

## Adaptive CSS Tokens & Import
```css
@import "@/styles/patterns/fullscreen-editorial-menu.css";
```
Tokens: `--pat-canvas`, `--pat-surface`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`.

## Usage
```tsx
<FullscreenEditorialMenu
  open={menuOpen}
  onOpenChange={setMenuOpen}
  contained
  hideTrigger
  onSelect={(link) => navigate(link.id)}
/>
```

## Anti-Patterns
- Never mount a `position: fixed` menu inside a preview iframe or mock browser without `contained={true}`—it will hijack the host chrome.
- Never omit `Escape` dismissal or focus trapping inside a fullscreen modal navigation overlay.
- Never hardcode dark-only backgrounds; inherit `--pat-canvas` and `--pat-surface` so light editorial themes remain crisp.
