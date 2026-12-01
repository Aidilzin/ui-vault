import type { ReactNode } from "react";
import { CommandPalette } from "@vault/patterns/command-palette/command-palette";
import { FacetedFilterBar } from "@vault/patterns/faceted-filter-bar/faceted-filter-bar";
import { ShortcutCheatSheet } from "@vault/patterns/shortcut-cheat-sheet/shortcut-cheat-sheet";
import { ResizableSplitPane } from "@vault/patterns/resizable-split-pane/resizable-split-pane";
import { FileTreeExplorer } from "@vault/patterns/file-tree-explorer/file-tree-explorer";
import { CascaderSelect } from "@vault/patterns/cascader-select/cascader-select";
import { ScrollspyRail } from "@vault/patterns/scrollspy-rail/scrollspy-rail";
import { SignatureInkPad } from "@vault/patterns/signature-ink-pad/signature-ink-pad";
import { CopyableTerminal } from "@vault/patterns/copyable-terminal/copyable-terminal";
import { HardStateSurface } from "@vault/patterns/hard-state-surface/hard-state-surface";
import { InlineUndoBar } from "@vault/patterns/inline-undo-bar/inline-undo-bar";
import { ContextualActionDock } from "@vault/patterns/contextual-action-dock/contextual-action-dock";

import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { BrailleSpinner } from "@vault/motifs/braille-spinner";
import { SteppedBlockLoader } from "@vault/motifs/stepped-block-loader";
import { OrbitalRingLoader } from "@vault/motifs/orbital-ring-loader";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { EditorialFleuron } from "@vault/motifs/editorial-fleuron";
import { StatusBeaconPill } from "@vault/motifs/status-beacon-pill";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import { EmptyGlyphFrame } from "@vault/motifs/empty-glyph-frame";

import { microEngineDescriptor } from "@vault/audio/micro-engine";
import {
  mechanicalKeyTickMeta,
  playMechanicalKeyTick,
} from "@vault/audio/mechanical-key-tick";
import {
  ceramicSoftTapMeta,
  playCeramicSoftTap,
} from "@vault/audio/ceramic-soft-tap";
import {
  playTactileToggleThock,
  tactileToggleThockMeta,
} from "@vault/audio/tactile-toggle-thock";
import {
  harmonicConfirmChimeMeta,
  playHarmonicConfirmChime,
} from "@vault/audio/harmonic-confirm-chime";
import {
  playRetroArcadeBlip,
  retroArcadeBlipMeta,
} from "@vault/audio/retro-arcade-blip";
import {
  playSubtleFaultThud,
  subtleFaultThudMeta,
} from "@vault/audio/subtle-fault-thud";

export const PATTERN_KEYBOARD_HINTS: Record<string, string> = {
  "command-palette": "Type to filter · ↑↓ navigate · ↵ run · Esc clear",
  "faceted-filter-bar": "Click operator to invert · click value to cycle · + Filter",
  "shortcut-cheat-sheet": "Press any key chord to highlight matching row",
  "resizable-split-pane": "Drag divider or focus & press ← / → · Enter snaps 50/50",
  "file-tree-explorer": "Click or use → / ← to expand & collapse folders",
  "cascader-select": "Drill across columns to update live path breadcrumb",
  "scrollspy-rail": "Scroll prose pane or click rail items to jump",
  "signature-ink-pad": "Draw with mouse or touch · Undo, Clear, or Export SVG",
  "copyable-terminal": "Switch npm / pnpm / bun tabs and copy CLI snippet",
  "hard-state-surface": "Cycle ready, loading, empty & error recovery states",
  "inline-undo-bar": "Click Undo before countdown completes or Replay",
  "contextual-action-dock": "Trigger bulk actions or clear selection pill",
};

export function renderPatternSandbox(patternId: string): ReactNode {
  switch (patternId) {
    case "command-palette":
      return <CommandPalette inline />;
    case "faceted-filter-bar":
      return <FacetedFilterBar />;
    case "shortcut-cheat-sheet":
      return <ShortcutCheatSheet inline />;
    case "resizable-split-pane":
      return <ResizableSplitPane />;
    case "file-tree-explorer":
      return <FileTreeExplorer />;
    case "cascader-select":
      return <CascaderSelect />;
    case "scrollspy-rail":
      return <ScrollspyRail />;
    case "signature-ink-pad":
      return <SignatureInkPad />;
    case "copyable-terminal":
      return <CopyableTerminal />;
    case "hard-state-surface":
      return <HardStateSurface />;
    case "inline-undo-bar":
      return <InlineUndoBar />;
    case "contextual-action-dock":
      return <ContextualActionDock />;
    default:
      return null;
  }
}

export function renderMotifWidget(motifId: string, scale = 1): ReactNode {
  switch (motifId) {
    case "hud-corner-brackets":
      return (
        <HudCornerBrackets size={Math.round(12 * scale)} label="RETICLE-01">
          <div style={{ fontSize: 11.5, fontFamily: "ui-monospace, monospace", opacity: 0.85 }}>
            SCOPED FRAME CHROME
          </div>
        </HudCornerBrackets>
      );
    case "braille-spinner":
      return <BrailleSpinner size={Math.round(24 * scale)} />;
    case "stepped-block-loader":
      return <SteppedBlockLoader size={Math.round(30 * scale)} />;
    case "orbital-ring-loader":
      return <OrbitalRingLoader size={Math.round(34 * scale)} />;
    case "measurement-ruler":
      return <MeasurementRuler ticks={30} />;
    case "tactile-kbd-cap":
      return <TactileKbdCap keys={["⌘", "⇧", "K"]} />;
    case "editorial-fleuron":
      return <EditorialFleuron />;
    case "status-beacon-pill":
      return <StatusBeaconPill label="EDGE NOMINAL" tone="ok" />;
    case "serial-barcode-tag":
      return <SerialBarcodeTag code="UV-200-A9" />;
    case "empty-glyph-frame":
      return <EmptyGlyphFrame size={Math.round(64 * scale)} />;
    default:
      return null;
  }
}

export interface AudioRecipeMeta {
  id: string;
  label: string;
  durationMs: number;
  waveformPreview: number[];
}

export const AUDIO_META_BY_ID: Record<string, AudioRecipeMeta> = {
  "micro-engine": microEngineDescriptor,
  "mechanical-key-tick": mechanicalKeyTickMeta,
  "ceramic-soft-tap": ceramicSoftTapMeta,
  "tactile-toggle-thock": tactileToggleThockMeta,
  "harmonic-confirm-chime": harmonicConfirmChimeMeta,
  "retro-arcade-blip": retroArcadeBlipMeta,
  "subtle-fault-thud": subtleFaultThudMeta,
};

export function triggerVaultAudioById(
  audioId: string,
  options: { volume?: number; pitch?: number } = {}
): void {
  switch (audioId) {
    case "mechanical-key-tick":
      playMechanicalKeyTick(options);
      break;
    case "ceramic-soft-tap":
      playCeramicSoftTap(options);
      break;
    case "tactile-toggle-thock":
      playTactileToggleThock(options);
      break;
    case "harmonic-confirm-chime":
      playHarmonicConfirmChime(options);
      break;
    case "retro-arcade-blip":
      playRetroArcadeBlip(options);
      break;
    case "subtle-fault-thud":
      playSubtleFaultThud(options);
      break;
    case "micro-engine":
    default:
      playCeramicSoftTap(options);
      break;
  }
}
