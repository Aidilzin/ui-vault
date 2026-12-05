import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Maximize2,
  Minimize2,
  Monitor,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Tablet,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  nodeById,
  textureNodes,
  typographyNodes,
  vaultRelations,
  type TypographyNode,
} from "../lib/vault-data";
import { resolveStyleTheme } from "../lib/style-theme";
import { loadGoogleFonts } from "../lib/font-loader";
import {
  MAX_LAB_ANIMATIONS,
  MAX_LAB_MOTIFS,
  MAX_LAB_PATTERNS,
  MAX_LAB_TELEMETRY,
  evaluateLabMix,
  pickChaosMix,
  pickRandomCompatibleMix,
  resolveHybridToLabMix,
  type LabState,
  type LabTemplateId,
  type LabViewportMode,
} from "../lib/lab-helpers";
import { triggerVaultAudioById } from "./foundations/registry";
import { getSlotBadgeLabel, resolveLabSlots } from "../lib/lab-slots";
import { DummySitePreview } from "./DummySitePreview";
import { LabControlRail } from "./LabControlRail";
import { LabExportDock } from "./LabExportDock";

export interface MixLabsStudioProps {
  labState: LabState;
  onUpdateLabState: (updater: (prev: LabState) => LabState) => void;
  motionEpoch: number;
  reducedMotion: boolean;
  onCopy: (text: string, label: string) => void;
}

const TEMPLATE_OPTIONS: Array<{ id: LabTemplateId; label: string }> = [
  { id: "landing", label: "SaaS Landing" },
  { id: "workbench", label: "AI Workbench" },
  { id: "editorial", label: "Editorial" },
  { id: "studio", label: "Studio" },
];

export function MixLabsStudio({
  labState,
  onUpdateLabState,
  motionEpoch,
  reducedMotion,
  onCopy,
}: MixLabsStudioProps) {
  const [telemetrySeed, setTelemetrySeed] = useState(0);
  const [labReplayEpoch, setLabReplayEpoch] = useState(0);
  const [introReplayEpoch, setIntroReplayEpoch] = useState(0);
  const [selectedPresetId, setSelectedPresetId] = useState("");
  const [inspectSlots, setInspectSlots] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // On-demand overlay controls (all closed/empty by default so nothing blocks cards on load)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [studioMenuOpen, setStudioMenuOpen] = useState(false);
  const [fireToastEpoch, setFireToastEpoch] = useState(0);
  const [triggerUndoEpoch, setTriggerUndoEpoch] = useState(0);
  const [activeSection, setActiveSection] = useState("platform");
  const [studioPath, setStudioPath] = useState<string | null>(null);

  useEffect(() => {
    if (!labState.typographyId) return;
    const node = nodeById.get(labState.typographyId) as TypographyNode | undefined;
    if (node?.kind === "typography") {
      loadGoogleFonts(node.googleFontsUrl);
    }
  }, [labState.typographyId]);

  const theme = useMemo(
    () => resolveStyleTheme(labState.styleId),
    [labState.styleId]
  );

  const slots = useMemo(
    () => resolveLabSlots(labState.animationIds),
    [labState.animationIds]
  );

  const evaluation = useMemo(
    () =>
      evaluateLabMix(
        labState.styleId,
        labState.animationIds,
        labState.textureId,
        labState.typographyId,
        labState.layoutId,
        labState.telemetryIds,
        labState.patternIds,
        labState.motifIds,
        labState.audioId
      ),
    [
      labState.styleId,
      labState.animationIds,
      labState.textureId,
      labState.typographyId,
      labState.layoutId,
      labState.telemetryIds,
      labState.patternIds,
      labState.motifIds,
      labState.audioId,
    ]
  );

  const handleSelectStyle = (styleId: string) => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => ({ ...prev, styleId }));
  };

  const handleSelectLayout = (layoutId: string | null) => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => ({ ...prev, layoutId }));
  };

  const handleSelectTexture = (textureId: string | null) => {
    setSelectedPresetId("");
    const tex = textureId
      ? textureNodes.find((t) => t.id === textureId)
      : undefined;
    onUpdateLabState((prev) => ({
      ...prev,
      textureId,
      textureOpacity: tex ? tex.defaultOpacity : prev.textureOpacity,
    }));
  };

  const handleSelectTypography = (typographyId: string | null) => {
    setSelectedPresetId("");
    if (typographyId) {
      const typo = typographyNodes.find((t) => t.id === typographyId);
      if (typo) loadGoogleFonts(typo.googleFontsUrl);
    }
    onUpdateLabState((prev) => ({ ...prev, typographyId }));
  };

  const handleToggleTelemetry = (telId: string) => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => {
      const exists = prev.telemetryIds.includes(telId);
      if (exists) {
        return {
          ...prev,
          telemetryIds: prev.telemetryIds.filter((id) => id !== telId),
        };
      }
      if (prev.telemetryIds.length >= MAX_LAB_TELEMETRY) return prev;
      return {
        ...prev,
        telemetryIds: [...prev.telemetryIds, telId],
      };
    });
  };

  const handleTogglePattern = (patId: string) => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => {
      const exists = prev.patternIds.includes(patId);
      if (exists) {
        return { ...prev, patternIds: prev.patternIds.filter((id) => id !== patId) };
      }
      if (prev.patternIds.length >= MAX_LAB_PATTERNS) return prev;
      return { ...prev, patternIds: [...prev.patternIds, patId] };
    });
  };

  const handleToggleMotif = (motId: string) => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => {
      const exists = prev.motifIds.includes(motId);
      if (exists) {
        return { ...prev, motifIds: prev.motifIds.filter((id) => id !== motId) };
      }
      if (prev.motifIds.length >= MAX_LAB_MOTIFS) return prev;
      return { ...prev, motifIds: [...prev.motifIds, motId] };
    });
  };

  const handleSelectAudio = (audId: string | null) => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => ({
      ...prev,
      audioId: audId,
      audioMuted: audId ? false : true,
    }));
    if (audId) {
      triggerVaultAudioById(audId);
    }
  };

  const handleToggleAnimation = (animId: string) => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => {
      const exists = prev.animationIds.includes(animId);
      if (exists) {
        return {
          ...prev,
          animationIds: prev.animationIds.filter((id) => id !== animId),
        };
      }
      if (prev.animationIds.length >= MAX_LAB_ANIMATIONS) return prev;
      return {
        ...prev,
        animationIds: [...prev.animationIds, animId],
      };
    });
  };

  const handleApplyHybrid = (hybridId: string) => {
    setSelectedPresetId(hybridId);
    const hybrid = vaultRelations.hybrids.find((h) => h.id === hybridId);
    if (!hybrid) return;
    const mix = resolveHybridToLabMix(hybrid);
    onUpdateLabState((prev) => ({
      ...prev,
      styleId: mix.styleId,
      layoutId: mix.layoutId,
      animationIds: mix.animationIds,
      textureId: mix.textureId,
      textureOpacity: mix.textureOpacity ?? prev.textureOpacity,
      typographyId: mix.typographyId,
      telemetryIds: mix.telemetryIds,
      patternIds: mix.patternIds,
      motifIds: mix.motifIds,
      audioId: mix.audioId,
      template: mix.suggestedTemplate ?? prev.template,
    }));
  };

  const handleRandomCompatible = () => {
    setSelectedPresetId("");
    const mix = pickRandomCompatibleMix(labState.styleId);
    onUpdateLabState((prev) => ({
      ...prev,
      styleId: mix.styleId,
      animationIds: mix.animationIds,
    }));
  };

  const handleChaosMix = () => {
    setSelectedPresetId("");
    const mix = pickChaosMix(labState.styleId);
    onUpdateLabState((prev) => ({
      ...prev,
      styleId: mix.styleId,
      animationIds: mix.animationIds,
    }));
  };

  const handleClearLayers = () => {
    setSelectedPresetId("");
    onUpdateLabState((prev) => ({
      ...prev,
      layoutId: null,
      animationIds: [],
      textureId: null,
      typographyId: null,
      telemetryIds: [],
      patternIds: [],
      motifIds: [],
      audioId: null,
      audioMuted: true,
    }));
  };

  const combinedEpoch = motionEpoch + labReplayEpoch;
  const totalShadcnItems =
    1 +
    (labState.layoutId ? 1 : 0) +
    (labState.textureId ? 1 : 0) +
    (labState.typographyId ? 1 : 0) +
    labState.telemetryIds.length +
    labState.patternIds.length +
    labState.motifIds.length +
    (labState.audioId ? 1 : 0) +
    labState.animationIds.length;

  return (
    <section className="lab-studio" aria-label="Labs Mix and Match Studio">
      <div className="lab-workspace" data-expanded={expanded}>
        {!expanded && (
          <LabControlRail
            labState={labState}
            selectedPresetId={selectedPresetId}
            onUpdateLabState={onUpdateLabState}
            onApplyHybrid={handleApplyHybrid}
            onRandomCompatible={handleRandomCompatible}
            onChaosMix={handleChaosMix}
            onClearLayers={handleClearLayers}
            onSelectStyle={handleSelectStyle}
            onSelectLayout={handleSelectLayout}
            onSelectTexture={handleSelectTexture}
            onSelectTypography={handleSelectTypography}
            onToggleTelemetry={handleToggleTelemetry}
            onTogglePattern={handleTogglePattern}
            onToggleMotif={handleToggleMotif}
            onSelectAudio={handleSelectAudio}
            onToggleAnimation={handleToggleAnimation}
          />
        )}

        {/* RIGHT LIVE MOCK BROWSER PREVIEW */}
        <div className="lab-stage-col">
          <div className="dummy-browser-chrome">
            <div className="dummy-browser-left">
              <div className="dummy-traffic-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="dummy-browser-url" data-testid="dummy-browser-url" title="Live preview address">
                https://preview.ui-vault.dev/{labState.styleId}/
                {studioPath
                  ? studioPath
                  : `${labState.layoutId ?? labState.template}${!labState.layoutId && activeSection ? `#${activeSection}` : ""}`}
              </div>
            </div>

            <div className="dummy-browser-controls">
              {labState.layoutId && (
                <button
                  type="button"
                  data-testid="layout-override-pill"
                  className="pill-btn rel-mini-pill"
                  data-active="true"
                  title="A Layout shell is overriding the template grid. Click to clear back to the native template."
                  onClick={() => handleSelectLayout(null)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    borderColor: "var(--fui-signal-active, #38bdf8)",
                  }}
                >
                  <span>Layout Override: {labState.layoutId}</span>
                  <X size={11} />
                </button>
              )}

              <div className="lab-vp-group" role="tablist" aria-label="Website content theme">
                {TEMPLATE_OPTIONS.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    role="tab"
                    aria-selected={labState.template === tpl.id}
                    className="pill-btn rel-mini-pill"
                    data-active={labState.template === tpl.id}
                    onClick={() =>
                      onUpdateLabState((prev) => ({ ...prev, template: tpl.id }))
                    }
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>

              <div className="lab-vp-group" role="group" aria-label="Browser viewport size">
                {(
                  [
                    { id: "desktop", label: "Desktop", icon: Monitor },
                    { id: "tablet", label: "768px", icon: Tablet },
                    { id: "mobile", label: "390px", icon: Smartphone },
                  ] as Array<{ id: LabViewportMode; label: string; icon: typeof Monitor }>
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className="pill-btn rel-mini-pill"
                    data-active={labState.viewport === id}
                    onClick={() =>
                      onUpdateLabState((prev) => ({ ...prev, viewport: id }))
                    }
                  >
                    <Icon size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="pill-btn rel-mini-pill"
                data-active={Boolean(labState.audioId && !labState.audioMuted)}
                title={
                  labState.audioId
                    ? labState.audioMuted
                      ? "Unmute Micro-Audio feedback"
                      : "Mute Micro-Audio feedback"
                    : "Enable default Ceramic Soft Tap audio"
                }
                onClick={() => {
                  if (!labState.audioId) {
                    handleSelectAudio("ceramic-soft-tap");
                  } else {
                    const nextMuted = !labState.audioMuted;
                    onUpdateLabState((prev) => ({ ...prev, audioMuted: nextMuted }));
                    if (!nextMuted) triggerVaultAudioById(labState.audioId);
                  }
                }}
              >
                {labState.audioId && !labState.audioMuted ? (
                  <Volume2 size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                ) : (
                  <VolumeX size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                )}
                {labState.audioId && !labState.audioMuted ? "Audio" : "Muted"}
              </button>

              <button
                type="button"
                className="pill-btn rel-mini-pill"
                data-active={inspectSlots}
                onClick={() => setInspectSlots((v) => !v)}
              >
                <Eye size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                Inspect Slots
              </button>

              <button
                type="button"
                className="btn-fui"
                style={{ height: 24, fontSize: 10, padding: "0 7px" }}
                onClick={() => setLabReplayEpoch((n) => n + 1)}
              >
                <RotateCcw size={11} />
                <span>Replay</span>
              </button>

              <button
                type="button"
                className="btn-fui"
                style={{ height: 24, fontSize: 10, padding: "0 7px" }}
                onClick={() => setExpanded((v) => !v)}
                aria-label={expanded ? "Collapse preview" : "Expand preview"}
              >
                {expanded ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                <span>{expanded ? "Rail" : "Expand"}</span>
              </button>
            </div>
          </div>

          {/* Active Layer Chips */}
          <div className="lab-toolbar" style={{ padding: "5px 10px" }}>
            <div className="lab-active-chips">
              {labState.layoutId && (
                <div className="lab-active-chip" data-backdrop="true">
                  <span className="lab-chip-slot-pill">LAY</span>
                  <span className="lab-active-chip-name">{labState.layoutId}</span>
                  <button
                    type="button"
                    className="lab-chip-remove"
                    onClick={() => handleSelectLayout(null)}
                    aria-label={`Remove layout ${labState.layoutId}`}
                  >
                    <X size={11} />
                  </button>
                </div>
              )}

              {labState.textureId && (
                <div className="lab-active-chip" data-backdrop="true">
                  <span className="lab-chip-slot-pill">TEX</span>
                  <span className="lab-active-chip-name">
                    {labState.textureId} ({Math.round(labState.textureOpacity * 100)}%)
                  </span>
                  <button
                    type="button"
                    className="lab-chip-remove"
                    onClick={() => handleSelectTexture(null)}
                    aria-label={`Remove texture ${labState.textureId}`}
                  >
                    <X size={11} />
                  </button>
                </div>
              )}

              {labState.typographyId && (
                <div className="lab-active-chip" data-backdrop="true">
                  <span className="lab-chip-slot-pill">TYPE</span>
                  <span className="lab-active-chip-name">{labState.typographyId}</span>
                  <button
                    type="button"
                    className="lab-chip-remove"
                    onClick={() => handleSelectTypography(null)}
                    aria-label={`Remove typography ${labState.typographyId}`}
                  >
                    <X size={11} />
                  </button>
                </div>
              )}

              {labState.telemetryIds.map((telId) => (
                <div key={telId} className="lab-active-chip" data-backdrop="true">
                  <span className="lab-chip-slot-pill">TEL</span>
                  <span className="lab-active-chip-name">{telId}</span>
                  <button
                    type="button"
                    className="lab-chip-remove"
                    onClick={() => handleToggleTelemetry(telId)}
                    aria-label={`Remove telemetry ${telId}`}
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}

              {labState.telemetryIds.length > 0 && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  onClick={() => setTelemetrySeed((n) => n + 1)}
                  title="Simulate live telemetry data"
                >
                  <RefreshCw size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                  Simulate
                </button>
              )}

              {labState.animationIds.map((animId) => (
                <div key={animId} className="lab-active-chip">
                  <span className="lab-active-chip-name">{animId}</span>
                  <span className="lab-chip-slot-pill">
                    {getSlotBadgeLabel(animId)}
                  </span>
                  <button
                    type="button"
                    className="lab-chip-remove"
                    onClick={() => handleToggleAnimation(animId)}
                    aria-label={`Remove ${animId}`}
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}

              {slots.overlay.includes("velocity-dismiss-drawer") && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  data-active={drawerOpen}
                  onClick={() => setDrawerOpen((v) => !v)}
                >
                  {drawerOpen ? "Close Sheet" : "Open Drawer"}
                </button>
              )}

              {slots.overlay.includes("stacked-toast-deck") && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  onClick={() => setFireToastEpoch((n) => n + 1)}
                >
                  Fire Toast
                </button>
              )}

              {labState.patternIds.includes("command-palette") && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  data-active={commandOpen}
                  onClick={() => setCommandOpen((v) => !v)}
                >
                  ⌘K Command
                </button>
              )}

              {labState.patternIds.includes("shortcut-cheat-sheet") && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  data-active={shortcutsOpen}
                  onClick={() => setShortcutsOpen((v) => !v)}
                >
                  ? Shortcuts
                </button>
              )}

              {labState.patternIds.includes("inline-undo-bar") && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  onClick={() => setTriggerUndoEpoch((n) => n + 1)}
                >
                  Trigger Undo
                </button>
              )}

              {labState.patternIds.includes("fullscreen-editorial-menu") && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  data-active={studioMenuOpen}
                  onClick={() => setStudioMenuOpen((v) => !v)}
                >
                  {studioMenuOpen ? "Close Menu" : "Open Menu"}
                </button>
              )}

              {slots.introPreloader.length > 0 && (
                <button
                  type="button"
                  data-testid="replay-intro-btn"
                  className="pill-btn rel-mini-pill"
                  onClick={() => setIntroReplayEpoch((n) => n + 1)}
                >
                  <RotateCcw size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                  Replay Intro
                </button>
              )}

              {slots.heroBgPrimary && (
                <label className="lab-opacity-control">
                  <span className="fui-mono-label">HERO BG</span>
                  <input
                    type="range"
                    min={15}
                    max={95}
                    step={5}
                    value={Math.round(labState.backdropOpacity * 100)}
                    onChange={(e) => {
                      const val = Number(e.target.value) / 100;
                      onUpdateLabState((prev) => ({ ...prev, backdropOpacity: val }));
                    }}
                    aria-label="Hero backdrop opacity"
                  />
                  <span className="fui-mono-label" style={{ width: 28 }}>
                    {Math.round(labState.backdropOpacity * 100)}%
                  </span>
                </label>
              )}
            </div>
          </div>

          {/* Mock Browser Canvas Frame */}
          <div className="dummy-browser-canvas">
            <div className="dummy-browser-frame" data-viewport={labState.viewport}>
              <DummySitePreview
                theme={theme}
                layoutId={labState.layoutId}
                textureId={labState.textureId}
                textureOpacity={labState.textureOpacity}
                typographyId={labState.typographyId}
                telemetryIds={labState.telemetryIds}
                patternIds={labState.patternIds}
                motifIds={labState.motifIds}
                audioId={labState.audioId}
                audioMuted={labState.audioMuted}
                telemetrySeed={telemetrySeed}
                onSimulateTelemetry={() => setTelemetrySeed((n) => n + 1)}
                template={labState.template}
                viewport={labState.viewport}
                slots={slots}
                backdropOpacity={labState.backdropOpacity}
                inspectSlots={inspectSlots}
                epoch={combinedEpoch}
                reducedMotion={reducedMotion}
                onReplay={() => setLabReplayEpoch((n) => n + 1)}
                drawerOpen={drawerOpen}
                onDrawerOpenChange={setDrawerOpen}
                commandOpen={commandOpen}
                onCommandOpenChange={setCommandOpen}
                shortcutsOpen={shortcutsOpen}
                onShortcutsOpenChange={setShortcutsOpen}
                studioMenuOpen={studioMenuOpen}
                onStudioMenuOpenChange={setStudioMenuOpen}
                introReplayEpoch={introReplayEpoch}
                fireToastEpoch={fireToastEpoch}
                triggerUndoEpoch={triggerUndoEpoch}
                onActiveSectionChange={setActiveSection}
                onStudioPathChange={setStudioPath}
              />
            </div>
          </div>
        </div>
      </div>

      <LabExportDock
        labState={labState}
        theme={theme}
        evaluation={evaluation}
        totalShadcnItems={totalShadcnItems}
        onCopy={onCopy}
      />
    </section>
  );
}
