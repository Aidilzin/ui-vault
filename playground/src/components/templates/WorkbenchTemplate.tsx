import { Activity, Cpu } from "lucide-react";
import { LabBackdropLayer } from "../LabBackdropLayer";
import {
  ComposedHeroTitle,
  DummyHeroCta,
  DummyMarqueeBand,
  DummyMetricsBar,
  DummyNavSlot,
  DummyScrollFxSection,
  DummyScrollProgress,
  SlotInspectorWrap,
} from "../DummySiteSlots";
import {
  CapabilitiesHardStateSection,
  DevAiConsoleSection,
  HeroEyebrow,
  MARQUEE_ITEMS_BY_TEMPLATE,
  RuntimeLabBenchSection,
  TelemetryBand,
  WORKBENCH_CARDS,
  WORKBENCH_METRICS,
  WORKBENCH_NAV,
  getDeployButtonLabel,
  type DummyTemplateProps,
} from "./shared";

export function WorkbenchTemplate({
  theme,
  slots,
  workspaceIds,
  telemetryIds,
  patternIds,
  motifIds,
  telemetrySeed,
  trafficPulse,
  onSimulateTraffic,
  backdropOpacity,
  inspectSlots,
  epoch,
  reducedMotion,
  browserScrollRef,
  activeSection,
  onNavigateSection,
  deployStage,
  onDeploy,
  selectedCardIds,
  onToggleSelectCard,
  onArchiveSelected,
  onClearSelection,
  undoMessage,
  onUndoArchive,
  onCommitArchive,
  onOpenCommand,
}: DummyTemplateProps) {
  const headlineText = "Autonomous Patch Pipeline";

  return (
    <>
      <header
        className="dummy-navbar"
        style={{
          background: theme.surface,
          borderBottom: `${theme.borderWidth} solid ${theme.border}`,
          color: theme.surfaceInk,
        }}
      >
        <div className="dummy-brand">
          <Cpu size={14} color={theme.accent} />
          <span style={{ fontFamily: theme.fontMono, fontWeight: 700, fontSize: 12 }}>
            AGENT // WORKBENCH
          </span>
        </div>

        <DummyNavSlot
          navIds={slots.nav}
          links={WORKBENCH_NAV}
          activeLink={activeSection}
          onNavigate={onNavigateSection}
          theme={theme}
          inspectSlots={inspectSlots}
        />

        <div className="dummy-nav-right">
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
        </div>
      </header>

      <DummyScrollProgress
        scrollFxIds={slots.scrollFx}
        scrollRef={browserScrollRef}
        theme={theme}
      />

      <section
        id="platform"
        data-section-anchor="platform"
        className="dummy-hero dummy-hero-compact dummy-section-anchor"
        style={{ borderBottom: `${theme.borderWidth} solid ${theme.border}` }}
      >
        {slots.heroBgPrimary && (
          <SlotInspectorWrap
            slot="hero-bg"
            activeIds={[slots.heroBgPrimary]}
            inspectSlots={inspectSlots}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <LabBackdropLayer
              animationId={slots.heroBgPrimary}
              theme={theme}
              opacity={backdropOpacity}
              motionEpoch={epoch}
              reducedMotion={reducedMotion}
            />
          </SlotInspectorWrap>
        )}
        <div
          className="dummy-hero-scrim"
          aria-hidden="true"
          style={{
            background: slots.heroBgPrimary ? theme.heroScrim : "transparent",
          }}
        />
        <div className="dummy-hero-inner">
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Activity size={13} color={theme.accent} />
            <HeroEyebrow
              defaultText={`SESSION #408 // ${theme.styleId.toUpperCase()}`}
              theme={theme}
              slots={slots}
              inspectSlots={inspectSlots}
              epoch={epoch}
            />
          </div>

          <ComposedHeroTitle
            titleIds={slots.heroTitle}
            text={headlineText}
            theme={theme}
            epoch={epoch}
            inspectSlots={inspectSlots}
            className="dummy-hero-h1 dummy-hero-h1-sm"
          />

          <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
            Orchestrate reasoning traces, sandboxed tool calls, human approval gates, and
            live inline code diffs in one deterministic agent shell.
          </p>

          <DummyHeroCta
            ctaIds={slots.heroCta}
            titleIds={slots.heroTitle}
            primaryLabel="Approve Plan"
            secondaryLabel="Inspect Console"
            theme={theme}
            inspectSlots={inspectSlots}
            onAction={() => {
              if (patternIds.includes("command-palette")) onOpenCommand();
              else onNavigateSection("runtime");
            }}
            onSecondaryAction={() => onNavigateSection("docs")}
          />
        </div>
      </section>

      <div className="dummy-body-stack">
        <DummyScrollFxSection
          scrollFxIds={slots.scrollFx}
          scrollRef={browserScrollRef}
          theme={theme}
          reducedMotion={reducedMotion}
          inspectSlots={inspectSlots}
        >
          <div className="dummy-sections-gap">
            <section
              id="telemetry"
              data-section-anchor="telemetry"
              className="dummy-section-anchor"
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <DummyMetricsBar
                metricIds={slots.metrics}
                items={WORKBENCH_METRICS}
                theme={theme}
                epoch={epoch}
                inspectSlots={inspectSlots}
                trafficPulse={trafficPulse}
                onSimulateTraffic={onSimulateTraffic}
              />
              <TelemetryBand
                theme={theme}
                telemetryIds={telemetryIds}
                telemetrySeed={telemetrySeed}
                reducedMotion={reducedMotion}
                onSimulateTelemetry={onSimulateTraffic}
              />
            </section>

            <DummyMarqueeBand
              marqueeIds={slots.marqueeBand}
              items={MARQUEE_ITEMS_BY_TEMPLATE.workbench}
              theme={theme}
              inspectSlots={inspectSlots}
            />

            <CapabilitiesHardStateSection
              sectionTitle="Autonomous Agents"
              features={WORKBENCH_CARDS}
              cardIds={slots.featureCards}
              motifIds={motifIds}
              patternIds={patternIds}
              selectedCardIds={selectedCardIds}
              onToggleSelectCard={onToggleSelectCard}
              onArchiveSelected={onArchiveSelected}
              onClearSelection={onClearSelection}
              undoMessage={undoMessage}
              onUndoArchive={onUndoArchive}
              onCommitArchive={onCommitArchive}
              theme={theme}
              epoch={epoch}
              inspectSlots={inspectSlots}
            />

            <RuntimeLabBenchSection
              workspaceIds={workspaceIds}
              patternIds={patternIds}
              theme={theme}
              epoch={epoch}
              inspectSlots={inspectSlots}
            />

            <DevAiConsoleSection
              aiConsoleIds={slots.aiConsole}
              patternIds={patternIds}
              theme={theme}
              epoch={epoch}
              inspectSlots={inspectSlots}
            />
          </div>
        </DummyScrollFxSection>
      </div>

      <footer
        className="dummy-footer"
        style={{
          borderTop: `${theme.borderWidth} solid ${theme.border}`,
          color: theme.inkMuted,
          fontFamily: theme.fontMono,
        }}
      >
        <span>AGENT WORKBENCH // SANDBOXED</span>
        <span>STYLE: {theme.styleId.toUpperCase()}</span>
      </footer>
    </>
  );
}
