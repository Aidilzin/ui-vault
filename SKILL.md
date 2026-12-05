---
name: ui-vault
description: Curated visual design styles, container-query layout shells, adaptive surface textures, fluid typography systems, zero-library telemetry micro-charts, functional UX patterns, pure SVG/CSS motifs, procedural Web Audio micro-sounds, and experimental web animations. Use whenever the user asks to apply a specific UI aesthetic, compose a layout or telemetry dashboard, wire functional UX workflows or micro-audio feedback, layer surface textures or typography scales, or add named micro-interactions.
---

# UI Vault Workflow (`v2.1.0`)

Follow the **9-Layer Composition Stack** (`Layout + Style + Typography + Texture + Telemetry + Patterns + Motifs + Audio + Animations`) whenever designing or building an interface from this vault:

1. **Read `relations.json` first.** Locate the requested base style, layout shell, typography system, surface texture, telemetry charts, UX patterns, motifs, audio profile, or hybrid recipe before writing any CSS or JSX.
2. **Respect tier boundaries & compatibility.** Default to `production` foundations for mainstream SaaS/apps, layer at most 1–2 restrained `viral` accents, and reserve `experimental` aesthetics for portfolios, creative labs, or explicit user requests. Verify `pairsWith` across all 9 kinds and never mix entries listed in `clashesWith` unless explicitly asked.
3. **Compose the 9 layers cleanly:**
   - **Layer 1 — Layout Shell (`layouts/`):** Pick a container-query (`@container`) skeleton from `layouts/<id>/` driven by `--lay-*` tokens with zero hardcoded hex colors, zero `100vh` locks, and composable ReactNode slots.
   - **Layer 2 — Base Style (`styles/`):** Read `STYLE.md` and `tokens.css` as the source of truth for palette, surface elevation, border width/radius, and forbidden anti-patterns.
   - **Layer 3 — Typography System (`typography/`):** Optionally override with a scoped fluid typography package (`.type-<id>` in `typography.css`) using `clamp()` scales, `tabular-nums`, and `text-wrap: balance`.
   - **Layer 4 — Surface Texture (`textures/`):** Optionally layer a zero-JS adaptive texture (`.tx-<id>`) parameterized by `--tx-color`, `--tx-opacity`, and `--tx-size`. Mount structural ground textures behind cards (`z-index: 0`) and atmospheric overlays (`film-grain`, `crt-scanlines`, `radial-vignette`, `dappled-canopy-light`) as full-surface `pointer-events: none` layers.
   - **Layer 5 — Telemetry Micro-Charts (`telemetry/`):** Drop zero-dependency SVG/React micro-charts into KPI, observability, or AI workbench slots driven by adaptive `--tel-*` tokens (with WCAG-safe darkened semantic tokens on light grounds).
   - **Layer 6 — Functional UX Patterns (`patterns/`):** Mount keyboard-first, ARIA-compliant workflows (`command-palette`, `faceted-filter-bar`, `resizable-split-pane`, `hard-state-surface`, `inline-undo-bar`, etc.) parameterized by adaptive `--pat-*` tokens (`--pat-canvas`, `--pat-surface`, `--pat-elevated`, `--pat-border`, `--pat-ink`, `--pat-muted`, `--pat-accent`, `--pat-radius`).
   - **Layer 7 — Structural Motifs & Loaders (`motifs/`):** Add pure SVG/CSS chrome ornaments and non-generic loaders (`hud-corner-brackets`, `braille-spinner`, `measurement-ruler`, `tactile-kbd-cap`, `editorial-fleuron`, etc.) adapting to `currentColor`, `--mot-ink`, and `--mot-accent`.
   - **Layer 8 — Procedural Micro-Audio (`audio/`):** Optionally bind zero-asset Web Audio API micro-sounds (`audio-micro-engine` + standalone recipes). Always stay **muted by default**, lazily unlock `AudioContext` on user gesture, and stay SSR-safe.
   - **Layer 9 — Animations (`animations/`):** Prefer components already in `animations/` across all 9 mechanics (`cursor-reactive`, `text-kinetic`, `layout-morph`, `shader-canvas`, `physics-optics`, `scroll-driven`, `micro-feedback`, `ai-agentic`, and `page-flow`) or install via `npx shadcn@latest add Aidilzin/ui-vault/<item>`. Check `externalRegistries` in `relations.json` before hand-rolling motion code.
4. **Enforce page-flow containment, adaptive tokens & responsive hygiene.** Every animated, pattern, motif, audio, or telemetry primitive must:
   - Honor `prefers-reduced-motion: reduce` (plus optional `reducedMotion` prop): `<= 120ms` opacity crossfades for route wipes, native scroll fallback for wheel inertia, native horizontal scroll-snap fallback for `horizontal-scroll-track`, and `Escape` + focus trap on fullscreen menus.
   - Support **dual standalone + contained preview mode**: overlays & route transitions accept `contained?: boolean` (`position: absolute; inset: 0` inside non-scrolling preview shells), contextual cursors accept `containerRef` (clamped relative coordinates, hidden on `pointerleave`, auto-disabled on `pointer: coarse`), and scroll choreography primitives accept an optional `scrollContainerRef` falling back to `window`.
   - Read adaptive scoped CSS tokens (`--fui-*`, `--lay-*`, `--pat-*`, `--flow-*`, `--tel-*`, `--mot-*`) with dark fallbacks intact — never hardcode dark-only backgrounds that break light paper or editorial styles.
   - Use responsive `viewBox` + `width="100%"` (or `ResizeObserver` + `devicePixelRatio` for Canvas) with bounded hover readouts so zero horizontal overflow occurs at `390px`.

## License-First Clean-Room Firewall (Mandatory)

Before reading **any** `.tsx`, `.ts`, or `.css` source file from an external repository:
1. Verify its `LICENSE` / `LICENSE.md` via `gh api repos/<owner>/<repo>/license` (or raw `LICENSE`).
2. Only read and adapt source code from verified OSI-permissive repositories (`MIT`, `Apache-2.0`, `ISC`, `BSD-3-Clause`) with **no Commons Clause or non-commercial addendum**.
3. If a repository has no `LICENSE` file, attaches Commons Clause, or is source-available/paid: **STOP immediately — never open or read its component files**. Any `clean-room` item must be engineered strictly from abstract behavioral specs, never paraphrased from restricted source code.

## Ingesting New Vault Items

### Adding a Style (`styles/`)
1. Extract tokens with Dembrandt MCP, assign a cluster & tier, author `STYLE.md` + `tokens.css`, register in `relations.json` and `styles/registry.json`, and add a swatch in `playground/src/swatches/`.

### Adding a Layout Shell (`layouts/`)
1. Create `layouts/<id>/<id>.tsx`, `layouts/<id>/<id>.css`, and `layouts/<id>/LAYOUT.md` (with YAML frontmatter `id`, `name`, `tier`, `pattern`, `slots`, `pairsWith`, `clashesWith`).
2. Enforce zero hardcoded palette colors (use `--lay-*` tokens), `container-type: inline-size` with `@container` breakpoints, `min-height: var(--lay-height, 100%)` (no `100vh` or `position: fixed`), and no relative `./<id>.css` import inside `.tsx`.
3. Register in `layouts/registry.json` (`type: "registry:item"`, CLI `layout-<id>`) and `relations.json`.

### Adding a Functional UX Pattern (`patterns/`)
1. Create `patterns/<id>/<id>.tsx`, optional `patterns/<id>/<id>.css`, and `patterns/<id>/PATTERN.md` (with YAML frontmatter `id`, `name`, `group`, `tier`, `pairsWith`, `clashesWith`).
2. Use adaptive `--pat-*` tokens with clean fallbacks, full keyboard navigation (`Tab`, Arrow keys, `Enter`, `Escape`), ARIA roles, `prefers-reduced-motion`, zero external dependencies by default, and no relative `./<id>.css` import inside `.tsx`.
3. Register in `patterns/registry.json` (`type: "registry:item"`, CLI `pattern-<id>`) and `relations.json`.

### Adding a Structural Motif (`motifs/`)
1. Create pure SVG/CSS `motifs/<id>.tsx` (or `<id>.css`) driven by `currentColor`, `--mot-ink`, and `--mot-accent` with `prefers-reduced-motion` support and `dependencies: []`.
2. Register in `motifs/registry.json` (`type: "registry:item"`, CLI `motif-<id>`) and `relations.json`.

### Adding a Procedural Micro-Audio Recipe (`audio/`)
1. Create strict-TS `audio/<id>.ts` using Web Audio API procedural synthesis with zero `.mp3`/`.wav` assets, `dependencies: []`, SSR-safe lazy `AudioContext` unlock on user gesture, and mute-by-default behavior. Each recipe must work standalone via `npx shadcn@latest add Aidilzin/ui-vault/audio-<id>`.
2. Register in `audio/registry.json` (`type: "registry:item"`, CLI `audio-<id>`) and `relations.json`.

### Adding a Telemetry Micro-Chart (`telemetry/`)
1. Create a zero-dependency strict-TypeScript `telemetry/<id>.tsx` using `--tel-*` tokens, responsive `viewBox` + `width="100%"`, strict `tabular-nums`, bounded hover inspection, ARIA labels, and explicit `prefers-reduced-motion` fallback.
2. Register in `telemetry/registry.json` (`type: "registry:item"`, CLI `telemetry-<id>`, `dependencies: []`) and `relations.json`.

### Adding a Surface Texture (`textures/`) or Typography System (`typography/`)
1. Follow adaptive `--tx-color` / `mask-image` / `::before` scoping for textures (`textures/registry.json`) and scoped `.type-<id>` fluid `clamp()` tokens for typography (`typography/registry.json`).

### Adding an Animation (`animations/`)
1. Place under `animations/<mechanic>/<id>.tsx` (or `.css`), enforce MIT/Apache-2.0/clean-room license hygiene and `prefers-reduced-motion: reduce`, register in `animations/registry.json` and `relations.json`, assign a slot in `playground/src/lib/lab-slots.ts`, and wire into `playground/src/demos/`.

### Verification Gate (Before Pushing to `main`)
Run all checks locally (`npm run sync:readme` regenerates both `README.md` dynamic blocks and all `docs/catalog/*.md` pages):

```bash
npm run typecheck
npm run validate:registry
npm run check:vault
npm run sync:readme
npm run build:playground
```
