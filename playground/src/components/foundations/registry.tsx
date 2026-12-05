import type { CSSProperties, ReactNode } from "react";
import { ScrollTrapStage } from "../ScrollTrapStage";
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

import { InlineSparkline } from "@vault/telemetry/inline-sparkline";
import { UptimeStrip, type UptimeSegment, type UptimeStatus } from "@vault/telemetry/uptime-strip";
import { ActivityHeatmap } from "@vault/telemetry/activity-heatmap";
import { LatencyHistogram, type LatencyBucket } from "@vault/telemetry/latency-histogram";
import { RadialStepGauge } from "@vault/telemetry/radial-step-gauge";
import { LedStatusMatrix, type LedCell, type LedState } from "@vault/telemetry/led-status-matrix";
import { LiveOscilloscope } from "@vault/telemetry/live-oscilloscope";
import { SegmentedQuotaBar, type QuotaSegment } from "@vault/telemetry/segmented-quota-bar";
import { DiffDeltaPill } from "@vault/telemetry/diff-delta-pill";
import { NodeTopologyMini, type TopologyHop } from "@vault/telemetry/node-topology-mini";
import { BulletTargetBar } from "@vault/telemetry/bullet-target-bar";
import { LatencyWhiskerBand } from "@vault/telemetry/latency-whisker-band";
import { HorizonBandSparkline } from "@vault/telemetry/horizon-band-sparkline";
import { WafflePercentGrid } from "@vault/telemetry/waffle-percent-grid";
import { WaterfallDeltaChart } from "@vault/telemetry/waterfall-delta-chart";
import { CompactRadarPolygon } from "@vault/telemetry/compact-radar-polygon";
import { StepLineThroughput } from "@vault/telemetry/step-line-throughput";
import { FunnelConversionStrip } from "@vault/telemetry/funnel-conversion-strip";
import { LiveEqualizerBars } from "@vault/telemetry/live-equalizer-bars";
import { AudioScrubMeter } from "@vault/telemetry/audio-scrub-meter";
import { SlopeComparisonChart } from "@vault/telemetry/slope-comparison-chart";
import { RadialArcGauge } from "@vault/telemetry/radial-arc-gauge";
import { KpiProvenanceCard } from "@vault/telemetry/kpi-provenance-card";

const WIRE_BLOCK: CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontSize: 9.5,
  color: "var(--fui-ink-muted)",
  letterSpacing: "0.05em",
};

function WirePill({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 6px",
        borderRadius: 2,
        fontFamily: "var(--font-mono)",
        fontSize: 9,
        border: `1px solid ${accent ? "rgba(56,189,248,0.45)" : "var(--fui-border)"}`,
        background: accent ? "rgba(56,189,248,0.12)" : "var(--fui-canvas)",
        color: accent ? "var(--fui-signal-active)" : "var(--fui-ink-muted)",
      }}
    >
      {children}
    </span>
  );
}

/**
 * Renders the actual `@vault/layouts/<id>` shell with crisp wireframe content
 * so Foundations → Layouts previews genuine `@container` reflow live.
 */
export function renderLayoutMiniPreview(layoutId: string): ReactNode {
  const miniVars = {
    "--lay-canvas": "var(--fui-canvas)",
    "--lay-surface": "var(--fui-surface)",
    "--lay-elevated": "var(--fui-elevated)",
    "--lay-border": "var(--fui-border-strong)",
    "--lay-border-strong": "rgba(56,189,248,0.4)",
    "--lay-radius": "3px",
    "--lay-gap": "8px",
    "--lay-pad": "10px",
    "--lay-height": "auto",
  } as CSSProperties;

  switch (layoutId) {
    case "bento-showcase":
      return (
        <BentoShowcase
          style={miniVars}
          header={<span style={WIRE_BLOCK}>HEADER // NAV</span>}
          hero={
            <div>
              <WirePill accent>HERO (8 COL)</WirePill>
              <div style={{ ...WIRE_BLOCK, marginTop: 6, color: "var(--fui-ink)" }}>
                Modular Feature Spotlight
              </div>
            </div>
          }
          metricColumn={
            <div>
              <WirePill>METRIC (4 COL)</WirePill>
              <div style={{ ...WIRE_BLOCK, marginTop: 6, color: "var(--fui-signal-ok)" }}>
                99.98%
              </div>
            </div>
          }
          tiles={[
            <span key="a" style={WIRE_BLOCK}>TILE 01</span>,
            <span key="b" style={WIRE_BLOCK}>TILE 02</span>,
            <span key="c" style={WIRE_BLOCK}>TILE 03</span>,
          ]}
        />
      );

    case "triage-workbench":
      return (
        <TriageWorkbench
          style={miniVars}
          header={<span style={WIRE_BLOCK}>TRIAGE // INBOX (12)</span>}
          navRail={
            <>
              <WirePill accent>Inbox</WirePill>
              <WirePill>Active</WirePill>
              <WirePill>Backlog</WirePill>
            </>
          }
          queuePane={
            <>
              <div style={{ ...WIRE_BLOCK, color: "var(--fui-ink)" }}>#408 Token Audit</div>
              <div style={WIRE_BLOCK}>#409 Grid Reflow</div>
              <div style={WIRE_BLOCK}>#410 CDP Gate</div>
            </>
          }
          inspectorPane={
            <div>
              <WirePill accent>INSPECTOR</WirePill>
              <div style={{ ...WIRE_BLOCK, marginTop: 6 }}>
                Diff summary, assignees &amp; telemetry.
              </div>
            </div>
          }
        />
      );

    case "swiss-editorial-grid":
      return (
        <SwissEditorialGrid
          style={miniVars}
          masthead={<span style={WIRE_BLOCK}>FORMA // ISSUE 09</span>}
          indexRail={
            <>
              <WirePill accent>01 GRID</WirePill>
              <WirePill>02 TYPE</WirePill>
              <WirePill>03 PRINT</WirePill>
            </>
          }
          hero={
            <div style={{ ...WIRE_BLOCK, color: "var(--fui-ink)", fontSize: 12, fontWeight: 700 }}>
              12-Column Hairline Grid
            </div>
          }
          body={<div style={WIRE_BLOCK}>Exposed 1px rules · sticky index rail · stark space</div>}
        />
      );

    case "split-ai-ide":
      return (
        <SplitAiIde
          style={miniVars}
          header={<span style={WIRE_BLOCK}>AGENT IDE // RUN #408</span>}
          sessionRail={
            <>
              <WirePill accent>Run #408</WirePill>
              <WirePill>Run #407</WirePill>
            </>
          }
          stream={<div style={WIRE_BLOCK}>Reasoning trace &amp; tool calls...</div>}
          composer={<WirePill accent>/plan refactor...</WirePill>}
          artifactPane={<div style={WIRE_BLOCK}>DIFF +142 / -18</div>}
        />
      );

    case "sticky-scrollytelling":
      return (
        <StickyScrollytelling
          style={miniVars}
          steps={[
            { id: "s1", content: <span style={WIRE_BLOCK}>01 // Architecture</span> },
            { id: "s2", content: <span style={WIRE_BLOCK}>02 // Tokens</span> },
          ]}
          renderStage={(idx) => (
            <div>
              <WirePill accent>STICKY STAGE #{idx + 1}</WirePill>
              <div style={{ ...WIRE_BLOCK, marginTop: 6 }}>Interactive visual artifact</div>
            </div>
          )}
        />
      );

    case "floating-os-desktop":
      return (
        <FloatingOsDesktop
          style={miniVars}
          menuBar={<span style={WIRE_BLOCK}>SYSTEM // 12:00</span>}
          primaryTitle="CANVAS.APP"
          primaryWindow={<span style={WIRE_BLOCK}>Primary spatial window</span>}
          secondaryTitle="STATS.SYS"
          secondaryWindow={<span style={WIRE_BLOCK}>Secondary inspector</span>}
          dock={
            <>
              <WirePill accent>App</WirePill>
              <WirePill>Logs</WirePill>
              <WirePill>Term</WirePill>
            </>
          }
        />
      );

    case "command-hud-dashboard":
      return (
        <CommandHudDashboard
          style={miniVars}
          ticker={<span style={WIRE_BLOCK}>TICKER // NOMINAL · 14.2ms</span>}
          quadrants={[
            { id: "q1", label: "SIGNAL", content: <span style={WIRE_BLOCK}>Waveform</span> },
            { id: "q2", label: "UPTIME", content: <span style={WIRE_BLOCK}>99.98%</span> },
            { id: "q3", label: "NODES", content: <span style={WIRE_BLOCK}>31/32 OK</span> },
            { id: "q4", label: "LATENCY", content: <span style={WIRE_BLOCK}>p99 48ms</span> },
          ]}
          eventRail={<span style={WIRE_BLOCK}>EVENT RAIL // 0 FAULTS</span>}
        />
      );

    case "masonry-archive":
      return (
        <MasonryArchive
          style={miniVars}
          filterBar={
            <div style={{ display: "flex", gap: 4 }}>
              <WirePill accent>All</WirePill>
              <WirePill>Print</WirePill>
              <WirePill>Web</WirePill>
            </div>
          }
          items={[
            <div key="1" style={{ ...WIRE_BLOCK, minHeight: 28 }}>ITEM 01</div>,
            <div key="2" style={{ ...WIRE_BLOCK, minHeight: 44 }}>ITEM 02</div>,
            <div key="3" style={{ ...WIRE_BLOCK, minHeight: 24 }}>ITEM 03</div>,
          ]}
          detailRail={<span style={WIRE_BLOCK}>DETAIL RAIL</span>}
        />
      );

    case "docs-three-column":
      return (
        <DocsThreeColumn
          style={miniVars}
          header={<span style={WIRE_BLOCK}>DOCS // v1.7 API</span>}
          navTree={
            <>
              <WirePill accent>Intro</WirePill>
              <WirePill>Tokens</WirePill>
              <WirePill>CLI</WirePill>
            </>
          }
          prose={
            <div>
              <div style={{ ...WIRE_BLOCK, color: "var(--fui-ink)", fontWeight: 700 }}>
                Scoped Token Compiler
              </div>
              <div style={{ ...WIRE_BLOCK, marginTop: 4 }}>Max-ch prose with sticky TOC.</div>
            </div>
          }
          toc={
            <>
              <WirePill>Overview</WirePill>
              <WirePill>Usage</WirePill>
            </>
          }
        />
      );

    case "split-hero-feed":
      return (
        <SplitHeroFeed
          style={miniVars}
          pinnedHero={
            <div>
              <WirePill accent>PINNED 50%</WirePill>
              <div style={{ ...WIRE_BLOCK, marginTop: 6, color: "var(--fui-ink)" }}>
                Sticky Hero Column
              </div>
            </div>
          }
          feedItems={[
            <span key="1" style={WIRE_BLOCK}>FEED ITEM 01</span>,
            <span key="2" style={WIRE_BLOCK}>FEED ITEM 02</span>,
          ]}
        />
      );

    case "kanban-swimlanes":
      return (
        <KanbanSwimlanes
          style={miniVars}
          header={<span style={WIRE_BLOCK}>PIPELINE // SPRINT 14</span>}
          lanes={[
            { id: "todo", title: "Queued", cards: [<span key="a" style={WIRE_BLOCK}>#101 Audit</span>] },
            { id: "prog", title: "Active", cards: [<span key="b" style={WIRE_BLOCK}>#102 Build</span>] },
            { id: "done", title: "Shipped", cards: [<span key="c" style={WIRE_BLOCK}>#100 Sync</span>] },
          ]}
        />
      );

    case "cinema-media-stage":
      return (
        <CinemaMediaStage
          style={miniVars}
          topBar={<span style={WIRE_BLOCK}>REEL // 2.39:1</span>}
          stage={
            <div style={{ textAlign: "center" }}>
              <WirePill accent>WIDESCREEN STAGE</WirePill>
            </div>
          }
          utilityDock={
            <>
              <WirePill accent>Play</WirePill>
              <WirePill>00:42</WirePill>
            </>
          }
          captionRail={<span style={WIRE_BLOCK}>CAPTION RAIL</span>}
        />
      );

    case "trading-terminal-grid":
      return (
        <TradingTerminalGrid
          style={miniVars}
          tickerTape={<span style={WIRE_BLOCK}>BTC 94,120 · ETH 3,410 · SOL 218</span>}
          orderBook={<span style={WIRE_BLOCK}>BOOK // 14 LVL</span>}
          primaryChart={<WirePill accent>PRIMARY CHART</WirePill>}
          executionTicket={<span style={WIRE_BLOCK}>TICKET // BUY</span>}
          positionsTable={<span style={WIRE_BLOCK}>POSITIONS // +4.2%</span>}
        />
      );

    case "comparison-matrix-split":
      return (
        <ComparisonMatrixSplit
          style={miniVars}
          tierCards={[
            <span key="a" style={WIRE_BLOCK}>CORE · $0</span>,
            <span key="b" style={{ ...WIRE_BLOCK, color: "var(--fui-signal-active)" }}>PRO · $29</span>,
            <span key="c" style={WIRE_BLOCK}>ENT · $99</span>,
          ]}
          rows={[
            { feature: "Edge PoPs", values: ["12", "42", "90+"] },
            { feature: "Audit Gate", values: ["—", "✓", "✓"] },
          ]}
        />
      );

    case "editorial-index-preview":
      return (
        <EditorialIndexPreview
          style={miniVars}
          header={<span style={WIRE_BLOCK}>INDEX // SELECTED WORKS</span>}
          items={[
            { id: "e1", index: "01", title: "Monolith", meta: "2026", preview: <WirePill accent>PREVIEW 01</WirePill> },
            { id: "e2", index: "02", title: "Cyanotype", meta: "2026", preview: <WirePill>PREVIEW 02</WirePill> },
          ]}
        />
      );

    case "changelog-timeline-shell":
      return (
        <ChangelogTimelineShell
          header={<span style={WIRE_BLOCK}>RELEASES // v2.1.0</span>}
          rail={
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <WirePill accent>v2.1.0</WirePill>
              <WirePill>v2.0.0</WirePill>
            </div>
          }
          entries={
            <>
              <div style={{ ...WIRE_BLOCK, color: "var(--fui-ink)" }}>Transitions &amp; Flow</div>
              <div style={WIRE_BLOCK}>+ 11 page-flow · 3 patterns · 2 layouts</div>
            </>
          }
        />
      );

    case "studio-showcase-curtain":
      return (
        <StudioShowcaseCurtain
          style={miniVars}
          cornerHeader={
            <>
              <span style={WIRE_BLOCK}>KINETIK</span>
              <WirePill accent>MENU</WirePill>
            </>
          }
          heroStage={<WirePill accent>MONUMENTAL HERO STAGE</WirePill>}
          projectIndex={<span style={WIRE_BLOCK}>01–04 INDEX</span>}
          showcaseGrid={<span style={WIRE_BLOCK}>CASE STUDY GRID</span>}
          curtainFooter={<span style={WIRE_BLOCK}>CURTAIN FOOTER →</span>}
        />
      );

    case "horizontal-exhibition-rail":
      return (
        <HorizontalExhibitionRail
          style={miniVars}
          indexHeader={<span style={WIRE_BLOCK}>EXHIBITION 04 // FORM</span>}
          exhibitionRail={<span style={WIRE_BLOCK}>ROOM A · B · C</span>}
          runway={
            <div style={{ display: "flex", gap: 6 }}>
              <WirePill accent>WORK 01</WirePill>
              <WirePill>WORK 02</WirePill>
              <WirePill>WORK 03</WirePill>
            </div>
          }
          detailOverlay={<span style={WIRE_BLOCK}>ACTIVE PLAQUE OVERLAY</span>}
        />
      );

    default:
      return null;
  }
}

function seededNoise(seed: number, idx: number): number {
  const x = Math.sin((seed + 1) * 97.3 + (idx + 1) * 31.7) * 10000;
  return x - Math.floor(x);
}

/**
 * Renders the actual `@vault/telemetry/<id>.tsx` primitive with deterministic seed-driven
 * sample data so clicking `Simulate Live Data` updates every widget smoothly.
 */
export function renderTelemetryWidget(
  telemetryId: string,
  options: { seed: number; reducedMotion: boolean }
): ReactNode {
  const { seed, reducedMotion } = options;

  switch (telemetryId) {
    case "inline-sparkline": {
      const data = Array.from({ length: 15 }, (_, i) =>
        Number((18 + i * 1.9 + seededNoise(seed, i) * 14).toFixed(1))
      );
      return <InlineSparkline data={data} label="REQ/SEC" unit="k" />;
    }

    case "uptime-strip": {
      const faultIdx = seed === 0 ? 19 : Math.floor(seededNoise(seed, 1) * 54);
      const degIdx = (faultIdx + 17) % 60;
      const segments: UptimeSegment[] = Array.from({ length: 60 }, (_, idx) => {
        const status: UptimeStatus =
          idx === faultIdx ? "outage" : idx === degIdx ? "degraded" : "operational";
        return {
          label: idx === 59 ? "Today" : `${60 - idx}d ago`,
          status,
          uptimePct: status === "outage" ? 96.4 : status === "degraded" ? 99.1 : 100,
        };
      });
      return <UptimeStrip segments={segments} serviceName="EDGE API" />;
    }

    case "activity-heatmap": {
      const values = Array.from({ length: 56 }, (_, i) =>
        Math.floor(seededNoise(seed, i) * 5)
      );
      return <ActivityHeatmap values={values} label="DEPLOY CADENCE" />;
    }

    case "latency-histogram": {
      const ranges = ["4ms", "8ms", "12ms", "16ms", "20ms", "28ms", "36ms", "48ms", "64ms", "96ms"];
      const base = [14, 38, 64, 52, 31, 19, 12, 7, 4, 2];
      const buckets: LatencyBucket[] = ranges.map((rangeMs, i) => ({
        rangeMs,
        count: Math.max(2, Math.round(base[i] * (0.7 + seededNoise(seed, i) * 0.65))),
        percentile: i === 2 ? "p50" : i === 6 ? "p95" : i === 8 ? "p99" : undefined,
      }));
      return <LatencyHistogram buckets={buckets} label="EDGE LATENCY" />;
    }

    case "radial-step-gauge": {
      const val = seed === 0 ? 74 : Math.round(35 + seededNoise(seed, 3) * 58);
      return <RadialStepGauge value={val} label="GPU LOAD" unit="%" />;
    }

    case "led-status-matrix": {
      const pool: LedState[] = ["active", "active", "busy", "active", "idle", "warn", "active", "busy"];
      const faultPos = seed === 0 ? 19 : Math.floor(seededNoise(seed, 5) * 32);
      const cells: LedCell[] = Array.from({ length: 32 }, (_, idx) => {
        const state: LedState =
          idx === faultPos ? "fault" : pool[(idx + seed) % pool.length];
        return {
          id: `POD-${String(idx + 1).padStart(2, "0")}`,
          state,
          load: state === "fault" ? "ERR" : state === "idle" ? "2%" : `${24 + ((idx * 11 + seed * 7) % 68)}%`,
        };
      });
      return <LedStatusMatrix cells={cells} reducedMotion={reducedMotion} />;
    }

    case "live-oscilloscope": {
      const freq = 2.0 + seededNoise(seed, 2) * 1.6;
      const amp = 0.55 + seededNoise(seed, 4) * 0.35;
      return (
        <LiveOscilloscope
          frequency={freq}
          amplitude={amp}
          reducedMotion={reducedMotion}
        />
      );
    }

    case "segmented-quota-bar": {
      const prompt = Math.round(30 + seededNoise(seed, 1) * 24);
      const context = Math.round(20 + seededNoise(seed, 2) * 20);
      const tools = Math.round(10 + seededNoise(seed, 3) * 16);
      const headroom = Math.max(8, 100 - prompt - context - tools);
      const segments: QuotaSegment[] = [
        { id: "prompt", label: "Prompt", value: prompt, tone: "accent" },
        { id: "context", label: "Context", value: context, tone: "ok" },
        { id: "tools", label: "Tools", value: tools, tone: "warn" },
        { id: "free", label: "Headroom", value: headroom, tone: "muted" },
      ];
      return <SegmentedQuotaBar segments={segments} />;
    }

    case "diff-delta-pill": {
      const positive = seed % 2 === 0;
      const mag = (8.4 + seededNoise(seed, 9) * 12).toFixed(1);
      return (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <DiffDeltaPill
            delta={positive ? `+${mag}%` : `-${mag}%`}
            label="THROUGHPUT"
            polarity={positive ? "positive" : "negative"}
            direction={positive ? "up" : "down"}
          />
          <DiffDeltaPill
            delta={`-${(1.8 + seededNoise(seed, 7) * 3.5).toFixed(1)}ms`}
            label="P99 LATENCY"
            polarity="positive"
            direction="down"
          />
        </div>
      );
    }

    case "node-topology-mini": {
      const hops: TopologyHop[] = [
        { id: "edge", label: "EDGE", status: "ok", latencyMs: 3 + Math.floor(seededNoise(seed, 1) * 4) },
        { id: "router", label: "ROUTER", status: "ok", latencyMs: 5 + Math.floor(seededNoise(seed, 2) * 6) },
        {
          id: "agent",
          label: "AGENT",
          status: seed % 3 === 1 ? "ok" : "warn",
          latencyMs: 11 + Math.floor(seededNoise(seed, 3) * 9),
        },
        { id: "store", label: "STORE", status: "ok", latencyMs: 2 + Math.floor(seededNoise(seed, 4) * 4) },
      ];
      return <NodeTopologyMini hops={hops} reducedMotion={reducedMotion} />;
    }

    case "bullet-target-bar": {
      const val = Math.round(72 + seededNoise(seed, 2) * 24);
      return <BulletTargetBar value={val} target={88} label="SLA TARGET" unit="%" />;
    }

    case "latency-whisker-band": {
      const rows = [
        { id: "us", label: "US-EAST", min: 6, p50: 14 + Math.floor(seededNoise(seed, 1) * 6), max: 38 },
        { id: "eu", label: "EU-WEST", min: 9, p50: 18 + Math.floor(seededNoise(seed, 2) * 8), max: 46 },
        { id: "ap", label: "AP-SG", min: 11, p50: 22 + Math.floor(seededNoise(seed, 3) * 9), max: 52 },
      ];
      return <LatencyWhiskerBand rows={rows} />;
    }

    case "horizon-band-sparkline": {
      const data = Array.from({ length: 18 }, (_, i) =>
        Number((22 + seededNoise(seed, i) * 74).toFixed(1))
      );
      return <HorizonBandSparkline data={data} label="HORIZON LOAD" unit="%" />;
    }

    case "waffle-percent-grid": {
      const hit = Math.round(52 + seededNoise(seed, 1) * 18);
      const stale = Math.round(18 + seededNoise(seed, 2) * 10);
      const miss = Math.max(4, 100 - hit - stale - 10);
      return (
        <WafflePercentGrid
          categories={[
            { id: "hit", label: "Edge Hit", percent: hit, tone: "ok" },
            { id: "stale", label: "Revalid", percent: stale, tone: "accent" },
            { id: "miss", label: "Origin", percent: miss, tone: "warn" },
            { id: "free", label: "Bypass", percent: Math.max(0, 100 - hit - stale - miss), tone: "muted" },
          ]}
        />
      );
    }

    case "waterfall-delta-chart": {
      const steps = [
        { label: "DNS", delta: 8 + Math.floor(seededNoise(seed, 1) * 4) },
        { label: "TLS", delta: 14 + Math.floor(seededNoise(seed, 2) * 6) },
        { label: "CACHE", delta: -6 },
        { label: "APP", delta: 18 + Math.floor(seededNoise(seed, 3) * 8) },
        { label: "TOTAL", delta: 0, isTotal: true },
      ];
      return <WaterfallDeltaChart steps={steps} />;
    }

    case "compact-radar-polygon": {
      const axes = [
        { label: "FPS", value: Math.round(78 + seededNoise(seed, 1) * 20) },
        { label: "A11Y", value: Math.round(82 + seededNoise(seed, 2) * 16) },
        { label: "SIZE", value: Math.round(70 + seededNoise(seed, 3) * 24) },
        { label: "TYPE", value: Math.round(84 + seededNoise(seed, 4) * 14) },
        { label: "GRID", value: Math.round(74 + seededNoise(seed, 5) * 22) },
        { label: "SYNC", value: Math.round(80 + seededNoise(seed, 6) * 18) },
      ];
      return <CompactRadarPolygon axes={axes} />;
    }

    case "step-line-throughput": {
      const data = Array.from({ length: 12 }, (_, i) =>
        4 + Math.floor(seededNoise(seed, i) * 12)
      );
      return <StepLineThroughput data={data} label="REPLICA STEP" unit=" pods" />;
    }

    case "funnel-conversion-strip": {
      const base = 10000;
      const stages = [
        { label: "VISIT", count: base },
        { label: "DEMO", count: Math.round(base * (0.58 + seededNoise(seed, 1) * 0.12)) },
        { label: "CLI", count: Math.round(base * (0.31 + seededNoise(seed, 2) * 0.1)) },
        { label: "SHIP", count: Math.round(base * (0.16 + seededNoise(seed, 3) * 0.08)) },
      ];
      return <FunnelConversionStrip stages={stages} />;
    }

    case "live-equalizer-bars":
      return <LiveEqualizerBars channels={8} reducedMotion={reducedMotion} seed={seed} />;

    case "audio-scrub-meter": {
      const peaks = Array.from({ length: 24 }, (_, i) =>
        Number((0.2 + seededNoise(seed, i) * 0.78).toFixed(2))
      );
      return <AudioScrubMeter peaks={peaks} label="AUDIO STREAM" />;
    }

    case "slope-comparison-chart":
      return (
        <SlopeComparisonChart
          series={[
            { id: "p95", label: "p95", before: 84, after: Math.round(34 + seededNoise(seed, 1) * 18) },
            { id: "ttfb", label: "TTFB", before: 62, after: Math.round(24 + seededNoise(seed, 2) * 16) },
            { id: "cold", label: "Cold", before: 48, after: Math.round(42 + seededNoise(seed, 3) * 20) },
          ]}
        />
      );

    case "radial-arc-gauge":
      return <RadialArcGauge value={Math.round(52 + seededNoise(seed, 4) * 42)} label="CLUSTER LOAD" />;

    case "kpi-provenance-card": {
      const pct = Number((92 + seededNoise(seed, 5) * 7.5).toFixed(1));
      return (
        <KpiProvenanceCard
          value={`${pct}%`}
          delta={`+${(pct - 91.2).toFixed(1)}%`}
          currentRatio={pct / 100}
        />
      );
    }

    default:
      return null;
  }
}

import { CommandPalette } from "@vault/patterns/command-palette/command-palette";
import { FacetedFilterBar } from "@vault/patterns/faceted-filter-bar/faceted-filter-bar";
import { ShortcutCheatSheet } from "@vault/patterns/shortcut-cheat-sheet/shortcut-cheat-sheet";
import { ResizableSplitPane } from "@vault/patterns/resizable-split-pane/resizable-split-pane";
import { FileTreeExplorer } from "@vault/patterns/file-tree-explorer/file-tree-explorer";
import { CascaderSelect } from "@vault/patterns/cascader-select/cascader-select";
import { ScrollspyRail } from "@vault/patterns/scrollspy-rail/scrollspy-rail";
import { SignatureInkPad } from "@vault/patterns/signature-ink-pad/signature-ink-pad";
import { CopyableTerminal } from "@vault/patterns/copyable-terminal/copyable-terminal";
import { HardStateSurface } from "@vault/patterns/hard-state-surface/hard-state-surface";
import { InlineUndoBar } from "@vault/patterns/inline-undo-bar/inline-undo-bar";
import { ContextualActionDock } from "@vault/patterns/contextual-action-dock/contextual-action-dock";
import { FullscreenEditorialMenu } from "@vault/patterns/fullscreen-editorial-menu/fullscreen-editorial-menu";
import { InertiaScrollFrame } from "@vault/patterns/inertia-scroll-frame/inertia-scroll-frame";
import { ChapterThemeMorph } from "@vault/patterns/chapter-theme-morph/chapter-theme-morph";

import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { BrailleSpinner } from "@vault/motifs/braille-spinner";
import { SteppedBlockLoader } from "@vault/motifs/stepped-block-loader";
import { OrbitalRingLoader } from "@vault/motifs/orbital-ring-loader";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { EditorialFleuron } from "@vault/motifs/editorial-fleuron";
import { StatusBeaconPill } from "@vault/motifs/status-beacon-pill";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import { EmptyGlyphFrame } from "@vault/motifs/empty-glyph-frame";

import { microEngineDescriptor } from "@vault/audio/micro-engine";
import {
  mechanicalKeyTickMeta,
  playMechanicalKeyTick,
} from "@vault/audio/mechanical-key-tick";
import {
  ceramicSoftTapMeta,
  playCeramicSoftTap,
} from "@vault/audio/ceramic-soft-tap";
import {
  playTactileToggleThock,
  tactileToggleThockMeta,
} from "@vault/audio/tactile-toggle-thock";
import {
  harmonicConfirmChimeMeta,
  playHarmonicConfirmChime,
} from "@vault/audio/harmonic-confirm-chime";
import {
  playRetroArcadeBlip,
  retroArcadeBlipMeta,
} from "@vault/audio/retro-arcade-blip";
import {
  playSubtleFaultThud,
  subtleFaultThudMeta,
} from "@vault/audio/subtle-fault-thud";

export const PATTERN_KEYBOARD_HINTS: Record<string, string> = {
  "command-palette": "Type to filter · ↑↓ navigate · ↵ run · Esc clear",
  "faceted-filter-bar": "Click operator to invert · click value to cycle · + Filter",
  "shortcut-cheat-sheet": "Press any key chord to highlight matching row",
  "resizable-split-pane": "Drag divider or focus & press ← / → · Enter snaps 50/50",
  "file-tree-explorer": "Click or use → / ← to expand & collapse folders",
  "cascader-select": "Drill across columns to update live path breadcrumb",
  "scrollspy-rail": "Scroll prose pane or click rail items to jump",
  "signature-ink-pad": "Draw with mouse or touch · Undo, Clear, or Export SVG",
  "copyable-terminal": "Switch npm / pnpm / bun tabs and copy CLI snippet",
  "hard-state-surface": "Cycle ready, loading, empty & error recovery states",
  "inline-undo-bar": "Click Undo before countdown completes or Replay",
  "contextual-action-dock": "Trigger bulk actions or clear selection pill",
  "fullscreen-editorial-menu": "Click MENU · hover/focus links for preview · Esc closes",
  "inertia-scroll-frame": "Wheel inside frame for damped inertia · toggle Native Scroll",
  "chapter-theme-morph": "Scroll or click chapter tabs to morph scoped palette",
};

export function renderPatternSandbox(patternId: string): ReactNode {
  switch (patternId) {
    case "command-palette":
      return <CommandPalette inline />;
    case "faceted-filter-bar":
      return <FacetedFilterBar />;
    case "shortcut-cheat-sheet":
      return <ShortcutCheatSheet inline />;
    case "resizable-split-pane":
      return <ResizableSplitPane />;
    case "file-tree-explorer":
      return <FileTreeExplorer />;
    case "cascader-select":
      return <CascaderSelect />;
    case "scrollspy-rail":
      return (
        <ScrollTrapStage>
          <ScrollspyRail />
        </ScrollTrapStage>
      );
    case "signature-ink-pad":
      return <SignatureInkPad />;
    case "copyable-terminal":
      return <CopyableTerminal />;
    case "hard-state-surface":
      return <HardStateSurface />;
    case "inline-undo-bar":
      return <InlineUndoBar />;
    case "contextual-action-dock":
      return <ContextualActionDock />;
    case "fullscreen-editorial-menu":
      return (
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            minHeight: 224,
            borderRadius: 6,
            border: "1px solid var(--pat-border, rgba(148,163,184,0.22))",
            background: "var(--pat-canvas, transparent)",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
          <FullscreenEditorialMenu contained />
        </div>
      );
    case "inertia-scroll-frame":
      return (
        <ScrollTrapStage>
          <InertiaScrollFrame height={175} />
        </ScrollTrapStage>
      );
    case "chapter-theme-morph":
      return (
        <ScrollTrapStage>
          <ChapterThemeMorph />
        </ScrollTrapStage>
      );
    default:
      return null;
  }
}

export function renderMotifWidget(motifId: string, scale = 1): ReactNode {
  switch (motifId) {
    case "hud-corner-brackets":
      return (
        <HudCornerBrackets size={Math.round(12 * scale)} label="RETICLE-01">
          <div style={{ fontSize: 11.5, fontFamily: "ui-monospace, monospace", opacity: 0.85 }}>
            SCOPED FRAME CHROME
          </div>
        </HudCornerBrackets>
      );
    case "braille-spinner":
      return <BrailleSpinner size={Math.round(24 * scale)} />;
    case "stepped-block-loader":
      return <SteppedBlockLoader size={Math.round(30 * scale)} />;
    case "orbital-ring-loader":
      return <OrbitalRingLoader size={Math.round(34 * scale)} />;
    case "measurement-ruler":
      return <MeasurementRuler ticks={30} />;
    case "tactile-kbd-cap":
      return <TactileKbdCap keys={["⌘", "⇧", "K"]} />;
    case "editorial-fleuron":
      return <EditorialFleuron />;
    case "status-beacon-pill":
      return <StatusBeaconPill label="EDGE NOMINAL" tone="ok" />;
    case "serial-barcode-tag":
      return <SerialBarcodeTag code="UV-200-A9" />;
    case "empty-glyph-frame":
      return <EmptyGlyphFrame size={Math.round(64 * scale)} />;
    default:
      return null;
  }
}

export interface AudioRecipeMeta {
  id: string;
  label: string;
  durationMs: number;
  waveformPreview: number[];
}

export const AUDIO_META_BY_ID: Record<string, AudioRecipeMeta> = {
  "micro-engine": microEngineDescriptor,
  "mechanical-key-tick": mechanicalKeyTickMeta,
  "ceramic-soft-tap": ceramicSoftTapMeta,
  "tactile-toggle-thock": tactileToggleThockMeta,
  "harmonic-confirm-chime": harmonicConfirmChimeMeta,
  "retro-arcade-blip": retroArcadeBlipMeta,
  "subtle-fault-thud": subtleFaultThudMeta,
};

export function triggerVaultAudioById(
  audioId: string,
  options: { volume?: number; pitch?: number } = {}
): void {
  switch (audioId) {
    case "mechanical-key-tick":
      playMechanicalKeyTick(options);
      break;
    case "ceramic-soft-tap":
      playCeramicSoftTap(options);
      break;
    case "tactile-toggle-thock":
      playTactileToggleThock(options);
      break;
    case "harmonic-confirm-chime":
      playHarmonicConfirmChime(options);
      break;
    case "retro-arcade-blip":
      playRetroArcadeBlip(options);
      break;
    case "subtle-fault-thud":
      playSubtleFaultThud(options);
      break;
    case "micro-engine":
    default:
      playCeramicSoftTap(options);
      break;
  }
}
