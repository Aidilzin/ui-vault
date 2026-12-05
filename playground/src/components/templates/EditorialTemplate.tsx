import { BookOpen } from "lucide-react";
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
  EDITORIAL_ARTICLES,
  EDITORIAL_METRICS,
  EDITORIAL_NAV,
  HeroEyebrow,
  MARQUEE_ITEMS_BY_TEMPLATE,
  TelemetryBand,
  type DummyTemplateProps,
} from "./shared";

export function EditorialTemplate({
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
    const headlineText = "Typography, Friction & Honest Surfaces";

    return (
      <>
        <header
          className="dummy-navbar"
          style={{
            background: theme.canvas,
            borderBottom: `${theme.borderWidth} solid ${theme.borderStrong}`,
          }}
        >
          <div className="dummy-brand">
            <BookOpen size={15} color={theme.accent} />
            <span
              style={{
                fontFamily: theme.fontHeading,
                fontWeight: 700,
                fontSize: 16,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: theme.ink,
              }}
            >
              FORMA
            </span>
            <span
              style={{
                fontFamily: theme.fontMono,
                fontSize: 10,
                color: theme.inkMuted,
              }}
            >
              ISSUE 09
            </span>
          </div>

          <DummyNavSlot
            navIds={slots.nav}
            links={EDITORIAL_NAV}
            theme={theme}
            inspectSlots={inspectSlots}
          />

          <DummyOverlayTriggers
            overlayIds={slots.overlay}
            drawerOpen={drawerOpen}
            toastOpen={toastOpen}
            onToggleDrawer={onToggleDrawer}
            onToggleToast={onToggleToast}
            theme={theme}
          />
        </header>

        <DummyScrollProgress
          scrollFxIds={slots.scrollFx}
          scrollRef={browserScrollRef}
          theme={theme}
        />

        {/* Editorial Oversized Typographic Hero */}
        <section
          className="dummy-hero dummy-editorial-hero"
          data-profile={theme.profile}
          style={{
            borderBottom: `${theme.borderWidth} solid ${theme.borderStrong}`,
          }}
        >
          {slots.heroBgPrimary && (
            <SlotInspectorWrap
              slot="hero-bg"
              activeIds={[slots.heroBgPrimary]}
              inspectSlots={inspectSlots}
              style={{ position: "absolute", inset: 0, zIndex: 0 }}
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
            className="dummy-hero-inner"
            style={
              slots.heroBgPrimary
                ? {
                    background: `radial-gradient(ellipse at 36% 45%, ${theme.heroScrim} 0%, transparent 80%)`,
                    borderRadius: theme.radius,
                  }
                : undefined
            }
          >
            {<HeroEyebrow defaultText={"MONOGRAPH // BY ELENA ROSTOVA · 11 MIN READ"} theme={theme} slots={slots} inspectSlots={inspectSlots} epoch={epoch} />}

            <SlotInspectorWrap
              slot="hero-title"
              activeIds={slots.heroTitlePrimary ? [slots.heroTitlePrimary] : []}
              inspectSlots={inspectSlots}
            >
              <h1
                className="dummy-hero-h1 dummy-editorial-h1"
                data-profile={theme.profile}
                style={{
                  fontFamily: theme.fontHeading,
                  color: theme.ink,
                }}
              >
                {renderKineticText(slots.heroTitlePrimary, headlineText, theme, epoch)}
              </h1>
            </SlotInspectorWrap>

            <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
              An inquiry into how structural hairlines, tactile elevation, and restrained
              kinetic choreography shape reading calm across modern interfaces.
            </p>

            <DummyHeroCta
              ctaIds={slots.heroCta}
              primaryLabel="Read Monograph"
              secondaryLabel="Browse Specimens"
              theme={theme}
              inspectSlots={inspectSlots}
              onAction={onReplay}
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
              <DummyMarqueeBand
                marqueeIds={slots.marqueeBand}
                items={MARQUEE_ITEMS_BY_TEMPLATE.editorial}
                theme={theme}
                inspectSlots={inspectSlots}
              />

              {/* Asymmetric 2-Column Editorial Spread */}
              <div className="dummy-editorial-spread">
                <div>
                  <div
                    style={{
                      fontFamily: theme.fontMono,
                      fontSize: 10,
                      letterSpacing: "0.08em",
                      color: theme.accent,
                      marginBottom: 10,
                    }}
                  >
                    FEATURED DISPATCHES
                  </div>
                  <DummyFeatureGrid
                    cardIds={slots.featureCards}
                    features={EDITORIAL_ARTICLES}
                    theme={theme}
                    epoch={epoch}
                    inspectSlots={inspectSlots}
                  />
                </div>

                {/* Interactive Artifact Inset */}
                <aside
                  className="dummy-editorial-artifact"
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    background: theme.surface,
                    border: `${theme.borderWidth} solid ${theme.border}`,
                    borderRadius: theme.radius,
                    boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                  }}
                >
                  {slots.heroBgSecondary && (
                    <LabBackdropLayer
                      animationId={slots.heroBgSecondary}
                      theme={theme}
                      opacity={backdropOpacity * 0.75}
                      motionEpoch={epoch}
                      reducedMotion={reducedMotion}
                    />
                  )}
                  <div style={{ position: "relative", zIndex: 1 }}>
                    <div
                      style={{
                        fontFamily: theme.fontMono,
                        fontSize: 10,
                        letterSpacing: "0.08em",
                        color: theme.surfaceMuted,
                        marginBottom: 10,
                      }}
                    >
                      FIG. 01 // INTERACTIVE SPECIMEN
                    </div>

                    <SlotInspectorWrap
                      slot="interactive-stage"
                      activeIds={workspaceIds}
                      inspectSlots={inspectSlots}
                    >
                      {workspaceIds.length > 0 ? (
                        <div className="dummy-agent-stack">
                          {workspaceIds.map((id) => (
                            <div key={id} className="dummy-workspace-item">
                              {renderWorkspaceWidget(id, theme, epoch)}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div
                          style={{
                            padding: "24px 16px",
                            border: `1px dashed ${theme.borderStrong}`,
                            borderRadius: theme.radius,
                            textAlign: "center",
                            fontSize: 12,
                            color: theme.surfaceMuted,
                          }}
                        >
                          Add <code>perspective-book</code>, <code>accordion-gallery</code>, or{" "}
                          <code>rotary-type-dial</code> to inspect a live editorial artifact here.
                        </div>
                      )}
                    </SlotInspectorWrap>
                  </div>
                </aside>
              </div>

              <DummyMetricsBar
                metricIds={slots.metrics}
                items={EDITORIAL_METRICS}
                theme={theme}
                epoch={epoch}
                inspectSlots={inspectSlots}
              />

              <TelemetryBand theme={theme} telemetryIds={telemetryIds} telemetrySeed={telemetrySeed} reducedMotion={reducedMotion} onSimulateTelemetry={onSimulateTelemetry} />
            </div>
          </DummyScrollFxSection>
        </div>

        <footer
          className="dummy-footer"
          style={{
            borderTop: `${theme.borderWidth} solid ${theme.borderStrong}`,
            color: theme.inkMuted,
            fontFamily: theme.fontMono,
          }}
        >
          <span>FORMA JOURNAL // COLOPHON</span>
          <span>TYPESET IN {theme.styleId.toUpperCase()}</span>
        </footer>
      </>
    );
}
