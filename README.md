# ui-vault

**9-Layer Design Engineering Toolkit · Live Playground · `shadcn` GitHub Registry · AI Coding Agent Skill**

<!-- VAULT:BADGES:START -->
[![Live Playground](https://img.shields.io/badge/Playground-Live-38bdf8?style=flat-square&labelColor=0f1115)](https://aidilzin.github.io/ui-vault/)
[![Deploy Playground](https://img.shields.io/github/actions/workflow/status/Aidilzin/ui-vault/deploy-playground.yml?branch=main&style=flat-square&label=Pages&labelColor=0f1115)](https://github.com/Aidilzin/ui-vault/actions/workflows/deploy-playground.yml)
[![Registry Items](https://img.shields.io/badge/Registry-253%20items%20%C2%B7%209%20layers-34d399?style=flat-square&labelColor=0f1115)](./relations.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-8b94a3?style=flat-square&labelColor=0f1115)](./LICENSE)
<!-- VAULT:BADGES:END -->

A curated, zero-bloat registry of **253 design primitives** across 9 composable layers—styles, animations, functional UX patterns, adaptive surface textures, fluid typography, container-query layouts, zero-library telemetry micro-charts, structural chrome motifs, and procedural Web Audio micro-sounds—governed by a machine-readable compatibility graph ([`relations.json`](./relations.json)) and installable directly from GitHub via `shadcn`.

**[Open Live Playground ↗](https://aidilzin.github.io/ui-vault/)** · **[Launch Mix & Match Labs ↗](https://aidilzin.github.io/ui-vault/?tab=labs)** · **[Browse Full Catalog (253)](docs/catalog/styles.md)** · **[Agent Skill Spec](SKILL.md)**

<a href="https://aidilzin.github.io/ui-vault/?tab=labs">
  <img src="docs/assets/playground-labs.png" alt="UI Vault Mix & Match Labs — 9-Layer Live Website Studio (AI Workbench Archetype)" width="100%" />
</a>

*Mix &amp; Match Labs is a live drag-and-drop Sandbox across 4 art-directed archetypes (**SaaS Landing**, **AI Workbench**, **Editorial**, and **Studio**) plus a clean **Freeform Stage**, nested element sockets, real-time compatibility auditing, and an embedded **Relation Map**.*

---

## The 9-Layer Stack

<!-- VAULT:OVERVIEW:START -->
| Layer | Items | CLI Prefix | What It Controls | Explore |
| :--- | ---: | :--- | :--- | :--- |
| **Styles** | 43 | `style-*` | Palette, surface elevation, borders, radii & anti-patterns (`STYLE.md` + `tokens.css`) | [Catalog](docs/catalog/styles.md) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=styles) |
| **Animations** | 98 | `<name>` | Strict-TS React/CSS/Canvas motion primitives with `prefers-reduced-motion` | [Catalog](docs/catalog/animations.md) · [Playground ↗](https://aidilzin.github.io/ui-vault/) |
| **Patterns** | 15 | `pattern-*` | Keyboard-first UX workflows & hard states driven by `--pat-*` tokens | [Catalog](docs/catalog/patterns.md) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=patterns) |
| **Textures** | 23 | `texture-*` | Zero-JS adaptive surface & overlay CSS layers (`--tx-color`, `--tx-opacity`) | [Catalog](docs/catalog/foundations.md#textures) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=foundations) |
| **Typography** | 16 | `type-*` | Scoped fluid `clamp()` pairings, `tabular-nums` & OpenType rules | [Catalog](docs/catalog/foundations.md#typography) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=foundations) |
| **Layouts** | 18 | `layout-*` | Container-query (`@container`) page shells driven by `--lay-*` tokens | [Catalog](docs/catalog/foundations.md#layouts) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=foundations) |
| **Telemetry** | 23 | `telemetry-*` | Zero-library SVG/React micro-charts with WCAG-safe `--tel-*` tokens | [Catalog](docs/catalog/foundations.md#telemetry) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=foundations) |
| **Motifs** | 10 | `motif-*` | Pure SVG/CSS structural chrome ornaments & non-generic loaders (`--mot-*`) | [Catalog](docs/catalog/foundations.md#motifs) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=foundations) |
| **Audio** | 7 | `audio-*` | Zero-asset procedural Web Audio API micro-sounds (muted by default) | [Catalog](docs/catalog/foundations.md#audio) · [Playground ↗](https://aidilzin.github.io/ui-vault/?tab=foundations) |
<!-- VAULT:OVERVIEW:END -->

---

## Quick Start

### 1. Install via `shadcn` CLI
```bash
# Compose a multi-layer stack directly from GitHub
npx shadcn@latest add Aidilzin/ui-vault/style-fui-tactical Aidilzin/ui-vault/layout-command-hud-dashboard Aidilzin/ui-vault/texture-architect-grid Aidilzin/ui-vault/type-precision-mono Aidilzin/ui-vault/telemetry-live-oscilloscope Aidilzin/ui-vault/scramble-text

# Discover or search all 253 registry items
npx shadcn@latest list Aidilzin/ui-vault && npx shadcn@latest search Aidilzin/ui-vault -q "telemetry"
```

### 2. Attach as an AI Coding Agent Skill
Link this repo into your local skills directory so your agent reads [`SKILL.md`](./SKILL.md) and [`relations.json`](./relations.json) before generating UI.
<details>
<summary>Setup symlinks for Antigravity CLI &amp; Claude Code</summary>

```powershell
# Windows (PowerShell)
New-Item -ItemType Junction -Path "$HOME\.gemini\skills\ui-vault" -Target "C:\projects\ui-vault"
New-Item -ItemType Junction -Path "$HOME\.claude\skills\ui-vault" -Target "C:\projects\ui-vault"
```
```bash
# macOS / Linux
ln -s /path/to/ui-vault ~/.gemini/skills/ui-vault && ln -s /path/to/ui-vault ~/.claude/skills/ui-vault
```
</details>

### 3. Run the Local Playground
```bash
npm install && npm --prefix playground install && npm run dev:playground
```

---

## Flagship Recipes

<!-- VAULT:FEATURED_HYBRIDS:START -->
| Recipe | Multi-Layer Stack | Bundle | Live Studio |
| :--- | :--- | :--- | :--- |
| **Tactical Space Dashboard** | `fui-tactical` + lay:`command-hud-dashboard` + tex:`architect-grid` + type:`precision-mono` + tel:`live-oscilloscope` + tel:`node-topology-mini` + pat:`command-palette` + mot:`hud-corner-brackets` + mot:`status-beacon-pill` + aud:`mechanical-key-tick` + `ambient-orbit` + `scramble-text` + `border-spotlight` + `orbital-canvas` | [14 items →](docs/catalog/hybrids.md) | [Launch in Labs ↗](https://aidilzin.github.io/ui-vault/?tab=labs&style=fui-tactical&lay=command-hud-dashboard&anims=scramble-text,border-spotlight,orbital-canvas&tpl=landing&tex=architect-grid&texOp=0.14&type=precision-mono&tel=live-oscilloscope,node-topology-mini&pat=command-palette&mot=hud-corner-brackets,status-beacon-pill&aud=mechanical-key-tick) |
| **AI Agent Workbench** | `monolith-dark` + lay:`split-ai-ide` + tel:`segmented-quota-bar` + tel:`node-topology-mini` + pat:`command-palette` + pat:`resizable-split-pane` + mot:`braille-spinner` + mot:`tactile-kbd-cap` + aud:`ceramic-soft-tap` + `reasoning-trace` + `tool-call-step` + `agent-approval-card` + `slash-prompt-composer` | [13 items →](docs/catalog/hybrids.md) | [Launch in Labs ↗](https://aidilzin.github.io/ui-vault/?tab=labs&style=monolith-dark&lay=split-ai-ide&anims=reasoning-trace,tool-call-step,agent-approval-card,slash-prompt-composer&tpl=workbench&tel=segmented-quota-bar,node-topology-mini&pat=command-palette,resizable-split-pane&mot=braille-spinner,tactile-kbd-cap&aud=ceramic-soft-tap) |
| **Bento Product Launch** | `bento-grid` + lay:`bento-showcase` + tel:`inline-sparkline` + tel:`radial-step-gauge` + tel:`diff-delta-pill` + `border-spotlight` + `odometer-ticker` + `scroll-sticky-scale` | [8 items →](docs/catalog/hybrids.md) | [Launch in Labs ↗](https://aidilzin.github.io/ui-vault/?tab=labs&style=bento-grid&lay=bento-showcase&anims=border-spotlight,odometer-ticker,scroll-sticky-scale&tpl=landing&tel=inline-sparkline,radial-step-gauge,diff-delta-pill) |
| **Observability Fault Console** | `telemetry-fault` + lay:`command-hud-dashboard` + tel:`uptime-strip` + tel:`latency-histogram` + tel:`diff-delta-pill` + pat:`faceted-filter-bar` + pat:`hard-state-surface` + mot:`stepped-block-loader` + mot:`measurement-ruler` + aud:`subtle-fault-thud` + `fui-tactical` + `scramble-text` + `count-up` + `hold-to-confirm` | [14 items →](docs/catalog/hybrids.md) | [Launch in Labs ↗](https://aidilzin.github.io/ui-vault/?tab=labs&style=telemetry-fault&lay=command-hud-dashboard&anims=scramble-text,count-up,hold-to-confirm&tpl=landing&tel=uptime-strip,latency-histogram,diff-delta-pill&pat=faceted-filter-bar,hard-state-surface&mot=stepped-block-loader,measurement-ruler&aud=subtle-fault-thud) |
| **Warm Research Reader** | `warm-manuscript` + tex:`paper-fiber` + type:`literary-humanist` + pat:`scrollspy-rail` + mot:`editorial-fleuron` + aud:`harmonic-confirm-chime` + `archival-paper` + `blur-text` + `scroll-progress-bar` + `make-way-grid` | [10 items →](docs/catalog/hybrids.md) | [Launch in Labs ↗](https://aidilzin.github.io/ui-vault/?tab=labs&style=warm-manuscript&anims=blur-text,scroll-progress-bar,make-way-grid&tpl=editorial&tex=paper-fiber&texOp=0.07&type=literary-humanist&pat=scrollspy-rail&mot=editorial-fleuron&aud=harmonic-confirm-chime) |
| **Type Specimen Press** | `swiss-type-foundry` + lay:`swiss-editorial-grid` + tex:`film-grain` + type:`swiss-grotesk` + tel:`inline-sparkline` + `neo-swiss` + `variable-proximity` + `text-roll` + `marquee-hover-row` | [9 items →](docs/catalog/hybrids.md) | [Launch in Labs ↗](https://aidilzin.github.io/ui-vault/?tab=labs&style=swiss-type-foundry&lay=swiss-editorial-grid&anims=variable-proximity,text-roll,marquee-hover-row&tpl=landing&tex=film-grain&texOp=0.09&type=swiss-grotesk&tel=inline-sparkline) |

View all 23 hybrid recipes & copyable one-line `shadcn` install commands → [docs/catalog/hybrids.md](docs/catalog/hybrids.md)
<!-- VAULT:FEATURED_HYBRIDS:END -->

---

## Visual Tour

<table width="100%">
  <tr>
    <td width="50%">
      <a href="https://aidilzin.github.io/ui-vault/"><img src="docs/assets/playground-animations.png" alt="UI Vault Animations Lab" width="100%" /></a>
      <br />
      <sub><strong><a href="https://aidilzin.github.io/ui-vault/">Animations Lab ↗</a></strong> — 98 live primitives across 9 motion mechanics with reduced-motion simulation.</sub>
    </td>
    <td width="50%">
      <a href="https://aidilzin.github.io/ui-vault/?tab=styles"><img src="docs/assets/playground-styles.png" alt="UI Vault Styles Gallery" width="100%" /></a>
      <br />
      <sub><strong><a href="https://aidilzin.github.io/ui-vault/?tab=styles">Styles Gallery ↗</a></strong> — 43 aesthetic systems across 6 clusters rendered on authentic theme grounds.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="https://aidilzin.github.io/ui-vault/?tab=foundations"><img src="docs/assets/playground-foundations.png" alt="UI Vault Foundations Gallery" width="100%" /></a>
      <br />
      <sub><strong><a href="https://aidilzin.github.io/ui-vault/?tab=foundations">Foundations ↗</a></strong> — Textures, fluid typography, container-query layouts, telemetry charts, motifs, and Web Audio recipes.</sub>
    </td>
    <td width="50%">
      <a href="https://aidilzin.github.io/ui-vault/?tab=relations"><img src="docs/assets/playground-relations.png" alt="UI Vault Embedded Relation Map inside Labs Sandbox showing equipped nodes, synergies, clashes, and Proven Hybrids" width="100%" /></a>
      <br />
      <sub><strong><a href="https://aidilzin.github.io/ui-vault/?tab=relations">Labs Relation Map ↗</a></strong> — Recipe-scoped interactive compatibility graph embedded directly inside Labs: inspect synergies and clashes around your active Sandbox stack, click any node to equip/swap it live, or load a Proven Hybrid preset.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="https://aidilzin.github.io/ui-vault/?tab=labs&tpl=studio"><img src="docs/assets/playground-labs-studio.png" alt="UI Vault Mix & Match Labs — Studio Archetype" width="100%" /></a>
      <br />
      <sub><strong><a href="https://aidilzin.github.io/ui-vault/?tab=labs&tpl=studio">Labs Studio Archetype ↗</a></strong> — Media-first creative studio showcase with native HUD corner brackets, scroll-scrubbed reels, and multi-route transitions.</sub>
    </td>
    <td width="50%">
      <a href="https://aidilzin.github.io/ui-vault/?tab=patterns"><img src="docs/assets/playground-patterns.png" alt="UI Vault Functional UX Patterns Gallery" width="100%" /></a>
      <br />
      <sub><strong><a href="https://aidilzin.github.io/ui-vault/?tab=patterns">Functional UX Patterns ↗</a></strong> — 15 keyboard-first workflow primitives (Command Palette, Faceted Filter Bar, Fullscreen Editorial Menu, Chapter Theme Morph).</sub>
    </td>
  </tr>
</table>

---

<details>
<summary>Repository Architecture, Validation &amp; Contributing</summary>

```text
ui-vault/
├── styles/                     # 43 STYLE.md specs & tokens.css across 6 clusters + registry.json
├── animations/                 # 98 strict-TypeScript React/CSS/Canvas primitives + registry.json
├── patterns/                   # 15 keyboard-first UX workflow primitives + registry.json
├── textures/                   # 23 zero-JS adaptive CSS surface layers + registry.json
├── typography/                 # 16 scoped fluid typography systems + registry.json
├── layouts/                    # 18 container-query (@container) page shells + registry.json
├── telemetry/                  # 23 zero-library SVG/React micro-charts + registry.json
├── motifs/                     # 10 pure SVG/CSS chrome ornaments & loaders + registry.json
├── audio/                      # 7 zero-asset procedural Web Audio recipes + registry.json
├── docs/catalog/               # Auto-generated 253-item catalog (styles, animations, patterns, foundations, hybrids)
├── playground/                 # Live Vite + React + TypeScript app (auto-deployed to GitHub Pages)
├── scripts/                    # check-vault.mjs (parity & hygiene) & sync-readme.mjs (README + docs/catalog)
├── relations.json              # Machine-readable compatibility graph across all 9 layers
├── registry.json               # Root shadcn registry manifest (10 manifests, 253 items)
└── SKILL.md                    # 9-layer agent workflow & repeatable ingestion guidelines
```

Run all local verification gates before pushing to `main`:

```bash
npm run sync:readme        # Regenerates README.md blocks & docs/catalog/*.md
npm run typecheck          # Strict TypeScript check across all TypeScript primitives
npm run validate:registry  # Validates all 10 shadcn registry manifests (253 items)
npm run check:vault        # Enforces 1:1 parity, $schema, slot parity & hygiene across relations.json, registries & disk
npm run build:playground   # Production Vite + TypeScript bundle
```

See [`SKILL.md`](./SKILL.md) for the repeatable ingestion pipeline across all 9 layers.

</details>

Released under the [MIT License](./LICENSE).
