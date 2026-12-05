import { useState } from "react";
import { Activity, Grid2x2, LayoutGrid, Shapes, Type, Volume2 } from "lucide-react";
import {
  audioNodes,
  layoutNodes,
  motifNodes,
  telemetryNodes,
  textureNodes,
  typographyNodes,
  type TierId,
} from "../../lib/vault-data";
import { TexturesPanel } from "./TexturesPanel";
import { TypographyPanel } from "./TypographyPanel";
import { LayoutsPanel } from "./LayoutsPanel";
import { TelemetryPanel } from "./TelemetryPanel";
import { MotifsPanel } from "./MotifsPanel";
import { AudioPanel } from "./AudioPanel";

export type FoundationsSubView =
  | "textures"
  | "typography"
  | "layouts"
  | "telemetry"
  | "motifs"
  | "audio";

export interface FoundationsViewProps {
  subView: FoundationsSubView;
  onSubViewChange: (sub: FoundationsSubView) => void;
  searchQuery: string;
  reducedMotion: boolean;
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

export function FoundationsView({
  subView,
  onSubViewChange,
  searchQuery,
  reducedMotion,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: FoundationsViewProps) {
  const [tierFilter, setTierFilter] = useState<TierId | "all">("all");

  const totalFoundations =
    textureNodes.length +
    typographyNodes.length +
    layoutNodes.length +
    telemetryNodes.length +
    motifNodes.length +
    audioNodes.length;

  return (
    <section aria-label="Foundations Gallery">
      {/* Header Bar + 4-Category Sub-View Switcher */}
      <div className="section-bar">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h1 className="section-title">Foundations</h1>
            <div className="rel-subview-tabs" role="tablist" aria-label="Foundations category">
              <button
                type="button"
                role="tab"
                aria-selected={subView === "textures"}
                className="pill-btn"
                data-active={subView === "textures"}
                onClick={() => onSubViewChange("textures")}
              >
                <Grid2x2 size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
                Textures ({textureNodes.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subView === "typography"}
                className="pill-btn"
                data-active={subView === "typography"}
                onClick={() => onSubViewChange("typography")}
              >
                <Type size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
                Typography ({typographyNodes.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subView === "layouts"}
                className="pill-btn"
                data-active={subView === "layouts"}
                onClick={() => onSubViewChange("layouts")}
              >
                <LayoutGrid size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
                Layouts ({layoutNodes.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subView === "telemetry"}
                className="pill-btn"
                data-active={subView === "telemetry"}
                onClick={() => onSubViewChange("telemetry")}
              >
                <Activity size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
                Telemetry ({telemetryNodes.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subView === "motifs"}
                className="pill-btn"
                data-active={subView === "motifs"}
                onClick={() => onSubViewChange("motifs")}
              >
                <Shapes size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
                Motifs ({motifNodes.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subView === "audio"}
                className="pill-btn"
                data-active={subView === "audio"}
                onClick={() => onSubViewChange("audio")}
              >
                <Volume2 size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
                Audio ({audioNodes.length})
              </button>
            </div>
          </div>
          <p className="section-subtitle">
            {subView === "textures" &&
              `${textureNodes.length} zero-JS adaptive CSS surface layers parameterized by --tx-color, --tx-opacity, and --tx-size.`}
            {subView === "typography" &&
              `${typographyNodes.length} scoped fluid typography systems with on-demand Google Fonts, clamp() scales, and strict tabular-nums.`}
            {subView === "layouts" &&
              `${layoutNodes.length} container-query (@container) page shells driven by --lay-* tokens with zero hardcoded palettes.`}
            {subView === "telemetry" &&
              `${telemetryNodes.length} zero-library SVG/React telemetry micro-charts with WCAG-safe light & dark --tel-* tokens.`}
            {subView === "motifs" &&
              `${motifNodes.length} pure SVG/CSS structural chrome ornaments and non-generic loaders adapting to currentColor & --mot-accent.`}
            {subView === "audio" &&
              `${audioNodes.length} zero-asset procedural Web Audio API micro-sound recipes — SSR-safe, gesture-unlocked, muted by default.`}
          </p>
        </div>
        <span className="badge badge-cyan">{totalFoundations} FOUNDATIONS // 6 CATEGORIES</span>
      </div>


      {subView === "textures" && (
        <TexturesPanel
          searchQuery={searchQuery}
          tierFilter={tierFilter}
          onTierFilterChange={setTierFilter}
          onCopy={onCopy}
          onJumpToNode={onJumpToNode}
          onOpenNodeInLab={onOpenNodeInLab}
        />
      )}

      {subView === "typography" && (
        <TypographyPanel
          searchQuery={searchQuery}
          tierFilter={tierFilter}
          onTierFilterChange={setTierFilter}
          reducedMotion={reducedMotion}
          onCopy={onCopy}
          onJumpToNode={onJumpToNode}
          onOpenNodeInLab={onOpenNodeInLab}
        />
      )}

      {subView === "layouts" && (
        <LayoutsPanel
          searchQuery={searchQuery}
          tierFilter={tierFilter}
          onTierFilterChange={setTierFilter}
          onCopy={onCopy}
          onJumpToNode={onJumpToNode}
          onOpenNodeInLab={onOpenNodeInLab}
        />
      )}

      {subView === "telemetry" && (
        <TelemetryPanel
          searchQuery={searchQuery}
          tierFilter={tierFilter}
          onTierFilterChange={setTierFilter}
          reducedMotion={reducedMotion}
          onCopy={onCopy}
          onJumpToNode={onJumpToNode}
          onOpenNodeInLab={onOpenNodeInLab}
        />
      )}

      {subView === "motifs" && (
        <MotifsPanel
          searchQuery={searchQuery}
          tierFilter={tierFilter}
          onCopy={onCopy}
          onJumpToNode={onJumpToNode}
          onOpenNodeInLab={onOpenNodeInLab}
        />
      )}

      {subView === "audio" && (
        <AudioPanel
          searchQuery={searchQuery}
          tierFilter={tierFilter}
          onCopy={onCopy}
          onJumpToNode={onJumpToNode}
          onOpenNodeInLab={onOpenNodeInLab}
        />
      )}
    </section>
  );
}
