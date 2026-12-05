---
id: trading-terminal-grid
name: Trading Terminal Grid
tier: experimental
regions: [tickerTape, orderBook, primaryChart, executionTicket, positionsTable]
breakpoints: [780px, 520px]
---

# Trading Terminal Grid (`layout-trading-terminal-grid`)

Dense 5-region asymmetric execution and telemetry desk combining a top ticker tape, left order book, dominant primary chart, right execution ticket, and bottom positions table. Reflows cleanly at `780px` and `520px` via `@container`.

## Grid Anatomy

```text
┌────────────────────────────────────────────────────────┐
│ tickerTape                                             │
├──────────────┬──────────────────────────┬──────────────┤
│ orderBook    │ primaryChart             │ execution    │
│ (col 1,      │ (col 2, row 1)           │ Ticket       │
│  row 1..2)   ├──────────────────────────┤ (col 3,      │
│              │ positionsTable           │  row 1..2)   │
│              │ (col 2, row 2)           │              │
└──────────────┴──────────────────────────┴──────────────┘
```

## Slot Props

| Prop | Type | Required | Role |
| :--- | :--- | :---: | :--- |
| `tickerTape` | `ReactNode` | No | Compact top market/telemetry status ribbon |
| `orderBook` | `ReactNode` | Yes | Tall left-hand depth ladder or live event log |
| `primaryChart` | `ReactNode` | Yes | Dominant center visualization pane |
| `executionTicket` | `ReactNode` | Yes | Tall right-hand order/command execution controls |
| `positionsTable` | `ReactNode` | Yes | Lower center blotter, fills, or active sessions table |
| `className` | `string` | No | Extra class appended to `.lay-trading-terminal` |
| `style` | `CSSProperties` | No | Inline `--lay-*` token overrides |

## Container Breakpoint Rules
- **`> 780px` (`lay-tt`):** 3-column × 2-row asymmetric desk (`minmax(140px, 210px) minmax(0, 1fr) minmax(150px, 220px)`) with `orderBook` and `executionTicket` spanning both rows.
- **`<= 780px` (`lay-tt`):** 2-column grid where `primaryChart` and `positionsTable` span full width (`1 / -1`), while `orderBook` and `executionTicket` sit side-by-side.
- **`<= 520px` (`lay-tt`):** Single-column vertical stack (`minmax(0, 1fr)`).

## CSS Tokens & Import
```css
@import "@/styles/layouts/trading-terminal-grid.css";
```
Tokens: `--lay-canvas`, `--lay-surface`, `--lay-ink`, `--lay-border`, `--lay-border-width`, `--lay-radius`, `--lay-gap`, `--lay-pad`, `--lay-height`.

## Usage
```tsx
<TradingTerminalGrid
  tickerTape={<span>BTC-USD 94,210.50</span>}
  orderBook={<div>Depth</div>}
  primaryChart={<div>Candles</div>}
  executionTicket={<div>Order Form</div>}
  positionsTable={<div>Open Positions</div>}
/>
```

## Anti-Patterns
- Never use proportional numerals inside `orderBook`, `tickerTape`, or `positionsTable`; always enforce `tabular-nums`.
- Never allow fixed-width inner canvases to exceed `100%`—every pane requires `min-width: 0`.
- Never hardcode neon green/red fills inside layout CSS; pass semantic colors via `--tel-*` or style tokens.
