import { useMemo, useRef, useState, type CSSProperties } from "react";
import {
  applyTypographyOverride,
  getScopedStageStyle,
  type ResolvedStyleTheme,
} from "../lib/style-theme";
import type { LabTemplateId, LabViewportMode } from "../lib/lab-helpers";
import type { ResolvedLabSlots } from "../lib/lab-slots";
import { nodeById, type TextureNode } from "../lib/vault-data";
import {
  renderMotifWidget,
  renderPatternSandbox,
  triggerVaultAudioById,
} from "./foundations/registry";
import { DummyFloatingDock, DummyOverlayPortal } from "./DummySiteSlots";
import { LandingTemplate } from "./templates/LandingTemplate";
import { WorkbenchTemplate } from "./templates/WorkbenchTemplate";
import { EditorialTemplate } from "./templates/EditorialTemplate";
import { LayoutShellOverride } from "./templates/LayoutShellOverride";

export interface DummySitePreviewProps {
  theme: ResolvedStyleTheme;
  layoutId: string | null;
  textureId: string | null;
  textureOpacity: number;
  typographyId: string | null;
  telemetryIds: string[];
  patternIds?: string[];
  motifIds?: string[];
  audioId?: string | null;
  audioMuted?: boolean;
  telemetrySeed: number;
  onSimulateTelemetry: () => void;
  template: LabTemplateId;
  viewport: LabViewportMode;
  slots: ResolvedLabSlots;
  backdropOpacity: number;
  inspectSlots: boolean;
  epoch: number;
  reducedMotion: boolean;
  onReplay: () => void;
}

export function DummySitePreview({
  theme: baseTheme,
  layoutId,
  textureId,
  textureOpacity,
  typographyId,
  telemetryIds,
  patternIds = [],
  motifIds = [],
  audioId = null,
  audioMuted = true,
  telemetrySeed,
  onSimulateTelemetry,
  template,
  viewport,
  slots,
  backdropOpacity,
  inspectSlots,
  epoch,
  reducedMotion,
  onReplay,
}: DummySitePreviewProps) {
  const browserScrollRef = useRef<HTMLDivElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [toastOpen, setToastOpen] = useState(true);

  const theme = useMemo(
    () => applyTypographyOverride(baseTheme, typographyId),
    [baseTheme, typographyId]
  );

  const activeTexture = useMemo(() => {
    if (!textureId) return null;
    const node = nodeById.get(textureId);
    return node?.kind === "texture" ? (node as TextureNode) : null;
  }, [textureId]);

  const scopedStyle = useMemo(() => getScopedStageStyle(theme), [theme]);
  const hasDock = slots.nav.includes("dock-magnify");
  const hasElasticCols = slots.scrollFx.includes("elastic-column-scroll");

  const workspaceIds = useMemo(() => {
    const ids = [...slots.interactiveStage];
    if (hasElasticCols) ids.push("elastic-column-scroll");
    return ids;
  }, [slots.interactiveStage, hasElasticCols]);

  const templateProps = {
    theme,
    slots,
    workspaceIds,
    telemetryIds,
    telemetrySeed,
    onSimulateTelemetry,
    backdropOpacity,
    inspectSlots,
    epoch,
    reducedMotion,
    browserScrollRef,
    drawerOpen,
    toastOpen,
    onToggleDrawer: () => setDrawerOpen((v) => !v),
    onToggleToast: () => setToastOpen((v) => !v),
    onReplay,
  };

  const osTitlebar =
    theme.profile === "retro-os" ? (
      <div
        className="dummy-os-titlebar"
        style={{
          background: theme.accent,
          color: theme.accentInk,
          borderBottom: `2px solid ${theme.borderStrong}`,
          fontFamily: theme.fontMono,
        }}
      >
        <span>
          ■ AETHER_{template.toUpperCase()}.EXE — [{theme.styleId}]
        </span>
        <span className="dummy-os-controls" aria-hidden="true">
          <span>_</span>
          <span>□</span>
          <span>×</span>
        </span>
      </div>
    ) : null;

  return (
    <div
      className="dummy-browser-shell"
      data-viewport={viewport}
    >
      <div
        ref={browserScrollRef}
        className="dummy-browser-viewport"
        data-testid="dummy-browser-viewport"
      >
        <div
          className={
            typographyId
              ? `dummy-site-root type-${typographyId}`
              : "dummy-site-root"
          }
          data-style-id={theme.styleId}
          data-layout-id={layoutId ?? undefined}
          data-profile={theme.profile}
          data-template={template}
          data-viewport={viewport}
          data-light={theme.isLight}
          data-type-override={Boolean(typographyId)}
          data-texture-id={textureId ?? undefined}
          onClickCapture={(e) => {
            if (!audioMuted && audioId) {
              const target = e.target as HTMLElement | null;
              if (target?.closest("button, a, [role='tab'], [role='option'], [role='switch']")) {
                triggerVaultAudioById(audioId);
              }
            }
          }}
          style={{
            ...scopedStyle,
            "--pat-canvas": theme.canvas,
            "--pat-surface": theme.surface,
            "--pat-elevated": theme.elevated,
            "--pat-border": theme.border,
            "--pat-ink": theme.ink,
            "--pat-muted": theme.inkMuted,
            "--pat-accent": theme.accent,
            "--pat-radius": theme.radius,
            "--mot-ink": theme.ink,
            "--mot-accent": theme.accent,
          } as CSSProperties}
        >
          {activeTexture && (
            <div
              className={`dummy-texture-layer tx-${activeTexture.id}`}
              data-layer={activeTexture.layer}
              aria-hidden="true"
              style={
                {
                  "--tx-color":
                    activeTexture.id === "radial-vignette"
                      ? theme.isLight
                        ? "rgba(15, 23, 42, 0.72)"
                        : "rgba(0, 0, 0, 0.92)"
                      : theme.ink,
                  "--tx-opacity": String(textureOpacity),
                } as CSSProperties
              }
            />
          )}

          {inspectSlots &&
            (layoutId ||
              activeTexture ||
              typographyId ||
              telemetryIds.length > 0 ||
              patternIds.length > 0 ||
              motifIds.length > 0 ||
              audioId) && (
              <div className="dummy-foundations-inspector" aria-hidden="true">
                {layoutId && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    LAYOUT: {layoutId}
                  </span>
                )}
                {activeTexture && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    TEXTURE ({activeTexture.layer.toUpperCase()}): {activeTexture.id} ·{" "}
                    {Math.round(textureOpacity * 100)}%
                  </span>
                )}
                {typographyId && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    TYPOGRAPHY: {typographyId}
                  </span>
                )}
                {telemetryIds.length > 0 && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    TELEMETRY: {telemetryIds.join(" + ")}
                  </span>
                )}
                {patternIds.length > 0 && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    PATTERNS: {patternIds.join(" + ")}
                  </span>
                )}
                {motifIds.length > 0 && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    MOTIFS: {motifIds.join(" + ")}
                  </span>
                )}
                {audioId && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    AUDIO: {audioId} ({audioMuted ? "MUTED" : "LIVE"})
                  </span>
                )}
              </div>
            )}

          {motifIds.length > 0 && (
            <div
              data-testid="dummy-motifs-strip"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "10px 18px",
                borderBottom: `1px solid ${theme.border}`,
                position: "relative",
                zIndex: 2,
              }}
            >
              {motifIds.map((mId) => (
                <div key={mId} style={{ display: "inline-flex", alignItems: "center" }}>
                  {renderMotifWidget(mId, 0.9)}
                </div>
              ))}
            </div>
          )}

          {layoutId ? (
            <LayoutShellOverride
              layoutId={layoutId}
              template={template}
              theme={theme}
              slots={slots}
              workspaceIds={workspaceIds}
              telemetryIds={telemetryIds}
              telemetrySeed={telemetrySeed}
              onSimulateTelemetry={onSimulateTelemetry}
              inspectSlots={inspectSlots}
              epoch={epoch}
              reducedMotion={reducedMotion}
              browserScrollRef={browserScrollRef}
              onReplay={onReplay}
            />
          ) : (
            <>
              {osTitlebar}
              {template === "landing" && <LandingTemplate {...templateProps} />}
              {template === "workbench" && <WorkbenchTemplate {...templateProps} />}
              {template === "editorial" && <EditorialTemplate {...templateProps} />}
            </>
          )}

          {patternIds.length > 0 && (
            <section
              data-testid="dummy-patterns-band"
              style={{
                padding: "16px 20px 24px",
                display: "grid",
                gridTemplateColumns: patternIds.length > 1 ? "repeat(auto-fit, minmax(280px, 1fr))" : "1fr",
                gap: 14,
                position: "relative",
                zIndex: 2,
              }}
            >
              {patternIds.map((pId) => (
                <div key={pId}>{renderPatternSandbox(pId)}</div>
              ))}
            </section>
          )}
        </div>
      </div>

      {/* Trapped inside .dummy-browser-shell (transform: translateZ(0)) so fixed overlays & dock stay scoped */}
      <DummyFloatingDock active={hasDock} inspectSlots={inspectSlots} />
      <DummyOverlayPortal
        overlayIds={slots.overlay}
        drawerOpen={drawerOpen}
        toastOpen={toastOpen}
        inspectSlots={inspectSlots}
      />
    </div>
  );
}
