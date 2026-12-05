import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { MagneticCopySpell } from "@vault/animations/micro-feedback/magnetic-copy-spell";
import { SlideToCommit } from "@vault/animations/micro-feedback/slide-to-commit";
import { HoldToConfirm } from "@vault/animations/micro-feedback/hold-to-confirm";
import { DetentRotaryKnob } from "@vault/animations/micro-feedback/detent-rotary-knob";
import { ElasticSlider } from "@vault/animations/physics-optics/elastic-slider";
import { BeforeAfterCurtain } from "@vault/animations/layout-morph/before-after-curtain";
import { OpticalZoomLens } from "@vault/animations/physics-optics/optical-zoom-lens";
import { CoverflowCarousel } from "@vault/animations/physics-optics/coverflow-carousel";
import { StackedCardDeck } from "@vault/animations/layout-morph/stacked-card-deck";
import { AccordionGallery } from "@vault/animations/layout-morph/accordion-gallery";
import { AnimatedConnectorBeam } from "@vault/animations/physics-optics/animated-connector-beam";
import { CascaderSelect } from "@vault/patterns/cascader-select/cascader-select";
import { CopyableTerminal } from "@vault/patterns/copyable-terminal/copyable-terminal";
import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { EditorialFleuron } from "@vault/motifs/editorial-fleuron";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { formatNodeLabel } from "../../lib/vault-data";
import { LabBackdropLayer } from "../LabBackdropLayer";
import { FxTarget, useLayoutPlan } from "../lab-fx";
import {
  AmbientSectionWrap,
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
  ActiveLoaderMotifs,
  BlueprintComparisonArt,
  CapabilitiesHardStateSection,
  DeployBeacon,
  EditorialPlateArt,
  HeroEyebrow,
  LANDING_FEATURES,
  LANDING_METRICS,
  MARQUEE_ITEMS_BY_TEMPLATE,
  StudioArtFrame,
  TelemetryBand,
  getActiveLoaderMotifIds,
  getDeployButtonLabel,
  type DummyTemplateProps,
} from "./shared";

const PRODUCT_NAV = [
  { id: "platform", label: "Platform" },
  { id: "telemetry", label: "Telemetry" },
  { id: "capabilities", label: "Capabilities" },
  { id: "pricing", label: "Pricing" },
  { id: "architecture", label: "Architecture" },
];

export function LandingTemplate({
  theme,
  slots,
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
  const [capacityUnits, setCapacityUnits] = useState(40);
  const [selectedRegion, setSelectedRegion] = useState("us-east (IAD)");

  const hasCascader = patternIds.includes("cascader-select");
  const hasCopyableTerminal = patternIds.includes("copyable-terminal");
  const hasRotaryKnob = slots.stateControl.includes("detent-rotary-knob");
  const hasElasticSlider = slots.stateControl.includes("elastic-slider");
  const hasBeforeAfter = slots.visualPlate.includes("before-after-curtain");
  const hasOpticalZoom = slots.visualPlate.includes("optical-zoom-lens");
  const hasConnectorBeam = slots.visualPlate.includes("animated-connector-beam");
  const hasCoverflow = slots.showcaseReel.includes("coverflow-carousel");
  const hasStackedDeck = slots.showcaseReel.includes("stacked-card-deck");
  const hasAccordion = slots.showcaseReel.includes("accordion-gallery");
  const hasSlideCommit = slots.heroCta.includes("slide-to-commit");
  const hasHoldConfirm = slots.heroCta.includes("hold-to-confirm");

  const hasHudBrackets = motifIds.includes("hud-corner-brackets");
  const hasFleuron = motifIds.includes("editorial-fleuron");
  const hasRuler = motifIds.includes("measurement-ruler");
  const hasBarcode = motifIds.includes("serial-barcode-tag");
  const hasStatusBeacon = motifIds.includes("status-beacon-pill");
  const hasKbdCap = motifIds.includes("tactile-kbd-cap");
  const activeLoaderMotifs = getActiveLoaderMotifIds(motifIds);
  const isDeploying = deployStage === "building" || deployStage === "validating";

  // Seeded layout plan: section order + per-section variants (see lib/lab-layout-gen.ts).
  const plan = useLayoutPlan("landing", {
    active: {
      marquee: true,
      telemetry: true,
      capabilities: true,
      pricing: true,
      architecture: true,
      fleuron: hasFleuron,
      ruler: hasRuler,
    },
  });

  // Live Pricing & Capacity Estimator math
  const edgeNodes = Math.max(4, Math.round(capacityUnits * 0.6));
  const peakRpsK = Math.round(edgeNodes * 12.5);
  const monthlyPrice = 49 + edgeNodes * 18;
  const cliCommand = `npx shadcn@latest add Aidilzin/ui-vault/style-${theme.styleId}`;

  const sections: Record<string, () => ReactNode> = {
    marquee: () => (
      <>
            {slots.marqueeBand.length > 0 ? (
              <DummyMarqueeBand
                marqueeIds={slots.marqueeBand}
                items={MARQUEE_ITEMS_BY_TEMPLATE.landing}
                theme={theme}
                inspectSlots={inspectSlots}
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  padding: "10px 16px",
                  borderTop: `1px solid ${theme.border}`,
                  borderBottom: `1px solid ${theme.border}`,
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  letterSpacing: "0.08em",
                  color: theme.inkMuted,
                }}
              >
                <span>TRUSTED BY ENGINEERING TEAMS</span>
                <div style={{ display: "flex", gap: 18, flexWrap: "wrap", color: theme.ink }}>
                  <strong>MONOLITH</strong>
                  <strong>SOLARIS LABS</strong>
                  <strong>FORMA SYSTEMS</strong>
                  <strong>KINETIK</strong>
                </div>
              </div>
            )}
      </>
    ),
    telemetry: () => (
      <>
            {/* #telemetry — Live Telemetry & Region Deck */}
            <section
              id="telemetry"
              data-section-anchor="telemetry"
              className="dummy-section-anchor"
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
                    GLOBAL TELEMETRY // {selectedRegion.toUpperCase()}
                  </span>
                  <FxTarget id="landing.heading.telemetry" kind="heading">
                    <h2 style={{ margin: "2px 0 0", fontFamily: theme.fontHeading, fontSize: 19, color: theme.ink }}>
                      Real-Time Edge Observability
                    </h2>
                  </FxTarget>
                </div>
                {hasCascader ? (
                  <CascaderSelect
                    onChange={(path) => {
                      const leaf = path[path.length - 1];
                      if (leaf) setSelectedRegion(leaf);
                    }}
                  />
                ) : (
                  <div style={{ display: "inline-flex", gap: 6 }}>
                    {["us-east (IAD)", "eu-central (FRA)", "ap-south (SIN)"].map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setSelectedRegion(reg)}
                        style={{
                          appearance: "none",
                          cursor: "pointer",
                          padding: "3px 8px",
                          borderRadius: theme.radius,
                          border: `1px solid ${selectedRegion === reg ? theme.borderStrong : theme.border}`,
                          background: selectedRegion === reg ? theme.accent : theme.surface,
                          color: selectedRegion === reg ? theme.accentInk : theme.surfaceMuted,
                          fontFamily: theme.fontMono,
                          fontSize: 9.5,
                          fontWeight: 600,
                        }}
                      >
                        {reg}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <DummyMetricsBar
                metricIds={slots.metrics}
                items={LANDING_METRICS}
                theme={theme}
                epoch={epoch}
                inspectSlots={inspectSlots}
                variant={plan.variants.metrics}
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
      </>
    ),
    capabilities: () => (
      <>
            {/* #capabilities — Filterable Capability Bento */}
            <CapabilitiesHardStateSection
              sectionTitle="Core Infrastructure Capabilities"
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
              cardVariant={plan.variants.cards}
              cardCount={plan.cardCount}
            />
      </>
    ),
    fleuron: () => (
      <>
            {hasFleuron && (
              <div style={{ display: "flex", justifyContent: "center", padding: "4px 0" }}>
                <EditorialFleuron />
              </div>
            )}
      </>
    ),
    pricing: () => (
      <>
            {/* #pricing — Interactive Edge Pricing & Capacity Estimator */}
            <section
              id="pricing"
              data-section-anchor="pricing"
              data-testid="landing-pricing-estimator"
              className="dummy-section-anchor dummy-land-pricing"
              data-flip={plan.variants.pricing === "flip"}
              style={{
                background: theme.surface,
                border: `${theme.borderWidth} solid ${theme.border}`,
                borderRadius: theme.radius,
                boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                padding: 20,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
                  TRANSPARENT PRICING // CAPACITY ESTIMATOR
                </span>
                <FxTarget id="landing.heading.pricing" kind="heading">
                  <h2 style={{ margin: 0, fontFamily: theme.fontHeading, fontSize: 21, color: theme.surfaceInk }}>
                    Scale edge nodes without egress surprises
                  </h2>
                </FxTarget>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: theme.surfaceMuted }}>
                  Tune your dedicated edge footprint below. Throughput, failover regions,
                  and predictable monthly billing update instantaneously.
                </p>

                <SlotInspectorWrap
                  slot="state-control"
                  activeIds={slots.stateControl}
                  inspectSlots={inspectSlots}
                >
                  <div style={{ paddingTop: 6 }}>
                    {hasRotaryKnob ? (
                      <DetentRotaryKnob
                        value={capacityUnits}
                        min={10}
                        max={100}
                        step={5}
                        label="EDGE CAPACITY"
                        onChange={setCapacityUnits}
                      />
                    ) : hasElasticSlider ? (
                      <ElasticSlider
                        defaultValue={capacityUnits}
                        min={10}
                        max={100}
                        accentColor={theme.accent}
                        onChange={setCapacityUnits}
                      />
                    ) : (
                      <input
                        type="range"
                        data-testid="landing-pricing-slider"
                        min={10}
                        max={100}
                        step={5}
                        value={capacityUnits}
                        aria-label="Edge node capacity"
                        onChange={(e) => setCapacityUnits(Number(e.target.value))}
                        style={{ width: "100%", accentColor: theme.accent }}
                      />
                    )}
                  </div>
                </SlotInspectorWrap>
              </div>

              <FxTarget id="landing.panel.plan" kind="panel">
              <div
                style={{
                  padding: 18,
                  border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                  borderRadius: theme.radius,
                  background: theme.elevated,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  height: "100%",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700 }}>
                    SCALE PLAN
                  </span>
                  <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.surfaceMuted }}>
                    {edgeNodes} EDGE NODES
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <strong
                    data-testid="landing-pricing-total"
                    style={{ fontFamily: theme.fontHeading, fontSize: 32, color: theme.ink }}
                  >
                    ${monthlyPrice}
                  </strong>
                  <span style={{ fontFamily: theme.fontMono, fontSize: 11, color: theme.surfaceMuted }}>
                    / month
                  </span>
                </div>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: theme.surfaceInk }}>
                  <li style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Check size={13} color={theme.accentTextSurface} />
                    <span>Up to {peakRpsK.toLocaleString()}k req/sec burst throughput</span>
                  </li>
                  <li style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Check size={13} color={theme.accentTextSurface} />
                    <span>Automatic failover across {edgeNodes} global PoPs</span>
                  </li>
                  <li style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Check size={13} color={theme.accentTextSurface} />
                    <span>Zero cold starts · 99.98% uptime SLA</span>
                  </li>
                </ul>
              </div>
              </FxTarget>
            </section>
      </>
    ),
    ruler: () => (
      <>
            {hasRuler && (
              <div style={{ padding: "2px 0" }}>
                <MeasurementRuler />
              </div>
            )}
      </>
    ),
    architecture: () => (
      <>
            {/* #architecture — Two-Column Engineering Breakdown */}
            <section
              id="architecture"
              data-section-anchor="architecture"
              className="dummy-section-anchor dummy-land-arch"
              data-flip={plan.variants.arch === "flip"}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
                <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
                  ENGINEERING BREAKDOWN
                </span>
                <FxTarget id="landing.heading.architecture" kind="heading">
                  <h2 style={{ margin: 0, fontFamily: theme.fontHeading, fontSize: 21, color: theme.ink }}>
                    Built for compositor fidelity &amp; zero runtime bloat
                  </h2>
                </FxTarget>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: theme.inkMuted }}>
                  Every layer compiles directly into scoped CSS tokens and native browser
                  primitives—keeping main-thread blocking time at zero even under peak load.
                </p>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: theme.fontMono, fontSize: 10.5, color: theme.accentTextSurface }}>
                  <ShieldCheck size={14} />
                  <span>SOC 2 Type II · WCAG AA+ Contrast Verified</span>
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                {hasBeforeAfter ? (
                  <SlotInspectorWrap
                    slot="visual-plate"
                    activeIds={["before-after-curtain"]}
                    inspectSlots={inspectSlots}
                  >
                    <BeforeAfterCurtain
                      beforeLabel="WIREFRAME"
                      afterLabel="SHIPPED"
                      accentColor={theme.accent}
                      beforeContent={<BlueprintComparisonArt mode="wireframe" title="Unstyled Wireframe" />}
                      afterContent={<BlueprintComparisonArt mode="rendered" title="Scoped Token Runtime" />}
                      style={{ minHeight: 210, borderRadius: theme.radius }}
                    />
                  </SlotInspectorWrap>
                ) : hasOpticalZoom ? (
                  <SlotInspectorWrap
                    slot="visual-plate"
                    activeIds={["optical-zoom-lens"]}
                    inspectSlots={inspectSlots}
                  >
                    <OpticalZoomLens accentColor={theme.accent} zoomFactor={2}>
                      <EditorialPlateArt
                        plateNumber="SPEC // 01"
                        title="Sub-Pixel Border & Surface Fidelity"
                      />
                    </OpticalZoomLens>
                  </SlotInspectorWrap>
                ) : hasCoverflow ? (
                  <SlotInspectorWrap
                    slot="showcase-reel"
                    activeIds={["coverflow-carousel"]}
                    inspectSlots={inspectSlots}
                  >
                    <div
                      style={{
                        padding: "16px 8px",
                        border: `1px solid ${theme.border}`,
                        borderRadius: theme.radius,
                        background: theme.surface,
                      }}
                    >
                      <CoverflowCarousel
                        items={LANDING_FEATURES.map((f) => ({
                          id: f.id,
                          title: f.title,
                          subtitle: f.metric,
                          accent: theme.accent,
                        }))}
                        initialIndex={1}
                      />
                    </div>
                  </SlotInspectorWrap>
                ) : hasAccordion ? (
                  <SlotInspectorWrap
                    slot="showcase-reel"
                    activeIds={["accordion-gallery"]}
                    inspectSlots={inspectSlots}
                  >
                    <AccordionGallery
                      items={LANDING_FEATURES.map((f, i) => ({
                        id: `0${i + 1}`,
                        title: f.title,
                        subtitle: f.metric,
                        accent: theme.accentTextSurface,
                      }))}
                    />
                  </SlotInspectorWrap>
                ) : hasStackedDeck ? (
                  <SlotInspectorWrap
                    slot="showcase-reel"
                    activeIds={["stacked-card-deck"]}
                    inspectSlots={inspectSlots}
                  >
                    <div style={{ display: "flex", justifyContent: "center", padding: 12 }}>
                      <StackedCardDeck
                        items={LANDING_FEATURES.map((f) => ({
                          id: f.id,
                          tag: f.tag,
                          title: f.title,
                          body: f.desc,
                        }))}
                      />
                    </div>
                  </SlotInspectorWrap>
                ) : hasConnectorBeam ? (
                  <SlotInspectorWrap
                    slot="visual-plate"
                    activeIds={["animated-connector-beam"]}
                    inspectSlots={inspectSlots}
                  >
                    <div
                      style={{
                        padding: 20,
                        border: `1px solid ${theme.border}`,
                        borderRadius: theme.radius,
                        background: theme.surface,
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      <AnimatedConnectorBeam fromLabel="CLIENT" toLabel="AETHER" beamColor={theme.accent} />
                    </div>
                  </SlotInspectorWrap>
                ) : hasCopyableTerminal ? (
                  <CopyableTerminal
                    title="edge-deploy.sh"
                    tabs={[
                      { id: "npm", label: "npm", command: cliCommand },
                      { id: "pnpm", label: "pnpm", command: `pnpm dlx shadcn@latest add Aidilzin/ui-vault/style-${theme.styleId}` },
                    ]}
                  />
                ) : (
                  <FxTarget id="landing.media.blueprint" kind="media">
                    <div
                      style={{
                        border: `1px solid ${theme.borderStrong}`,
                        borderRadius: theme.radius,
                        overflow: "hidden",
                      }}
                    >
                      <BlueprintComparisonArt mode="rendered" title="Deterministic Edge Compositor" />
                    </div>
                  </FxTarget>
                )}
              </div>
            </section>
      </>
    ),
  };

  return (
    <>
      {/* Clean Sticky Product Navbar */}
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
            Aether Edge
          </span>
        </div>

        <DummyNavSlot
          navIds={slots.nav}
          links={PRODUCT_NAV}
          activeLink={activeSection}
          onNavigate={onNavigateSection}
          theme={theme}
          inspectSlots={inspectSlots}
        />

        <div className="dummy-nav-right">
          {hasKbdCap && (
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command palette"
              style={{
                appearance: "none",
                cursor: "pointer",
                border: "none",
                background: "transparent",
                padding: 0,
                display: "inline-flex",
                alignItems: "center",
                transform: "scale(0.8)",
                transformOrigin: "right center",
              }}
            >
              <TactileKbdCap keys={["⌘", "K"]} />
            </button>
          )}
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
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {isDeploying && activeLoaderMotifs.length > 0 && (
              <ActiveLoaderMotifs motifIds={activeLoaderMotifs} size={14} />
            )}
            <span>{getDeployButtonLabel(deployStage)}</span>
          </button>
        </div>
      </header>

      <DummyScrollProgress
        scrollFxIds={slots.scrollFx}
        scrollRef={browserScrollRef}
        theme={theme}
      />

      {/* #platform — Split Product Hero */}
      <section
        id="platform"
        data-section-anchor="platform"
        className="dummy-hero dummy-section-anchor"
        data-hero={plan.variants.hero}
        data-profile={theme.profile}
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

        <div className="dummy-hero-inner dummy-land-hero-split">
          <div className="dummy-land-hero-copy" style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <HeroEyebrow
                defaultText={`${formatNodeLabel(theme.styleId)} // EDGE RUNTIME`}
                theme={theme}
                slots={slots}
                inspectSlots={inspectSlots}
                epoch={epoch}
              />
              {hasStatusBeacon && (
                <DeployBeacon deployStage={deployStage} idleLabel="EDGE NOMINAL" />
              )}
            </div>

            <FxTarget id="landing.heading.hero" kind="heading">
              <ComposedHeroTitle
                titleIds={slots.heroTitle}
                text="Spatial infrastructure for high-craft teams."
                theme={theme}
                epoch={epoch}
                inspectSlots={inspectSlots}
              />
            </FxTarget>

            <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
              Ship deterministic edge runtimes, contrast-verified design systems, and
              zero-dependency motion primitives from one composable registry.
            </p>

            <DummyHeroCta
              ctaIds={slots.heroCta.filter(
                (id) =>
                  id !== "slide-to-commit" &&
                  id !== "hold-to-confirm" &&
                  id !== "magnetic-copy-spell"
              )}
              titleIds={slots.heroTitle}
              primaryLabel="Start Building"
              secondaryLabel="Estimate Capacity"
              theme={theme}
              inspectSlots={inspectSlots}
              onAction={() => {
                if (patternIds.includes("command-palette")) onOpenCommand();
                else onNavigateSection("architecture");
              }}
              onSecondaryAction={() => onNavigateSection("pricing")}
            />

            {/* Live CLI Quickstart Copy Pill */}
            <div data-testid="landing-cli-copy" style={{ marginTop: 2 }}>
              <MagneticCopySpell value={cliCommand} />
            </div>
          </div>

          {/* Right-Hand Art-Directed Product Visual */}
          {(() => {
            const productVisual = (
              <FxTarget id="landing.media.hero" kind="media">
                <div
                  style={{
                    border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                    borderRadius: theme.radius,
                    overflow: "hidden",
                    boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                    background: theme.surface,
                  }}
                >
                  <StudioArtFrame
                    variant="aether-01"
                    aspect="16 / 10"
                    caption={`EDGE MESH · ${selectedRegion.toUpperCase()} · 14.2MS P99`}
                  />
                </div>
              </FxTarget>
            );
            return hasHudBrackets ? (
              <HudCornerBrackets size={12} label="EDGE MESH">
                {productVisual}
              </HudCornerBrackets>
            ) : (
              productVisual
            );
          })()}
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
          <div
            className="dummy-sections-gap"
            data-plan="true"
            data-bands={plan.rhythm.bands}
            data-align={plan.rhythm.align}
            style={plan.cssVars as CSSProperties}
          >
            {plan.order.map((key) => (
              <Fragment key={key}>{sections[key]?.()}</Fragment>
            ))}
          </div>
        </DummyScrollFxSection>
      </div>

      {/* Closing Launch CTA (AmbientSectionWrap when kinetic-card-trail active) */}
      <AmbientSectionWrap
        ambientIds={slots.ambientSection}
        theme={theme}
        inspectSlots={inspectSlots}
      >
        <section
          data-testid="landing-closing-cta"
          style={{
            padding: "28px 24px",
            borderTop: `${theme.borderWidth} solid ${theme.border}`,
            background: theme.surface,
            color: theme.surfaceInk,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 18,
            flexWrap: "wrap",
          }}
        >
          <div>
            <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
              READY FOR PRODUCTION
            </span>
            <h2 style={{ margin: "4px 0 0", fontFamily: theme.fontHeading, fontSize: 22, color: theme.surfaceInk }}>
              Deploy {edgeNodes} edge nodes in under 15 seconds.
            </h2>
          </div>

          <div>
            {hasSlideCommit ? (
              <SlideToCommit
                label="Slide to Deploy"
                committedLabel="Deployed ✓"
                accentColor={theme.accent}
                onCommit={onDeploy}
              />
            ) : hasHoldConfirm ? (
              <HoldToConfirm
                label="Hold to Deploy"
                confirmedLabel="Deployed ✓"
                accentColor={theme.accent}
                onConfirm={onDeploy}
              />
            ) : (
              <button
                type="button"
                onClick={onDeploy}
                style={{
                  appearance: "none",
                  cursor: "pointer",
                  padding: "9px 18px",
                  borderRadius: theme.radius,
                  border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                  background: theme.accent,
                  color: theme.accentInk,
                  fontFamily: theme.fontMono,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {getDeployButtonLabel(deployStage)} to {selectedRegion}
              </button>
            )}
          </div>
        </section>
      </AmbientSectionWrap>

      <footer
        className="dummy-footer"
        style={{
          borderTop: `${theme.borderWidth} solid ${theme.border}`,
          color: theme.inkMuted,
          fontFamily: theme.fontMono,
        }}
      >
        <span>AETHER EDGE SYSTEMS © 2026</span>
        {hasBarcode ? (
          <SerialBarcodeTag code="AETHER-EDGE-26" />
        ) : (
          <span>STATUS: {deployStage.toUpperCase()} · {selectedRegion.toUpperCase()}</span>
        )}
      </footer>
    </>
  );
}
