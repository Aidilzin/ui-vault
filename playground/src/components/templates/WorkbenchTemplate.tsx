import { Activity, Cpu } from "lucide-react";
import { LabBackdropLayer } from "../LabBackdropLayer";
import {
  DummyFeatureGrid,
  DummyHeroCta,
  DummyMarqueeBand,
  DummyMetricsBar,
  DummyNavSlot,
  DummyOverlayTriggers,
  DummyScrollFxSection,
  DummyScrollProgress,
  SlotInspectorWrap,
  renderKineticText,
  renderWorkspaceWidget,
} from "../DummySiteSlots";
import {
  HeroEyebrow,
  MARQUEE_ITEMS_BY_TEMPLATE,
  TelemetryBand,
  WORKBENCH_CARDS,
  WORKBENCH_METRICS,
  WORKBENCH_NAV,
  type DummyTemplateProps,
} from "./shared";

export function WorkbenchTemplate({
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
  onToggleDrawer,
  onToggleToast,
  onReplay,
}: DummyTemplateProps) {
    const hasComposer = workspaceIds.includes("slash-prompt-composer");
    const streamWidgets = workspaceIds.filter((id) => id !== "slash-prompt-composer");

    return (
      <>
        <header
          className="dummy-navbar"
          style={{
            background: theme.surface,
            borderBottom: `${theme.borderWidth} solid ${theme.border}`,
          }}
        >
          <div className="dummy-brand">
            <Cpu size={15} color={theme.accent} />
            <span
              style={{
                fontFamily: theme.fontMono,
                fontWeight: 700,
                fontSize: 12,
                color: theme.surfaceInk,
              }}
            >
              AETHER // AGENT STUDIO
            </span>
          </div>

          <DummyNavSlot
            navIds={slots.nav}
            links={WORKBENCH_NAV}
            theme={theme}
            inspectSlots={inspectSlots}
          />

          <div className="dummy-nav-right">
            <DummyOverlayTriggers
              overlayIds={slots.overlay}
              drawerOpen={drawerOpen}
              toastOpen={toastOpen}
              onToggleDrawer={onToggleDrawer}
              onToggleToast={onToggleToast}
              theme={theme}
            />
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontFamily: theme.fontMono,
                fontSize: 10,
                color: theme.pairInk,
              }}
            >
              <Activity size={11} />
              <span>RUN #408</span>
            </span>
          </div>
        </header>

        <DummyScrollProgress
          scrollFxIds={slots.scrollFx}
          scrollRef={browserScrollRef}
          theme={theme}
        />

        <div className="dummy-workbench-split">
          {/* Left Sidebar: Metrics & Agent Status Cards */}
          <aside
            className="dummy-workbench-sidebar"
            style={{
              borderRight: `${theme.borderWidth} solid ${theme.border}`,
              background: theme.profile === "swiss" ? "transparent" : theme.surface,
            }}
          >
            <DummyMetricsBar
              metricIds={slots.metrics}
              items={WORKBENCH_METRICS}
              theme={theme}
              epoch={epoch}
              inspectSlots={inspectSlots}
            />

            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  letterSpacing: "0.08em",
                  color: theme.surfaceMuted,
                  marginBottom: 8,
                }}
              >
                ACTIVE AGENTS (3)
              </div>
              <DummyFeatureGrid
                cardIds={slots.featureCards}
                features={WORKBENCH_CARDS}
                theme={theme}
                epoch={epoch}
                inspectSlots={inspectSlots}
              />
            </div>
          </aside>

          {/* Right Execution Canvas */}
          <div className="dummy-workbench-main">
            {/* Run Header with Optional Hero-BG */}
            <div
              className="dummy-workbench-hero"
              style={{
                position: "relative",
                overflow: "hidden",
                borderBottom: `${theme.borderWidth} solid ${theme.border}`,
              }}
            >
              {slots.heroBgPrimary && (
                <LabBackdropLayer
                  animationId={slots.heroBgPrimary}
                  theme={theme}
                  opacity={backdropOpacity}
                  motionEpoch={epoch}
                  reducedMotion={reducedMotion}
                />
              )}

              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  padding: "16px 18px",
                  background: slots.heroBgPrimary
                    ? `linear-gradient(90deg, ${theme.heroScrim} 0%, transparent 92%)`
                    : undefined,
                }}
              >
                {<HeroEyebrow defaultText={"AUTONOMOUS PATCH PIPELINE"} theme={theme} slots={slots} inspectSlots={inspectSlots} epoch={epoch} />}

                <SlotInspectorWrap
                  slot="hero-title"
                  activeIds={slots.heroTitlePrimary ? [slots.heroTitlePrimary] : []}
                  inspectSlots={inspectSlots}
                >
                  <h1
                    style={{
                      margin: "8px 0 6px",
                      fontFamily: theme.fontHeading,
                      fontSize: 22,
                      fontWeight: 700,
                      color: theme.ink,
                    }}
                  >
                    {renderKineticText(
                      slots.heroTitlePrimary,
                      "Refactor token pipeline & verify 105 registry items",
                      theme,
                      epoch
                    )}
                  </h1>
                </SlotInspectorWrap>

                <DummyHeroCta
                  ctaIds={slots.heroCta}
                  primaryLabel="Approve Patch"
                  secondaryLabel="Export Trace"
                  theme={theme}
                  inspectSlots={inspectSlots}
                  onAction={onReplay}
                />
              </div>
            </div>

            <DummyMarqueeBand
              marqueeIds={slots.marqueeBand}
              items={MARQUEE_ITEMS_BY_TEMPLATE.workbench}
              theme={theme}
              inspectSlots={inspectSlots}
            />

            {/* Agent Execution Stream */}
            <DummyScrollFxSection
              scrollFxIds={slots.scrollFx}
              scrollRef={browserScrollRef}
              theme={theme}
              reducedMotion={reducedMotion}
              inspectSlots={inspectSlots}
            >
              <div className="dummy-workbench-thread">
                <TelemetryBand theme={theme} telemetryIds={telemetryIds} telemetrySeed={telemetrySeed} reducedMotion={reducedMotion} onSimulateTelemetry={onSimulateTelemetry} />
                <SlotInspectorWrap
                  slot="interactive-stage"
                  activeIds={workspaceIds}
                  inspectSlots={inspectSlots}
                >
                  {streamWidgets.length > 0 ? (
                    <div className="dummy-agent-stack">
                      {streamWidgets.map((id) => (
                        <div key={id} className="dummy-workspace-item">
                          {renderWorkspaceWidget(id, theme, epoch)}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      className="dummy-default-deploy-panel"
                      style={{
                        background: theme.surface,
                        border: `1px solid ${theme.border}`,
                        borderRadius: theme.radius,
                        padding: 16,
                      }}
                    >
                      <div style={{ fontFamily: theme.fontMono, fontSize: 11, color: theme.accent }}>
                        AGENT EXECUTION CANVAS READY
                      </div>
                      <div style={{ fontSize: 12, color: theme.surfaceMuted, marginTop: 6 }}>
                        Toggle <code>reasoning-trace</code>, <code>tool-call-step</code>,{" "}
                        <code>streaming-token-text</code>, <code>inline-code-diff</code>, or{" "}
                        <code>slash-prompt-composer</code> from the left rail to compose a live agent UI.
                      </div>
                    </div>
                  )}
                </SlotInspectorWrap>
              </div>
            </DummyScrollFxSection>

            {/* Pinned Prompt Composer at Bottom of Workbench */}
            {hasComposer && (
              <div
                className="dummy-workbench-composer"
                style={{
                  borderTop: `${theme.borderWidth} solid ${theme.border}`,
                  background: theme.surface,
                }}
              >
                {renderWorkspaceWidget("slash-prompt-composer", theme, epoch)}
              </div>
            )}
          </div>
        </div>
      </>
    );
}
