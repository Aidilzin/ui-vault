import { useMemo, useState, type RefObject } from "react";
import { Play, RefreshCw } from "lucide-react";
import type { ResolvedStyleTheme } from "../../lib/style-theme";
import type { LabTemplateId } from "../../lib/lab-helpers";
import type { ResolvedLabSlots } from "../../lib/lab-slots";
import { vaultRelations } from "../../lib/vault-data";
import {
  renderMotifWidget,
  renderPatternSandbox,
  renderTelemetryWidget,
} from "../foundations/registry";
import { FacetedFilterBar, type ActiveFacet } from "@vault/patterns/faceted-filter-bar/faceted-filter-bar";
import { HardStateSurface, type HardStateMode } from "@vault/patterns/hard-state-surface/hard-state-surface";
import { ContextualActionDock } from "@vault/patterns/contextual-action-dock/contextual-action-dock";
import { InlineUndoBar } from "@vault/patterns/inline-undo-bar/inline-undo-bar";
import type { EditorialMenuLink } from "@vault/patterns/fullscreen-editorial-menu/fullscreen-editorial-menu";
import {
  DummyFeatureGrid,
  SlotInspectorWrap,
  renderKineticText,
  renderWorkspaceWidget,
  type FeatureItem,
  type MetricItem,
} from "../DummySiteSlots";

export type DeployStage = "idle" | "building" | "validating" | "live";

export type StudioRoute =
  | { view: "home" }
  | { view: "work"; slug: string }
  | { view: "archive" };

export interface StudioProject {
  slug: string;
  index: string;
  title: string;
  client: string;
  category: string;
  year: string;
  role: string;
  aspect: string;
  summary: string;
  narrative: string;
  metrics: Array<{ label: string; value: string }>;
  palette: string;
}

export const STUDIO_PROJECTS: StudioProject[] = [
  {
    slug: "aether-01",
    index: "01",
    title: "Aether Instrument",
    client: "Aether Dynamics",
    category: "Spatial Telemetry",
    year: "2026",
    role: "Direction · Motion System",
    aspect: "16 / 10",
    summary: "Zero-latency instrumentation deck built on hairline grids and damped spatial choreography.",
    narrative:
      "We paired monochrome optical surfaces with container-scoped transition choreography so operators glide between fleet telemetry and fault inspection without losing spatial orientation.",
    metrics: [
      { label: "Frame Budget", value: "120Hz" },
      { label: "Bundle Weight", value: "0 deps" },
      { label: "WCAG Score", value: "AAA" },
    ],
    palette: "linear-gradient(135deg, rgba(56,189,248,0.34), rgba(15,23,42,0.72))",
  },
  {
    slug: "monolith-02",
    index: "02",
    title: "Monolith Foundry",
    client: "Monolith Type Press",
    category: "Editorial System",
    year: "2026",
    role: "Typography · Choreography",
    aspect: "4 / 3",
    summary: "Fluid optical serif specimen & gallery index with cursor-tracked archival plates.",
    narrative:
      "Designed as a living type monograph: variable optical sizing responds to viewport rhythm while staggered curtain wipes turn every case study into a tactile folio page.",
    metrics: [
      { label: "Optical Axes", value: "4 axes" },
      { label: "Specimens", value: "36 cuts" },
      { label: "Layout Shift", value: "0.00 CLS" },
    ],
    palette: "linear-gradient(135deg, rgba(167,139,250,0.34), rgba(15,23,42,0.72))",
  },
  {
    slug: "solaris-03",
    index: "03",
    title: "Solaris Exhibition",
    client: "Kunsthalle Zürich",
    category: "Kinetic Archive",
    year: "2025",
    role: "Exhibition · Interactive",
    aspect: "21 / 9",
    summary: "Horizontal scroll-scrubbed exhibition runway translating museum acoustics into web pacing.",
    narrative:
      "Each exhibition room shifts ambient chapter luminance while preserving strict legibility across dark cinema rooms and light print colophons.",
    metrics: [
      { label: "Exhibition Rooms", value: "08 rooms" },
      { label: "Scroll Tracking", value: "60fps" },
      { label: "Touch Fallback", value: "Snap" },
    ],
    palette: "linear-gradient(135deg, rgba(52,211,153,0.34), rgba(15,23,42,0.72))",
  },
  {
    slug: "forma-04",
    index: "04",
    title: "Forma Systems",
    client: "Forma Industrial",
    category: "Design Language",
    year: "2025",
    role: "Architecture · UI Kit",
    aspect: "16 / 9",
    summary: "Modular architectural showcase with unveiled curtain footers and tactile index overlays.",
    narrative:
      "A disciplined showcase combining exposed 1px structural rules, responsive container queries, and clean-room WAAPI choreography across desktop and mobile viewports.",
    metrics: [
      { label: "Primitives", value: "9 layers" },
      { label: "Contrast", value: "7.4:1" },
      { label: "Motion Safety", value: "100%" },
    ],
    palette: "linear-gradient(135deg, rgba(251,191,36,0.34), rgba(15,23,42,0.72))",
  },
];

export const STUDIO_MENU_LINKS: EditorialMenuLink[] = [
  {
    id: "home",
    index: "01",
    label: "Selected Work",
    caption: "Featured spatial & editorial commissions (2025–2026)",
    accent: STUDIO_PROJECTS[0].palette,
  },
  {
    id: "work:aether-01",
    index: "02",
    label: "Aether Instrument",
    caption: STUDIO_PROJECTS[0].summary,
    accent: STUDIO_PROJECTS[0].palette,
  },
  {
    id: "work:monolith-02",
    index: "03",
    label: "Monolith Foundry",
    caption: STUDIO_PROJECTS[1].summary,
    accent: STUDIO_PROJECTS[1].palette,
  },
  {
    id: "work:solaris-03",
    index: "04",
    label: "Solaris Exhibition",
    caption: STUDIO_PROJECTS[2].summary,
    accent: STUDIO_PROJECTS[2].palette,
  },
  {
    id: "archive",
    index: "05",
    label: "Index Archive",
    caption: "Complete chronological catalog of systems, films & prototypes",
    accent: STUDIO_PROJECTS[3].palette,
  },
];

export function formatStudioPath(route: StudioRoute): string {
  if (route.view === "work") return `studio/work/${route.slug}`;
  if (route.view === "archive") return "studio/archive";
  return "studio";
}

export function resolveStudioMenuRoute(linkId: string): { route: StudioRoute; label: string } {
  if (linkId === "archive") {
    return { route: { view: "archive" }, label: "INDEX ARCHIVE" };
  }
  if (linkId.startsWith("work:")) {
    const slug = linkId.slice(5);
    const project = STUDIO_PROJECTS.find((p) => p.slug === slug) ?? STUDIO_PROJECTS[0];
    return {
      route: { view: "work", slug: project.slug },
      label: `${project.index} // ${project.title.toUpperCase()}`,
    };
  }
  return { route: { view: "home" }, label: "KINETIK // SELECTED WORK" };
}

export const TOTAL_VAULT_ITEMS = vaultRelations.nodes.length;

export interface DummyTemplateProps {
  theme: ResolvedStyleTheme;
  slots: ResolvedLabSlots;
  workspaceIds: string[];
  telemetryIds: string[];
  patternIds: string[];
  motifIds: string[];
  telemetrySeed: number;
  trafficPulse: number;
  onSimulateTraffic: () => void;
  backdropOpacity: number;
  inspectSlots: boolean;
  epoch: number;
  reducedMotion: boolean;
  browserScrollRef: RefObject<HTMLDivElement | null>;
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
  deployStage: DeployStage;
  onDeploy: () => void;
  selectedCardIds: string[];
  onToggleSelectCard: (id: string) => void;
  onArchiveSelected: () => void;
  onClearSelection: () => void;
  undoMessage: string | null;
  onUndoArchive: () => void;
  onCommitArchive: () => void;
  onOpenCommand: () => void;
  onReplay: () => void;
}

export const LANDING_NAV = [
  { id: "platform", label: "Platform" },
  { id: "telemetry", label: "Telemetry" },
  { id: "capabilities", label: "Capabilities" },
  { id: "runtime", label: "Runtime" },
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
  { id: "platform", label: "Runs" },
  { id: "telemetry", label: "Telemetry" },
  { id: "capabilities", label: "Agents" },
  { id: "runtime", label: "Bench" },
  { id: "docs", label: "Console" },
];

export const WORKBENCH_METRICS: MetricItem[] = [
  { label: "Task Accuracy", value: 98.4, decimals: 1, suffix: "%" },
  { label: "Tokens / Sec", value: 148, suffix: "t/s" },
  { label: "Tool Calls", value: 24 },
];

export const WORKBENCH_CARDS: FeatureItem[] = [
  {
    id: "planner",
    tag: "AGENT-01 // ROUTING",
    title: "Architecture Planner",
    desc: "Audits repository graph, verifies registry parity, and synthesizes typed patch plans.",
    metric: "READY",
  },
  {
    id: "verifier",
    tag: "AGENT-02 // OBSERVABILITY",
    title: "Headless Verifier",
    desc: "Captures multi-viewport DOM telemetry and enforces zero console errors on every diff.",
    metric: "ACTIVE",
  },
  {
    id: "publisher",
    tag: "AGENT-03 // DESIGN OPS",
    title: "Registry Publisher",
    desc: "Validates shadcn manifests and triggers atomic static preview builds.",
    metric: "STANDBY",
  },
];

export const EDITORIAL_NAV = [
  { id: "platform", label: "Essays" },
  { id: "telemetry", label: "Metrics" },
  { id: "capabilities", label: "Dispatches" },
  { id: "runtime", label: "Specimens" },
  { id: "docs", label: "Colophon" },
];

export const EDITORIAL_METRICS: MetricItem[] = [
  { label: "Issue Index", value: 9, prefix: "NO. 0" },
  { label: "Specimens", value: TOTAL_VAULT_ITEMS },
  { label: "Read Time", value: 11, suffix: " min" },
];

export const EDITORIAL_ARTICLES: FeatureItem[] = [
  {
    id: "grid-honesty",
    tag: "ESSAY // DESIGN OPS",
    title: "On Structural Grid Honesty",
    desc: "Why exposed 1px hairlines, honest typography, and disciplined whitespace outlast decorative chrome.",
    metric: "11 MIN",
  },
  {
    id: "motion-grammar",
    tag: "ESSAY // ROUTING",
    title: "Physics as Editorial Punctuation",
    desc: "Treating spring damping, optical refraction, and scroll inertia as deliberate reading cues.",
    metric: "8 MIN",
  },
  {
    id: "zero-dep-craft",
    tag: "ESSAY // OBSERVABILITY",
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
  studio: [
    "KINETIK PRACTICE",
    "SPATIAL DIRECTION",
    "CURTAIN CHOREOGRAPHY",
    "ZERO DEPENDENCIES",
    "EXHIBITION 2026",
    "CONTRAST VERIFIED",
  ],
};

export function getDeployButtonLabel(stage: DeployStage): string {
  switch (stage) {
    case "building":
      return "Building...";
    case "validating":
      return "Validating...";
    case "live":
      return "Live ✓";
    default:
      return "Deploy";
  }
}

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

/* ============================================================================
   Modular Section #capabilities — Filterable Cards + Hard-State Sandbox
   ============================================================================ */
const FACET_FIELDS = [
  { key: "domain", label: "Domain", options: ["ROUTING", "DESIGN OPS", "OBSERVABILITY"] },
];

export function CapabilitiesHardStateSection({
  sectionTitle = "Core Capabilities",
  features,
  cardIds,
  motifIds,
  patternIds,
  selectedCardIds,
  onToggleSelectCard,
  onArchiveSelected,
  onClearSelection,
  undoMessage,
  onUndoArchive,
  onCommitArchive,
  theme,
  epoch,
  inspectSlots,
}: {
  sectionTitle?: string;
  features: FeatureItem[];
  cardIds: string[];
  motifIds: string[];
  patternIds: string[];
  selectedCardIds: string[];
  onToggleSelectCard: (id: string) => void;
  onArchiveSelected: () => void;
  onClearSelection: () => void;
  undoMessage: string | null;
  onUndoArchive: () => void;
  onCommitArchive: () => void;
  theme: ResolvedStyleTheme;
  epoch: number;
  inspectSlots: boolean;
}) {
  const [surfaceState, setSurfaceState] = useState<HardStateMode>("ready");
  const [activeFacets, setActiveFacets] = useState<ActiveFacet[]>([]);

  const hasFacetedFilter = patternIds.includes("faceted-filter-bar");
  const hasHardState = patternIds.includes("hard-state-surface");
  const hasActionDock = patternIds.includes("contextual-action-dock");
  const hasUndoBar = patternIds.includes("inline-undo-bar");

  const loaderMotifs = motifIds.filter(
    (id) =>
      id === "braille-spinner" ||
      id === "stepped-block-loader" ||
      id === "orbital-ring-loader"
  );

  const filteredFeatures = useMemo(() => {
    if (activeFacets.length === 0) return features;
    return features.filter((f) => {
      const hay = `${f.tag} ${f.title} ${f.desc}`.toUpperCase();
      return activeFacets.every((facet) => {
        const matches = hay.includes(facet.value.toUpperCase());
        return facet.operator === "is" ? matches : !matches;
      });
    });
  }, [features, activeFacets]);

  const cardsView = (
    <DummyFeatureGrid
      cardIds={cardIds}
      motifIds={motifIds}
      features={filteredFeatures.length > 0 ? filteredFeatures : features}
      selectedIds={selectedCardIds}
      onToggleSelect={onToggleSelectCard}
      theme={theme}
      epoch={epoch}
      inspectSlots={inspectSlots}
    />
  );

  return (
    <section
      id="capabilities"
      data-section-anchor="capabilities"
      className="dummy-section-anchor"
      style={{ display: "flex", flexDirection: "column", gap: 10 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontFamily: theme.fontHeading,
              fontSize: 18,
              fontWeight: 700,
              color: theme.ink,
            }}
          >
            {sectionTitle}
          </h2>
          <span
            style={{
              fontFamily: theme.fontMono,
              fontSize: 10,
              color: theme.inkMuted,
            }}
          >
            Click any card to select ({selectedCardIds.length} selected)
          </span>
        </div>

        {/* Segmented Hard-State Switcher */}
        <div
          role="group"
          aria-label="Preview state mode"
          style={{ display: "inline-flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}
        >
          <span style={{ fontFamily: theme.fontMono, fontSize: 9.5, color: theme.inkMuted, marginRight: 2 }}>
            STATE:
          </span>
          {(["ready", "loading", "empty", "error"] as HardStateMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              data-state-mode={mode}
              aria-pressed={surfaceState === mode}
              onClick={() => setSurfaceState(mode)}
              style={{
                appearance: "none",
                cursor: "pointer",
                padding: "3px 8px",
                borderRadius: theme.radius,
                border: `1px solid ${surfaceState === mode ? theme.accent : theme.borderStrong}`,
                background: surfaceState === mode ? theme.accent : theme.surface,
                color: surfaceState === mode ? theme.accentInk : theme.surfaceInk,
                fontFamily: theme.fontMono,
                fontSize: 9.5,
                fontWeight: 600,
                textTransform: "capitalize",
              }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {hasFacetedFilter && (
        <div data-testid="labs-faceted-filter">
          <FacetedFilterBar
            fields={FACET_FIELDS}
            initialFacets={activeFacets}
            onChange={setActiveFacets}
          />
        </div>
      )}

      {surfaceState === "loading" && loaderMotifs.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 14px",
            borderRadius: theme.radius,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          {loaderMotifs.map((id) => (
            <div key={id} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {renderMotifWidget(id, 0.9)}
              <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.surfaceMuted }}>
                {id}
              </span>
            </div>
          ))}
        </div>
      )}

      {hasHardState || surfaceState !== "ready" ? (
        <HardStateSurface
          mode={surfaceState}
          allowSwitch={false}
          onRetry={() => setSurfaceState("ready")}
        >
          {cardsView}
        </HardStateSurface>
      ) : (
        cardsView
      )}

      {(selectedCardIds.length > 0 || hasActionDock) && (
        <div data-testid="labs-contextual-dock">
          <ContextualActionDock
            selectedCount={Math.max(selectedCardIds.length, hasActionDock ? 2 : 0)}
            actions={[
              { id: "archive", label: "Archive", shortcut: "E" },
              { id: "promote", label: "Promote Edge", shortcut: "P" },
            ]}
            onAction={(actionId) => {
              if (actionId === "archive") onArchiveSelected();
            }}
            onClear={onClearSelection}
          />
        </div>
      )}

      {(undoMessage || hasUndoBar) && (
        <div data-testid="labs-undo-bar">
          <InlineUndoBar
            key={undoMessage ?? "inline-undo"}
            message={undoMessage ?? "Archived selected capability cards"}
            onUndo={onUndoArchive}
            onCommit={onCommitArchive}
          />
        </div>
      )}
    </section>
  );
}

/* ============================================================================
   Modular Section #runtime — Multi-Widget Interactive Lab Bench
   ============================================================================ */
const RUNTIME_PATTERN_IDS = new Set([
  "signature-ink-pad",
  "cascader-select",
  "resizable-split-pane",
  "inertia-scroll-frame",
  "chapter-theme-morph",
]);

export function RuntimeLabBenchSection({
  workspaceIds,
  patternIds,
  theme,
  epoch,
  inspectSlots,
}: {
  workspaceIds: string[];
  patternIds: string[];
  theme: ResolvedStyleTheme;
  epoch: number;
  inspectSlots: boolean;
}) {
  const benchPatterns = patternIds.filter((id) => RUNTIME_PATTERN_IDS.has(id));

  return (
    <section
      id="runtime"
      data-section-anchor="runtime"
      className="dummy-section-anchor"
      style={{
        background: theme.surface,
        border: `${theme.borderWidth} solid ${theme.border}`,
        borderRadius: theme.radius,
        boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          borderBottom: `1px solid ${theme.border}`,
          paddingBottom: 8,
        }}
      >
        <span style={{ fontFamily: theme.fontMono, fontSize: 10.5, fontWeight: 600, color: theme.accent, letterSpacing: "0.08em" }}>
          RUNTIME // INTERACTIVE LAB BENCH
        </span>
        <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.surfaceMuted }}>
          {workspaceIds.length + benchPatterns.length} ACTIVE MODULES
        </span>
      </div>

      <SlotInspectorWrap
        slot="interactive-stage"
        activeIds={workspaceIds}
        inspectSlots={inspectSlots}
      >
        {workspaceIds.length > 0 || benchPatterns.length > 0 ? (
          <div className="dummy-bench-grid">
            {workspaceIds.map((id) => (
              <div
                key={id}
                data-bench-widget={id}
                className="dummy-bench-cell"
                style={{
                  border: `1px solid ${theme.border}`,
                  borderRadius: theme.radius,
                  background: theme.elevated,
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
                    letterSpacing: "0.06em",
                  }}
                >
                  {id}
                </div>
                <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
                  {renderWorkspaceWidget(id, theme, epoch)}
                </div>
              </div>
            ))}
            {benchPatterns.map((pId) => (
              <div
                key={pId}
                data-bench-pattern={pId}
                className="dummy-bench-cell"
                style={{
                  border: `1px solid ${theme.border}`,
                  borderRadius: theme.radius,
                  background: theme.elevated,
                  padding: 12,
                }}
              >
                {renderPatternSandbox(pId)}
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: "16px 14px",
              border: `1px dashed ${theme.borderStrong}`,
              borderRadius: theme.radius,
              fontSize: 12,
              color: theme.surfaceMuted,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <span>
              Add tactile widgets (<code>coverflow-carousel</code>, <code>before-after-curtain</code>,{" "}
              <code>stacked-card-deck</code>, <code>detent-rotary-knob</code>) or patterns to test them side-by-side here.
            </span>
            <span style={{ fontFamily: theme.fontMono, fontSize: 10, color: theme.accent }}>
              {TOTAL_VAULT_ITEMS} PRIMITIVES READY
            </span>
          </div>
        )}
      </SlotInspectorWrap>
    </section>
  );
}

/* ============================================================================
   Modular Section #docs — Developer & AI Agent Console
   ============================================================================ */
const DOCS_PATTERN_IDS = new Set([
  "copyable-terminal",
  "file-tree-explorer",
  "scrollspy-rail",
]);

export function DevAiConsoleSection({
  aiConsoleIds,
  patternIds,
  theme,
  epoch,
  inspectSlots,
}: {
  aiConsoleIds: string[];
  patternIds: string[];
  theme: ResolvedStyleTheme;
  epoch: number;
  inspectSlots: boolean;
}) {
  const [promptRunCount, setPromptRunCount] = useState(0);
  const docsPatterns = patternIds.filter((id) => DOCS_PATTERN_IDS.has(id));

  return (
    <section
      id="docs"
      data-section-anchor="docs"
      className="dummy-section-anchor"
      style={{
        background: theme.surface,
        border: `${theme.borderWidth} solid ${theme.border}`,
        borderRadius: theme.radius,
        boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
          borderBottom: `1px solid ${theme.border}`,
          paddingBottom: 8,
        }}
      >
        <span style={{ fontFamily: theme.fontMono, fontSize: 10.5, fontWeight: 600, color: theme.accent, letterSpacing: "0.08em" }}>
          DOCS // DEVELOPER &amp; AI AGENT CONSOLE
        </span>
        <button
          type="button"
          onClick={() => setPromptRunCount((c) => c + 1)}
          style={{
            appearance: "none",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "4px 10px",
            borderRadius: theme.radius,
            border: `1px solid ${theme.borderStrong}`,
            background: theme.accent,
            color: theme.accentInk,
            fontFamily: theme.fontMono,
            fontSize: 10,
            fontWeight: 600,
          }}
        >
          <Play size={10} />
          <span>Run Demo Prompt{promptRunCount > 0 ? ` (#${promptRunCount})` : ""}</span>
        </button>
      </div>

      <SlotInspectorWrap
        slot="ai-console"
        activeIds={aiConsoleIds}
        inspectSlots={inspectSlots}
      >
        {aiConsoleIds.length > 0 || docsPatterns.length > 0 ? (
          <div className="dummy-bench-grid">
            {aiConsoleIds.map((id) => (
              <div
                key={`${id}-${promptRunCount}`}
                data-console-widget={id}
                className="dummy-bench-cell"
                style={{
                  border: `1px solid ${theme.border}`,
                  borderRadius: theme.radius,
                  background: theme.elevated,
                  padding: 12,
                }}
              >
                {renderWorkspaceWidget(id, theme, epoch + promptRunCount)}
              </div>
            ))}
            {docsPatterns.map((pId) => (
              <div
                key={pId}
                data-console-pattern={pId}
                className="dummy-bench-cell"
                style={{
                  border: `1px solid ${theme.border}`,
                  borderRadius: theme.radius,
                  background: theme.elevated,
                  padding: 12,
                }}
              >
                {renderPatternSandbox(pId)}
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              fontFamily: theme.fontMono,
              fontSize: 11,
              lineHeight: 1.7,
              padding: "12px 14px",
              borderRadius: theme.radius,
              background: theme.canvas,
              border: `1px solid ${theme.border}`,
              color: theme.inkMuted,
            }}
          >
            <div>
              <span style={{ color: theme.accent }}>$</span> npx shadcn@latest add Aidilzin/ui-vault/style-{theme.styleId}
            </div>
            <div style={{ color: theme.pairInk }}>
              ✓ Verified {TOTAL_VAULT_ITEMS} vault primitives · 0 global :root leaks ·{" "}
              {promptRunCount > 0 ? `Agent prompt run #${promptRunCount} completed in 180ms` : "Ready for AI prompt run"}
            </div>
          </div>
        )}
      </SlotInspectorWrap>
    </section>
  );
}
