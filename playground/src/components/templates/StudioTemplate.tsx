import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu } from "lucide-react";
import { SharedElementMorph } from "@vault/animations/page-flow/shared-element-morph";
import { CursorMediaList } from "@vault/animations/page-flow/cursor-media-list";
import { HorizontalScrollTrack } from "@vault/animations/page-flow/horizontal-scroll-track";
import { CurtainStackSections } from "@vault/animations/page-flow/curtain-stack-sections";
import { ClipRevealMedia } from "@vault/animations/page-flow/clip-reveal-media";
import { StickyCurtainFooter } from "@vault/animations/page-flow/sticky-curtain-footer";
import { CoverflowCarousel } from "@vault/animations/physics-optics/coverflow-carousel";
import { StackedCardDeck } from "@vault/animations/layout-morph/stacked-card-deck";
import { AccordionGallery } from "@vault/animations/layout-morph/accordion-gallery";
import { FolderPaperFan } from "@vault/animations/layout-morph/folder-paper-fan";
import { PerspectiveBook } from "@vault/animations/physics-optics/perspective-book";
import { BeforeAfterCurtain } from "@vault/animations/layout-morph/before-after-curtain";
import { OpticalZoomLens } from "@vault/animations/physics-optics/optical-zoom-lens";
import { ScratchRevealCard } from "@vault/animations/cursor-reactive/scratch-reveal-card";
import { AnimatedConnectorBeam } from "@vault/animations/physics-optics/animated-connector-beam";
import { TargetBracketCursor } from "@vault/animations/cursor-reactive/target-bracket-cursor";
import { PullCordSwitch } from "@vault/animations/micro-feedback/pull-cord-switch";
import { ChapterThemeMorph } from "@vault/patterns/chapter-theme-morph/chapter-theme-morph";
import { SignatureInkPad } from "@vault/patterns/signature-ink-pad/signature-ink-pad";
import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { EditorialFleuron } from "@vault/motifs/editorial-fleuron";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { FxTarget, useLayoutPlan } from "../lab-fx";
import { LabBackdropLayer } from "../LabBackdropLayer";
import {
  AmbientSectionWrap,
  ComposedHeroTitle,
  DummyHeroCta,
  DummyMarqueeBand,
  DummyMetricsBar,
  DummyScrollFxSection,
  DummyScrollProgress,
  SlotInspectorWrap,
} from "../DummySiteSlots";
import {
  ActiveLoaderMotifs,
  BlueprintComparisonArt,
  DeployBeacon,
  EditorialPlateArt,
  HeroEyebrow,
  MARQUEE_ITEMS_BY_TEMPLATE,
  STUDIO_PROJECTS,
  StudioArtFrame,
  TOTAL_VAULT_ITEMS,
  TelemetryBand,
  getActiveLoaderMotifIds,
  type DummyTemplateProps,
  type StudioRoute,
} from "./shared";

export interface StudioTemplateProps extends DummyTemplateProps {
  studioRoute: StudioRoute;
  onNavigateStudioRoute: (route: StudioRoute, label?: string) => void;
  onOpenStudioMenu: () => void;
}

const STUDIO_METRICS = [
  { label: "Active Commissions", value: 14 },
  { label: "Exhibitions", value: 28 },
  { label: "Frame Budget", value: 120, suffix: "Hz" },
];

export function StudioTemplate({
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
  deployStage,
  studioRoute,
  onNavigateStudioRoute,
  onOpenStudioMenu,
}: StudioTemplateProps) {
  const [spotlightOn, setSpotlightOn] = useState(false);
  const [ndaSigned, setNdaSigned] = useState(false);

  const hasSharedMorph = slots.routeTransition.includes("shared-element-morph");
  const hasCoverflow = slots.showcaseReel.includes("coverflow-carousel");
  const hasStackedDeck = slots.showcaseReel.includes("stacked-card-deck");
  const hasAccordion = slots.showcaseReel.includes("accordion-gallery");
  const hasFolderFan = slots.showcaseReel.includes("folder-paper-fan");
  const hasPerspectiveBook = slots.showcaseReel.includes("perspective-book");
  const hasCursorList = slots.showcaseReel.includes("cursor-media-list");

  const hasBeforeAfter = slots.visualPlate.includes("before-after-curtain");
  const hasOpticalZoom = slots.visualPlate.includes("optical-zoom-lens");
  const hasScratchReveal = slots.visualPlate.includes("scratch-reveal-card");
  const hasConnectorBeam = slots.visualPlate.includes("animated-connector-beam");
  const hasTargetBracket = slots.visualPlate.includes("target-bracket-cursor");

  const hasHorizontalTrack = slots.scrollFx.includes("horizontal-scroll-track");
  const hasCurtainStack = slots.scrollFx.includes("curtain-stack-sections");
  const hasClipReveal = slots.scrollFx.includes("clip-reveal-media");
  const hasCurtainFooter = slots.curtainFooter.includes("sticky-curtain-footer");
  const hasPullCord = slots.heroCta.includes("pull-cord-switch");
  const hasChapterMorph = patternIds.includes("chapter-theme-morph");
  const hasSignaturePad = patternIds.includes("signature-ink-pad");

  const hasHudBrackets = motifIds.includes("hud-corner-brackets");
  const hasFleuron = motifIds.includes("editorial-fleuron");
  const hasRuler = motifIds.includes("measurement-ruler");
  const hasBarcode = motifIds.includes("serial-barcode-tag");
  const hasStatusBeacon = motifIds.includes("status-beacon-pill");
  const hasKbdCap = motifIds.includes("tactile-kbd-cap");
  const activeLoaderMotifs = getActiveLoaderMotifIds(motifIds);

  // Seeded layout plan for the home route (hero variant, work grid, middle block order).
  const plan = useLayoutPlan("studio", {
    active: {
      telemetry: telemetryIds.length > 0 || slots.metrics.length > 0,
      marquee: slots.marqueeBand.length > 0,
      work: true,
      morph: hasSharedMorph,
      cursor: hasCursorList,
      track: hasHorizontalTrack,
      craft:
        hasBeforeAfter ||
        hasOpticalZoom ||
        hasScratchReveal ||
        hasClipReveal ||
        hasConnectorBeam ||
        hasTargetBracket,
      curtain: hasCurtainStack,
      chapter: hasChapterMorph,
      ruler: hasRuler,
      fleuron: hasFleuron,
    },
  });
  const workVariant = plan.variants.work;
  const MASONRY_ASPECTS = ["4 / 5", "16 / 10", "1 / 1", "5 / 4"];
  const workAspect = (idx: number) =>
    workVariant === "masonry"
      ? MASONRY_ASPECTS[idx % MASONRY_ASPECTS.length]
      : workVariant === "rows"
        ? "4 / 3"
        : workVariant === "big"
          ? "21 / 9"
          : "16 / 10";

  const activeProject =
    studioRoute.view === "work"
      ? STUDIO_PROJECTS.find((p) => p.slug === studioRoute.slug) ?? STUDIO_PROJECTS[0]
      : STUDIO_PROJECTS[0];

  const activeProjectIdx = STUDIO_PROJECTS.findIndex((p) => p.slug === activeProject.slug);
  const nextProject = STUDIO_PROJECTS[(activeProjectIdx + 1) % STUDIO_PROJECTS.length];

  const openProject = (slug: string) => {
    const target = STUDIO_PROJECTS.find((p) => p.slug === slug) ?? STUDIO_PROJECTS[0];
    onNavigateStudioRoute(
      { view: "work", slug: target.slug },
      `${target.index} // ${target.title.toUpperCase()}`
    );
  };

  const renderInspectionPlate = (projectSlug: string, projectTitle: string) => {
    if (hasBeforeAfter) {
      return (
        <SlotInspectorWrap
          slot="visual-plate"
          activeIds={["before-after-curtain"]}
          inspectSlots={inspectSlots}
        >
          <BeforeAfterCurtain
            beforeLabel="ARCHITECTURAL WIREFRAME"
            afterLabel="SHIPPED DIRECTION"
            accentColor={theme.accent}
            beforeContent={<BlueprintComparisonArt mode="wireframe" title={`${projectTitle} — Grid Spec`} />}
            afterContent={<BlueprintComparisonArt mode="rendered" title={`${projectTitle} — Final Polish`} />}
            style={{ minHeight: 220, borderRadius: theme.radius }}
          />
        </SlotInspectorWrap>
      );
    }

    if (hasOpticalZoom) {
      return (
        <SlotInspectorWrap
          slot="visual-plate"
          activeIds={["optical-zoom-lens"]}
          inspectSlots={inspectSlots}
        >
          <OpticalZoomLens accentColor={theme.accent} zoomFactor={2.1}>
            <EditorialPlateArt
              plateNumber={`PLATE // ${projectSlug.toUpperCase()}`}
              title={`${projectTitle} — Surface & Kerning Specimen`}
            />
          </OpticalZoomLens>
        </SlotInspectorWrap>
      );
    }

    if (hasScratchReveal) {
      return (
        <SlotInspectorWrap
          slot="visual-plate"
          activeIds={["scratch-reveal-card"]}
          inspectSlots={inspectSlots}
        >
          <ScratchRevealCard
            secretText={`${projectTitle.toUpperCase()} · EDITION 01/50`}
            subtitle="Archival Foil Proof"
          />
        </SlotInspectorWrap>
      );
    }

    if (hasClipReveal) {
      return (
        <SlotInspectorWrap
          slot="scroll-fx"
          activeIds={["clip-reveal-media"]}
          inspectSlots={inspectSlots}
        >
          <ClipRevealMedia
            scrollContainerRef={browserScrollRef}
            reducedMotion={reducedMotion}
            caption={`${activeProject.index} // ${projectTitle.toUpperCase()}`}
          >
            <StudioArtFrame variant={projectSlug} aspect="16 / 9" />
          </ClipRevealMedia>
        </SlotInspectorWrap>
      );
    }

    if (hasConnectorBeam) {
      return (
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
            <AnimatedConnectorBeam
              fromLabel="DIRECTION"
              toLabel="PRODUCTION"
              beamColor={theme.accent}
            />
          </div>
        </SlotInspectorWrap>
      );
    }

    if (hasTargetBracket) {
      return (
        <SlotInspectorWrap
          slot="visual-plate"
          activeIds={["target-bracket-cursor"]}
          inspectSlots={inspectSlots}
        >
          <TargetBracketCursor accentColor={theme.accent} />
        </SlotInspectorWrap>
      );
    }

    return null;
  };

  const closingManifesto = (
    <AmbientSectionWrap
      ambientIds={slots.ambientSection}
      theme={theme}
      inspectSlots={inspectSlots}
      swatches={STUDIO_PROJECTS.map((p, idx) => ({
        label: `${p.index} · ${p.title.toUpperCase()}`,
        bg: idx % 2 === 0 ? theme.surface : theme.accent,
        ink: idx % 2 === 0 ? theme.surfaceInk : theme.accentInk,
      }))}
    >
      <section
        className="dummy-studio-manifesto"
        data-testid="studio-closing-manifesto"
        style={{
          background: theme.elevated,
          color: theme.surfaceInk,
          borderTop: `${theme.borderWidth} solid ${theme.border}`,
        }}
      >
        <div className="dummy-studio-manifesto-grid" data-has-nda={hasSignaturePad}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span
              style={{
                fontFamily: theme.fontMono,
                fontSize: 10,
                letterSpacing: "0.1em",
                color: theme.accentTextSurface,
                fontWeight: 700,
                textTransform: "uppercase",
              }}
            >
              NEW COMMISSIONS // Q3–Q4 2026
            </span>
            <h2
              className="dummy-studio-footer-display"
              data-cursor="invert"
              style={{ margin: 0, fontFamily: theme.fontHeading, color: theme.ink }}
            >
              Let’s build something kinetic.
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: 13.5,
                lineHeight: 1.55,
                color: theme.surfaceMuted,
                maxWidth: "48ch",
              }}
            >
              We partner with founders, design directors, and cultural institutions on
              bespoke digital flagships, identity systems, and interactive exhibitions.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 4 }}>
              <button
                type="button"
                className="dummy-studio-link-btn"
                onClick={() => openProject(STUDIO_PROJECTS[0].slug)}
                style={{
                  border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                  color: theme.accentInk,
                  background: theme.accent,
                  borderRadius: theme.radius,
                  fontFamily: theme.fontMono,
                }}
              >
                Explore Case Study
              </button>
              <button
                type="button"
                className="dummy-studio-link-btn"
                onClick={() => onNavigateStudioRoute({ view: "archive" }, "INDEX ARCHIVE")}
                style={{
                  border: `1px solid ${theme.borderStrong}`,
                  color: theme.surfaceInk,
                  background: theme.surface,
                  borderRadius: theme.radius,
                  fontFamily: theme.fontMono,
                }}
              >
                Index Archive (04)
              </button>
              <button
                type="button"
                className="dummy-studio-link-btn"
                onClick={onOpenStudioMenu}
                style={{
                  border: `1px solid ${theme.borderStrong}`,
                  color: theme.surfaceInk,
                  background: "transparent",
                  borderRadius: theme.radius,
                  fontFamily: theme.fontMono,
                }}
              >
                Directory
              </button>
            </div>
          </div>

          {hasSignaturePad && (
            <div
              style={{
                padding: 16,
                border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                borderRadius: theme.radius,
                background: theme.surface,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                    fontWeight: 700,
                    color: theme.accentTextSurface,
                    letterSpacing: "0.06em",
                  }}
                >
                  SIGN STUDIO BRIEF / NDA
                </span>
                <span style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.surfaceMuted }}>
                  {ndaSigned ? "COUNTERSIGNED ✓" : "MUTUAL NDA · 2026"}
                </span>
              </div>
              <SignatureInkPad height={124} onExport={() => setNdaSigned(true)} />
            </div>
          )}
        </div>

        <div
          className="dummy-studio-footer-meta"
          style={{
            borderTop: `1px solid ${theme.border}`,
            fontFamily: theme.fontMono,
            color: theme.surfaceMuted,
          }}
        >
          <span>ZÜRICH · TOKYO · REMOTE</span>
          <span>KINETIK PRACTICE © 2026</span>
          {hasBarcode ? (
            <SerialBarcodeTag code="KINETIK-26-04" />
          ) : (
            <span>{TOTAL_VAULT_ITEMS} SYSTEMS ARCHIVED</span>
          )}
        </div>
      </section>
    </AmbientSectionWrap>
  );

  const sections: Record<string, () => ReactNode> = {
    telemetry: () => (
      <>
                {telemetryIds.length > 0 ? (
                  <TelemetryBand
                    theme={theme}
                    telemetryIds={telemetryIds}
                    telemetrySeed={telemetrySeed}
                    reducedMotion={reducedMotion}
                    onSimulateTelemetry={onSimulateTraffic}
                  />
                ) : slots.metrics.length > 0 ? (
                  <DummyMetricsBar
                    metricIds={slots.metrics}
                    items={STUDIO_METRICS}
                    theme={theme}
                    epoch={epoch}
                    inspectSlots={inspectSlots}
                    trafficPulse={trafficPulse}
                    onSimulateTraffic={onSimulateTraffic}
                  />
                ) : null}
      </>
    ),
    marquee: () => (
      <>
                <DummyMarqueeBand
                  marqueeIds={slots.marqueeBand}
                  items={MARQUEE_ITEMS_BY_TEMPLATE.studio}
                  theme={theme}
                  inspectSlots={inspectSlots}
                />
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
    work: () => (
      <>
                {/* Selected Work Showcase — Upgrades Seamlessly into Active Showcase Reel */}
                <section style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontFamily: theme.fontMono,
                          fontSize: 10,
                          color: theme.accentTextSurface,
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                        }}
                      >
                        SELECTED WORK // 2025–2026
                      </span>
                      <h2
                        style={{
                          margin: "3px 0 0",
                          fontFamily: theme.fontHeading,
                          fontSize: 22,
                          color: theme.ink,
                        }}
                      >
                        Commissions &amp; Exhibitions
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateStudioRoute({ view: "archive" }, "INDEX ARCHIVE")}
                      style={{
                        appearance: "none",
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontFamily: theme.fontMono,
                        fontSize: 10,
                        color: theme.accentTextSurface,
                        fontWeight: 600,
                      }}
                    >
                      VIEW ALL (04) →
                    </button>
                  </div>

                  {hasCoverflow ? (
                    <SlotInspectorWrap
                      slot="showcase-reel"
                      activeIds={["coverflow-carousel"]}
                      inspectSlots={inspectSlots}
                    >
                      <div
                        data-cursor="view"
                        style={{
                          padding: "20px 12px",
                          border: `${theme.borderWidth} solid ${theme.border}`,
                          borderRadius: theme.radius,
                          background: theme.surface,
                        }}
                      >
                        <CoverflowCarousel
                          items={STUDIO_PROJECTS.map((p) => ({
                            id: p.slug,
                            title: p.title,
                            subtitle: `${p.index} · ${p.category}`,
                            accent: theme.accent,
                          }))}
                          initialIndex={1}
                          onSelect={(item) => openProject(item.id)}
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
                        items={STUDIO_PROJECTS.map((p) => ({
                          id: p.slug,
                          title: p.title,
                          subtitle: `${p.client} · ${p.year}`,
                          accent: theme.accentTextSurface,
                        }))}
                        onSelect={(item) => openProject(item.id)}
                      />
                    </SlotInspectorWrap>
                  ) : hasStackedDeck ? (
                    <SlotInspectorWrap
                      slot="showcase-reel"
                      activeIds={["stacked-card-deck"]}
                      inspectSlots={inspectSlots}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
                          gap: 18,
                          alignItems: "center",
                          padding: 18,
                          border: `${theme.borderWidth} solid ${theme.border}`,
                          borderRadius: theme.radius,
                          background: theme.surface,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "center" }}>
                          <StackedCardDeck
                            items={STUDIO_PROJECTS.map((p) => ({
                              id: p.slug,
                              tag: `${p.index} // ${p.category.toUpperCase()}`,
                              title: p.title,
                              body: p.summary,
                            }))}
                          />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700 }}>
                            FEATURED MONOGRAPHS
                          </span>
                          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: theme.surfaceMuted }}>
                            Browse recent commissions from our Zürich and Tokyo studios, spanning
                            instrumentation decks, type foundries, and spatial exhibitions.
                          </p>
                          <button
                            type="button"
                            onClick={() => openProject(STUDIO_PROJECTS[0].slug)}
                            style={{
                              alignSelf: "flex-start",
                              appearance: "none",
                              cursor: "pointer",
                              padding: "6px 12px",
                              borderRadius: theme.radius,
                              border: `1px solid ${theme.borderStrong}`,
                              background: theme.accent,
                              color: theme.accentInk,
                              fontFamily: theme.fontMono,
                              fontSize: 10.5,
                              fontWeight: 700,
                            }}
                          >
                            Open Lead Case Study →
                          </button>
                        </div>
                      </div>
                    </SlotInspectorWrap>
                  ) : (
                    <div className="dummy-studio-project-grid" data-work={workVariant}>
                      {STUDIO_PROJECTS.map((project, projectIdx) => (
                        <FxTarget
                          key={project.slug}
                          id={`studio.work.${project.slug}`}
                          kind="card"
                          index={projectIdx}
                        >
                        <button
                          type="button"
                          data-cursor="view"
                          data-studio-project={project.slug}
                          className="dummy-studio-project-card"
                          onClick={() => openProject(project.slug)}
                          style={{
                            width: "100%",
                            height: "100%",
                            background: theme.surface,
                            color: theme.surfaceInk,
                            border: `${theme.borderWidth} solid ${theme.border}`,
                            borderRadius: theme.radius,
                            boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                          }}
                        >
                          {hasHudBrackets ? (
                            <HudCornerBrackets size={10} label={`${project.index} // ${project.slug.toUpperCase()}`}>
                              <StudioArtFrame
                                variant={project.slug}
                                aspect={workAspect(projectIdx)}
                                caption={`${project.index} // ${project.category.toUpperCase()}`}
                              />
                            </HudCornerBrackets>
                          ) : (
                            <StudioArtFrame
                              variant={project.slug}
                              aspect={workAspect(projectIdx)}
                              caption={`${project.index} // ${project.category.toUpperCase()}`}
                            />
                          )}
                          <div className="dummy-studio-project-body">
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "baseline",
                                gap: 8,
                              }}
                            >
                              <h3
                                style={{
                                  margin: 0,
                                  fontFamily: theme.fontHeading,
                                  fontSize: 17,
                                  color: theme.surfaceInk,
                                }}
                              >
                                {project.title}
                              </h3>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  fontFamily: theme.fontMono,
                                  fontSize: 10,
                                  color: theme.surfaceMuted,
                                }}
                              >
                                {project.year}
                                <ArrowUpRight size={13} />
                              </span>
                            </div>
                            <p
                              style={{
                                margin: "6px 0 0",
                                fontSize: 12.5,
                                lineHeight: 1.5,
                                color: theme.surfaceMuted,
                              }}
                            >
                              {project.summary}
                            </p>
                          </div>
                        </button>
                        </FxTarget>
                      ))}
                    </div>
                  )}

                  {hasFolderFan && (
                    <SlotInspectorWrap
                      slot="showcase-reel"
                      activeIds={["folder-paper-fan"]}
                      inspectSlots={inspectSlots}
                    >
                      <div
                        style={{
                          padding: 20,
                          border: `1px solid ${theme.border}`,
                          borderRadius: theme.radius,
                          background: theme.surface,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 16,
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700 }}>
                            STUDIO DOSSIER
                          </span>
                          <h3 style={{ margin: "4px 0", fontFamily: theme.fontHeading, fontSize: 17 }}>
                            2026 Capabilities &amp; Press Kit
                          </h3>
                          <p style={{ margin: 0, fontSize: 12.5, color: theme.surfaceMuted, maxWidth: "42ch" }}>
                            Hover to inspect studio methodology, pricing tiers, and archival press sheets.
                          </p>
                        </div>
                        <FolderPaperFan
                          label="PRESS KIT"
                          sheets={["CAPABILITIES", "CASE STUDIES", "COLOPHON"]}
                          accentColor={theme.accent}
                        />
                      </div>
                    </SlotInspectorWrap>
                  )}

                  {hasPerspectiveBook && (
                    <SlotInspectorWrap
                      slot="showcase-reel"
                      activeIds={["perspective-book"]}
                      inspectSlots={inspectSlots}
                    >
                      <div
                        style={{
                          padding: 20,
                          border: `1px solid ${theme.border}`,
                          borderRadius: theme.radius,
                          background: theme.surface,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 16,
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700 }}>
                            PRINTED EDITION
                          </span>
                          <h3 style={{ margin: "4px 0", fontFamily: theme.fontHeading, fontSize: 17 }}>
                            Kinetik Spatial Monograph Vol. 04
                          </h3>
                          <p style={{ margin: 0, fontSize: 12.5, color: theme.surfaceMuted, maxWidth: "42ch" }}>
                            320-page Swiss-bound volume documenting our optical grids and motion grammar.
                          </p>
                        </div>
                        <PerspectiveBook
                          title="KINETIK VOL. 04"
                          subtitle="Spatial Motion Monograph"
                          coverColor={theme.accent}
                        />
                      </div>
                    </SlotInspectorWrap>
                  )}
                </section>
      </>
    ),
    morph: () => (
      <>
                {/* Shared Element Morph (if active) */}
                {hasSharedMorph && (
                  <SlotInspectorWrap
                    slot="route-transition"
                    activeIds={["shared-element-morph"]}
                    inspectSlots={inspectSlots}
                  >
                    <SharedElementMorph
                      contained
                      reducedMotion={reducedMotion}
                      items={STUDIO_PROJECTS.slice(0, 3).map((p) => ({
                        id: p.slug,
                        tag: `${p.index} // ${p.category.toUpperCase()}`,
                        title: p.title,
                        subtitle: p.client,
                        summary: p.narrative,
                        accent: p.palette,
                      }))}
                    />
                  </SlotInspectorWrap>
                )}
      </>
    ),
    cursor: () => (
      <>
                {/* Cursor Media List Index (if active) */}
                {hasCursorList && (
                  <SlotInspectorWrap
                    slot="showcase-reel"
                    activeIds={["cursor-media-list"]}
                    inspectSlots={inspectSlots}
                  >
                    <div data-cursor="view">
                      <CursorMediaList
                        reducedMotion={reducedMotion}
                        items={STUDIO_PROJECTS.map((p) => ({
                          id: p.slug,
                          index: p.index,
                          title: p.title,
                          category: p.category,
                          year: p.year,
                          palette: p.palette,
                        }))}
                        onSelect={(item) => openProject(item.id)}
                      />
                    </div>
                  </SlotInspectorWrap>
                )}
      </>
    ),
    track: () => (
      <>
                {/* Horizontal Scroll Track (if active) */}
                {hasHorizontalTrack && (
                  <SlotInspectorWrap
                    slot="scroll-fx"
                    activeIds={["horizontal-scroll-track"]}
                    inspectSlots={inspectSlots}
                  >
                    <div data-cursor="drag">
                      <HorizontalScrollTrack
                        scrollContainerRef={browserScrollRef}
                        reducedMotion={reducedMotion}
                        items={STUDIO_PROJECTS.map((p) => ({
                          id: p.slug,
                          label: `${p.index} // ${p.category.toUpperCase()}`,
                          title: p.title,
                          meta: p.aspect,
                        }))}
                      />
                    </div>
                  </SlotInspectorWrap>
                )}
      </>
    ),
    craft: () => (
      <>
                {/* Visual Engineering / Craft Inspection Plate (if active on home) */}
                {(hasBeforeAfter || hasOpticalZoom || hasScratchReveal || hasClipReveal || hasConnectorBeam || hasTargetBracket) && (
                  <section className="dummy-studio-craft-split">
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, justifyContent: "center" }}>
                      <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
                        CRAFT &amp; PROCESS // DETAIL STUDY
                      </span>
                      <h3 style={{ margin: 0, fontFamily: theme.fontHeading, fontSize: 20, color: theme.ink }}>
                        From structural grid to shipped motion
                      </h3>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: theme.inkMuted }}>
                        Every commission starts from strict 1px architectural wireframes and
                        advances through compositor-native typography, optical pacing, and
                        contrast verification before launch.
                      </p>
                    </div>
                    <div>
                      {renderInspectionPlate("aether-01", "Aether Instrument")}
                    </div>
                  </section>
                )}
      </>
    ),
    curtain: () => (
      <>
                {/* Curtain Stack Sections (if active) */}
                {hasCurtainStack && (
                  <SlotInspectorWrap
                    slot="scroll-fx"
                    activeIds={["curtain-stack-sections"]}
                    inspectSlots={inspectSlots}
                  >
                    <CurtainStackSections
                      scrollContainerRef={browserScrollRef}
                      reducedMotion={reducedMotion}
                    />
                  </SlotInspectorWrap>
                )}
      </>
    ),
    chapter: () => (
      <>
                {/* Chapter Theme Morph (if pattern active) */}
                {hasChapterMorph && (
                  <ChapterThemeMorph scrollContainerRef={browserScrollRef} />
                )}
      </>
    ),
    fleuron: () => (
      <>
                {hasFleuron && (
                  <div style={{ display: "flex", justifyContent: "center", padding: "6px 0" }}>
                    <EditorialFleuron />
                  </div>
                )}
      </>
    ),
  };

  const mainCanvas = (
    <div
      style={{
        background: theme.canvas,
        position: "relative",
        boxShadow: spotlightOn
          ? `inset 0 0 120px color-mix(in srgb, ${theme.accent} 22%, transparent)`
          : undefined,
        transition: "box-shadow 260ms ease",
      }}
    >
      {/* Minimal Corner Studio Header */}
      <header
        className="dummy-navbar dummy-studio-header"
        style={{
          background: theme.surface,
          borderBottom: `${theme.borderWidth} solid ${theme.border}`,
          color: theme.surfaceInk,
          backdropFilter: theme.blur ? `blur(${theme.blur})` : undefined,
        }}
      >
        <button
          type="button"
          className="dummy-brand"
          onClick={() => onNavigateStudioRoute({ view: "home" }, "KINETIK // SELECTED WORK")}
          style={{
            appearance: "none",
            border: "none",
            background: "transparent",
            padding: 0,
            color: theme.surfaceInk,
            cursor: "pointer",
          }}
        >
          <span
            className="dummy-brand-dot"
            style={{
              background: theme.accent,
              color: theme.accentInk,
              borderRadius: theme.radius,
            }}
          >
            K
          </span>
          <span style={{ fontFamily: theme.fontHeading, fontWeight: 700, fontSize: 13.5, letterSpacing: "0.02em" }}>
            KINETIK
          </span>
          <span
            style={{
              fontFamily: theme.fontMono,
              fontSize: 9.5,
              color: theme.surfaceMuted,
              letterSpacing: "0.06em",
            }}
          >
            PRACTICE
          </span>
        </button>

        <nav className="dummy-studio-nav-actions" aria-label="Studio routes">
          <button
            type="button"
            data-studio-nav="work"
            onClick={() => onNavigateStudioRoute({ view: "home" }, "KINETIK // SELECTED WORK")}
            style={{
              appearance: "none",
              cursor: "pointer",
              border: "none",
              background: "transparent",
              fontFamily: theme.fontMono,
              fontSize: 10.5,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: studioRoute.view === "home" ? theme.accentTextSurface : theme.surfaceMuted,
              fontWeight: studioRoute.view === "home" ? 700 : 500,
              padding: "4px 6px",
              textDecoration: studioRoute.view === "home" ? "underline" : "none",
              textUnderlineOffset: 4,
            }}
          >
            Work
          </button>
          <button
            type="button"
            data-studio-nav="archive"
            onClick={() => onNavigateStudioRoute({ view: "archive" }, "INDEX ARCHIVE")}
            style={{
              appearance: "none",
              cursor: "pointer",
              border: "none",
              background: "transparent",
              fontFamily: theme.fontMono,
              fontSize: 10.5,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: studioRoute.view === "archive" ? theme.accentTextSurface : theme.surfaceMuted,
              fontWeight: studioRoute.view === "archive" ? 700 : 500,
              padding: "4px 6px",
              textDecoration: studioRoute.view === "archive" ? "underline" : "none",
              textUnderlineOffset: 4,
            }}
          >
            Archive
          </button>
          <button
            type="button"
            data-testid="studio-menu-btn"
            onClick={onOpenStudioMenu}
            style={{
              appearance: "none",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 11px",
              borderRadius: theme.radius,
              border: `1px solid ${theme.borderStrong}`,
              background: theme.elevated,
              color: theme.surfaceInk,
              fontFamily: theme.fontMono,
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            <Menu size={12} />
            <span>MENU</span>
            {hasKbdCap && (
              <span style={{ transform: "scale(0.72)", transformOrigin: "center", display: "inline-flex" }}>
                <TactileKbdCap keys={["M"]} />
              </span>
            )}
          </button>
        </nav>
      </header>

      <DummyScrollProgress
        scrollFxIds={slots.scrollFx}
        scrollRef={browserScrollRef}
        theme={theme}
      />

      {studioRoute.view === "home" && (
        <>
          {/* Media-First Monumental Studio Hero */}
          <section
            className="dummy-hero dummy-studio-hero"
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

            <div className="dummy-hero-inner" style={{ position: "relative" }}>
              <div className="dummy-studio-eyebrow-row">
                <div style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <HeroEyebrow
                    defaultText="KINETIK // SPATIAL DESIGN PRACTICE"
                    theme={theme}
                    slots={slots}
                    inspectSlots={inspectSlots}
                    epoch={epoch}
                  />
                  {hasStatusBeacon && (
                    <DeployBeacon deployStage={deployStage} idleLabel="AVAILABLE Q2" />
                  )}
                  {activeLoaderMotifs.length > 0 && (
                    <ActiveLoaderMotifs motifIds={activeLoaderMotifs} size={16} />
                  )}
                </div>
                {hasPullCord && (
                  <div className="dummy-pull-cord-slot" data-testid="pull-cord-slot" title="Toggle studio ambient spotlight">
                    <PullCordSwitch onToggle={setSpotlightOn} />
                  </div>
                )}
              </div>

              <div data-cursor="invert">
                <FxTarget id="studio.heading.hero" kind="heading">
                  <ComposedHeroTitle
                    titleIds={slots.heroTitle}
                    text="Choreographed digital spaces built to endure."
                    theme={theme}
                    epoch={epoch}
                    inspectSlots={inspectSlots}
                  />
                </FxTarget>
              </div>

              <div className="dummy-studio-hero-meta-row">
                <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
                  Independent practice crafting exhibition-grade web architecture,
                  tactile typography, and zero-dependency motion direction.
                </p>
                <div
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                    color: theme.inkMuted,
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                    textAlign: "right",
                  }}
                >
                  <span>47.3769° N, 8.5417° E</span>
                  <span>EST. 2024 · ZÜRICH / TOKYO</span>
                </div>
              </div>

              <DummyHeroCta
                ctaIds={slots.heroCta.filter((id) => id !== "pull-cord-switch")}
                titleIds={slots.heroTitle}
                primaryLabel="Open Case Study"
                secondaryLabel="Index Archive"
                theme={theme}
                inspectSlots={inspectSlots}
                onAction={() => openProject(STUDIO_PROJECTS[0].slug)}
                onSecondaryAction={() =>
                  onNavigateStudioRoute({ view: "archive" }, "INDEX ARCHIVE")
                }
              />

              {/* Hero Showreel Artwork Stage (omitted by the type-only giant variant) */}
              {plan.variants.hero !== "giant" && (() => {
                const heroFrame = (
                  <div
                    className="dummy-studio-hero-stage"
                    data-testid="studio-hero-stage"
                    data-cursor="play"
                    role="button"
                    tabIndex={0}
                    onClick={() => openProject(STUDIO_PROJECTS[0].slug)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openProject(STUDIO_PROJECTS[0].slug);
                      }
                    }}
                    style={{
                      width: "100%",
                      border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                      borderRadius: theme.radius,
                      overflow: "hidden",
                      boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                    }}
                  >
                    <StudioArtFrame
                      variant="aether-01"
                      aspect={plan.variants.hero === "split" ? "5 / 4" : "21 / 9"}
                      caption="SHOWREEL 2026 // AETHER INSTRUMENT — 01:42"
                    />
                  </div>
                );
                return hasHudBrackets ? (
                  <div className="dummy-studio-hero-media" style={{ width: "100%", marginTop: 10 }}>
                    <HudCornerBrackets size={14} label="SHOWREEL // 2026">
                      {heroFrame}
                    </HudCornerBrackets>
                  </div>
                ) : (
                  <div className="dummy-studio-hero-media">{heroFrame}</div>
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
        </>
      )}

      {studioRoute.view === "work" && (
        <article className="dummy-studio-case-study" data-testid="studio-case-study">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              data-testid="studio-back-home-btn"
              onClick={() => onNavigateStudioRoute({ view: "home" }, "KINETIK // SELECTED WORK")}
              style={{
                appearance: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 10px",
                borderRadius: theme.radius,
                border: `1px solid ${theme.borderStrong}`,
                background: theme.surface,
                color: theme.surfaceInk,
                fontFamily: theme.fontMono,
                fontSize: 10.5,
              }}
            >
              <ArrowLeft size={12} />
              <span>Back to Work</span>
            </button>

            <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
              CASE STUDY {activeProject.index} // {activeProject.year}
            </span>
          </div>

          <div data-cursor="invert">
            <ComposedHeroTitle
              titleIds={slots.heroTitle}
              text={activeProject.title}
              theme={theme}
              epoch={epoch}
              inspectSlots={inspectSlots}
            />
          </div>

          <div
            className="dummy-studio-spec-strip"
            style={{
              borderTop: `1px solid ${theme.border}`,
              borderBottom: `1px solid ${theme.border}`,
              fontFamily: theme.fontMono,
            }}
          >
            <div>
              <span style={{ color: theme.inkMuted }}>CLIENT</span>
              <strong style={{ color: theme.ink }}>{activeProject.client}</strong>
            </div>
            <div>
              <span style={{ color: theme.inkMuted }}>DISCIPLINE</span>
              <strong style={{ color: theme.ink }}>{activeProject.role}</strong>
            </div>
            <div>
              <span style={{ color: theme.inkMuted }}>CATEGORY</span>
              <strong style={{ color: theme.accentTextSurface }}>{activeProject.category}</strong>
            </div>
          </div>

          {(() => {
            const casePlate = (
              <div
                data-cursor="play"
                style={{
                  border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                  borderRadius: theme.radius,
                  overflow: "hidden",
                }}
              >
                <StudioArtFrame
                  variant={activeProject.slug}
                  aspect="16 / 9"
                  caption={`PLATE ${activeProject.index} · ${activeProject.aspect}`}
                />
              </div>
            );
            return hasHudBrackets ? (
              <HudCornerBrackets size={12} label={`PLATE ${activeProject.index}`}>
                {casePlate}
              </HudCornerBrackets>
            ) : (
              casePlate
            );
          })()}

          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: theme.ink, maxWidth: "64ch" }}>
            {activeProject.narrative}
          </p>

          {/* Interactive Case Study Visual Inspection Plate */}
          {renderInspectionPlate(activeProject.slug, activeProject.title)}

          <div className="dummy-studio-case-metrics">
            {activeProject.metrics.map((m) => (
              <div
                key={m.label}
                style={{
                  padding: "12px 14px",
                  border: `1px solid ${theme.border}`,
                  borderRadius: theme.radius,
                  background: theme.surface,
                }}
              >
                <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.surfaceMuted }}>
                  {m.label.toUpperCase()}
                </div>
                <div style={{ fontFamily: theme.fontHeading, fontSize: 20, fontWeight: 700, color: theme.accentTextSurface, marginTop: 4 }}>
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 14,
              borderTop: `1px solid ${theme.border}`,
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.inkMuted }}>
              NEXT COMMISSION
            </span>
            <button
              type="button"
              data-cursor="view"
              data-testid="studio-next-case-btn"
              onClick={() => openProject(nextProject.slug)}
              style={{
                appearance: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 14px",
                borderRadius: theme.radius,
                border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                background: theme.accent,
                color: theme.accentInk,
                fontFamily: theme.fontMono,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              <span>
                {nextProject.index} · {nextProject.title}
              </span>
              <ArrowRight size={13} />
            </button>
          </div>
        </article>
      )}

      {studioRoute.view === "archive" && (
        <section className="dummy-studio-case-study" data-testid="studio-archive-view">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div>
              <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
                CHRONOLOGICAL INDEX // 2025–2026
              </span>
              <h1 style={{ margin: "4px 0 0", fontFamily: theme.fontHeading, fontSize: 24, color: theme.ink }}>
                Studio Archive
              </h1>
            </div>
            <button
              type="button"
              onClick={() => onNavigateStudioRoute({ view: "home" }, "KINETIK // SELECTED WORK")}
              style={{
                appearance: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 10px",
                borderRadius: theme.radius,
                border: `1px solid ${theme.borderStrong}`,
                background: theme.surface,
                color: theme.surfaceInk,
                fontFamily: theme.fontMono,
                fontSize: 10.5,
              }}
            >
              <ArrowLeft size={12} />
              <span>Selected Work</span>
            </button>
          </div>

          <div data-cursor="view">
            <CursorMediaList
              reducedMotion={reducedMotion}
              items={STUDIO_PROJECTS.map((p) => ({
                id: p.slug,
                index: p.index,
                title: p.title,
                category: `${p.client} · ${p.category}`,
                year: p.year,
                palette: p.palette,
              }))}
              onSelect={(item) => openProject(item.id)}
            />
          </div>
        </section>
      )}
    </div>
  );

  if (hasCurtainFooter) {
    return (
      <SlotInspectorWrap
        slot="curtain-footer"
        activeIds={["sticky-curtain-footer"]}
        inspectSlots={inspectSlots}
      >
        <StickyCurtainFooter
          scrollContainerRef={browserScrollRef}
          reducedMotion={reducedMotion}
          content={mainCanvas}
          footer={closingManifesto}
        />
      </SlotInspectorWrap>
    );
  }

  return (
    <>
      {mainCanvas}
      {closingManifesto}
    </>
  );
}
