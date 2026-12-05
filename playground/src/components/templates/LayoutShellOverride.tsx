import type { RefObject } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu } from "lucide-react";
import { BentoShowcase } from "@vault/layouts/bento-showcase/bento-showcase";
import { TriageWorkbench } from "@vault/layouts/triage-workbench/triage-workbench";
import { SwissEditorialGrid } from "@vault/layouts/swiss-editorial-grid/swiss-editorial-grid";
import { SplitAiIde } from "@vault/layouts/split-ai-ide/split-ai-ide";
import { StickyScrollytelling } from "@vault/layouts/sticky-scrollytelling/sticky-scrollytelling";
import { FloatingOsDesktop } from "@vault/layouts/floating-os-desktop/floating-os-desktop";
import { CommandHudDashboard } from "@vault/layouts/command-hud-dashboard/command-hud-dashboard";
import { MasonryArchive } from "@vault/layouts/masonry-archive/masonry-archive";
import { DocsThreeColumn } from "@vault/layouts/docs-three-column/docs-three-column";
import { SplitHeroFeed } from "@vault/layouts/split-hero-feed/split-hero-feed";
import { KanbanSwimlanes } from "@vault/layouts/kanban-swimlanes/kanban-swimlanes";
import { CinemaMediaStage } from "@vault/layouts/cinema-media-stage/cinema-media-stage";
import { TradingTerminalGrid } from "@vault/layouts/trading-terminal-grid/trading-terminal-grid";
import { ComparisonMatrixSplit } from "@vault/layouts/comparison-matrix-split/comparison-matrix-split";
import { EditorialIndexPreview } from "@vault/layouts/editorial-index-preview/editorial-index-preview";
import { ChangelogTimelineShell } from "@vault/layouts/changelog-timeline-shell/changelog-timeline-shell";
import { StudioShowcaseCurtain } from "@vault/layouts/studio-showcase-curtain/studio-showcase-curtain";
import { HorizontalExhibitionRail } from "@vault/layouts/horizontal-exhibition-rail/horizontal-exhibition-rail";
import { CursorMediaList } from "@vault/animations/page-flow/cursor-media-list";
import { HorizontalScrollTrack } from "@vault/animations/page-flow/horizontal-scroll-track";
import { ClipRevealMedia } from "@vault/animations/page-flow/clip-reveal-media";
import { CurtainStackSections } from "@vault/animations/page-flow/curtain-stack-sections";
import { SharedElementMorph } from "@vault/animations/page-flow/shared-element-morph";
import { StickyCurtainFooter } from "@vault/animations/page-flow/sticky-curtain-footer";
import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import type { ResolvedStyleTheme } from "../../lib/style-theme";
import type { LabTemplateId } from "../../lib/lab-helpers";
import type { ResolvedLabSlots } from "../../lib/lab-slots";
import { formatNodeLabel } from "../../lib/vault-data";
import { renderTelemetryWidget } from "../foundations/registry";
import {
  DummyFeatureGrid,
  DummyHeroCta,
  DummyMetricsBar,
  DummyNavSlot,
  SlotInspectorWrap,
  renderKineticText,
  renderWorkspaceWidget,
} from "../DummySiteSlots";
import {
  DeployBeacon,
  EDITORIAL_ARTICLES,
  EDITORIAL_METRICS,
  EDITORIAL_NAV,
  HeroEyebrow,
  LANDING_FEATURES,
  LANDING_METRICS,
  LANDING_NAV,
  STUDIO_PROJECTS,
  TOTAL_VAULT_ITEMS,
  TelemetryBand,
  WORKBENCH_CARDS,
  WORKBENCH_METRICS,
  WORKBENCH_NAV,
  type DeployStage,
  type StudioRoute,
} from "./shared";

export interface LayoutShellOverrideProps {
  layoutId: string;
  template: LabTemplateId;
  theme: ResolvedStyleTheme;
  slots: ResolvedLabSlots;
  workspaceIds: string[];
  telemetryIds: string[];
  motifIds?: string[];
  deployStage?: DeployStage;
  telemetrySeed: number;
  onSimulateTelemetry: () => void;
  inspectSlots: boolean;
  epoch: number;
  reducedMotion: boolean;
  browserScrollRef: RefObject<HTMLDivElement | null>;
  onReplay: () => void;
  studioRoute?: StudioRoute;
  onNavigateStudioRoute?: (route: StudioRoute, label?: string) => void;
  onOpenStudioMenu?: () => void;
}

export function LayoutShellOverride({
  layoutId,
  template,
  theme,
  slots,
  workspaceIds,
  telemetryIds,
  motifIds = [],
  deployStage = "idle",
  telemetrySeed,
  onSimulateTelemetry,
  inspectSlots,
  epoch,
  reducedMotion,
  browserScrollRef,
  onReplay,
  studioRoute = { view: "home" },
  onNavigateStudioRoute,
  onOpenStudioMenu,
}: LayoutShellOverrideProps) {
    const contentTitle =
      template === "workbench"
        ? "Autonomous Patch Pipeline"
        : template === "editorial"
          ? "Typography, Friction & Honest Surfaces"
          : "Spatial infrastructure for high-craft teams.";
    const contentSub =
      template === "workbench"
        ? "Orchestrate reasoning traces, sandboxed tool calls, and inline code diffs in one deterministic agent shell."
        : template === "editorial"
          ? "An inquiry into how structural hairlines, tactile elevation, and restrained kinetic choreography shape reading calm."
          : "Ship deterministic edge runtimes, contrast-verified design systems, and zero-dependency motion primitives.";
    const features =
      template === "workbench"
        ? WORKBENCH_CARDS
        : template === "editorial"
          ? EDITORIAL_ARTICLES
          : LANDING_FEATURES.slice(0, 3);
    const metrics =
      template === "workbench"
        ? WORKBENCH_METRICS
        : template === "editorial"
          ? EDITORIAL_METRICS
          : LANDING_METRICS;
    const navLinks =
      template === "workbench"
        ? WORKBENCH_NAV
        : template === "editorial"
          ? EDITORIAL_NAV
          : LANDING_NAV;

    const compactNavbar = (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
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
            {template === "editorial" ? "FORMA" : "Aether Engine"}
          </span>
        </div>
        <DummyNavSlot
          navIds={slots.nav}
          links={navLinks}
          theme={theme}
          inspectSlots={inspectSlots}
        />
      </div>
    );

    const hasHudBrackets = motifIds.includes("hud-corner-brackets");
    const hasRuler = motifIds.includes("measurement-ruler");
    const hasBarcode = motifIds.includes("serial-barcode-tag");
    const hasStatusBeacon = motifIds.includes("status-beacon-pill");

    const heroInner = (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <HeroEyebrow
            defaultText={`${formatNodeLabel(theme.styleId)} // ${layoutId}`}
            theme={theme}
            slots={slots}
            inspectSlots={inspectSlots}
            epoch={epoch}
          />
          {hasStatusBeacon && (
            <DeployBeacon deployStage={deployStage} idleLabel="SHELL ACTIVE" />
          )}
        </div>
        <SlotInspectorWrap
          slot="hero-title"
          activeIds={slots.heroTitlePrimary ? [slots.heroTitlePrimary] : []}
          inspectSlots={inspectSlots}
        >
          <h1
            className="dummy-hero-h1"
            data-profile={theme.profile}
            style={{ fontFamily: theme.fontHeading, color: theme.ink }}
          >
            {renderKineticText(slots.heroTitlePrimary, contentTitle, theme, epoch)}
          </h1>
        </SlotInspectorWrap>
        <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
          {contentSub}
        </p>
        <DummyHeroCta
          ctaIds={slots.heroCta}
          primaryLabel="Start Building"
          secondaryLabel="Inspect Spec"
          theme={theme}
          inspectSlots={inspectSlots}
          onAction={onReplay}
        />
        {hasRuler && (
          <div style={{ paddingTop: 4 }}>
            <MeasurementRuler />
          </div>
        )}
      </div>
    );

    const heroBlock = hasHudBrackets ? (
      <HudCornerBrackets size={11} label={layoutId.toUpperCase()}>
        {heroInner}
      </HudCornerBrackets>
    ) : (
      heroInner
    );

    const primaryTelemetry =
      telemetryIds.length > 0
        ? <TelemetryBand theme={theme} telemetryIds={telemetryIds} telemetrySeed={telemetrySeed} reducedMotion={reducedMotion} onSimulateTelemetry={onSimulateTelemetry} />
        : (
          <DummyMetricsBar
            metricIds={slots.metrics}
            items={metrics}
            theme={theme}
            epoch={epoch}
            inspectSlots={inspectSlots}
          />
        );

    const footerBar = (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", fontFamily: theme.fontMono, fontSize: 10 }}>
        <span>STYLE: {theme.styleId.toUpperCase()}</span>
        {hasBarcode ? (
          <SerialBarcodeTag code={`LAY-${layoutId.slice(0, 6).toUpperCase()}-26`} />
        ) : (
          <span>LAYOUT: {layoutId?.toUpperCase()}</span>
        )}
      </div>
    );

    switch (layoutId) {
      case "bento-showcase":
        return (
          <BentoShowcase
            header={compactNavbar}
            hero={heroBlock}
            metricColumn={primaryTelemetry}
            tiles={features.map((f) => (
              <div key={f.id}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                  {f.tag}
                </div>
                <h2 style={{ margin: "4px 0", fontFamily: theme.fontHeading, fontSize: 15 }}>
                  {f.title}
                </h2>
                <p style={{ margin: 0, fontSize: 12, color: theme.surfaceMuted }}>{f.desc}</p>
              </div>
            ))}
            footer={footerBar}
          />
        );

      case "triage-workbench":
        return (
          <TriageWorkbench
            header={compactNavbar}
            navRail={navLinks.map((n, idx) => (
              <div
                key={n.id}
                style={{
                  fontFamily: theme.fontMono,
                  fontSize: 11,
                  padding: "4px 8px",
                  borderRadius: theme.radius,
                  background: idx === 0 ? theme.elevated : "transparent",
                  color: idx === 0 ? theme.accent : theme.surfaceMuted,
                }}
              >
                {n.label}
              </div>
            ))}
            queuePane={features.map((f) => (
              <div
                key={f.id}
                style={{
                  padding: "10px 12px",
                  border: `1px solid ${theme.border}`,
                  borderRadius: theme.radius,
                  background: theme.surface,
                }}
              >
                <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.accent }}>
                  {f.tag} · {f.metric}
                </div>
                <div style={{ fontWeight: 600, fontSize: 13, marginTop: 3 }}>{f.title}</div>
              </div>
            ))}
            inspectorPane={
              <>
                {heroBlock}
                {primaryTelemetry}
              </>
            }
            footer={footerBar}
          />
        );

      case "swiss-editorial-grid":
        return (
          <SwissEditorialGrid
            masthead={compactNavbar}
            indexRail={
              <>
                <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                  INDEX // 01–03
                </div>
                {features.map((f, i) => (
                  <div key={f.id} style={{ fontSize: 11.5, color: theme.inkMuted }}>
                    0{i + 1}. {f.title}
                  </div>
                ))}
              </>
            }
            hero={heroBlock}
            body={
              <>
                {primaryTelemetry}
                <DummyFeatureGrid
                  cardIds={slots.featureCards}
                  features={features}
                  theme={theme}
                  epoch={epoch}
                  inspectSlots={inspectSlots}
                />
              </>
            }
            footer={footerBar}
          />
        );

      case "split-ai-ide":
        return (
          <SplitAiIde
            header={compactNavbar}
            sessionRail={features.map((f, i) => (
              <div
                key={f.id}
                style={{
                  fontFamily: theme.fontMono,
                  fontSize: 10.5,
                  padding: "5px 8px",
                  borderRadius: theme.radius,
                  border: `1px solid ${i === 0 ? theme.accent : theme.border}`,
                  color: i === 0 ? theme.accent : theme.surfaceMuted,
                }}
              >
                RUN #{408 - i} · {f.id}
              </div>
            ))}
            stream={
              <>
                {heroBlock}
                {workspaceIds.length > 0 && (
                  <div className="dummy-agent-stack">
                    {workspaceIds.map((id) => (
                      <div key={id}>{renderWorkspaceWidget(id, theme, epoch)}</div>
                    ))}
                  </div>
                )}
              </>
            }
            composer={
              <div style={{ fontFamily: theme.fontMono, fontSize: 11, color: theme.surfaceMuted }}>
                &gt; /plan verify {TOTAL_VAULT_ITEMS} registry items --style={theme.styleId}
              </div>
            }
            artifactPane={primaryTelemetry}
          />
        );

      case "sticky-scrollytelling":
        return (
          <StickyScrollytelling
            scrollContainerRef={browserScrollRef}
            header={compactNavbar}
            steps={features.map((f) => ({
              id: f.id,
              content: (
                <div>
                  <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                    {f.tag}
                  </div>
                  <h2 style={{ margin: "4px 0 6px", fontFamily: theme.fontHeading, fontSize: 16 }}>
                    {f.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: 12.5, color: theme.surfaceMuted }}>{f.desc}</p>
                </div>
              ),
            }))}
            renderStage={(idx) => (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                  ACTIVE CHAPTER 0{idx + 1} // {features[idx]?.title ?? "STAGE"}
                </div>
                {heroBlock}
                {primaryTelemetry}
              </div>
            )}
            footer={footerBar}
          />
        );

      case "floating-os-desktop":
        return (
          <FloatingOsDesktop
            menuBar={compactNavbar}
            primaryTitle={`${template.toUpperCase()}.APP`}
            primaryWindow={
              <>
                {heroBlock}
                <DummyFeatureGrid
                  cardIds={slots.featureCards}
                  features={features}
                  theme={theme}
                  epoch={epoch}
                  inspectSlots={inspectSlots}
                />
              </>
            }
            secondaryTitle="TELEMETRY.SYS"
            secondaryWindow={primaryTelemetry}
            dock={navLinks.map((n) => (
              <span
                key={n.id}
                style={{
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  padding: "3px 8px",
                  border: `1px solid ${theme.border}`,
                  borderRadius: theme.radius,
                }}
              >
                {n.label}
              </span>
            ))}
          />
        );

      case "command-hud-dashboard": {
        const quadTel = telemetryIds.length > 0 ? telemetryIds : ["inline-sparkline", "uptime-strip"];
        return (
          <CommandHudDashboard
            ticker={compactNavbar}
            quadrants={[
              { id: "hero", label: "COMMAND", content: heroBlock },
              {
                id: "tel-1",
                label: quadTel[0].toUpperCase(),
                content: renderTelemetryWidget(quadTel[0], {
                  seed: telemetrySeed,
                  reducedMotion,
                }),
              },
              {
                id: "tel-2",
                label: (quadTel[1] ?? "latency-histogram").toUpperCase(),
                content: renderTelemetryWidget(quadTel[1] ?? "latency-histogram", {
                  seed: telemetrySeed,
                  reducedMotion,
                }),
              },
              {
                id: "cap",
                label: "SYSTEM MODULES",
                content:
                  quadTel[2] ? (
                    renderTelemetryWidget(quadTel[2], {
                      seed: telemetrySeed,
                      reducedMotion,
                    })
                  ) : (
                    <DummyMetricsBar
                      metricIds={slots.metrics}
                      items={metrics}
                      theme={theme}
                      epoch={epoch}
                      inspectSlots={inspectSlots}
                    />
                  ),
              },
            ]}
            eventRail={footerBar}
          />
        );
      }

      case "masonry-archive":
        return (
          <MasonryArchive
            header={compactNavbar}
            filterBar={
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {navLinks.map((n, i) => (
                  <span
                    key={n.id}
                    style={{
                      fontFamily: theme.fontMono,
                      fontSize: 10,
                      padding: "2px 8px",
                      borderRadius: theme.radius,
                      border: `1px solid ${i === 0 ? theme.accent : theme.border}`,
                      color: i === 0 ? theme.accent : theme.surfaceMuted,
                    }}
                  >
                    {n.label}
                  </span>
                ))}
              </div>
            }
            items={[
              <div key="hero">{heroBlock}</div>,
              ...features.map((f) => (
                <div key={f.id}>
                  <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                    {f.tag}
                  </div>
                  <h2 style={{ margin: "4px 0", fontFamily: theme.fontHeading, fontSize: 15 }}>
                    {f.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: 12, color: theme.surfaceMuted }}>{f.desc}</p>
                </div>
              )),
            ]}
            detailRail={primaryTelemetry}
            footer={footerBar}
          />
        );

      case "docs-three-column":
        return (
          <DocsThreeColumn
            header={compactNavbar}
            navTree={navLinks.map((n, i) => (
              <div key={n.id} style={{ fontFamily: theme.fontMono, fontSize: 10.5, color: i === 0 ? theme.accent : theme.surfaceMuted }}>
                0{i + 1}. {n.label}
              </div>
            ))}
            prose={
              <>
                {heroBlock}
                {primaryTelemetry}
              </>
            }
            toc={features.map((f) => (
              <div key={f.id} style={{ fontSize: 11, color: theme.surfaceMuted }}>
                • {f.title}
              </div>
            ))}
          />
        );

      case "split-hero-feed":
        return (
          <SplitHeroFeed
            pinnedHero={
              <>
                {compactNavbar}
                <div style={{ marginTop: 12 }}>{heroBlock}</div>
              </>
            }
            feedItems={[
              <div key="tel">{primaryTelemetry}</div>,
              ...features.map((f) => (
                <div key={f.id}>
                  <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>{f.tag}</div>
                  <h2 style={{ margin: "4px 0", fontFamily: theme.fontHeading, fontSize: 15 }}>{f.title}</h2>
                  <p style={{ margin: 0, fontSize: 12, color: theme.surfaceMuted }}>{f.desc}</p>
                </div>
              )),
            ]}
            footer={footerBar}
          />
        );

      case "kanban-swimlanes":
        return (
          <KanbanSwimlanes
            header={compactNavbar}
            lanes={[
              {
                id: "queued",
                title: "Queued",
                cards: [<div key="h">{heroBlock}</div>],
              },
              {
                id: "active",
                title: "In Progress",
                cards: features.map((f) => (
                  <div key={f.id}>
                    <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.accent }}>{f.tag}</div>
                    <div style={{ fontWeight: 600, fontSize: 12.5, marginTop: 3 }}>{f.title}</div>
                  </div>
                )),
              },
              {
                id: "verified",
                title: "Telemetry",
                cards: [<div key="t">{primaryTelemetry}</div>],
              },
            ]}
          />
        );

      case "cinema-media-stage":
        return (
          <CinemaMediaStage
            topBar={compactNavbar}
            stage={
              <>
                {heroBlock}
                <div style={{ marginTop: 14 }}>{primaryTelemetry}</div>
              </>
            }
            utilityDock={navLinks.map((n, i) => (
              <span key={n.id} style={{ fontFamily: theme.fontMono, fontSize: 10, color: i === 0 ? theme.accent : theme.surfaceMuted }}>
                {n.label}
              </span>
            ))}
            captionRail={footerBar}
          />
        );

      case "trading-terminal-grid": {
        const quadTel = telemetryIds.length > 0 ? telemetryIds : ["step-line-throughput", "waterfall-delta-chart"];
        return (
          <TradingTerminalGrid
            tickerTape={compactNavbar}
            orderBook={
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.accent }}>ORDER BOOK</div>
                {features.map((f) => (
                  <div key={f.id} style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.fontMono, fontSize: 10 }}>
                    <span>{f.id.toUpperCase()}</span>
                    <span style={{ color: theme.accent }}>{f.metric}</span>
                  </div>
                ))}
              </div>
            }
            primaryChart={
              <>
                {heroBlock}
                <div style={{ marginTop: 10 }}>
                  {renderTelemetryWidget(quadTel[0], { seed: telemetrySeed, reducedMotion })}
                </div>
              </>
            }
            executionTicket={
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.accent }}>EXECUTION</div>
                {renderTelemetryWidget(quadTel[1] ?? "bullet-target-bar", { seed: telemetrySeed, reducedMotion })}
              </div>
            }
            positionsTable={primaryTelemetry}
          />
        );
      }

      case "comparison-matrix-split":
        return (
          <ComparisonMatrixSplit
            header={
              <>
                {compactNavbar}
                <div style={{ marginTop: 10 }}>{heroBlock}</div>
              </>
            }
            tierCards={features.map((f) => (
              <div key={f.id}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.accent }}>{f.tag}</div>
                <div style={{ fontWeight: 700, fontSize: 14, marginTop: 4 }}>{f.title}</div>
                <div style={{ fontSize: 11, color: theme.surfaceMuted, marginTop: 3 }}>{f.metric}</div>
              </div>
            ))}
            rows={[
              { feature: "Zero-Dep Primitives", values: ["✓", "✓", "✓"] },
              { feature: "Container Reflow", values: ["Basic", "Full", "Custom"] },
              { feature: "Telemetry Suite", values: ["3", "19", "Unlimited"] },
            ]}
          />
        );

      case "editorial-index-preview":
        return (
          <EditorialIndexPreview
            header={compactNavbar}
            items={features.map((f, i) => ({
              id: f.id,
              index: `0${i + 1}`,
              title: f.title,
              meta: f.metric,
              preview: (
                <div>
                  <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>{f.tag}</div>
                  <h2 style={{ margin: "6px 0", fontFamily: theme.fontHeading, fontSize: 17 }}>{f.title}</h2>
                  <p style={{ margin: "0 0 10px", fontSize: 12, color: theme.surfaceMuted }}>{f.desc}</p>
                  {primaryTelemetry}
                </div>
              ),
            }))}
          />
        );


      case "changelog-timeline-shell":
        return (
          <ChangelogTimelineShell
            header={compactNavbar}
            rail={
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                  RELEASES // 2026
                </div>
                {features.map((f, i) => (
                  <div
                    key={f.id}
                    style={{
                      fontFamily: theme.fontMono,
                      fontSize: 11,
                      padding: "4px 6px",
                      borderRadius: theme.radius,
                      background: i === 0 ? theme.elevated : "transparent",
                      color: i === 0 ? theme.accent : theme.surfaceMuted,
                    }}
                  >
                    v2.{4 - i}.0 · {f.tag}
                  </div>
                ))}
              </div>
            }
            entries={
              <>
                {heroBlock}
                {primaryTelemetry}
                <DummyFeatureGrid
                  cardIds={slots.featureCards}
                  features={features}
                  theme={theme}
                  epoch={epoch}
                  inspectSlots={inspectSlots}
                />
              </>
            }
          />
        );

      case "studio-showcase-curtain": {
        const activeProject =
          studioRoute.view === "work"
            ? STUDIO_PROJECTS.find((p) => p.slug === studioRoute.slug) ?? STUDIO_PROJECTS[0]
            : STUDIO_PROJECTS[0];
        const nextProject =
          STUDIO_PROJECTS[
            (STUDIO_PROJECTS.findIndex((p) => p.slug === activeProject.slug) + 1) %
              STUDIO_PROJECTS.length
          ];
        const navTo = (route: StudioRoute, label?: string) =>
          onNavigateStudioRoute?.(route, label);

        const studioCornerHeader = (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className="dummy-brand"
              onClick={() => navTo({ view: "home" }, "KINETIK // SELECTED WORK")}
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
              <span style={{ fontFamily: theme.fontHeading, fontWeight: 700, fontSize: 13 }}>
                KINETIK PRACTICE
              </span>
            </button>

            <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                onClick={() => navTo({ view: "home" }, "KINETIK // SELECTED WORK")}
                style={{
                  appearance: "none",
                  cursor: "pointer",
                  border: "none",
                  background: "transparent",
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  color: studioRoute.view === "home" ? theme.accentText : theme.inkMuted,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                }}
              >
                WORK
              </button>
              <button
                type="button"
                onClick={() => navTo({ view: "archive" }, "INDEX ARCHIVE")}
                style={{
                  appearance: "none",
                  cursor: "pointer",
                  border: "none",
                  background: "transparent",
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  color: studioRoute.view === "archive" ? theme.accentText : theme.inkMuted,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                }}
              >
                ARCHIVE
              </button>
              <button
                type="button"
                data-testid="studio-menu-btn"
                onClick={() => onOpenStudioMenu?.()}
                style={{
                  appearance: "none",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: theme.radius,
                  border: `1px solid ${theme.borderStrong}`,
                  background: theme.surface,
                  color: theme.surfaceInk,
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                }}
              >
                <Menu size={12} />
                <span>MENU</span>
              </button>
            </div>
          </div>
        );

        const studioHeroStage =
          studioRoute.view === "work" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-testid="studio-case-study">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  data-testid="studio-back-home-btn"
                  onClick={() => navTo({ view: "home" }, "KINETIK // SELECTED WORK")}
                  style={{
                    appearance: "none",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "4px 9px",
                    borderRadius: theme.radius,
                    border: `1px solid ${theme.borderStrong}`,
                    background: theme.surface,
                    color: theme.surfaceInk,
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                  }}
                >
                  <ArrowLeft size={11} />
                  <span>Back to Work</span>
                </button>
                <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                  CASE STUDY {activeProject.index} // {activeProject.year}
                </span>
              </div>
              <h1
                className="dummy-hero-h1"
                data-cursor="invert"
                style={{ fontFamily: theme.fontHeading, color: theme.ink }}
              >
                {activeProject.title}
              </h1>
              <p className="dummy-hero-sub" style={{ color: theme.inkMuted }}>
                {activeProject.narrative}
              </p>
              <div
                data-cursor="play"
                style={{
                  minHeight: 160,
                  borderRadius: theme.radius,
                  border: `1px solid ${theme.borderStrong}`,
                  background: `${activeProject.palette}, ${theme.surface}`,
                  padding: 16,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.surfaceInk, background: theme.surface, padding: "3px 8px", borderRadius: theme.radius }}>
                  {activeProject.client} · {activeProject.role}
                </span>
                <button
                  type="button"
                  data-cursor="view"
                  data-testid="studio-next-case-btn"
                  onClick={() =>
                    navTo(
                      { view: "work", slug: nextProject.slug },
                      `${nextProject.index} // ${nextProject.title.toUpperCase()}`
                    )
                  }
                  style={{
                    appearance: "none",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 11px",
                    borderRadius: theme.radius,
                    border: `1px solid ${theme.accent}`,
                    background: theme.accent,
                    color: theme.accentInk,
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  <span>Next: {nextProject.title}</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            </div>
          ) : (
            <div data-cursor="invert">{heroBlock}</div>
          );

        const studioCurtainFooterContent = (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.accent, letterSpacing: "0.08em" }}>
                KINETIK // CURTAIN FOOTER
              </div>
              <div style={{ fontFamily: theme.fontHeading, fontSize: 20, fontWeight: 700, color: theme.ink }}>
                Let’s build something kinetic.
              </div>
            </div>
            {footerBar}
          </div>
        );

        const showcaseShell = (
          <StudioShowcaseCurtain
            cornerHeader={studioCornerHeader}
            heroStage={studioHeroStage}
            projectIndex={
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                  SELECTED INDEX // 01–04
                </div>
                {STUDIO_PROJECTS.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    data-cursor="view"
                    data-studio-project={p.slug}
                    onClick={() =>
                      navTo({ view: "work", slug: p.slug }, `${p.index} // ${p.title.toUpperCase()}`)
                    }
                    style={{
                      appearance: "none",
                      border: "none",
                      borderBottom: `1px solid ${theme.border}`,
                      background: "transparent",
                      color: theme.surfaceInk,
                      padding: "8px 4px",
                      fontSize: 12,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      cursor: "pointer",
                      textAlign: "left",
                      width: "100%",
                    }}
                  >
                    <span>
                      {p.index}. {p.title}
                    </span>
                    <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.surfaceMuted }}>
                      {p.year}
                    </span>
                  </button>
                ))}
              </div>
            }
            showcaseGrid={
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="dummy-studio-project-grid">
                  {STUDIO_PROJECTS.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      data-cursor="view"
                      data-studio-project={p.slug}
                      className="dummy-studio-project-card"
                      onClick={() =>
                        navTo({ view: "work", slug: p.slug }, `${p.index} // ${p.title.toUpperCase()}`)
                      }
                      style={{
                        background: theme.surface,
                        color: theme.surfaceInk,
                        border: `${theme.borderWidth} solid ${theme.border}`,
                        borderRadius: theme.radius,
                      }}
                    >
                      <div
                        className="dummy-studio-project-thumb"
                        style={{
                          background: `${p.palette}, ${theme.elevated}`,
                          borderBottom: `1px solid ${theme.border}`,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: theme.fontMono,
                            fontSize: 9.5,
                            padding: "2px 6px",
                            borderRadius: theme.radius,
                            background: theme.surface,
                            color: theme.surfaceInk,
                          }}
                        >
                          {p.index} // {p.category.toUpperCase()}
                        </span>
                        <ArrowUpRight size={14} />
                      </div>
                      <div className="dummy-studio-project-body">
                        <div style={{ fontFamily: theme.fontHeading, fontSize: 15, fontWeight: 700 }}>
                          {p.title}
                        </div>
                        <p style={{ margin: "4px 0 0", fontSize: 11.5, color: theme.surfaceMuted }}>
                          {p.summary}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {workspaceIds.includes("cursor-media-list") && (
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
                        navTo({ view: "work", slug: item.id }, `${item.index} // ${item.title.toUpperCase()}`)
                      }
                    />
                  </div>
                )}

                {workspaceIds.includes("shared-element-morph") && (
                  <SharedElementMorph contained reducedMotion={reducedMotion} />
                )}

                {slots.scrollFx.includes("clip-reveal-media") && (
                  <ClipRevealMedia
                    scrollContainerRef={browserScrollRef}
                    reducedMotion={reducedMotion}
                    caption="FIG. 01 // STUDIO CURTAIN MEDIA REVEAL"
                  />
                )}

                {slots.scrollFx.includes("curtain-stack-sections") && (
                  <CurtainStackSections
                    scrollContainerRef={browserScrollRef}
                    reducedMotion={reducedMotion}
                  />
                )}

                {primaryTelemetry}
              </div>
            }
            curtainFooter={
              slots.curtainFooter.includes("sticky-curtain-footer")
                ? undefined
                : studioCurtainFooterContent
            }
          />
        );

        return slots.curtainFooter.includes("sticky-curtain-footer") ? (
          <StickyCurtainFooter
            scrollContainerRef={browserScrollRef}
            reducedMotion={reducedMotion}
            content={showcaseShell}
            footer={
              <div style={{ padding: "24px 20px", background: theme.elevated, borderTop: `1px solid ${theme.border}` }}>
                {studioCurtainFooterContent}
              </div>
            }
          />
        ) : (
          showcaseShell
        );
      }

      case "horizontal-exhibition-rail": {
        const navTo = (route: StudioRoute, label?: string) =>
          onNavigateStudioRoute?.(route, label);
        const activeProject =
          studioRoute.view === "work"
            ? STUDIO_PROJECTS.find((p) => p.slug === studioRoute.slug) ?? STUDIO_PROJECTS[0]
            : STUDIO_PROJECTS[0];

        return (
          <HorizontalExhibitionRail
            indexHeader={
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div className="dummy-brand">
                  <span
                    className="dummy-brand-dot"
                    style={{ background: theme.accent, color: theme.accentInk, borderRadius: theme.radius }}
                  >
                    K
                  </span>
                  <span style={{ fontFamily: theme.fontHeading, fontWeight: 700, fontSize: 13 }}>
                    KINETIK // EXHIBITION RAIL
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="studio-menu-btn"
                  onClick={() => onOpenStudioMenu?.()}
                  style={{
                    appearance: "none",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "4px 10px",
                    borderRadius: theme.radius,
                    border: `1px solid ${theme.borderStrong}`,
                    background: theme.surface,
                    color: theme.surfaceInk,
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                  }}
                >
                  <Menu size={12} />
                  <span>MENU</span>
                </button>
              </div>
            }
            exhibitionRail={
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                  EXHIBITION ROOMS
                </div>
                {STUDIO_PROJECTS.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    data-cursor="view"
                    data-studio-project={p.slug}
                    onClick={() =>
                      navTo({ view: "work", slug: p.slug }, `${p.index} // ${p.title.toUpperCase()}`)
                    }
                    style={{
                      appearance: "none",
                      border: "none",
                      background:
                        studioRoute.view === "work" && studioRoute.slug === p.slug
                          ? theme.elevated
                          : "transparent",
                      color:
                        studioRoute.view === "work" && studioRoute.slug === p.slug
                          ? theme.accent
                          : theme.surfaceMuted,
                      textAlign: "left",
                      padding: "5px 6px",
                      borderRadius: theme.radius,
                      fontSize: 11.5,
                      cursor: "pointer",
                    }}
                  >
                    ROOM {p.index} · {p.title}
                  </button>
                ))}
              </div>
            }
            runway={
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {studioRoute.view === "work" ? (
                  <div data-testid="studio-case-study" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
                        ROOM {activeProject.index} // {activeProject.client.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => navTo({ view: "home" }, "KINETIK // EXHIBITION")}
                        style={{
                          appearance: "none",
                          cursor: "pointer",
                          border: `1px solid ${theme.borderStrong}`,
                          background: theme.surface,
                          color: theme.surfaceInk,
                          borderRadius: theme.radius,
                          padding: "3px 8px",
                          fontFamily: theme.fontMono,
                          fontSize: 10,
                        }}
                      >
                        ← Overview
                      </button>
                    </div>
                    <h2 style={{ margin: 0, fontFamily: theme.fontHeading, fontSize: 22, color: theme.ink }}>
                      {activeProject.title}
                    </h2>
                    <p style={{ margin: 0, fontSize: 12.5, color: theme.inkMuted }}>{activeProject.narrative}</p>
                  </div>
                ) : (
                  heroBlock
                )}

                {slots.scrollFx.includes("horizontal-scroll-track") ? (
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
                ) : (
                  <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 4 }}>
                    {STUDIO_PROJECTS.map((p) => (
                      <button
                        key={p.slug}
                        type="button"
                        data-cursor="drag"
                        data-studio-project={p.slug}
                        onClick={() =>
                          navTo({ view: "work", slug: p.slug }, `${p.index} // ${p.title.toUpperCase()}`)
                        }
                        style={{
                          appearance: "none",
                          textAlign: "left",
                          cursor: "pointer",
                          flex: "0 0 220px",
                          padding: 14,
                          border: `1px solid ${theme.border}`,
                          borderRadius: theme.radius,
                          background: theme.elevated,
                          color: theme.surfaceInk,
                        }}
                      >
                        <div style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.accent }}>
                          {p.index} // {p.category.toUpperCase()}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14, marginTop: 4 }}>{p.title}</div>
                        <p style={{ margin: "6px 0 0", fontSize: 11.5, color: theme.surfaceMuted }}>
                          {p.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                {slots.scrollFx.includes("clip-reveal-media") && (
                  <ClipRevealMedia
                    scrollContainerRef={browserScrollRef}
                    reducedMotion={reducedMotion}
                    caption="FIG. 02 // EXHIBITION PLATE REVEAL"
                  />
                )}
              </div>
            }
            detailOverlay={primaryTelemetry}
          />
        );
      }

      default:
        return null;
    }
}
