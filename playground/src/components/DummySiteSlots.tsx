import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  ArrowRight,
  Compass,
  Cpu,
  Layers,
  LayoutGrid,
  List,
  Sparkles,
  Terminal,
} from "lucide-react";

// Cursor-reactive
import { MagneticButton } from "@vault/animations/cursor-reactive/magnetic-button";
import { BorderSpotlight } from "@vault/animations/cursor-reactive/border-spotlight";
import { StarBorder } from "@vault/animations/cursor-reactive/star-border";
import { CrosshairReticle } from "@vault/animations/cursor-reactive/crosshair-reticle";
import { BorderBeam } from "@vault/animations/cursor-reactive/border-beam";
import { KineticCardTrail } from "@vault/animations/cursor-reactive/kinetic-card-trail";
import { RotaryTypeDial } from "@vault/animations/cursor-reactive/rotary-type-dial";
import { TargetBracketCursor } from "@vault/animations/cursor-reactive/target-bracket-cursor";
import { ScratchRevealCard } from "@vault/animations/cursor-reactive/scratch-reveal-card";
import "@vault/animations/cursor-reactive/sibling-dim.css";

// Text-kinetic
import { ScrambleText } from "@vault/animations/text-kinetic/scramble-text";
import { SplitReveal } from "@vault/animations/text-kinetic/split-reveal";
import { VariableProximity } from "@vault/animations/text-kinetic/variable-proximity";
import { MarqueeHoverRow } from "@vault/animations/text-kinetic/marquee-hover-row";
import { ShinyText } from "@vault/animations/text-kinetic/shiny-text";
import { BlurText } from "@vault/animations/text-kinetic/blur-text";
import { TextRoll } from "@vault/animations/text-kinetic/text-roll";
import { SplitFlapClock } from "@vault/animations/text-kinetic/split-flap-clock";
import { TrueFocusFrame } from "@vault/animations/text-kinetic/true-focus-frame";
import { TextMorphSwap } from "@vault/animations/text-kinetic/text-morph-swap";
import { LineShadowHeading } from "@vault/animations/text-kinetic/line-shadow-heading";

// Layout-morph
import { FlipCard } from "@vault/animations/layout-morph/flip-card";
import { MakeWayGrid } from "@vault/animations/layout-morph/make-way-grid";
import { SpotlightTabs } from "@vault/animations/layout-morph/spotlight-tabs";
import { BlurFade } from "@vault/animations/layout-morph/blur-fade";
import { StackedCardDeck } from "@vault/animations/layout-morph/stacked-card-deck";
import { AccordionGallery } from "@vault/animations/layout-morph/accordion-gallery";
import { VelocityDismissDrawer } from "@vault/animations/layout-morph/velocity-dismiss-drawer";
import { BeforeAfterCurtain } from "@vault/animations/layout-morph/before-after-curtain";
import { ExpandableToolbar } from "@vault/animations/layout-morph/expandable-toolbar";
import { FolderPaperFan } from "@vault/animations/layout-morph/folder-paper-fan";

// Shader-canvas
import { PixelCard } from "@vault/animations/shader-canvas/pixel-card";

// Physics-optics
import { LiquidGlassSurface } from "@vault/animations/physics-optics/liquid-glass-filter";
import { SpringTiltCard } from "@vault/animations/physics-optics/spring-tilt-card";
import { GlareHover } from "@vault/animations/physics-optics/glare-hover";
import { ElasticSlider } from "@vault/animations/physics-optics/elastic-slider";
import { DockMagnify } from "@vault/animations/physics-optics/dock-magnify";
import { SvgTurbulenceHover } from "@vault/animations/physics-optics/svg-turbulence-hover";
import { AnimatedConnectorBeam } from "@vault/animations/physics-optics/animated-connector-beam";
import { HolographicFoilCard } from "@vault/animations/physics-optics/holographic-foil-card";
import { GooeyPillNav } from "@vault/animations/physics-optics/gooey-pill-nav";
import { PerspectiveBook } from "@vault/animations/physics-optics/perspective-book";
import { OpticalZoomLens } from "@vault/animations/physics-optics/optical-zoom-lens";
import { CoverflowCarousel } from "@vault/animations/physics-optics/coverflow-carousel";
import { FlutedGlassPanel } from "@vault/animations/physics-optics/fluted-glass-panel";

// Scroll-driven
import { ScrollProgressBar } from "@vault/animations/scroll-driven/scroll-progress-bar";
import { ElasticColumnScroll } from "@vault/animations/scroll-driven/elastic-column-scroll";
import { ProgressiveBlurEdge } from "@vault/animations/scroll-driven/progressive-blur-edge";
import { InfiniteMarquee } from "@vault/animations/scroll-driven/infinite-marquee";

// Micro-feedback
import { ClickSpark } from "@vault/animations/micro-feedback/click-spark";
import { CountUp } from "@vault/animations/micro-feedback/count-up";
import { HoldToConfirm } from "@vault/animations/micro-feedback/hold-to-confirm";
import { TactilePressBadge } from "@vault/animations/micro-feedback/tactile-press-badge";
import { KineticStatusPill } from "@vault/animations/micro-feedback/kinetic-status-pill";
import { TactilePushButton } from "@vault/animations/micro-feedback/tactile-push-button";
import { OdometerTicker } from "@vault/animations/micro-feedback/odometer-ticker";
import { SpringNumberFlow } from "@vault/animations/micro-feedback/spring-number-flow";
import { StackedToastDeck, type ToastItem } from "@vault/animations/micro-feedback/stacked-toast-deck";
import { MagneticCopySpell } from "@vault/animations/micro-feedback/magnetic-copy-spell";
import { SlideToCommit } from "@vault/animations/micro-feedback/slide-to-commit";
import { LiquidFillButton } from "@vault/animations/micro-feedback/liquid-fill-button";
import { PullCordSwitch } from "@vault/animations/micro-feedback/pull-cord-switch";
import { DetentRotaryKnob } from "@vault/animations/micro-feedback/detent-rotary-knob";

// Page-flow
import { SharedElementMorph } from "@vault/animations/page-flow/shared-element-morph";
import { CursorMediaList } from "@vault/animations/page-flow/cursor-media-list";
import { HorizontalScrollTrack } from "@vault/animations/page-flow/horizontal-scroll-track";
import { CurtainStackSections } from "@vault/animations/page-flow/curtain-stack-sections";
import { ClipRevealMedia } from "@vault/animations/page-flow/clip-reveal-media";

// AI-agentic
import { StreamingTokenText } from "@vault/animations/ai-agentic/streaming-token-text";
import { ReasoningTrace } from "@vault/animations/ai-agentic/reasoning-trace";
import { ToolCallStep } from "@vault/animations/ai-agentic/tool-call-step";
import { AgentApprovalCard } from "@vault/animations/ai-agentic/agent-approval-card";
import { InlineCodeDiff } from "@vault/animations/ai-agentic/inline-code-diff";
import { SlashPromptComposer } from "@vault/animations/ai-agentic/slash-prompt-composer";
import { ChainOfThoughtRail } from "@vault/animations/ai-agentic/chain-of-thought-rail";
import { VoiceWaveformBars } from "@vault/animations/ai-agentic/voice-waveform-bars";

// Patterns & Motifs for Composed Chrome & Shell Overlays
import { CommandPalette } from "@vault/patterns/command-palette/command-palette";
import { ShortcutCheatSheet } from "@vault/patterns/shortcut-cheat-sheet/shortcut-cheat-sheet";
import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";

import type { ResolvedStyleTheme } from "../lib/style-theme";
import { getComposeRole, SLOT_INSPECTOR_NAME, type SlotId } from "../lib/lab-slots";
import { animationDemoRegistry } from "../demos";

export interface FeatureItem {
  id: string;
  tag: string;
  title: string;
  desc: string;
  metric: string;
}

export interface MetricItem {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}

/* ============================================================================
   Slot Inspector Wrapper
   ============================================================================ */
export function SlotInspectorWrap({
  slot,
  activeIds,
  inspectSlots,
  conflictHint,
  children,
  className,
  style,
}: {
  slot: SlotId;
  activeIds: string[];
  inspectSlots: boolean;
  conflictHint?: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  if (!inspectSlots || activeIds.length === 0) {
    return className || style ? (
      <div className={className} style={style}>
        {children}
      </div>
    ) : (
      <>{children}</>
    );
  }

  const label =
    activeIds.length > 1
      ? `${SLOT_INSPECTOR_NAME[slot]} · ${activeIds.length} STACKED: ${activeIds.join(" → ")}`
      : `SLOT: ${SLOT_INSPECTOR_NAME[slot]} · ${activeIds[0]}`;

  return (
    <div
      className={`slot-inspector-box ${className ?? ""}`}
      data-slot={slot}
      data-composed-stack={activeIds.join(",")}
      style={style}
    >
      <span className="slot-inspector-tag" aria-hidden="true">
        {label}
        {conflictHint ? ` (${conflictHint})` : ""}
      </span>
      {children}
    </div>
  );
}

/* ============================================================================
   1. Navbar Slot (`nav`)
   ============================================================================ */
export function DummyNavSlot({
  navIds,
  links,
  activeLink: controlledActiveLink,
  onNavigate,
  theme,
  inspectSlots,
}: {
  navIds: string[];
  links: Array<{ id: string; label: string }>;
  activeLink?: string;
  onNavigate?: (linkId: string) => void;
  theme: ResolvedStyleTheme;
  inspectSlots: boolean;
}) {
  const [internalLink, setInternalLink] = useState(links[0]?.id ?? "platform");
  const activeLink = controlledActiveLink ?? internalLink;

  const handleSelect = (id: string) => {
    setInternalLink(id);
    onNavigate?.(id);
  };

  const hasSpotlight = navIds.includes("spotlight-tabs");
  const hasGooey = navIds.includes("gooey-pill-nav");
  const hasExpandable = navIds.includes("expandable-toolbar");
  const hasStatus = navIds.includes("kinetic-status-pill");

  const navContent = hasSpotlight ? (
    <SpotlightTabs
      tabs={links.map((l) => ({ id: l.id, label: l.label }))}
      defaultTabId={activeLink}
      accentBg={theme.accent}
      accentBorder={theme.accent}
      activeColor={theme.accentInk}
      inactiveColor={theme.surfaceMuted}
      trackBg={theme.elevated}
      trackBorder={theme.border}
      onChange={handleSelect}
    />
  ) : hasExpandable ? (
    <ExpandableToolbar
      accentColor={theme.accent}
      items={links.slice(0, 4).map((l) => ({
        id: l.id,
        label: l.label,
        detail: `${l.label} section synced with ${theme.styleId}.`,
      }))}
    />
  ) : hasGooey ? (
    <GooeyPillNav
      items={links.slice(0, 4)}
      onChange={handleSelect}
    />
  ) : (
    <div className="dummy-nav-links">
      {links.map((link) => (
        <button
          key={link.id}
          type="button"
          className="dummy-nav-link"
          data-active={activeLink === link.id}
          onClick={() => handleSelect(link.id)}
          style={{
            color: activeLink === link.id ? theme.accentText : theme.surfaceMuted,
            fontFamily: theme.fontMono,
          }}
        >
          {link.label}
        </button>
      ))}
    </div>
  );

  const inlineNavIds = navIds.filter((id) => id !== "dock-magnify");

  return (
    <SlotInspectorWrap
      slot="nav"
      activeIds={inlineNavIds}
      inspectSlots={inspectSlots}
      style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}
    >
      {navContent}
      {hasStatus && <KineticStatusPill />}
    </SlotInspectorWrap>
  );
}

export function DummyFloatingDock({
  active,
  inspectSlots,
}: {
  active: boolean;
  inspectSlots: boolean;
}) {
  if (!active) return null;
  return (
    <div className="dummy-floating-dock-wrap">
      <SlotInspectorWrap
        slot="nav"
        activeIds={["dock-magnify"]}
        inspectSlots={inspectSlots}
      >
        <DockMagnify
          items={[
            { id: "explore", label: "Explore", icon: <Compass size={16} /> },
            { id: "systems", label: "Systems", icon: <Layers size={16} /> },
            { id: "motion", label: "Motion", icon: <Sparkles size={16} /> },
            { id: "compute", label: "Compute", icon: <Cpu size={16} /> },
            { id: "cli", label: "CLI", icon: <Terminal size={16} /> },
          ]}
        />
      </SlotInspectorWrap>
    </div>
  );
}

/* ============================================================================
   2. Hero Title & Secondary Text Slot (`hero-title`)
   ============================================================================ */
export function renderKineticText(
  animId: string | null,
  text: string,
  theme: ResolvedStyleTheme,
  epoch: number
): ReactNode {
  if (!animId) return text;
  switch (animId) {
    case "scramble-text":
      return (
        <ScrambleText
          key={`scr-${epoch}-${text}`}
          text={text}
          trigger="mount"
          durationMs={460}
        />
      );
    case "split-reveal":
      return (
        <SplitReveal
          key={`spl-${epoch}-${text}`}
          text={text}
          mode="words"
          staggerMs={55}
          durationMs={440}
        />
      );
    case "variable-proximity":
      return (
        <VariableProximity
          key={`vp-${epoch}`}
          text={text}
          minWeight={300}
          maxWeight={900}
          radius={140}
        />
      );
    case "shiny-text":
      return (
        <ShinyText
          key={`sh-${epoch}`}
          text={text}
          baseColor={theme.ink}
          shineColor={theme.accent}
          speedSec={3}
        />
      );
    case "blur-text":
      return (
        <BlurText
          key={`bt-${epoch}-${text}`}
          text={text}
          staggerMs={48}
          durationMs={420}
        />
      );
    case "text-roll":
      return <TextRoll key={`tr-${epoch}-${text}`} text={text} />;
    case "split-flap-clock":
      return <SplitFlapClock key={`sfc-${epoch}`} />;
    case "true-focus-frame":
      return (
        <TrueFocusFrame
          key={`tff-${epoch}-${text}`}
          sentence={text}
          borderColor={theme.accent}
        />
      );
    case "text-morph-swap":
      return (
        <TextMorphSwap
          key={`tms-${epoch}`}
          phrases={[text, "Deterministic Craft", "Zero-Dep Motion"]}
        />
      );
    case "line-shadow-heading":
      return (
        <LineShadowHeading
          key={`lsh-${epoch}-${text}`}
          text={text}
          shadowColor={theme.accent}
        />
      );
    default:
      return text;
  }
}

export function ComposedHeroTitle({
  titleIds,
  text,
  theme,
  epoch,
  inspectSlots,
  className = "dummy-hero-h1",
  style,
  dataCursor,
}: {
  titleIds: string[];
  text: string;
  theme: ResolvedStyleTheme;
  epoch: number;
  inspectSlots: boolean;
  className?: string;
  style?: CSSProperties;
  dataCursor?: string;
}) {
  const headlineIds = titleIds.filter((id) => id !== "split-flap-clock");
  const entrances = headlineIds.filter((id) => getComposeRole(id) === "entrance");
  const textFxs = headlineIds.filter((id) => getComposeRole(id) === "text-fx");

  const activeEntrance = entrances[0] ?? null;
  const activeTextFx = textFxs[0] ?? null;
  const appliedChain = [activeEntrance, activeTextFx].filter(Boolean) as string[];
  const conflictParts: string[] = [];
  if (entrances.length > 1) conflictParts.push(`using ${entrances[0]} over ${entrances.slice(1).join(", ")}`);
  if (textFxs.length > 1) conflictParts.push(`using ${textFxs[0]} over ${textFxs.slice(1).join(", ")}`);

  // Text-fx operates on the raw string; entrance wraps it via BlurFade when combined
  let rendered: ReactNode = activeTextFx
    ? renderKineticText(activeTextFx, text, theme, epoch)
    : activeEntrance
      ? renderKineticText(activeEntrance, text, theme, epoch)
      : text;

  if (activeEntrance && activeTextFx) {
    rendered = (
      <BlurFade key={`ht-ent-${epoch}-${activeEntrance}`} durationMs={420}>
        {rendered}
      </BlurFade>
    );
  }

  return (
    <SlotInspectorWrap
      slot="hero-title"
      activeIds={appliedChain}
      inspectSlots={inspectSlots}
      conflictHint={conflictParts.length > 0 ? conflictParts.join("; ") : undefined}
    >
      <h1
        className={className}
        data-profile={theme.profile}
        data-cursor={dataCursor}
        data-composed-stack={appliedChain.join(",")}
        style={{ fontFamily: theme.fontHeading, color: theme.ink, ...style }}
      >
        {rendered}
      </h1>
    </SlotInspectorWrap>
  );
}

/* ============================================================================
   3. Hero CTA Slot (`hero-cta`) — Composable Outer-to-Inner Pipeline
   transform (magnetic-button) -> surface-optic (liquid-fill / tactile-push) -> text-fx (shiny-text) -> click-fx (click-spark)
   ============================================================================ */
export function DummyHeroCta({
  ctaIds,
  titleIds = [],
  primaryLabel,
  secondaryLabel,
  theme,
  inspectSlots,
  onAction,
  onSecondaryAction,
}: {
  ctaIds: string[];
  titleIds?: string[];
  primaryLabel: string;
  secondaryLabel: string;
  theme: ResolvedStyleTheme;
  inspectSlots: boolean;
  onAction: () => void;
  onSecondaryAction?: () => void;
}) {
  const hasMagnetic = ctaIds.includes("magnetic-button");
  const hasTactilePush = ctaIds.includes("tactile-push-button");
  const hasLiquidFill = ctaIds.includes("liquid-fill-button");
  const hasCopySpell = ctaIds.includes("magnetic-copy-spell");
  const hasHoldConfirm = ctaIds.includes("hold-to-confirm");
  const hasSlideCommit = ctaIds.includes("slide-to-commit");
  const hasPullCord = ctaIds.includes("pull-cord-switch");
  const hasPressBadge = ctaIds.includes("tactile-press-badge");
  const hasClickSpark = ctaIds.includes("click-spark");
  const hasShinyText = titleIds.includes("shiny-text");

  const primaryBtnStyle: CSSProperties = {
    appearance: "none",
    cursor: "pointer",
    padding: "10px 18px",
    borderRadius: theme.radius,
    border: `${theme.borderWidth} solid ${theme.borderStrong}`,
    background: theme.accent,
    color: theme.accentInk,
    boxShadow:
      theme.profile === "brutalist" ? "4px 4px 0 #000000" : undefined,
    fontFamily: theme.fontMono,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.04em",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
  };

  const secondaryBtnStyle: CSSProperties = {
    appearance: "none",
    cursor: "pointer",
    padding: "10px 16px",
    borderRadius: theme.radius,
    border: `${theme.borderWidth} solid ${theme.borderStrong}`,
    background: theme.surface,
    color: theme.surfaceInk,
    fontFamily: theme.fontMono,
    fontSize: 12,
    fontWeight: 500,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  };

  const labelNode = hasShinyText ? (
    <ShinyText
      text={primaryLabel}
      baseColor={theme.accentInk}
      shineColor="#ffffff"
      speedSec={2.6}
    />
  ) : (
    <span>{primaryLabel}</span>
  );

  // Outer-to-inner composed primary CTA chain
  const composedChain: string[] = [];
  let primaryControl: ReactNode;

  if (hasTactilePush) {
    composedChain.push("tactile-push-button");
    primaryControl = (
      <TactilePushButton
        label={primaryLabel}
        faceColor={theme.accent}
        lipColor={theme.borderStrong}
        inkColor={theme.accentInk}
        onClick={onAction}
      />
    );
  } else if (hasLiquidFill) {
    composedChain.push("liquid-fill-button");
    primaryControl = (
      <LiquidFillButton onClick={onAction}>{primaryLabel}</LiquidFillButton>
    );
  } else {
    primaryControl = (
      <button type="button" style={primaryBtnStyle} onClick={onAction}>
        {labelNode}
        <ArrowRight size={13} />
      </button>
    );
  }

  if (hasShinyText) composedChain.push("shiny-text");

  if (hasMagnetic) {
    composedChain.unshift("magnetic-button");
    primaryControl = (
      <MagneticButton
        strength={0.34}
        style={
          hasTactilePush || hasLiquidFill
            ? { background: "transparent", border: "none", padding: 0 }
            : primaryBtnStyle
        }
        onClick={hasTactilePush || hasLiquidFill ? undefined : onAction}
      >
        {hasTactilePush || hasLiquidFill ? (
          primaryControl
        ) : (
          <>
            {labelNode}
            <ArrowRight size={13} />
          </>
        )}
      </MagneticButton>
    );
  }

  if (hasClickSpark) {
    composedChain.push("click-spark");
    primaryControl = (
      <ClickSpark sparkColor={theme.accent} sparkCount={10} style={{ display: "inline-block" }}>
        {primaryControl}
      </ClickSpark>
    );
  }

  const secondaryClick = onSecondaryAction ?? onAction;

  const row = (
    <div className="dummy-cta-row" data-composed-stack={composedChain.join(",")}>
      {primaryControl}
      {hasCopySpell ? (
        <MagneticCopySpell />
      ) : (
        <button type="button" style={secondaryBtnStyle} onClick={secondaryClick}>
          <span>{secondaryLabel}</span>
        </button>
      )}
      {hasHoldConfirm && (
        <HoldToConfirm
          label="Hold to Deploy"
          confirmedLabel="Live ✓"
          accentColor={theme.accent}
          onConfirm={onAction}
        />
      )}
      {hasSlideCommit && (
        <SlideToCommit
          label="Slide to Deploy"
          committedLabel="Deployed ✓"
          accentColor={theme.accent}
          onCommit={onAction}
        />
      )}
      {hasPullCord && <PullCordSwitch />}
      {hasPressBadge && (
        <TactilePressBadge
          label="Endorse"
          initialCount={142}
          accentColor={theme.accent}
        />
      )}
    </div>
  );

  return (
    <SlotInspectorWrap
      slot="hero-cta"
      activeIds={composedChain.length > 0 ? composedChain : ctaIds}
      inspectSlots={inspectSlots}
    >
      {row}
    </SlotInspectorWrap>
  );
}

/* ============================================================================
   4. Live Metrics Telemetry Bar (`metrics`)
   ============================================================================ */
export function DummyMetricsBar({
  metricIds,
  items,
  theme,
  epoch,
  inspectSlots,
  trafficPulse = 0,
  onSimulateTraffic,
}: {
  metricIds: string[];
  items: MetricItem[];
  theme: ResolvedStyleTheme;
  epoch: number;
  inspectSlots: boolean;
  trafficPulse?: number;
  onSimulateTraffic?: () => void;
}) {
  const [localPulse, setLocalPulse] = useState(0);
  const pulseCount = trafficPulse + localPulse;
  const hasCountUp = metricIds.includes("count-up");
  const hasOdometer = metricIds.includes("odometer-ticker");
  const hasSpringFlow = metricIds.includes("spring-number-flow");

  const delta = pulseCount * 17;
  const handleSimulate = () => {
    setLocalPulse((c) => c + 1);
    onSimulateTraffic?.();
  };

  return (
    <SlotInspectorWrap slot="metrics" activeIds={metricIds} inspectSlots={inspectSlots}>
      <div
        className="dummy-metrics-bar"
        style={{
          background: theme.profile === "swiss" ? "transparent" : theme.surface,
          borderTop: `${theme.borderWidth} solid ${theme.border}`,
          borderBottom: `${theme.borderWidth} solid ${theme.border}`,
          borderLeft: theme.profile === "swiss" ? "none" : `${theme.borderWidth} solid ${theme.border}`,
          borderRight: theme.profile === "swiss" ? "none" : `${theme.borderWidth} solid ${theme.border}`,
          borderRadius: theme.radius,
          boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
        }}
      >
        <div className="dummy-metrics-grid">
          {items.map((m, idx) => {
            const liveVal =
              m.decimals && m.decimals > 0
                ? Number((m.value + (pulseCount % 3) * 0.01).toFixed(m.decimals))
                : m.value + (idx === 2 ? delta : pulseCount * 3);

            return (
              <div
                key={m.label}
                className="dummy-metric-cell"
                style={{
                  borderColor: theme.border,
                }}
              >
                <span
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: theme.surfaceMuted,
                  }}
                >
                  {m.label}
                </span>
                <div
                  style={{
                    fontFamily: theme.fontHeading,
                    fontSize: 22,
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    color: idx === 0 ? theme.accentText : theme.surfaceInk,
                    marginTop: 2,
                  }}
                >
                  {hasOdometer && idx === 2 ? (
                    <OdometerTicker value={Math.round(liveVal)} padLength={4} />
                  ) : hasCountUp ? (
                    <CountUp
                      key={`cu-${epoch}-${pulseCount}-${idx}`}
                      from={0}
                      to={liveVal}
                      decimals={m.decimals ?? 0}
                      prefix={m.prefix ?? ""}
                      suffix={m.suffix ?? ""}
                    />
                  ) : (
                    `${m.prefix ?? ""}${liveVal.toLocaleString()}${m.suffix ?? ""}`
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="dummy-metrics-actions">
          {hasSpringFlow && (
            <div style={{ transform: "scale(0.88)", transformOrigin: "right center" }}>
              <SpringNumberFlow key={`snf-${pulseCount}`} />
            </div>
          )}
          <button
            type="button"
            onClick={handleSimulate}
            style={{
              appearance: "none",
              cursor: "pointer",
              padding: "5px 10px",
              borderRadius: theme.radius,
              border: `1px solid ${theme.borderStrong}`,
              background: theme.canvas,
              color: theme.ink,
              fontFamily: theme.fontMono,
              fontSize: 10,
              whiteSpace: "nowrap",
            }}
          >
            Simulate Traffic
          </button>
        </div>
      </div>
    </SlotInspectorWrap>
  );
}

/* ============================================================================
   5. Feature Cards Grid (`feature-cards`) — Deterministic Nesting Order
   Outer: BlurFade -> FlipCard -> SpringTiltCard -> HolographicFoilCard
   Inner: LiquidGlassSurface -> BorderSpotlight / BorderBeam / StarBorder / GlareHover / PixelCard / CrosshairReticle / SvgTurbulenceHover
   ============================================================================ */
export function DummyFeatureGrid({
  cardIds,
  motifIds = [],
  features,
  selectedIds = [],
  onToggleSelect,
  theme,
  epoch,
  inspectSlots,
}: {
  cardIds: string[];
  motifIds?: string[];
  features: FeatureItem[];
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  theme: ResolvedStyleTheme;
  epoch: number;
  inspectSlots: boolean;
}) {
  const [flipMode, setFlipMode] = useState<"grid" | "list">("grid");
  const hasSiblingDim = cardIds.includes("sibling-dim");
  const hasFlip = cardIds.includes("flip-card");
  const hasMakeWay = cardIds.includes("make-way-grid");
  const hasHudBrackets = motifIds.includes("hud-corner-brackets");

  const decorativeCardIds = cardIds.filter(
    (id) => id !== "folder-paper-fan" && id !== "scratch-reveal-card"
  );
  const composedStackIds = [
    ...(decorativeCardIds.includes("blur-fade") ? ["blur-fade"] : []),
    ...(decorativeCardIds.includes("flip-card") ? ["flip-card"] : []),
    ...(decorativeCardIds.includes("spring-tilt-card") ? ["spring-tilt-card"] : []),
    ...(decorativeCardIds.includes("holographic-foil-card") ? ["holographic-foil-card"] : []),
    ...(decorativeCardIds.includes("liquid-glass-filter") ? ["liquid-glass-filter"] : []),
    ...(decorativeCardIds.includes("fluted-glass-panel") ? ["fluted-glass-panel"] : []),
    ...(decorativeCardIds.includes("border-spotlight") ? ["border-spotlight"] : []),
    ...(decorativeCardIds.includes("border-beam") ? ["border-beam"] : []),
    ...(decorativeCardIds.includes("star-border") ? ["star-border"] : []),
    ...(decorativeCardIds.includes("glare-hover") ? ["glare-hover"] : []),
    ...(decorativeCardIds.includes("pixel-card") ? ["pixel-card"] : []),
    ...(decorativeCardIds.includes("crosshair-reticle") ? ["crosshair-reticle"] : []),
    ...(decorativeCardIds.includes("svg-turbulence-hover") ? ["svg-turbulence-hover"] : []),
    ...(hasHudBrackets ? ["hud-corner-brackets"] : []),
    ...(hasSiblingDim ? ["sibling-dim"] : []),
  ];

  if (hasMakeWay && decorativeCardIds.length === 1) {
    return (
      <SlotInspectorWrap slot="feature-cards" activeIds={decorativeCardIds} inspectSlots={inspectSlots}>
        <MakeWayGrid
          items={features.map((f) => ({
            id: f.id,
            title: `${f.tag} · ${f.title}`,
            detail: f.desc,
          }))}
        />
      </SlotInspectorWrap>
    );
  }

  const wrapFeatureCard = (cardInner: ReactNode, feat: FeatureItem, idx: number): ReactNode => {
    let node: ReactNode = cardInner;

    if (hasHudBrackets) {
      node = (
        <HudCornerBrackets size={10} label={feat.tag.slice(0, 12)}>
          {node}
        </HudCornerBrackets>
      );
    }

    // INNER LAYER: surface-optic wrappers
    if (decorativeCardIds.includes("svg-turbulence-hover")) {
      node = (
        <SvgTurbulenceHover key={`turb-${epoch}`} maxScale={16}>
          {node}
        </SvgTurbulenceHover>
      );
    }
    if (decorativeCardIds.includes("crosshair-reticle")) {
      node = (
        <CrosshairReticle color={theme.accent} style={{ height: "100%" }}>
          {node}
        </CrosshairReticle>
      );
    }
    if (decorativeCardIds.includes("pixel-card")) {
      node = (
        <PixelCard
          key={`px-${epoch}`}
          colors={[theme.accent, theme.accentAlt, theme.surfaceMuted]}
          style={{ height: "100%" }}
        >
          {node}
        </PixelCard>
      );
    }
    if (decorativeCardIds.includes("glare-hover")) {
      node = (
        <GlareHover
          key={`gl-${epoch}`}
          width="100%"
          height="100%"
          background={theme.surface}
          borderColor={theme.border}
          borderRadius={theme.radius}
          glareColor={theme.accent}
          glareOpacity={0.4}
          rimGlint
        >
          {node}
        </GlareHover>
      );
    }
    if (decorativeCardIds.includes("star-border")) {
      node = (
        <StarBorder color={theme.accent} speedSec={4.5} style={{ height: "100%" }}>
          {node}
        </StarBorder>
      );
    }
    if (decorativeCardIds.includes("border-beam")) {
      node = (
        <BorderBeam
          colorFrom={theme.accent}
          colorTo={theme.accentAlt}
          durationSec={4.5}
          style={{ height: "100%" }}
        >
          {node}
        </BorderBeam>
      );
    }
    if (decorativeCardIds.includes("border-spotlight")) {
      node = (
        <BorderSpotlight
          spotlightColor={theme.accent}
          radius={190}
          style={{
            height: "100%",
            borderRadius: theme.radius,
          }}
        >
          {node}
        </BorderSpotlight>
      );
    }
    if (decorativeCardIds.includes("fluted-glass-panel")) {
      node = <FlutedGlassPanel>{node}</FlutedGlassPanel>;
    }
    if (decorativeCardIds.includes("liquid-glass-filter")) {
      node = (
        <LiquidGlassSurface
          blurPx={14}
          displacementScale={10}
          style={{ height: "100%", borderRadius: theme.radius }}
        >
          {node}
        </LiquidGlassSurface>
      );
    }

    // OUTER LAYER: transform & entrance wrappers (isolated wrapper nodes prevent CSS transform collision)
    if (decorativeCardIds.includes("holographic-foil-card")) {
      node = (
        <HolographicFoilCard style={{ height: "100%", padding: 0 }}>
          {node}
        </HolographicFoilCard>
      );
    }
    if (decorativeCardIds.includes("spring-tilt-card")) {
      node = (
        <SpringTiltCard
          key={`tilt-${epoch}`}
          maxTiltDeg={9}
          perspectivePx={760}
          style={{ height: "100%" }}
        >
          {node}
        </SpringTiltCard>
      );
    }
    if (hasFlip) {
      node = (
        <FlipCard
          key={`flip-${feat.id}`}
          layoutKey={flipMode}
          durationMs={260}
          style={{ height: "100%" }}
        >
          {node}
        </FlipCard>
      );
    }
    if (decorativeCardIds.includes("blur-fade")) {
      node = (
        <BlurFade
          key={`bf-${epoch}-${idx}`}
          delayMs={idx * 90}
          durationMs={420}
          style={{ height: "100%" }}
        >
          {node}
        </BlurFade>
      );
    }

    return (
      <div
        key={feat.id}
        data-composed-stack={composedStackIds.join(",")}
        className={`dummy-feature-slot ${
          theme.profile === "modern-bento" && idx === 0 ? "dummy-bento-lead" : ""
        }`}
      >
        {node}
      </div>
    );
  };

  return (
    <SlotInspectorWrap slot="feature-cards" activeIds={composedStackIds} inspectSlots={inspectSlots}>
      {hasFlip && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
          <button
            type="button"
            onClick={() => setFlipMode((m) => (m === "grid" ? "list" : "grid"))}
            style={{
              appearance: "none",
              cursor: "pointer",
              padding: "4px 9px",
              borderRadius: theme.radius,
              border: `1px solid ${theme.borderStrong}`,
              background: theme.surface,
              color: theme.surfaceInk,
              fontFamily: theme.fontMono,
              fontSize: 10,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            {flipMode === "grid" ? <List size={11} /> : <LayoutGrid size={11} />}
            <span>FLIP Layout: {flipMode === "grid" ? "Rows" : "Grid"}</span>
          </button>
        </div>
      )}

      <div
        className={`dummy-features-grid ${hasSiblingDim ? "sibling-dim-group" : ""}`}
        data-flip-mode={flipMode}
        data-profile={theme.profile}
      >
        {features.map((feat, idx) => {
          const isSelected = selectedIds.includes(feat.id);
          const baseCard = (
            <article
              className="dummy-feature-card"
              data-profile={theme.profile}
              data-selected={isSelected}
              onClick={onToggleSelect ? () => onToggleSelect(feat.id) : undefined}
              style={{
                height: "100%",
                cursor: onToggleSelect ? "pointer" : undefined,
                background:
                  theme.profile === "swiss"
                    ? "transparent"
                    : theme.surface,
                color: theme.surfaceInk,
                border:
                  isSelected
                    ? `${theme.borderWidth} solid ${theme.accent}`
                    : theme.profile === "swiss"
                      ? "none"
                      : `${theme.borderWidth} solid ${theme.border}`,
                borderRadius: theme.radius,
                boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
                backdropFilter: theme.blur ? `blur(${theme.blur})` : undefined,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: theme.accentText,
                    fontWeight: 600,
                  }}
                >
                  {isSelected ? `✓ ${feat.tag}` : feat.tag}
                </span>
                <span
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: 10,
                    color: theme.surfaceMuted,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {feat.metric}
                </span>
              </div>

              <h3
                style={{
                  margin: "0 0 6px",
                  fontFamily: theme.fontHeading,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: theme.profile === "swiss" ? "-0.03em" : "-0.015em",
                  color: theme.surfaceInk,
                }}
              >
                {feat.title}
              </h3>

              <p
                style={{
                  margin: 0,
                  fontSize: 12.5,
                  lineHeight: 1.5,
                  color: theme.surfaceMuted,
                }}
              >
                {feat.desc}
              </p>
            </article>
          );

          return wrapFeatureCard(baseCard, feat, idx);
        })}
      </div>
    </SlotInspectorWrap>
  );
}

/* ============================================================================
   6. Scroll-FX Hooks & Wrappers (Strictly Bound to browserScrollRef.scrollTop)
   ============================================================================ */
export function DummyScrollProgress({
  scrollFxIds,
  scrollRef,
  theme,
}: {
  scrollFxIds: string[];
  scrollRef: RefObject<HTMLDivElement | null>;
  theme: ResolvedStyleTheme;
}) {
  if (!scrollFxIds.includes("scroll-progress-bar")) return null;
  return (
    <div style={{ position: "sticky", top: 48, zIndex: 18 }}>
      <ScrollProgressBar
        containerRef={scrollRef}
        color={theme.accent}
        height={3}
      />
    </div>
  );
}

export function DummyScrollFxSection({
  scrollFxIds,
  scrollRef,
  theme,
  reducedMotion,
  inspectSlots,
  children,
}: {
  scrollFxIds: string[];
  scrollRef: RefObject<HTMLDivElement | null>;
  theme: ResolvedStyleTheme;
  reducedMotion: boolean;
  inspectSlots: boolean;
  children: ReactNode;
}) {
  const hasVelocitySkew = scrollFxIds.includes("velocity-skew");
  const hasTracingBeam = scrollFxIds.includes("tracing-scroll-beam");
  const hasStickyScale = scrollFxIds.includes("scroll-sticky-scale");
  const hasProgressiveBlur = scrollFxIds.includes("progressive-blur-edge");

  const skewElRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.15);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    if (reducedMotion) {
      setScrollProgress(1);
      if (skewElRef.current) skewElRef.current.style.transform = "none";
      return;
    }

    let lastTop = scroller.scrollTop;
    let currentSkew = 0;
    let targetSkew = 0;
    let rafId = 0;

    const onScroll = () => {
      const top = scroller.scrollTop;
      const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      if (hasTracingBeam || hasStickyScale) {
        setScrollProgress(Math.max(0.05, Math.min(1, top / max)));
      }
      if (hasVelocitySkew) {
        const delta = top - lastTop;
        lastTop = top;
        targetSkew = Math.max(-5, Math.min(5, delta * 0.08));
      }
    };

    const tick = () => {
      if (hasVelocitySkew && skewElRef.current) {
        currentSkew += (targetSkew - currentSkew) * 0.14;
        targetSkew *= 0.84;
        if (Math.abs(currentSkew) < 0.01) currentSkew = 0;
        skewElRef.current.style.transform =
          currentSkew === 0 ? "none" : `skewY(${currentSkew.toFixed(3)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    if (hasVelocitySkew) {
      rafId = requestAnimationFrame(tick);
    }
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [scrollRef, hasVelocitySkew, hasTracingBeam, hasStickyScale, reducedMotion]);

  const stickyScale =
    hasStickyScale && !reducedMotion
      ? 0.94 + scrollProgress * 0.06
      : 1;

  let content: ReactNode = (
    <div
      ref={skewElRef}
      style={{
        position: "relative",
        paddingLeft: hasTracingBeam ? 22 : undefined,
        transform: hasStickyScale && !hasVelocitySkew ? `scale(${stickyScale.toFixed(3)})` : undefined,
        transformOrigin: "top center",
        willChange: hasVelocitySkew || hasStickyScale ? "transform" : undefined,
      }}
    >
      {hasTracingBeam && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 6,
            top: 4,
            bottom: 4,
            width: 3,
            borderRadius: 2,
            background: theme.border,
          }}
        >
          <div
            style={{
              width: "100%",
              height: `${(scrollProgress * 100).toFixed(1)}%`,
              background: `linear-gradient(180deg, ${theme.accent} 0%, ${theme.accentAlt} 100%)`,
              borderRadius: 2,
              transition: reducedMotion ? "none" : "height 80ms linear",
            }}
          />
        </div>
      )}
      {children}
    </div>
  );

  if (hasProgressiveBlur) {
    content = (
      <ProgressiveBlurEdge edgeHeight={40} maxBlurPx={8}>
        {content}
      </ProgressiveBlurEdge>
    );
  }

  return (
    <SlotInspectorWrap
      slot="scroll-fx"
      activeIds={scrollFxIds.filter((id) => id !== "elastic-column-scroll")}
      inspectSlots={inspectSlots}
    >
      {content}
    </SlotInspectorWrap>
  );
}

/* ============================================================================
   7. Marquee Band (`marquee-band`)
   ============================================================================ */
export function DummyMarqueeBand({
  marqueeIds,
  items,
  theme,
  inspectSlots,
}: {
  marqueeIds: string[];
  items: string[];
  theme: ResolvedStyleTheme;
  inspectSlots: boolean;
}) {
  if (marqueeIds.length === 0) return null;
  const hasInfinite = marqueeIds.includes("infinite-marquee");
  const hasHoverRow = marqueeIds.includes("marquee-hover-row");

  return (
    <SlotInspectorWrap
      slot="marquee-band"
      activeIds={marqueeIds}
      inspectSlots={inspectSlots}
      style={{ display: "flex", flexDirection: "column", gap: 10 }}
    >
      {hasInfinite && (
        <div
          style={{
            borderTop: `1px solid ${theme.border}`,
            borderBottom: `1px solid ${theme.border}`,
            padding: "8px 0",
          }}
        >
          <InfiniteMarquee items={items} durationSec={14} pauseOnHover />
        </div>
      )}
      {hasHoverRow && (
        <div
          style={{
            border: `${theme.borderWidth} solid ${theme.border}`,
            borderRadius: theme.radius,
            overflow: "hidden",
            background: theme.surface,
          }}
        >
          {items.slice(0, 3).map((label, idx) => (
            <MarqueeHoverRow
              key={label}
              index={`0${idx + 1}`}
              label={label}
              accentBg={theme.accent}
              accentInk={theme.accentInk}
              durationSec={6 + idx * 0.6}
              style={idx === 2 ? { borderBottom: "none" } : undefined}
            />
          ))}
        </div>
      )}
    </SlotInspectorWrap>
  );
}

/* ============================================================================
   7b. Ambient Section Wrapper (`ambient-section`) — Zero-Sandbox Wrapper
   ============================================================================ */
export function AmbientSectionWrap({
  ambientIds,
  theme,
  inspectSlots,
  swatches,
  children,
}: {
  ambientIds: string[];
  theme: ResolvedStyleTheme;
  inspectSlots: boolean;
  swatches?: Array<{ label: string; bg?: string; ink?: string }>;
  children: ReactNode;
}) {
  const hasCardTrail = ambientIds.includes("kinetic-card-trail");
  if (!hasCardTrail) return <>{children}</>;

  const themedSwatches = swatches ?? [
    { label: "01 // AETHER", bg: theme.surface, ink: theme.surfaceInk },
    { label: "02 // MONOLITH", bg: theme.accent, ink: theme.accentInk },
    { label: "03 // SOLARIS", bg: theme.elevated, ink: theme.surfaceInk },
    { label: "04 // FORMA", bg: theme.surface, ink: theme.accentText },
  ];

  return (
    <SlotInspectorWrap
      slot="ambient-section"
      activeIds={["kinetic-card-trail"]}
      inspectSlots={inspectSlots}
    >
      <KineticCardTrail swatches={themedSwatches}>{children}</KineticCardTrail>
    </SlotInspectorWrap>
  );
}

/* ============================================================================
   8. Interactive Workspace / Product Preview (`showcase-reel` / `visual-plate` / `state-control`)
   ============================================================================ */
export function renderWorkspaceWidget(
  animId: string,
  theme: ResolvedStyleTheme,
  epoch: number
): ReactNode {
  switch (animId) {
    case "streaming-token-text":
      return <StreamingTokenText key={`stt-${epoch}`} />;
    case "reasoning-trace":
      return <ReasoningTrace key={`rt-${epoch}`} />;
    case "tool-call-step":
      return <ToolCallStep key={`tcs-${epoch}`} />;
    case "agent-approval-card":
      return <AgentApprovalCard key={`aac-${epoch}`} />;
    case "inline-code-diff":
      return <InlineCodeDiff key={`icd-${epoch}`} />;
    case "slash-prompt-composer":
      return <SlashPromptComposer key={`spc-${epoch}`} />;
    case "chain-of-thought-rail":
      return <ChainOfThoughtRail key={`cot-${epoch}`} />;
    case "voice-waveform-bars":
      return <VoiceWaveformBars key={`vwb-${epoch}`} />;
    case "animated-connector-beam":
      return (
        <AnimatedConnectorBeam
          key={`acb-${epoch}`}
          fromLabel="CLIENT"
          toLabel="AETHER"
          beamColor={theme.accent}
        />
      );
    case "stacked-card-deck":
      return <StackedCardDeck key={`scd-${epoch}`} />;
    case "coverflow-carousel":
      return <CoverflowCarousel key={`cfc-${epoch}`} />;
    case "folder-paper-fan":
      return (
        <FolderPaperFan
          key={`fpf-${epoch}`}
          label="VAULT SPEC"
          sheets={["TOKENS.CSS", "LAYOUT.MD", "VERIFIED"]}
          accentColor={theme.accent}
        />
      );
    case "scratch-reveal-card":
      return <ScratchRevealCard key={`src-${epoch}`} />;
    case "detent-rotary-knob":
      return <DetentRotaryKnob key={`drk-${epoch}`} label="DAMPING" />;
    case "pull-cord-switch":
      return <PullCordSwitch key={`pcs-${epoch}`} />;
    case "slide-to-commit":
      return <SlideToCommit key={`stc-${epoch}`} accentColor={theme.accent} />;
    case "hold-to-confirm":
      return <HoldToConfirm key={`htc-${epoch}`} accentColor={theme.accent} />;
    case "expandable-toolbar":
      return <ExpandableToolbar key={`et-${epoch}`} accentColor={theme.accent} />;
    case "accordion-gallery":
      return <AccordionGallery key={`ag-${epoch}`} />;
    case "perspective-book":
      return (
        <PerspectiveBook
          key={`pb-${epoch}`}
          title="FORMA SYSTEMS"
          subtitle="Issue 09 · Spatial Craft"
          coverColor={theme.accent}
        />
      );
    case "rotary-type-dial":
      return <RotaryTypeDial key={`rtd-${epoch}`} label="TYPE AXIS" />;
    case "elastic-slider":
      return <ElasticSlider key={`es-${epoch}`} defaultValue={64} accentColor={theme.accent} />;
    case "kinetic-card-trail":
      return <KineticCardTrail key={`kct-${epoch}`} style={{ width: "100%" }} />;
    case "elastic-column-scroll":
      return <ElasticColumnScroll key={`ecs-${epoch}`} />;
    case "target-bracket-cursor":
      return <TargetBracketCursor key={`tbc-${epoch}`} accentColor={theme.accent} />;
    case "before-after-curtain":
      return <BeforeAfterCurtain key={`bac-${epoch}`} accentColor={theme.accent} />;
    case "optical-zoom-lens":
      return <OpticalZoomLens key={`ozl-${epoch}`} accentColor={theme.accent} />;
    case "shared-element-morph":
      return <SharedElementMorph key={`sem-${epoch}`} contained />;
    case "cursor-media-list":
      return <CursorMediaList key={`cml-${epoch}`} style={{ width: "100%" }} />;
    case "horizontal-scroll-track":
      return <HorizontalScrollTrack key={`hst-${epoch}`} style={{ width: "100%" }} />;
    case "curtain-stack-sections":
      return <CurtainStackSections key={`css-${epoch}`} style={{ width: "100%" }} />;
    case "clip-reveal-media":
      return <ClipRevealMedia key={`crm-${epoch}`} style={{ width: "100%" }} />;
    default: {
      const FallbackDemo = animationDemoRegistry[animId];
      return FallbackDemo ? <FallbackDemo key={`fb-${epoch}`} motionEpoch={epoch} /> : null;
    }
  }
}

/* ============================================================================
   9. Scoped Overlays (`overlay`) — Trapped inside .dummy-browser-shell
   ============================================================================ */
export function DummyOverlayTriggers() {
  // Overlay triggers now live cleanly in the mock browser toolbar above the viewport.
  return null;
}

export function DummyOverlayPortal({
  overlayIds,
  drawerOpen,
  onDrawerOpenChange,
  toasts,
  onDismissToast,
  commandOpen = false,
  onCommandOpenChange,
  shortcutsOpen = false,
  onShortcutsOpenChange,
  onCommandAction,
  inspectSlots,
}: {
  overlayIds: string[];
  drawerOpen: boolean;
  onDrawerOpenChange?: (open: boolean) => void;
  toasts: ToastItem[];
  onDismissToast?: (id: string) => void;
  commandOpen?: boolean;
  onCommandOpenChange?: (open: boolean) => void;
  shortcutsOpen?: boolean;
  onShortcutsOpenChange?: (open: boolean) => void;
  onCommandAction?: (id: string) => void;
  inspectSlots: boolean;
}) {
  const hasDrawer = overlayIds.includes("velocity-dismiss-drawer") && drawerOpen;
  const hasToasts = overlayIds.includes("stacked-toast-deck") && toasts.length > 0;
  if (!hasDrawer && !hasToasts && !commandOpen && !shortcutsOpen) return null;

  return (
    <>
      {hasDrawer && (
        <VelocityDismissDrawer
          overlay
          open={drawerOpen}
          onOpenChange={onDrawerOpenChange}
          title="Deployment Inspector Sheet"
          description="Drag the handle downward to dismiss with spring velocity or click outside."
        />
      )}

      {hasToasts && (
        <div className="dummy-overlay-toast">
          <SlotInspectorWrap
            slot="overlay"
            activeIds={["stacked-toast-deck"]}
            inspectSlots={inspectSlots}
          >
            <StackedToastDeck
              toasts={toasts}
              onDismiss={onDismissToast}
              hideEmptyRestore
            />
          </SlotInspectorWrap>
        </div>
      )}

      {commandOpen && (
        <div
          className="dummy-shell-modal-scrim"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCommandOpenChange?.(false);
          }}
        >
          <div style={{ width: "min(480px, calc(100% - 28px))" }}>
            <CommandPalette
              inline
              onSelect={(item) => {
                onCommandAction?.(item.id);
                onCommandOpenChange?.(false);
              }}
            />
          </div>
        </div>
      )}

      {shortcutsOpen && (
        <div
          className="dummy-shell-modal-scrim"
          onClick={(e) => {
            if (e.target === e.currentTarget) onShortcutsOpenChange?.(false);
          }}
        >
          <div style={{ width: "min(520px, calc(100% - 28px))" }}>
            <ShortcutCheatSheet
              inline
              onOpenChange={(open) => {
                if (!open) onShortcutsOpenChange?.(false);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
