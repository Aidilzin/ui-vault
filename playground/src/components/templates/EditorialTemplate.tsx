import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { ScrollspyRail } from "@vault/patterns/scrollspy-rail/scrollspy-rail";
import { ChapterThemeMorph } from "@vault/patterns/chapter-theme-morph/chapter-theme-morph";
import { EditorialFleuron } from "@vault/motifs/editorial-fleuron";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";
import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { BeforeAfterCurtain } from "@vault/animations/layout-morph/before-after-curtain";
import { OpticalZoomLens } from "@vault/animations/physics-optics/optical-zoom-lens";
import { ScratchRevealCard } from "@vault/animations/cursor-reactive/scratch-reveal-card";
import { ClipRevealMedia } from "@vault/animations/page-flow/clip-reveal-media";
import { PerspectiveBook } from "@vault/animations/physics-optics/perspective-book";
import { PullCordSwitch } from "@vault/animations/micro-feedback/pull-cord-switch";
import { RotaryTypeDial } from "@vault/animations/cursor-reactive/rotary-type-dial";
import { ExpandableToolbar } from "@vault/animations/layout-morph/expandable-toolbar";
import { renderTelemetryWidget } from "../foundations/registry";
import {
  AmbientSectionWrap,
  ComposedHeroTitle,
  DummyScrollProgress,
  SlotInspectorWrap,
} from "../DummySiteSlots";
import { ComponentFx, FxTarget, useLayoutPlan } from "../lab-fx";
import {
  ActiveLoaderMotifs,
  BlueprintComparisonArt,
  DeployBeacon,
  EditorialPlateArt,
  getActiveLoaderMotifIds,
  type DummyTemplateProps,
} from "./shared";

/** Chapter metadata keyed by layout-plan section key; numbering follows the seeded order. */
const ESSAY_CHAPTERS: Record<string, { id: string; title: string; body: string }> = {
  abstract: { id: "abstract", title: "Abstract", body: "On structural honesty and reading calm." },
  measure: { id: "typography-measure", title: "Measure & Rhythm", body: "Why 62 characters remains the ergonomic ceiling." },
  motion: { id: "motion-grammar", title: "Motion Grammar", body: "Treating spring damping as typographic punctuation." },
  colophon: { id: "colophon", title: "Colophon", body: "Typesetting metadata and archival notes." },
};

export function EditorialTemplate({
  theme,
  slots,
  telemetryIds,
  patternIds,
  motifIds,
  telemetrySeed,
  inspectSlots,
  epoch,
  reducedMotion,
  browserScrollRef,
  activeSection,
  onNavigateSection,
  deployStage,
  onOpenCommand,
}: DummyTemplateProps) {
  const [lampHighContrast, setLampHighContrast] = useState(false);
  const [fontScale, setFontScale] = useState<"compact" | "default" | "large">("default");

  const hasPullCord = slots.heroCta.includes("pull-cord-switch");
  const hasBeforeAfter = slots.visualPlate.includes("before-after-curtain");
  const hasOpticalZoom = slots.visualPlate.includes("optical-zoom-lens");
  const hasScratchReveal = slots.visualPlate.includes("scratch-reveal-card");
  const hasClipReveal = slots.scrollFx.includes("clip-reveal-media");
  const hasPerspectiveBook = slots.showcaseReel.includes("perspective-book");
  const hasRotaryDial = slots.stateControl.includes("rotary-type-dial");
  const hasExpandableBar = slots.nav.includes("expandable-toolbar");
  const hasChapterMorph = patternIds.includes("chapter-theme-morph");
  const hasFleuron = motifIds.includes("editorial-fleuron");
  const hasRuler = motifIds.includes("measurement-ruler");
  const hasHudBrackets = motifIds.includes("hud-corner-brackets");
  const hasBarcode = motifIds.includes("serial-barcode-tag");
  const hasStatusBeacon = motifIds.includes("status-beacon-pill");
  const hasKbdCap = motifIds.includes("tactile-kbd-cap");
  const activeLoaderMotifs = getActiveLoaderMotifIds(motifIds);

  const bodyFontSize = fontScale === "large" ? 16.5 : fontScale === "compact" ? 13.5 : 15;
  const plan = useLayoutPlan("editorial", {
    active: { ruler: hasRuler },
  });
  const chapterKeys = plan.order.filter((k) => k in ESSAY_CHAPTERS);
  const chapterNo = (key: string) => `0${chapterKeys.indexOf(key) + 1}`;
  const essaySections = chapterKeys.map((k) => ({
    id: ESSAY_CHAPTERS[k].id,
    label: `${chapterNo(k)}. ${ESSAY_CHAPTERS[k].title}`,
    body: ESSAY_CHAPTERS[k].body,
  }));
  // Figure numbers follow reading order (the measure plate and the telemetry figures can swap).
  const motionFirst = chapterKeys.indexOf("motion") < chapterKeys.indexOf("measure");
  const figMeasure = motionFirst ? telemetryIds.length + 1 : 1;
  const figTelBase = motionFirst ? 1 : 2;
  const activeTocId = essaySections.some((s) => s.id === activeSection)
    ? activeSection
    : "abstract";

  const sections: Record<string, () => ReactNode> = {
    abstract: () => (
      <>
          <section
            id="abstract"
            data-section-anchor="abstract"
            className="dummy-section-anchor dummy-ed-chapter"
          >
            <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
              ESSAY NO. 14 // BY ELENA VOGEL
            </div>

            <FxTarget id="editorial.heading.title" kind="heading">
              <ComposedHeroTitle
                titleIds={slots.heroTitle}
                text="Typography, Friction & Honest Surfaces"
                theme={theme}
                epoch={epoch}
                inspectSlots={inspectSlots}
                className="dummy-editorial-h1"
              />
            </FxTarget>

            <p className="dummy-ed-deck" style={{ color: theme.inkMuted }}>
              An inquiry into how exposed 1px hairlines, disciplined 62-character
              measure, and restrained kinetic choreography restore reading calm to
              contemporary software.
            </p>

            <p className={`dummy-ed-prose${plan.flags.dropcap ? " dummy-ed-dropcap" : ""}`} style={{ fontSize: bodyFontSize, color: theme.ink }}>
              Good interfaces rarely announce their cleverness. Like Swiss print monographs
              from the late 1960s, the most durable digital reading environments derive
              their authority from proportion, contrast, and deliberate negative space
              rather than ornamental chrome. When every typographic rule aligns to a
              predictable baseline, the reader’s eye settles immediately into the argument.
            </p>

            <p className="dummy-ed-prose" style={{ fontSize: bodyFontSize, color: theme.ink }}>
              Yet modern web applications frequently mistake density for utility. Card
              shadows compete with headings, bright accents fail legibility on pale paper
              grounds, and unchoreographed layout shifts break attention mid-sentence.
            </p>
          </section>
      </>
    ),
    divider: () => (
      <>
          {hasFleuron ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "8px 0" }}>
              <EditorialFleuron />
            </div>
          ) : (
            <hr style={{ border: 0, borderTop: `1px solid ${theme.border}`, margin: "8px 0" }} />
          )}
      </>
    ),
    measure: () => (
      <>
          <section
            id="typography-measure"
            data-section-anchor="typography-measure"
            className="dummy-section-anchor dummy-ed-chapter"
          >
            <FxTarget id="editorial.heading.measure" kind="heading">
              <h2 style={{ margin: 0, fontFamily: theme.fontHeading, fontSize: 21, color: theme.ink }}>
                {chapterNo("measure")}. Measure, Rhythm &amp; Surface Honesty
              </h2>
            </FxTarget>

            <p className="dummy-ed-prose" style={{ fontSize: bodyFontSize, color: theme.ink }}>
              Constraining prose to a sixty-two character column is not nostalgia for
              lead type; it is a biomechanical accommodation. Combined with tabular numerals
              for marginalia and crisp semantic borders, the reading surface stays legible
              whether rendered on warm archival paper or deep nocturnal ink.
            </p>

            {/* Full-Width Editorial Pull Quote */}
            {plan.flags.pullquote && (
            <FxTarget id="editorial.panel.pullquote" kind="panel">
              <blockquote
                className="dummy-ed-pullquote"
                style={{
                  borderLeft: `3px solid ${theme.accentTextSurface}`,
                  background: theme.surface,
                  color: theme.surfaceInk,
                  borderRadius: theme.radius,
                }}
              >
                “Restraint is not the absence of motion or texture; it is the decision to
                reserve kinetic emphasis for moments that genuinely clarify structure.”
              </blockquote>
            </FxTarget>
            )}

            {/* Captioned Inline Figure 01 — Visual Inspection Plate */}
            <FxTarget id="editorial.figure.1" kind="media">
            <figure className="dummy-ed-figure" data-testid="editorial-figure-1">
              {hasBeforeAfter ? (
                <SlotInspectorWrap
                  slot="visual-plate"
                  activeIds={["before-after-curtain"]}
                  inspectSlots={inspectSlots}
                >
                  <BeforeAfterCurtain
                    beforeLabel="STRUCTURAL GRID"
                    afterLabel="TYPESET PROOF"
                    accentColor={theme.accent}
                    beforeContent={<BlueprintComparisonArt mode="wireframe" title="62ch Baseline Grid" />}
                    afterContent={<BlueprintComparisonArt mode="rendered" title="Optical Kerning Proof" />}
                    style={{ minHeight: 200, borderRadius: theme.radius }}
                  />
                </SlotInspectorWrap>
              ) : hasOpticalZoom ? (
                <SlotInspectorWrap
                  slot="visual-plate"
                  activeIds={["optical-zoom-lens"]}
                  inspectSlots={inspectSlots}
                >
                  <OpticalZoomLens accentColor={theme.accent} zoomFactor={2.1}>
                    <EditorialPlateArt
                      plateNumber={`FIG. 0${figMeasure}`}
                      title="Optical Serif Counter & Baseline Alignment"
                    />
                  </OpticalZoomLens>
                </SlotInspectorWrap>
              ) : hasScratchReveal ? (
                <SlotInspectorWrap
                  slot="visual-plate"
                  activeIds={["scratch-reveal-card"]}
                  inspectSlots={inspectSlots}
                >
                  <ScratchRevealCard
                    secretText="EDITION XIV · ARCHIVAL PROOF"
                    subtitle="Metallic Foil Proof"
                  />
                </SlotInspectorWrap>
              ) : hasClipReveal ? (
                <SlotInspectorWrap
                  slot="scroll-fx"
                  activeIds={["clip-reveal-media"]}
                  inspectSlots={inspectSlots}
                >
                  <ClipRevealMedia
                    scrollContainerRef={browserScrollRef}
                    reducedMotion={reducedMotion}
                    caption={`FIG. 0${figMeasure} // SCROLL-REVEALED SPECIMEN PLATE`}
                  >
                    <EditorialPlateArt
                      plateNumber={`FIG. 0${figMeasure}`}
                      title="Optical Serif Counter & Baseline Alignment"
                    />
                  </ClipRevealMedia>
                </SlotInspectorWrap>
              ) : hasHudBrackets ? (
                <HudCornerBrackets size={11} label={`FIG. 0${figMeasure}`}>
                  <EditorialPlateArt
                    plateNumber={`FIG. 0${figMeasure}`}
                    title="Optical Serif Counter & Baseline Alignment"
                  />
                </HudCornerBrackets>
              ) : (
                <EditorialPlateArt
                  plateNumber={`FIG. 0${figMeasure}`}
                  title="Optical Serif Counter & Baseline Alignment"
                />
              )}
              <figcaption style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.inkMuted }}>
                Fig. 0{figMeasure} — Baseline grid geometry and optical character proportion across light and dark grounds.
              </figcaption>
            </figure>
            </FxTarget>
          </section>
      </>
    ),
    ruler: () => (
      <>
          {hasRuler && (
            <div style={{ padding: "4px 0" }}>
              <MeasurementRuler />
            </div>
          )}
      </>
    ),
    motion: () => (
      <>
          <section
            id="motion-grammar"
            data-section-anchor="motion-grammar"
            className="dummy-section-anchor dummy-ed-chapter"
          >
            <FxTarget id="editorial.heading.physics" kind="heading">
              <h2 style={{ margin: 0, fontFamily: theme.fontHeading, fontSize: 21, color: theme.ink }}>
                {chapterNo("motion")}. Physics as Editorial Punctuation
              </h2>
            </FxTarget>

            <p className="dummy-ed-prose" style={{ fontSize: bodyFontSize, color: theme.ink }}>
              When motion respects reduced-motion preferences and stays bound strictly to
              compositor properties, transitions stop feeling theatrical and begin working
              like punctuation marks. A gentle clip-path reveal acts as a paragraph break;
              a sticky table of contents anchors spatial memory across long essays.
            </p>

            {/* Captioned Telemetry Figures (when telemetry widgets are active) */}
            {telemetryIds.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {telemetryIds.map((telId, idx) => (
                  <FxTarget key={telId} id={`editorial.figure.tel.${telId}`} kind="media">
                  <figure
                    className="dummy-ed-figure"
                    data-testid={`editorial-telemetry-fig-${idx + 2}`}
                  >
                    <div
                      style={{
                        padding: 14,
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
                    <figcaption style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.inkMuted }}>
                      Fig. 0{idx + figTelBase} — Empirical compositor telemetry measured across responsive reading viewports.
                    </figcaption>
                  </figure>
                  </FxTarget>
                ))}
              </div>
            )}

            {hasChapterMorph && (
              <ChapterThemeMorph scrollContainerRef={browserScrollRef} />
            )}
          </section>
      </>
    ),
    colophon: () => (
      <>
          <AmbientSectionWrap
            ambientIds={slots.ambientSection}
            theme={theme}
            inspectSlots={inspectSlots}
            swatches={[
              { label: "ISSUE 14", bg: theme.surface, ink: theme.surfaceInk },
              { label: "62CH GRID", bg: theme.accent, ink: theme.accentInk },
              { label: "FORMA PRESS", bg: theme.elevated, ink: theme.surfaceInk },
            ]}
          >
            <section
              id="colophon"
              data-section-anchor="colophon"
              className="dummy-section-anchor dummy-ed-colophon"
              style={{
                borderTop: `${theme.borderWidth} solid ${theme.borderStrong}`,
                background: theme.surface,
                color: theme.surfaceInk,
                borderRadius: theme.radius,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accentTextSurface, fontWeight: 700, letterSpacing: "0.08em" }}>
                    {chapterNo("colophon")}. COLOPHON
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.55, color: theme.surfaceMuted }}>
                    Typeset in scoped CSS custom properties with automatic WCAG AA contrast
                    verification. Published quarterly by Forma Journal in Zürich.
                  </p>
                  {hasBarcode && (
                    <div style={{ marginTop: 12 }}>
                      <SerialBarcodeTag code="ISSN-2049-14" />
                    </div>
                  )}
                </div>

                {hasPerspectiveBook && (
                  <PerspectiveBook
                    title="FORMA NO. 14"
                    subtitle="Winter 2026 Print Edition"
                    coverColor={theme.accent}
                  />
                )}
              </div>
            </section>
          </AmbientSectionWrap>
      </>
    ),
  };

  return (
    <div
      className="dummy-ed-root"
      data-testid="editorial-publication-root"
      style={{
        background: lampHighContrast ? theme.surface : theme.canvas,
        color: theme.ink,
        transition: "background-color 220ms ease",
      }}
    >
      {/* Publication Masthead (Zero SaaS Deploy/CTA Chrome) */}
      <header
        className="dummy-ed-masthead"
        data-testid="editorial-masthead"
        style={{
          background: theme.surface,
          borderBottom: `${theme.borderWidth} solid ${theme.borderStrong}`,
          color: theme.surfaceInk,
        }}
      >
        <div className="dummy-ed-masthead-top" style={{ fontFamily: theme.fontMono, color: theme.surfaceMuted }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span>ISSUE 14 · WINTER 2026</span>
            {hasStatusBeacon && (
              <DeployBeacon deployStage={deployStage} idleLabel="PRINT READY" />
            )}
            {activeLoaderMotifs.length > 0 && (
              <ActiveLoaderMotifs motifIds={activeLoaderMotifs} size={14} />
            )}
          </span>
          <span style={{ color: theme.accentTextSurface, fontWeight: 700 }}>8 MIN READ</span>
        </div>

        <div className="dummy-ed-masthead-main">
          <div>
            <div
              style={{
                fontFamily: theme.fontHeading,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: theme.surfaceInk,
              }}
            >
              FORMA JOURNAL
            </div>
            <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.surfaceMuted, letterSpacing: "0.06em" }}>
              TYPOGRAPHY · SYSTEMS CRAFT · INTERACTION THEORY
            </div>
          </div>

          <nav className="dummy-ed-masthead-nav" aria-label="Essay sections">
            {essaySections.map((sec) => (
              <FxTarget key={sec.id} id={`editorial.nav.${sec.id}`} kind="nav-item">
              <button
                type="button"
                data-ed-nav={sec.id}
                onClick={() => onNavigateSection(sec.id)}
                style={{
                  appearance: "none",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  letterSpacing: "0.04em",
                  color: activeTocId === sec.id ? theme.accentTextSurface : theme.surfaceMuted,
                  fontWeight: activeTocId === sec.id ? 700 : 500,
                  textDecoration: activeTocId === sec.id ? "underline" : "none",
                  textUnderlineOffset: 4,
                  padding: "3px 5px",
                }}
              >
                {sec.label.replace(/^\d+\.\s*/, "")}
              </button>
              </FxTarget>
            ))}

            {hasKbdCap && (
              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open command palette"
                style={{
                  appearance: "none",
                  border: "none",
                  background: "transparent",
                  padding: 0,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  transform: "scale(0.76)",
                  transformOrigin: "center",
                }}
              >
                <TactileKbdCap keys={["⌘", "K"]} />
              </button>
            )}

            {hasPullCord && (
              <div className="dummy-pull-cord-slot" data-testid="pull-cord-slot" title="Toggle reading lamp contrast">
                <PullCordSwitch onToggle={setLampHighContrast} />
              </div>
            )}
          </nav>
        </div>
      </header>

      <DummyScrollProgress
        scrollFxIds={slots.scrollFx}
        scrollRef={browserScrollRef}
        theme={theme}
      />

      {/* Two-Column Editorial Reading Spread (Sticky TOC + 62ch Essay Column) */}
      <div
        className="dummy-ed-spread"
        data-toc={plan.variants.toc}
        data-figure={plan.variants.figure}
      >
        {/* Sticky Left Margin Rail */}
        <aside className="dummy-ed-margin" data-testid="editorial-toc-rail">
          <div className="dummy-ed-sticky-box">
            <div
              style={{
                fontFamily: theme.fontMono,
                fontSize: 9.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: theme.accentTextSurface,
                marginBottom: 8,
              }}
            >
              CONTENTS
            </div>

            <ScrollspyRail
              sections={essaySections}
              activeId={activeTocId}
              onJump={onNavigateSection}
            />

            <div
              style={{
                marginTop: 18,
                paddingTop: 12,
                borderTop: `1px solid ${theme.border}`,
                fontSize: 11.5,
                lineHeight: 1.5,
                color: theme.inkMuted,
              }}
            >
              <strong
                style={{
                  display: "block",
                  fontFamily: theme.fontMono,
                  fontSize: 9.5,
                  color: theme.accentTextSurface,
                  marginBottom: 4,
                }}
              >
                MARGIN NOTE 01
              </strong>
              Line length between 55 and 68 characters minimizes saccadic fatigue on
              high-DPI displays.
            </div>

            {hasRotaryDial && (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: `1px solid ${theme.border}`,
                }}
              >
                <RotaryTypeDial label="OPTICAL SCALE" />
              </div>
            )}
          </div>
        </aside>

        {/* Main 62ch Long-Form Essay Column */}
        <article
          className="dummy-ed-article"
          data-testid="editorial-essay-column"
          data-figure={plan.variants.figure}
          style={plan.cssVars as CSSProperties}
        >
          {plan.order.map((key) => (
            <Fragment key={key}>{sections[key]?.()}</Fragment>
          ))}
        </article>
      </div>

      {/* Optional Floating Reader Scale Toolbar when expandable-toolbar active */}
      {hasExpandableBar && (
        <div className="dummy-wb-floating-bar">
          <ExpandableToolbar
            accentColor={theme.accent}
            items={[
              { id: "compact", label: "Compact", detail: "13.5px reading measure." },
              { id: "default", label: "Standard", detail: "15px balanced editorial rhythm." },
              { id: "large", label: "Large", detail: "16.5px relaxed long-form scale." },
            ]}
            onSelect={(id) => {
              if (id === "compact" || id === "default" || id === "large") {
                setFontScale(id);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
