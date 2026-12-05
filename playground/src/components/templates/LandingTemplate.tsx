import { Terminal } from "lucide-react";
import { formatNodeLabel } from "../../lib/vault-data";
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
  LANDING_FEATURES,
  LANDING_METRICS,
  LANDING_NAV,
  MARQUEE_ITEMS_BY_TEMPLATE,
  TelemetryBand,
  type DummyTemplateProps,
} from "./shared";

export function LandingTemplate({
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
    const headlineText = "Spatial infrastructure for high-craft teams.";

    return (
      <>
        {/* Sticky Top Navbar */}
        <header
          className="dummy-navbar"
          style={{
            background: theme.surface,
            borderBottom: `${theme.borderWidth} solid ${theme.border}`,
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
            <span
              style={{
                fontFamily: theme.fontHeading,
                fontWeight: 700,
                fontSize: 14,
                color: theme.surfaceInk,
                letterSpacing: "-0.02em",
              }}
            >
              Aether Engine
            </span>
          </div>

          <DummyNavSlot
            navIds={slots.nav}
            links={LANDING_NAV}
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
            <button
              type="button"
              onClick={onReplay}
              style={{
                appearance: "none",
                cursor: "pointer",
                padding: "5px 11px",
                borderRadius: theme.radius,
                border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                background: theme.accent,
                color: theme.accentInk,
                fontFamily: theme.fontMono,
                fontSize: 10,
                fontWeight: 600,
              }}
            >
              Deploy
            </button>
          </div>
        </header>

        <DummyScrollProgress
          scrollFxIds={slots.scrollFx}
          scrollRef={browserScrollRef}
          theme={theme}
        />

        {/* Full-bleed Hero */}
        <section
          className="dummy-hero"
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
                    background: `radial-gradient(ellipse at 32% 45%, ${theme.heroScrim} 0%, transparent 78%)`,
                    borderRadius: theme.radius,
                  }
                : undefined
            }
          >
            <HeroEyebrow
              defaultText={`${formatNodeLabel(theme.styleId)} // v2.4 EDGE`}
              theme={theme}
              slots={slots}
              inspectSlots={inspectSlots}
              epoch={epoch}
            />

            <SlotInspectorWrap
              slot="hero-title"
              activeIds={slots.heroTitlePrimary ? [slots.heroTitlePrimary] : []}
              inspectSlots={inspectSlots}
            >
              <h1
                className="dummy-hero-h1"
                data-profile={theme.profile}
                style={{
                  fontFamily: theme.fontHeading,
                  color: theme.ink,
                }}
              >
                {renderKineticText(slots.heroTitlePrimary, headlineText, theme, epoch)}
              </h1>
            </SlotInspectorWrap>

            <p
              className="dummy-hero-sub"
              style={{ color: theme.inkMuted }}
            >
              Ship deterministic edge runtimes, contrast-verified design systems, and
              60fps zero-dependency motion primitives from one unified control plane.
            </p>

            <DummyHeroCta
              ctaIds={slots.heroCta}
              primaryLabel="Start Building"
              secondaryLabel="Read Architecture"
              theme={theme}
              inspectSlots={inspectSlots}
              onAction={onReplay}
            />
          </div>
        </section>

        {/* Scroll-FX Wrapped Page Body */}
        <div className="dummy-body-stack">
          <DummyScrollFxSection
            scrollFxIds={slots.scrollFx}
            scrollRef={browserScrollRef}
            theme={theme}
            reducedMotion={reducedMotion}
            inspectSlots={inspectSlots}
          >
            <div className="dummy-sections-gap">
              {/* Optional Marquee Band */}
              <DummyMarqueeBand
                marqueeIds={slots.marqueeBand}
                items={MARQUEE_ITEMS_BY_TEMPLATE.landing}
                theme={theme}
                inspectSlots={inspectSlots}
              />

              {/* 3-Metric Telemetry Bar */}
              <DummyMetricsBar
                metricIds={slots.metrics}
                items={LANDING_METRICS}
                theme={theme}
                epoch={epoch}
                inspectSlots={inspectSlots}
              />

              <TelemetryBand theme={theme} telemetryIds={telemetryIds} telemetrySeed={telemetrySeed} reducedMotion={reducedMotion} onSimulateTelemetry={onSimulateTelemetry} />

              {/* 3-Column Feature Grid */}
              <section className="dummy-section">
                <div className="dummy-section-head">
                  <span
                    style={{
                      fontFamily: theme.fontMono,
                      fontSize: 10,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: theme.accent,
                    }}
                  >
                    CORE CAPABILITIES
                  </span>
                  <h2
                    style={{
                      margin: "3px 0 0",
                      fontFamily: theme.fontHeading,
                      fontSize: 19,
                      fontWeight: 700,
                      color: theme.ink,
                    }}
                  >
                    Engineered for zero layout thrash
                  </h2>
                </div>

                <DummyFeatureGrid
                  cardIds={slots.featureCards}
                  features={LANDING_FEATURES}
                  theme={theme}
                  epoch={epoch}
                  inspectSlots={inspectSlots}
                />
              </section>

              {/* Live Product Preview / Interactive Workspace */}
              <section
                className="dummy-product-window"
                style={{
                  position: "relative",
                  overflow: "hidden",
                  background: theme.surface,
                  border: `${theme.borderWidth} solid ${theme.border}`,
                  borderRadius: theme.radius,
                  boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                  backdropFilter: theme.blur ? `blur(${theme.blur})` : undefined,
                }}
              >
                {slots.heroBgSecondary && (
                  <LabBackdropLayer
                    animationId={slots.heroBgSecondary}
                    theme={theme}
                    opacity={backdropOpacity * 0.7}
                    motionEpoch={epoch}
                    reducedMotion={reducedMotion}
                  />
                )}

                <div
                  className="dummy-product-window-head"
                  style={{ borderBottom: `1px solid ${theme.border}`, position: "relative", zIndex: 1 }}
                >
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                    <Terminal size={13} color={theme.accent} />
                    <span
                      style={{
                        fontFamily: theme.fontMono,
                        fontSize: 11,
                        fontWeight: 600,
                        color: theme.surfaceInk,
                      }}
                    >
                      LIVE PRODUCT WORKSPACE
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: theme.fontMono,
                      fontSize: 10,
                      color: theme.surfaceMuted,
                    }}
                  >
                    {workspaceIds.length > 0
                      ? `${workspaceIds.length} active module${workspaceIds.length === 1 ? "" : "s"}`
                      : "production // nominal"}
                  </span>
                </div>

                <div className="dummy-product-window-body" style={{ position: "relative", zIndex: 1 }}>
                  <SlotInspectorWrap
                    slot="interactive-stage"
                    activeIds={workspaceIds}
                    inspectSlots={inspectSlots}
                  >
                    {workspaceIds.length > 0 ? (
                      <div className="dummy-workspace-grid">
                        {workspaceIds.map((id) => (
                          <div key={id} className="dummy-workspace-item">
                            {renderWorkspaceWidget(id, theme, epoch)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="dummy-default-deploy-panel">
                        <div
                          style={{
                            fontFamily: theme.fontMono,
                            fontSize: 11,
                            color: theme.accent,
                          }}
                        >
                          $ aether deploy --region=global --tokens={theme.styleId}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: theme.surfaceMuted,
                            marginTop: 6,
                          }}
                        >
                          ✓ Built 105 verified primitives in 1.42s · 0 layout shifts · Add any{" "}
                          <code>ai-agentic</code> or interactive widget from the left rail to mount it live here.
                        </div>
                      </div>
                    )}
                  </SlotInspectorWrap>
                </div>
              </section>
            </div>
          </DummyScrollFxSection>
        </div>

        {/* Compact Footer */}
        <footer
          className="dummy-footer"
          style={{
            borderTop: `${theme.borderWidth} solid ${theme.border}`,
            color: theme.inkMuted,
            fontFamily: theme.fontMono,
          }}
        >
          <span>© 2026 AETHER SYSTEMS · STYLE: {theme.styleId}</span>
          <span>PROFILE: {theme.profile.toUpperCase()}</span>
        </footer>
      </>
    );
}
