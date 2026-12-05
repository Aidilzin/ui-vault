import { ArrowLeft, ArrowRight, ArrowUpRight, Menu } from "lucide-react";
import { SharedElementMorph } from "@vault/animations/page-flow/shared-element-morph";
import { CursorMediaList } from "@vault/animations/page-flow/cursor-media-list";
import { HorizontalScrollTrack } from "@vault/animations/page-flow/horizontal-scroll-track";
import { CurtainStackSections } from "@vault/animations/page-flow/curtain-stack-sections";
import { ClipRevealMedia } from "@vault/animations/page-flow/clip-reveal-media";
import { StickyCurtainFooter } from "@vault/animations/page-flow/sticky-curtain-footer";
import { ChapterThemeMorph } from "@vault/patterns/chapter-theme-morph/chapter-theme-morph";
import { LabBackdropLayer } from "../LabBackdropLayer";
import {
  ComposedHeroTitle,
  DummyHeroCta,
  DummyMarqueeBand,
  DummyMetricsBar,
  DummyScrollFxSection,
  DummyScrollProgress,
  SlotInspectorWrap,
  renderWorkspaceWidget,
} from "../DummySiteSlots";
import {
  HeroEyebrow,
  MARQUEE_ITEMS_BY_TEMPLATE,
  STUDIO_PROJECTS,
  TOTAL_VAULT_ITEMS,
  TelemetryBand,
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
  { label: "Vault Primitives", value: TOTAL_VAULT_ITEMS },
  { label: "Frame Budget", value: 120, suffix: "Hz" },
];

export function StudioTemplate({
  theme,
  slots,
  workspaceIds,
  telemetryIds,
  patternIds,
  telemetrySeed,
  trafficPulse,
  onSimulateTraffic,
  backdropOpacity,
  inspectSlots,
  epoch,
  reducedMotion,
  browserScrollRef,
  studioRoute,
  onNavigateStudioRoute,
  onOpenStudioMenu,
}: StudioTemplateProps) {
  const hasSharedMorph = workspaceIds.includes("shared-element-morph");
  const hasCursorList = workspaceIds.includes("cursor-media-list");
  const hasHorizontalTrack =
    slots.scrollFx.includes("horizontal-scroll-track") ||
    workspaceIds.includes("horizontal-scroll-track");
  const hasCurtainStack = slots.scrollFx.includes("curtain-stack-sections");
  const hasClipReveal = slots.scrollFx.includes("clip-reveal-media");
  const hasCurtainFooter = slots.curtainFooter.includes("sticky-curtain-footer");
  const hasChapterMorph = patternIds.includes("chapter-theme-morph");

  const extraWorkspaceIds = workspaceIds.filter(
    (id) =>
      id !== "shared-element-morph" &&
      id !== "cursor-media-list" &&
      id !== "horizontal-scroll-track" &&
      id !== "curtain-stack-sections" &&
      id !== "clip-reveal-media"
  );

  const activeProject =
    studioRoute.view === "work"
      ? STUDIO_PROJECTS.find((p) => p.slug === studioRoute.slug) ?? STUDIO_PROJECTS[0]
      : STUDIO_PROJECTS[0];

  const activeProjectIdx = STUDIO_PROJECTS.findIndex((p) => p.slug === activeProject.slug);
  const nextProject = STUDIO_PROJECTS[(activeProjectIdx + 1) % STUDIO_PROJECTS.length];

  const studioFooter = (
    <footer
      className="dummy-studio-footer"
      style={{
        background: theme.elevated,
        color: theme.surfaceInk,
        borderTop: `${theme.borderWidth} solid ${theme.border}`,
      }}
    >
      <div className="dummy-studio-footer-top">
        <div>
          <div
            style={{
              fontFamily: theme.fontMono,
              fontSize: 10,
              letterSpacing: "0.1em",
              color: theme.accent,
              textTransform: "uppercase",
            }}
          >
            KINETIK // SPATIAL DESIGN PRACTICE
          </div>
          <div
            className="dummy-studio-footer-display"
            data-cursor="invert"
            style={{ fontFamily: theme.fontHeading, color: theme.ink }}
          >
            Let’s build something kinetic.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            className="dummy-studio-link-btn"
            onClick={() => onNavigateStudioRoute({ view: "home" }, "KINETIK // WORK")}
            style={{
              border: `1px solid ${theme.borderStrong}`,
              color: theme.surfaceInk,
              background: theme.surface,
              borderRadius: theme.radius,
              fontFamily: theme.fontMono,
            }}
          >
            Selected Work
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
            Archive (04)
          </button>
          <button
            type="button"
            className="dummy-studio-link-btn"
            onClick={onOpenStudioMenu}
            style={{
              border: `1px solid ${theme.accent}`,
              color: theme.accentInk,
              background: theme.accent,
              borderRadius: theme.radius,
              fontFamily: theme.fontMono,
            }}
          >
            Open Menu
          </button>
        </div>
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
        <span>STYLE: {theme.styleId.toUpperCase()}</span>
        <span>{TOTAL_VAULT_ITEMS} ZERO-DEP PRIMITIVES</span>
      </div>
    </footer>
  );

  const mainCanvas = (
    <div style={{ background: theme.canvas, position: "relative" }}>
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
            color: theme.ink,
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
              color: theme.inkMuted,
              letterSpacing: "0.06em",
            }}
          >
            PRACTICE
          </span>
        </button>

        <nav className="dummy-studio-nav-actions" aria-label="Studio routes">
          <button
            type="button"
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
              color: studioRoute.view === "home" ? theme.accent : theme.inkMuted,
              fontWeight: studioRoute.view === "home" ? 700 : 500,
              padding: "4px 6px",
            }}
          >
            Work
          </button>
          <button
            type="button"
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
              color: studioRoute.view === "archive" ? theme.accent : theme.inkMuted,
              fontWeight: studioRoute.view === "archive" ? 700 : 500,
              padding: "4px 6px",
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
              background: theme.surface,
              color: theme.surfaceInk,
              fontFamily: theme.fontMono,
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            <Menu size={12} />
            <span>MENU</span>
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
          {/* Monumental Studio Hero */}
          <section
            className="dummy-hero dummy-studio-hero"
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
            <div className="dummy-hero-inner">
              <HeroEyebrow
                defaultText="SPATIAL DESIGN PRACTICE // 2026 REEL"
                theme={theme}
                slots={slots}
                inspectSlots={inspectSlots}
                epoch={epoch}
              />

              <div data-cursor="invert">
                <ComposedHeroTitle
                  titleIds={slots.heroTitle}
                  text="Choreographed digital spaces built to endure."
                  theme={theme}
                  epoch={epoch}
                  inspectSlots={inspectSlots}
                />
              </div>

              <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
                We craft exhibition-grade web architecture, zero-dependency page transitions,
                and tactile typography systems for ambitious product &amp; culture teams.
              </p>

              <DummyHeroCta
                ctaIds={slots.heroCta}
                primaryLabel="Open Case Study"
                secondaryLabel="Browse Archive"
                theme={theme}
                inspectSlots={inspectSlots}
                onAction={() =>
                  onNavigateStudioRoute(
                    { view: "work", slug: STUDIO_PROJECTS[0].slug },
                    `${STUDIO_PROJECTS[0].index} // ${STUDIO_PROJECTS[0].title.toUpperCase()}`
                  )
                }
                onSecondaryAction={() =>
                  onNavigateStudioRoute({ view: "archive" }, "INDEX ARCHIVE")
                }
              />

              {/* Showreel Media Aperture */}
              <div
                className="dummy-studio-reel-card"
                data-cursor="play"
                role="button"
                tabIndex={0}
                onClick={() =>
                  onNavigateStudioRoute(
                    { view: "work", slug: STUDIO_PROJECTS[0].slug },
                    `${STUDIO_PROJECTS[0].index} // ${STUDIO_PROJECTS[0].title.toUpperCase()}`
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onNavigateStudioRoute(
                      { view: "work", slug: STUDIO_PROJECTS[0].slug },
                      `${STUDIO_PROJECTS[0].index} // ${STUDIO_PROJECTS[0].title.toUpperCase()}`
                    );
                  }
                }}
                style={{
                  border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                  borderRadius: theme.radius,
                  background: `radial-gradient(circle at 20% 20%, color-mix(in srgb, ${theme.accent} 22%, transparent), transparent 60%), ${theme.surface}`,
                  color: theme.surfaceInk,
                }}
              >
                <div className="dummy-studio-reel-meta">
                  <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent, letterSpacing: "0.08em" }}>
                    SHOWREEL 01 // 01:42
                  </span>
                  <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.surfaceMuted }}>
                    HOVER FOR PLAY CURSOR · CLICK TO ENTER CASE STUDY
                  </span>
                </div>
                <div className="dummy-studio-reel-title" style={{ fontFamily: theme.fontHeading }}>
                  Aether Instrument — Spatial Motion Monograph
                </div>
              </div>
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

                <DummyMarqueeBand
                  marqueeIds={slots.marqueeBand}
                  items={MARQUEE_ITEMS_BY_TEMPLATE.studio}
                  theme={theme}
                  inspectSlots={inspectSlots}
                />

                {/* Selected Work Cards (Route Transition Triggers) */}
                <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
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
                          color: theme.accent,
                          letterSpacing: "0.08em",
                        }}
                      >
                        SELECTED WORK // 01–04
                      </span>
                      <h2
                        style={{
                          margin: "3px 0 0",
                          fontFamily: theme.fontHeading,
                          fontSize: 20,
                          color: theme.ink,
                        }}
                      >
                        Case Studies &amp; Exhibitions
                      </h2>
                    </div>
                    <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.inkMuted }}>
                      CLICK ANY PROJECT TO TRIGGER ROUTE TRANSITION
                    </span>
                  </div>

                  <div className="dummy-studio-project-grid">
                    {STUDIO_PROJECTS.map((project) => (
                      <button
                        key={project.slug}
                        type="button"
                        data-cursor="view"
                        data-studio-project={project.slug}
                        className="dummy-studio-project-card"
                        onClick={() =>
                          onNavigateStudioRoute(
                            { view: "work", slug: project.slug },
                            `${project.index} // ${project.title.toUpperCase()}`
                          )
                        }
                        style={{
                          background: theme.surface,
                          color: theme.surfaceInk,
                          border: `${theme.borderWidth} solid ${theme.border}`,
                          borderRadius: theme.radius,
                          boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                        }}
                      >
                        <div
                          className="dummy-studio-project-thumb"
                          style={{
                            background: `${project.palette}, ${theme.elevated}`,
                            borderBottom: `1px solid ${theme.border}`,
                          }}
                        >
                          <span
                            style={{
                              fontFamily: theme.fontMono,
                              fontSize: 10,
                              letterSpacing: "0.08em",
                              padding: "2px 7px",
                              borderRadius: theme.radius,
                              background: theme.surface,
                              color: theme.surfaceInk,
                              border: `1px solid ${theme.borderStrong}`,
                            }}
                          >
                            {project.index} // {project.category.toUpperCase()}
                          </span>
                          <ArrowUpRight size={15} />
                        </div>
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
                                fontSize: 16,
                                color: theme.surfaceInk,
                              }}
                            >
                              {project.title}
                            </h3>
                            <span
                              style={{
                                fontFamily: theme.fontMono,
                                fontSize: 10,
                                color: theme.surfaceMuted,
                              }}
                            >
                              {project.year}
                            </span>
                          </div>
                          <p
                            style={{
                              margin: "6px 0 0",
                              fontSize: 12,
                              lineHeight: 1.48,
                              color: theme.surfaceMuted,
                            }}
                          >
                            {project.summary}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Shared Element Morph (if active) */}
                {hasSharedMorph && (
                  <SlotInspectorWrap
                    slot="interactive-stage"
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

                {/* Cursor Media List Index (if active) */}
                {hasCursorList && (
                  <SlotInspectorWrap
                    slot="interactive-stage"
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
                        onSelect={(item) =>
                          onNavigateStudioRoute(
                            { view: "work", slug: item.id },
                            `${item.index} // ${item.title.toUpperCase()}`
                          )
                        }
                      />
                    </div>
                  </SlotInspectorWrap>
                )}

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

                {/* Clip Reveal Media (if active) */}
                {hasClipReveal && (
                  <SlotInspectorWrap
                    slot="scroll-fx"
                    activeIds={["clip-reveal-media"]}
                    inspectSlots={inspectSlots}
                  >
                    <ClipRevealMedia
                      scrollContainerRef={browserScrollRef}
                      reducedMotion={reducedMotion}
                      caption="FIG. 01 // SCROLL-SCRUBBED APERTURE REVEAL"
                    />
                  </SlotInspectorWrap>
                )}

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

                {/* Chapter Theme Morph (if pattern active) */}
                {hasChapterMorph && (
                  <ChapterThemeMorph scrollContainerRef={browserScrollRef} />
                )}

                {/* Additional interactive workspace widgets if selected */}
                {extraWorkspaceIds.length > 0 && (
                  <div className="dummy-bench-grid">
                    {extraWorkspaceIds.map((id) => (
                      <div
                        key={id}
                        data-bench-widget={id}
                        className="dummy-bench-cell"
                        style={{
                          border: `1px solid ${theme.border}`,
                          borderRadius: theme.radius,
                          background: theme.surface,
                          padding: 12,
                        }}
                      >
                        <div
                          style={{
                            fontFamily: theme.fontMono,
                            fontSize: 9.5,
                            color: theme.surfaceMuted,
                            marginBottom: 8,
                            textTransform: "uppercase",
                          }}
                        >
                          {id}
                        </div>
                        <div style={{ display: "flex", justifyContent: "center" }}>
                          {renderWorkspaceWidget(id, theme, epoch)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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

            <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent, letterSpacing: "0.08em" }}>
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
              <strong style={{ color: theme.accent }}>{activeProject.category}</strong>
            </div>
          </div>

          {hasClipReveal ? (
            <ClipRevealMedia
              scrollContainerRef={browserScrollRef}
              reducedMotion={reducedMotion}
              caption={`${activeProject.index} // ${activeProject.title.toUpperCase()} — ${activeProject.aspect}`}
            />
          ) : (
            <div
              className="dummy-studio-case-hero-plate"
              data-cursor="play"
              style={{
                background: `${activeProject.palette}, ${theme.surface}`,
                border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                borderRadius: theme.radius,
              }}
            >
              <span
                style={{
                  fontFamily: theme.fontMono,
                  fontSize: 10.5,
                  letterSpacing: "0.08em",
                  color: theme.surfaceInk,
                  background: theme.surface,
                  border: `1px solid ${theme.borderStrong}`,
                  borderRadius: theme.radius,
                  padding: "4px 9px",
                }}
              >
                PLATE {activeProject.index} · {activeProject.aspect}
              </span>
            </div>
          )}

          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: theme.ink, maxWidth: "64ch" }}>
            {activeProject.narrative}
          </p>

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
                <div style={{ fontFamily: theme.fontHeading, fontSize: 20, fontWeight: 700, color: theme.accent, marginTop: 4 }}>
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
              onClick={() =>
                onNavigateStudioRoute(
                  { view: "work", slug: nextProject.slug },
                  `${nextProject.index} // ${nextProject.title.toUpperCase()}`
                )
              }
              style={{
                appearance: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 14px",
                borderRadius: theme.radius,
                border: `1px solid ${theme.accent}`,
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
              <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent, letterSpacing: "0.08em" }}>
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
              onSelect={(item) =>
                onNavigateStudioRoute(
                  { view: "work", slug: item.id },
                  `${item.index} // ${item.title.toUpperCase()}`
                )
              }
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
          footer={studioFooter}
        />
      </SlotInspectorWrap>
    );
  }

  return (
    <>
      {mainCanvas}
      {studioFooter}
    </>
  );
}
