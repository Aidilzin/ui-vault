import { useMemo, useState } from "react";
import { Command, Cpu, FileCode2, Play, RefreshCw, Terminal as TerminalIcon } from "lucide-react";
import { FileTreeExplorer, type FileTreeNode } from "@vault/patterns/file-tree-explorer/file-tree-explorer";
import { CascaderSelect } from "@vault/patterns/cascader-select/cascader-select";
import { CopyableTerminal } from "@vault/patterns/copyable-terminal/copyable-terminal";
import { ResizableSplitPane } from "@vault/patterns/resizable-split-pane/resizable-split-pane";
import { HardStateSurface, type HardStateMode } from "@vault/patterns/hard-state-surface/hard-state-surface";
import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { EditorialFleuron } from "@vault/motifs/editorial-fleuron";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { EmptyGlyphFrame } from "@vault/motifs/empty-glyph-frame";
import { KineticStatusPill } from "@vault/animations/micro-feedback/kinetic-status-pill";
import { SlideToCommit } from "@vault/animations/micro-feedback/slide-to-commit";
import { HoldToConfirm } from "@vault/animations/micro-feedback/hold-to-confirm";
import { DetentRotaryKnob } from "@vault/animations/micro-feedback/detent-rotary-knob";
import { ElasticSlider } from "@vault/animations/physics-optics/elastic-slider";
import { ExpandableToolbar } from "@vault/animations/layout-morph/expandable-toolbar";
import { AnimatedConnectorBeam } from "@vault/animations/physics-optics/animated-connector-beam";
import { renderTelemetryWidget } from "../foundations/registry";
import { SlotInspectorWrap, renderWorkspaceWidget } from "../DummySiteSlots";
import { ComponentFx, FxTarget, useLayoutPlan } from "../lab-fx";
import {
  ActiveLoaderMotifs,
  DeployBeacon,
  getActiveLoaderMotifIds,
  getDeployButtonLabel,
  type DummyTemplateProps,
} from "./shared";

interface WorkspaceFileBuffer {
  id: string;
  path: string;
  lang: string;
  summary: string;
  lines: Array<{ type: "ctx" | "add" | "del"; code: string }>;
}

const WORKSPACE_FILES: FileTreeNode[] = [
  {
    id: "runtime",
    name: "runtime",
    kind: "folder",
    children: [
      { id: "edge-router", name: "edge-router.ts", kind: "file", meta: "4.8 KB" },
      { id: "frame-budget", name: "frame-budget.ts", kind: "file", meta: "2.3 KB" },
    ],
  },
  {
    id: "tokens",
    name: "tokens",
    kind: "folder",
    children: [
      { id: "contrast-guard", name: "contrast-guard.ts", kind: "file", meta: "3.1 KB" },
    ],
  },
  { id: "patch-plan", name: "patch-plan.json", kind: "file", meta: "1.9 KB" },
];

const FILE_BUFFERS: Record<string, WorkspaceFileBuffer> = {
  "edge-router": {
    id: "edge-router",
    path: "runtime/edge-router.ts",
    lang: "TypeScript",
    summary: "Deterministic regional failover with sub-15ms p99 route dispatch.",
    lines: [
      { type: "ctx", code: "export function resolveEdgePop(region: string, budgetMs = 15) {" },
      { type: "del", code: "  return clusterMap.get(region) ?? fallbackCluster;" },
      { type: "add", code: "  const candidate = selectLowestP99(region, budgetMs);" },
      { type: "add", code: "  return candidate.healthy ? candidate : failOverAtomic(region);" },
      { type: "ctx", code: "}" },
    ],
  },
  "frame-budget": {
    id: "frame-budget",
    path: "runtime/frame-budget.ts",
    lang: "TypeScript",
    summary: "Monitors compositor frame time and flags layout thrash in CI.",
    lines: [
      { type: "ctx", code: "export function assertCompositorBudget(samples: number[]) {" },
      { type: "del", code: "  return Math.max(...samples) < 33.3;" },
      { type: "add", code: "  const p99 = percentile(samples, 0.99);" },
      { type: "add", code: "  return p99 <= 16.67; // strict 60fps gate" },
      { type: "ctx", code: "}" },
    ],
  },
  "contrast-guard": {
    id: "contrast-guard",
    path: "tokens/contrast-guard.ts",
    lang: "TypeScript",
    summary: "Enforces >= 4.5:1 WCAG AA contrast for accent text across light & dark surfaces.",
    lines: [
      { type: "ctx", code: "export function resolveAccentText(accent: string, bg: string) {" },
      { type: "del", code: "  return accent;" },
      { type: "add", code: "  if (contrastRatio(accent, bg) >= 4.5) return accent;" },
      { type: "add", code: "  return darkenUntilReadable(accent, bg, 4.6);" },
      { type: "ctx", code: "}" },
    ],
  },
  "patch-plan": {
    id: "patch-plan",
    path: "patch-plan.json",
    lang: "JSON",
    summary: "Verified agent execution manifest targeting 42 global PoPs.",
    lines: [
      { type: "ctx", code: '{' },
      { type: "ctx", code: '  "session": "run-408",' },
      { type: "add", code: '  "checks": ["typecheck", "wcag-contrast", "zero-root-leak"],' },
      { type: "add", code: '  "status": "approved"' },
      { type: "ctx", code: '}' },
    ],
  },
};

export function WorkbenchTemplate({
  theme,
  slots,
  telemetryIds,
  patternIds,
  motifIds,
  telemetrySeed,
  onSimulateTraffic,
  inspectSlots,
  epoch,
  reducedMotion,
  deployStage,
  onDeploy,
  onOpenCommand,
}: DummyTemplateProps) {
  const [activeFileId, setActiveFileId] = useState<string>("edge-router");
  const [centerTab, setCenterTab] = useState<"agent" | "diff" | "terminal">("agent");
  const [surfaceMode, setSurfaceMode] = useState<HardStateMode>("ready");
  const [runCount, setRunCount] = useState(1);
  const [budgetLevel, setBudgetLevel] = useState(65);
  const [clusterLabel, setClusterLabel] = useState("us-east (IAD)");

  const activeBuffer = FILE_BUFFERS[activeFileId] ?? FILE_BUFFERS["edge-router"];

  const hasCascader = patternIds.includes("cascader-select");
  const hasSplitPane = patternIds.includes("resizable-split-pane");
  // Seeded layout plan: explorer side, inspector placement, pane ratios, topbar density.
  const plan = useLayoutPlan("workbench", { hasSplitPane });
  const hasSlideCommit = slots.heroCta.includes("slide-to-commit");
  const hasHoldConfirm = slots.heroCta.includes("hold-to-confirm");
  const hasKineticStatus = slots.nav.includes("kinetic-status-pill");
  const hasExpandableBar = slots.nav.includes("expandable-toolbar");
  const hasRotaryKnob = slots.stateControl.includes("detent-rotary-knob");
  const hasElasticSlider = slots.stateControl.includes("elastic-slider");
  const hasConnectorBeam = slots.visualPlate.includes("animated-connector-beam");

  const hasHudBrackets = motifIds.includes("hud-corner-brackets");
  const hasFleuron = motifIds.includes("editorial-fleuron");
  const hasRuler = motifIds.includes("measurement-ruler");
  const hasBarcode = motifIds.includes("serial-barcode-tag");
  const hasKbdCap = motifIds.includes("tactile-kbd-cap");
  const hasEmptyGlyph = motifIds.includes("empty-glyph-frame");
  const activeLoaderMotifs = getActiveLoaderMotifIds(motifIds);

  const activeTelemetry = useMemo(
    () => (telemetryIds.length > 0 ? telemetryIds : ["inline-sparkline", "segmented-quota-bar"]),
    [telemetryIds]
  );

  // Derived operational metrics from live budget control
  const tokenCeilingK = Math.round(32 + budgetLevel * 2.24);
  const maxConcurrency = Math.max(2, Math.round(budgetLevel / 6));
  const estHourlyCost = (0.45 + budgetLevel * 0.032).toFixed(2);

  const centerWorkspacePane = (
    <main className="dummy-wb-center" data-testid="workbench-center-pane">
      {/* Center Pane Header Tabs + Run Task + Hard State */}
      <div
        className="dummy-wb-pane-bar"
        style={{
          background: theme.surface,
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          {(
            [
              { id: "agent", label: "Agent Run", icon: Cpu },
              { id: "diff", label: activeBuffer.path, icon: FileCode2 },
              { id: "terminal", label: "Terminal", icon: TerminalIcon },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <FxTarget key={id} id={`workbench.tab.${id}`} kind="chip">
            <button
              type="button"
              data-wb-tab={id}
              aria-selected={centerTab === id}
              onClick={() => setCenterTab(id)}
              style={{
                appearance: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "4px 9px",
                borderRadius: theme.radius,
                border: `1px solid ${centerTab === id ? theme.borderStrong : "transparent"}`,
                background: centerTab === id ? theme.elevated : "transparent",
                color: centerTab === id ? theme.accentTextSurface : theme.surfaceMuted,
                fontFamily: theme.fontMono,
                fontSize: 10,
                fontWeight: centerTab === id ? 700 : 500,
              }}
            >
              <Icon size={11} />
              <span>{label}</span>
            </button>
            </FxTarget>
          ))}
        </div>

        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <div role="group" aria-label="Workspace state" style={{ display: "inline-flex", gap: 3 }}>
            {(["ready", "loading", "empty", "error"] as HardStateMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                data-state-mode={mode}
                aria-pressed={surfaceMode === mode}
                onClick={() => setSurfaceMode(mode)}
                style={{
                  appearance: "none",
                  cursor: "pointer",
                  padding: "2px 6px",
                  borderRadius: theme.radius,
                  border: `1px solid ${surfaceMode === mode ? theme.borderStrong : theme.border}`,
                  background: surfaceMode === mode ? theme.accent : "transparent",
                  color: surfaceMode === mode ? theme.accentInk : theme.surfaceMuted,
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  fontWeight: 600,
                  textTransform: "capitalize",
                }}
              >
                {mode}
              </button>
            ))}
          </div>

          <FxTarget id="workbench.btn.run" kind="button">
          <button
            type="button"
            data-testid="workbench-run-task-btn"
            onClick={() => {
              setSurfaceMode("ready");
              setRunCount((n) => n + 1);
            }}
            style={{
              appearance: "none",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "4px 9px",
              borderRadius: theme.radius,
              border: `1px solid ${theme.borderStrong}`,
              background: theme.accent,
              color: theme.accentInk,
              fontFamily: theme.fontMono,
              fontSize: 10,
              fontWeight: 700,
            }}
          >
            <Play size={10} />
            <span>Run Agent Task (#{runCount})</span>
            {activeLoaderMotifs.length > 0 && (
              <ActiveLoaderMotifs motifIds={activeLoaderMotifs} size={14} />
            )}
          </button>
          </FxTarget>
        </div>
      </div>

      {/* Center Pane Content Body */}
      <div className="dummy-wb-center-body">
        <HardStateSurface
          mode={surfaceMode}
          allowSwitch={false}
          loadingIndicator={
            activeLoaderMotifs.length > 0 ? (
              <ActiveLoaderMotifs motifIds={activeLoaderMotifs} size={20} />
            ) : undefined
          }
          emptyEmblem={
            hasEmptyGlyph ? <EmptyGlyphFrame size={56} label="Empty workspace" /> : undefined
          }
          onRetry={() => setSurfaceMode("ready")}
        >
          {centerTab === "agent" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Active Buffer Context Strip */}
              {(() => {
                const bufferStrip = (
                  <div
                    data-testid="workbench-active-buffer"
                    style={{
                      padding: "10px 12px",
                      border: `1px solid ${theme.border}`,
                      borderRadius: theme.radius,
                      background: theme.surface,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: theme.fontMono, fontSize: 10.5, fontWeight: 700, color: theme.accentTextSurface }}>
                        {activeBuffer.path}
                      </div>
                      <div style={{ fontSize: 12, color: theme.surfaceMuted, marginTop: 2 }}>
                        {activeBuffer.summary}
                      </div>
                    </div>
                    <span style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.surfaceMuted }}>
                      {activeBuffer.lang} · RUN #{407 + runCount}
                    </span>
                  </div>
                );
                return hasHudBrackets ? (
                  <HudCornerBrackets size={10} label={activeBuffer.path}>
                    {bufferStrip}
                  </HudCornerBrackets>
                ) : (
                  bufferStrip
                );
              })()}

              {/* Active AI-Agentic Primitives */}
              {slots.aiConsole.length > 0 ? (
                <SlotInspectorWrap
                  slot="ai-console"
                  activeIds={slots.aiConsole}
                  inspectSlots={inspectSlots}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {slots.aiConsole.map((id) => (
                      <div
                        key={`${id}-${runCount}`}
                        style={{
                          padding: 12,
                          border: `1px solid ${theme.border}`,
                          borderRadius: theme.radius,
                          background: theme.surface,
                        }}
                      >
                        {renderWorkspaceWidget(id, theme, epoch + runCount)}
                      </div>
                    ))}
                  </div>
                </SlotInspectorWrap>
              ) : (
                <div
                  style={{
                    border: `1px solid ${theme.border}`,
                    borderRadius: theme.radius,
                    background: theme.surface,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "7px 12px",
                      borderBottom: `1px solid ${theme.border}`,
                      fontFamily: theme.fontMono,
                      fontSize: 9.5,
                      color: theme.surfaceMuted,
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>PATCH PREVIEW · {activeBuffer.path}</span>
                    <span style={{ color: theme.pairInk }}>+2 / -1 LINES</span>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: "10px 12px",
                      fontFamily: theme.fontMono,
                      fontSize: 11,
                      lineHeight: 1.6,
                      overflowX: "auto",
                    }}
                  >
                    {activeBuffer.lines.map((line, i) => (
                      <div
                        key={i}
                        style={{
                          padding: "1px 6px",
                          background:
                            line.type === "add"
                              ? theme.pairBg
                              : line.type === "del"
                                ? theme.clashBg
                                : "transparent",
                          color:
                            line.type === "add"
                              ? theme.pairInk
                              : line.type === "del"
                                ? theme.clashInk
                                : theme.surfaceInk,
                        }}
                      >
                        {line.type === "add" ? "+ " : line.type === "del" ? "- " : "  "}
                        {line.code}
                      </div>
                    ))}
                  </pre>
                </div>
              )}

              {/* Embedded Command Terminal */}
              <CopyableTerminal
                title={`${clusterLabel} · session-${407 + runCount}`}
                tabs={[
                  {
                    id: "verify",
                    label: "verify",
                    command: `npx aether-cli verify ${activeBuffer.path} --budget=${tokenCeilingK}k --concurrency=${maxConcurrency}`,
                  },
                  {
                    id: "deploy",
                    label: "deploy",
                    command: `npx aether-cli deploy --cluster="${clusterLabel}" --style=${theme.styleId}`,
                  },
                ]}
              />
            </div>
          )}

          {centerTab === "diff" && (
            <div
              data-testid="workbench-diff-view"
              style={{
                border: `1px solid ${theme.border}`,
                borderRadius: theme.radius,
                background: theme.surface,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "8px 12px",
                  borderBottom: `1px solid ${theme.border}`,
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  color: theme.accentTextSurface,
                  fontWeight: 700,
                }}
              >
                {activeBuffer.path} — {activeBuffer.summary}
              </div>
              <pre
                style={{
                  margin: 0,
                  padding: 12,
                  fontFamily: theme.fontMono,
                  fontSize: 11,
                  lineHeight: 1.65,
                  overflowX: "auto",
                }}
              >
                {activeBuffer.lines.map((line, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "2px 6px",
                      background:
                        line.type === "add"
                          ? theme.pairBg
                          : line.type === "del"
                            ? theme.clashBg
                            : "transparent",
                      color:
                        line.type === "add"
                          ? theme.pairInk
                          : line.type === "del"
                            ? theme.clashInk
                            : theme.surfaceInk,
                    }}
                  >
                    {line.type === "add" ? "+ " : line.type === "del" ? "- " : "  "}
                    {line.code}
                  </div>
                ))}
              </pre>
            </div>
          )}

          {centerTab === "terminal" && (
            <CopyableTerminal
              title="workspace-shell"
              tabs={[
                {
                  id: "test",
                  label: "test",
                  command: `npm run typecheck && npm run check:vault`,
                },
                {
                  id: "trace",
                  label: "trace",
                  command: `aether trace --file=${activeBuffer.path} --limit=${tokenCeilingK}k`,
                },
              ]}
            />
          )}
        </HardStateSurface>
        {hasRuler && (
          <div style={{ paddingTop: 2 }}>
            <MeasurementRuler />
          </div>
        )}
      </div>
    </main>
  );

  const rightInspectorPane = (
    <aside className="dummy-wb-inspector" data-testid="workbench-inspector-pane">
      <div
        className="dummy-wb-pane-bar"
        style={{
          background: theme.surface,
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <span style={{ fontFamily: theme.fontMono, fontSize: 10, fontWeight: 700, color: theme.accentTextSurface }}>
          LIVE TELEMETRY &amp; BUDGET
        </span>
        <button
          type="button"
          onClick={onSimulateTraffic}
          style={{
            appearance: "none",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "2px 7px",
            borderRadius: theme.radius,
            border: `1px solid ${theme.borderStrong}`,
            background: "transparent",
            color: theme.surfaceInk,
            fontFamily: theme.fontMono,
            fontSize: 9.5,
          }}
        >
          <RefreshCw size={10} />
          <span>Simulate</span>
        </button>
      </div>

      <div className="dummy-wb-inspector-body">
        {/* Live Concurrency / Token Budget Control */}
        <FxTarget id="workbench.panel.budget" kind="panel">
        <div
          data-testid="workbench-budget-card"
          style={{
            padding: 12,
            border: `1px solid ${theme.border}`,
            borderRadius: theme.radius,
            background: theme.surface,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.surfaceMuted }}>
              TOKEN BUDGET
            </span>
            <strong
              data-testid="workbench-budget-value"
              style={{ fontFamily: theme.fontMono, fontSize: 13, color: theme.accentTextSurface }}
            >
              {tokenCeilingK}k tok / {maxConcurrency} workers
            </strong>
          </div>

          <SlotInspectorWrap
            slot="state-control"
            activeIds={slots.stateControl}
            inspectSlots={inspectSlots}
          >
            {hasRotaryKnob ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "4px 0" }}>
                <DetentRotaryKnob
                  value={budgetLevel}
                  min={10}
                  max={100}
                  step={5}
                  label="CONCURRENCY"
                  onChange={setBudgetLevel}
                />
              </div>
            ) : hasElasticSlider ? (
              <ElasticSlider
                defaultValue={budgetLevel}
                min={10}
                max={100}
                accentColor={theme.accent}
                onChange={setBudgetLevel}
              />
            ) : (
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={budgetLevel}
                aria-label="Token budget ceiling"
                onChange={(e) => setBudgetLevel(Number(e.target.value))}
                style={{ width: "100%", accentColor: theme.accent }}
              />
            )}
          </SlotInspectorWrap>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: theme.fontMono,
              fontSize: 9.5,
              color: theme.surfaceMuted,
              borderTop: `1px solid ${theme.border}`,
              paddingTop: 6,
            }}
          >
            <span>CLUSTER: {clusterLabel}</span>
            <span>EST. ${estHourlyCost}/hr</span>
          </div>
        </div>
        </FxTarget>

        {hasFleuron && (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <EditorialFleuron />
          </div>
        )}

        {/* Active Telemetry Gauges */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {activeTelemetry.map((telId) => (
            <div
              key={telId}
              style={{
                padding: 10,
                border: `1px solid ${theme.border}`,
                borderRadius: theme.radius,
                background: theme.surface,
              }}
            >
              <ComponentFx id={telId}>
                {renderTelemetryWidget(telId, {
                  seed: telemetrySeed,
                  reducedMotion,
                })}
              </ComponentFx>
            </div>
          ))}
        </div>

        {hasConnectorBeam && (
          <div
            style={{
              padding: 10,
              border: `1px solid ${theme.border}`,
              borderRadius: theme.radius,
              background: theme.surface,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <AnimatedConnectorBeam fromLabel="PLANNER" toLabel="EDGE" beamColor={theme.accent} />
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <div
      className="dummy-wb-shell"
      data-testid="workbench-app-shell"
      data-density={plan.variants.density}
    >
      {/* Top Slim Command Bar (Zero Marketing Hero) */}
      <header
        className="dummy-wb-topbar"
        style={{
          background: theme.surface,
          borderBottom: `${theme.borderWidth} solid ${theme.border}`,
          color: theme.surfaceInk,
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div className="dummy-brand">
            <span
              className="dummy-brand-dot"
              style={{ background: theme.accent, color: theme.accentInk, borderRadius: theme.radius }}
            >
              A
            </span>
            <span style={{ fontFamily: theme.fontMono, fontWeight: 700, fontSize: 11.5 }}>
              AETHER
            </span>
          </div>
          <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.surfaceMuted }}>
            / runtime / {activeBuffer.path}
          </span>

          {hasCascader ? (
            <div style={{ transform: "scale(0.88)", transformOrigin: "left center" }}>
              <CascaderSelect
                onChange={(path) => {
                  const last = path[path.length - 1];
                  if (last) setClusterLabel(last);
                }}
              />
            </div>
          ) : (
            <select
              aria-label="Target cluster"
              value={clusterLabel}
              onChange={(e) => setClusterLabel(e.target.value)}
              style={{
                padding: "3px 7px",
                borderRadius: theme.radius,
                border: `1px solid ${theme.borderStrong}`,
                background: theme.elevated,
                color: theme.surfaceInk,
                fontFamily: theme.fontMono,
                fontSize: 10,
              }}
            >
              <option value="us-east (IAD)">us-east (IAD)</option>
              <option value="eu-central (FRA)">eu-central (FRA)</option>
              <option value="ap-south (SIN)">ap-south (SIN)</option>
            </select>
          )}
        </div>

        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette"
            style={{
              appearance: "none",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: hasKbdCap ? "0" : "3px 8px",
              borderRadius: theme.radius,
              border: hasKbdCap ? "none" : `1px solid ${theme.borderStrong}`,
              background: hasKbdCap ? "transparent" : theme.elevated,
              color: theme.surfaceInk,
              fontFamily: theme.fontMono,
              fontSize: 10,
            }}
          >
            {hasKbdCap ? (
              <span style={{ transform: "scale(0.8)", transformOrigin: "center", display: "inline-flex" }}>
                <TactileKbdCap keys={["⌘", "K"]} />
              </span>
            ) : (
              <>
                <Command size={10} />
                <span>⌘K</span>
              </>
            )}
          </button>

          {hasKineticStatus ? (
            <KineticStatusPill />
          ) : (
            <DeployBeacon deployStage={deployStage} idleLabel="AGENT READY" />
          )}

          {hasSlideCommit ? (
            <div style={{ transform: "scale(0.82)", transformOrigin: "right center" }}>
              <SlideToCommit
                label="Slide to Deploy"
                committedLabel="Live ✓"
                accentColor={theme.accent}
                onCommit={onDeploy}
              />
            </div>
          ) : hasHoldConfirm ? (
            <HoldToConfirm
              label="Hold Deploy"
              confirmedLabel="Live ✓"
              accentColor={theme.accent}
              onConfirm={onDeploy}
            />
          ) : (
            <button
              type="button"
              className="dummy-nav-cta"
              data-deploy-stage={deployStage}
              onClick={onDeploy}
              style={{
                background: theme.accent,
                color: theme.accentInk,
                borderRadius: theme.radius,
                border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                fontFamily: theme.fontMono,
              }}
            >
              {getDeployButtonLabel(deployStage)}
            </button>
          )}
        </div>
      </header>

      {/* 3-Pane Operational App Body */}
      <div
        className="dummy-wb-grid"
        data-split={hasSplitPane}
        data-explorer={plan.variants.explorer}
        data-inspector={plan.variants.inspector}
        data-ratio={plan.variants.ratio}
      >
        {/* Left Explorer Rail */}
        <aside
          className="dummy-wb-explorer"
          data-testid="workbench-explorer-pane"
          style={{
            background: theme.surface,
            borderRight: `1px solid ${theme.border}`,
          }}
        >
          <div
            className="dummy-wb-pane-bar"
            style={{ borderBottom: `1px solid ${theme.border}` }}
          >
            <span style={{ fontFamily: theme.fontMono, fontSize: 10, fontWeight: 700, color: theme.accentTextSurface }}>
              EXPLORER
            </span>
            <span style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.surfaceMuted }}>
              4 FILES
            </span>
          </div>
          <div style={{ padding: 8 }}>
            <FileTreeExplorer
              nodes={WORKSPACE_FILES}
              onSelect={(node) => {
                if (node.kind === "file" && FILE_BUFFERS[node.id]) {
                  setActiveFileId(node.id);
                }
              }}
            />
          </div>
          {hasBarcode && (
            <div style={{ marginTop: "auto", padding: "10px 10px 12px", borderTop: `1px solid ${theme.border}` }}>
              <SerialBarcodeTag code={`RUN-${407 + runCount}-OK`} />
            </div>
          )}
        </aside>

        {/* Center + Right Inspector (ResizableSplitPane when active) */}
        {hasSplitPane ? (
          <div style={{ minWidth: 0 }}>
            <ResizableSplitPane
              defaultRatio={62}
              minRatio={42}
              maxRatio={76}
              left={centerWorkspacePane}
              right={rightInspectorPane}
            />
          </div>
        ) : (
          <>
            {centerWorkspacePane}
            {rightInspectorPane}
          </>
        )}
      </div>

      {/* Floating Bottom-Center Workspace Utility Bar (when expandable-toolbar active) */}
      {hasExpandableBar && (
        <div className="dummy-wb-floating-bar">
          <ExpandableToolbar
            accentColor={theme.accent}
            items={[
              { id: "agent", label: "Agent", detail: `Run #${407 + runCount} active on ${activeBuffer.path}.` },
              { id: "diff", label: "Diff", detail: `Inspecting staged patch for ${activeBuffer.path}.` },
              { id: "terminal", label: "Terminal", detail: `Cluster ${clusterLabel} · ${tokenCeilingK}k budget.` },
            ]}
            onSelect={(id) => {
              if (id === "agent" || id === "diff" || id === "terminal") {
                setCenterTab(id);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
