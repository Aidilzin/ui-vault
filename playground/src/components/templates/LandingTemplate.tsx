import { formatNodeLabel } from "../../lib/vault-data";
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
  LANDING_FEATURES,
  LANDING_METRICS,
  LANDING_NAV,
  MARQUEE_ITEMS_BY_TEMPLATE,
  RuntimeLabBenchSection,
  TelemetryBand,
  getDeployButtonLabel,
  type DummyTemplateProps,
} from "./shared";

export function LandingTemplate({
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
  const headlineText = "Spatial infrastructure for high-craft teams.";

  return (
    <>
      {/* Clean Sticky Top Navbar (only real site links + working Deploy) */}
      <header
        className="dummy-navbar"
        style={{
          background: theme.surface,
          borderBottom: `${theme.borderWidth} solid ${theme.border}`,
          color: theme.surfaceInk,
          backdropFilter: theme.blur ? `blur(${theme.blur})` : undefined,
        }}
      >
        <div className="dummy-brand">
          <span
            className="dummy-brand-dot"
            style={{
              background: theme.accent,
              color: theme.accentInk,
              borderRadius: theme.radius,
            }}
          >
            A
          </span>
          <span style={{ fontFamily: theme.fontHeading, fontWeight: 700, fontSize: 13 }}>
            Aether Engine
          </span>
        </div>

        <DummyNavSlot
          navIds={slots.nav}
          links={LANDING_NAV}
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

      {/* #platform — Hero Section */}
      <section
        id="platform"
        data-section-anchor="platform"
        className="dummy-hero dummy-section-anchor"
        data-profile={theme.profile}
        style={{
          borderBottom: `${theme.borderWidth} solid ${theme.border}`,
        }}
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

        <div
          className="dummy-hero-inner"
          style={
            theme.profile === "spatial-glass"
              ? {
                  background: theme.surface,
                  border: `${theme.borderWidth} solid ${theme.border}`,
                  backdropFilter: theme.blur ? `blur(${theme.blur})` : undefined,
                  padding: "24px 26px",
                  borderRadius: theme.radius,
                }
              : undefined
          }
        >
          <HeroEyebrow
            defaultText={`${formatNodeLabel(theme.styleId)} // v2.1 EDGE`}
            theme={theme}
            slots={slots}
            inspectSlots={inspectSlots}
            epoch={epoch}
          />

          <ComposedHeroTitle
            titleIds={slots.heroTitle}
            text={headlineText}
            theme={theme}
            epoch={epoch}
            inspectSlots={inspectSlots}
          />

          <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
            Ship deterministic edge runtimes, contrast-verified design systems, and
            zero-dependency motion primitives from a single composable registry.
          </p>

          <DummyHeroCta
            ctaIds={slots.heroCta}
            titleIds={slots.heroTitle}
            primaryLabel="Start Building"
            secondaryLabel="Read Architecture"
            theme={theme}
            inspectSlots={inspectSlots}
            onAction={() => {
              if (patternIds.includes("command-palette")) {
                onOpenCommand();
              } else {
                onNavigateSection("runtime");
              }
            }}
            onSecondaryAction={() => onNavigateSection("docs")}
          />
        </div>
      </section>

      {/* Main Scrollable Body with 6 Modular Sections */}
      <div className="dummy-body-stack">
        <DummyScrollFxSection
          scrollFxIds={slots.scrollFx}
          scrollRef={browserScrollRef}
          theme={theme}
          reducedMotion={reducedMotion}
          inspectSlots={inspectSlots}
        >
          <div className="dummy-sections-gap">
            {/* #telemetry — Live Metrics & Telemetry Deck */}
            <section
              id="telemetry"
              data-section-anchor="telemetry"
              className="dummy-section-anchor"
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <DummyMetricsBar
                metricIds={slots.metrics}
                items={LANDING_METRICS}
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

            {/* Marquee Band */}
            <DummyMarqueeBand
              marqueeIds={slots.marqueeBand}
              items={MARQUEE_ITEMS_BY_TEMPLATE.landing}
              theme={theme}
              inspectSlots={inspectSlots}
            />

            {/* #capabilities — Filterable Capabilities & Hard-State Sandbox */}
            <CapabilitiesHardStateSection
              sectionTitle="Core Capabilities"
              features={LANDING_FEATURES}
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

            {/* #runtime — Multi-Widget Interactive Lab Bench */}
            <RuntimeLabBenchSection
              workspaceIds={workspaceIds}
              patternIds={patternIds}
              theme={theme}
              epoch={epoch}
              inspectSlots={inspectSlots}
            />

            {/* #docs — Developer & AI Agent Console */}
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

      {/* Footer */}
      <footer
        className="dummy-footer"
        style={{
          borderTop: `${theme.borderWidth} solid ${theme.border}`,
          color: theme.inkMuted,
          fontFamily: theme.fontMono,
        }}
      >
        <span>AETHER ENGINE // {theme.styleId.toUpperCase()}</span>
        <span>PROFILE: {theme.profile.toUpperCase()}</span>
      </footer>
    </>
  );
}
