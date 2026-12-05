import type { RefObject } from "react";
import { RefreshCw } from "lucide-react";
import type { ResolvedStyleTheme } from "../../lib/style-theme";
import type { LabTemplateId } from "../../lib/lab-helpers";
import type { ResolvedLabSlots } from "../../lib/lab-slots";
import { renderTelemetryWidget } from "../foundations/registry";
import {
  SlotInspectorWrap,
  renderKineticText,
  type FeatureItem,
  type MetricItem,
} from "../DummySiteSlots";

export interface DummyTemplateProps {
  theme: ResolvedStyleTheme;
  slots: ResolvedLabSlots;
  workspaceIds: string[];
  telemetryIds: string[];
  telemetrySeed: number;
  onSimulateTelemetry: () => void;
  backdropOpacity: number;
  inspectSlots: boolean;
  epoch: number;
  reducedMotion: boolean;
  browserScrollRef: RefObject<HTMLDivElement | null>;
  drawerOpen: boolean;
  toastOpen: boolean;
  onToggleDrawer: () => void;
  onToggleToast: () => void;
  onReplay: () => void;
}

export const LANDING_NAV = [
  { id: "platform", label: "Platform" },
  { id: "runtime", label: "Runtime" },
  { id: "telemetry", label: "Telemetry" },
  { id: "docs", label: "Docs" },
];

export const LANDING_METRICS: MetricItem[] = [
  { label: "Global Uptime", value: 99.98, decimals: 2, suffix: "%" },
  { label: "Edge p99 Latency", value: 14.2, decimals: 1, suffix: "ms" },
  { label: "Active Clusters", value: 1280 },
];

export const LANDING_FEATURES: FeatureItem[] = [
  {
    id: "edge-mesh",
    tag: "01 // ROUTING",
    title: "Deterministic Edge Mesh",
    desc: "Sub-15ms state replication across 42 global PoPs with automatic regional failover and zero cold starts.",
    metric: "14.2ms p99",
  },
  {
    id: "typed-tokens",
    tag: "02 // DESIGN OPS",
    title: "Scoped Token Compiler",
    desc: "Compile design tokens directly into isolated CSS layers with WCAG contrast verification at build time.",
    metric: "100% WCAG",
  },
  {
    id: "live-trace",
    tag: "03 // OBSERVABILITY",
    title: "Frame-Budget Telemetry",
    desc: "Continuous 60fps compositor profiling that flags main-thread layout thrash before code reaches production.",
    metric: "0ms JANK",
  },
];

export const WORKBENCH_NAV = [
  { id: "runs", label: "Runs" },
  { id: "traces", label: "Traces" },
  { id: "diffs", label: "Diffs" },
  { id: "policy", label: "Policy" },
];

export const WORKBENCH_METRICS: MetricItem[] = [
  { label: "Task Accuracy", value: 98.4, decimals: 1, suffix: "%" },
  { label: "Tokens / Sec", value: 148, suffix: "t/s" },
  { label: "Tool Calls", value: 24 },
];

export const WORKBENCH_CARDS: FeatureItem[] = [
  {
    id: "planner",
    tag: "AGENT-01",
    title: "Architecture Planner",
    desc: "Audits repository graph, verifies registry parity, and synthesizes typed patch plans.",
    metric: "READY",
  },
  {
    id: "verifier",
    tag: "AGENT-02",
    title: "Headless Verifier",
    desc: "Captures multi-viewport DOM telemetry and enforces zero console errors on every diff.",
    metric: "ACTIVE",
  },
  {
    id: "publisher",
    tag: "AGENT-03",
    title: "Registry Publisher",
    desc: "Validates shadcn manifests and triggers atomic static preview builds.",
    metric: "STANDBY",
  },
];

export const EDITORIAL_NAV = [
  { id: "essays", label: "Essays" },
  { id: "systems", label: "Systems" },
  { id: "archive", label: "Archive" },
  { id: "colophon", label: "Colophon" },
];

export const EDITORIAL_METRICS: MetricItem[] = [
  { label: "Issue Index", value: 9, prefix: "NO. 0" },
  { label: "Specimens", value: 105 },
  { label: "Read Time", value: 11, suffix: " min" },
];

export const EDITORIAL_ARTICLES: FeatureItem[] = [
  {
    id: "grid-honesty",
    tag: "ESSAY // 01",
    title: "On Structural Grid Honesty",
    desc: "Why exposed 1px hairlines, honest typography, and disciplined whitespace outlast decorative chrome.",
    metric: "11 MIN",
  },
  {
    id: "motion-grammar",
    tag: "ESSAY // 02",
    title: "Physics as Editorial Punctuation",
    desc: "Treating spring damping, optical refraction, and scroll inertia as deliberate reading cues.",
    metric: "8 MIN",
  },
  {
    id: "zero-dep-craft",
    tag: "ESSAY // 03",
    title: "Zero-Dependency Interface Craft",
    desc: "Building durable tactile interactions with native WAAPI, SVG filters, and hardware-composited transforms.",
    metric: "6 MIN",
  },
];

export const MARQUEE_ITEMS_BY_TEMPLATE: Record<LabTemplateId, string[]> = {
  landing: [
    "AETHER EDGE",
    "ZERO COLD-START",
    "COMPOSITOR NATIVE",
    "TYPED TOKENS",
    "42 GLOBAL POPS",
    "WCAG VERIFIED",
  ],
  workbench: [
    "AGENT CONTROL",
    "REASONING TRACE",
    "SANDBOXED TOOLS",
    "INLINE DIFFS",
    "HUMAN APPROVAL",
    "ZERO LEAKAGE",
  ],
  editorial: [
    "FORMA JOURNAL",
    "ISSUE 09",
    "SWISS TYPOGRAPHY",
    "KINETIC SPECIMENS",
    "ARCHIVAL PRINT",
    "SYSTEMS CRAFT",
  ],
};

export function TelemetryBand({
  theme,
  telemetryIds,
  telemetrySeed,
  reducedMotion,
  onSimulateTelemetry,
}: {
  theme: ResolvedStyleTheme;
  telemetryIds: string[];
  telemetrySeed: number;
  reducedMotion: boolean;
  onSimulateTelemetry: () => void;
}) {
    if (telemetryIds.length === 0) return null;
    return (
      <section
        className="dummy-telemetry-band"
        data-testid="dummy-telemetry-band"
        style={{
          background: theme.surface,
          border: `${theme.borderWidth} solid ${theme.border}`,
          borderRadius: theme.radius,
          boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
        }}
      >
        <div
          className="dummy-telemetry-band-head"
          style={{ borderBottom: `1px solid ${theme.border}` }}
        >
          <span
            style={{
              fontFamily: theme.fontMono,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.08em",
              color: theme.accent,
            }}
          >
            LIVE TELEMETRY ({telemetryIds.length})
          </span>
          <button
            type="button"
            onClick={onSimulateTelemetry}
            style={{
              appearance: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "2px 7px",
              borderRadius: theme.radius,
              border: `1px solid ${theme.borderStrong}`,
              background: "transparent",
              color: theme.surfaceInk,
              fontFamily: theme.fontMono,
              fontSize: 9.5,
              cursor: "pointer",
            }}
          >
            <RefreshCw size={10} />
            <span>Simulate</span>
          </button>
        </div>

        <div
          className="dummy-telemetry-band-grid"
          data-count={telemetryIds.length}
        >
          {telemetryIds.map((telId) => (
            <div
              key={telId}
              className="dummy-telemetry-cell"
              style={{
                border: `1px solid ${theme.border}`,
                borderRadius: theme.radius,
                background: theme.elevated,
              }}
            >
              {renderTelemetryWidget(telId, {
                seed: telemetrySeed,
                reducedMotion,
              })}
            </div>
          ))}
        </div>
      </section>
    );
}

export function HeroEyebrow({
  defaultText,
  theme,
  slots,
  inspectSlots,
  epoch,
}: {
  defaultText: string;
  theme: ResolvedStyleTheme;
  slots: ResolvedLabSlots;
  inspectSlots: boolean;
  epoch: number;
}) {
    if (slots.heroTitleSecondary === "split-flap-clock") {
      return (
        <SlotInspectorWrap
          slot="hero-title"
          activeIds={["split-flap-clock"]}
          inspectSlots={inspectSlots}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span
              style={{
                fontFamily: theme.fontMono,
                fontSize: 10,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: theme.accent,
              }}
            >
              {defaultText}
            </span>
            <div style={{ transform: "scale(0.84)", transformOrigin: "left center" }}>
              {renderKineticText("split-flap-clock", defaultText, theme, epoch)}
            </div>
          </div>
        </SlotInspectorWrap>
      );
    }

    const innerText = slots.heroTitleSecondary
      ? renderKineticText(slots.heroTitleSecondary, defaultText, theme, epoch)
      : defaultText;

    if (theme.profile === "brutalist") {
      return (
        <span
          className="dummy-brutal-sticker"
          style={{
            background: theme.accent,
            color: theme.accentInk,
            border: "2px solid #000000",
            boxShadow: "3px 3px 0 #000000",
            fontFamily: theme.fontMono,
          }}
        >
          {innerText}
        </span>
      );
    }

    if (theme.profile === "acid") {
      return (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span
            style={{
              background:
                theme.chrome ??
                "linear-gradient(135deg, #ffffff 0%, #7c8496 45%, #f8fafc 55%, #272b36 100%)",
              color: "#050507",
              padding: "2px 10px",
              borderRadius: 999,
              fontFamily: theme.fontMono,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            {innerText}
          </span>
          <span
            style={{
              fontFamily: theme.fontMono,
              fontSize: 10,
              color: theme.accent,
              letterSpacing: "0.1em",
            }}
          >
            ||| || ||| | |||| SN-9904X
          </span>
        </div>
      );
    }

    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "3px 9px",
          borderRadius: theme.radius,
          border: `1px solid ${theme.borderStrong}`,
          background: theme.surface,
          color: theme.accent,
          fontFamily: theme.fontMono,
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
        }}
      >
        {innerText}
      </span>
    );
}
