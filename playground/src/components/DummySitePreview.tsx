import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  applyTypographyOverride,
  getScopedStageStyle,
  type ResolvedStyleTheme,
} from "../lib/style-theme";
import type { LabTemplateId, LabViewportMode } from "../lib/lab-helpers";
import {
  GLOBAL_SOCKETS,
  type PlacedElement,
  type ResolvedLabSlots,
} from "../lib/lab-slots";
import { nodeById, type TextureNode } from "../lib/vault-data";
import type { ToastItem } from "@vault/animations/micro-feedback/stacked-toast-deck";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { CurtainWipeTransition } from "@vault/animations/page-flow/curtain-wipe-transition";
import { StairShutterTransition } from "@vault/animations/page-flow/stair-shutter-transition";
import { CounterCurtainIntro } from "@vault/animations/page-flow/counter-curtain-intro";
import { ExpandingFrameIntro } from "@vault/animations/page-flow/expanding-frame-intro";
import { ContextMorphCursor } from "@vault/animations/page-flow/context-morph-cursor";
import { FullscreenEditorialMenu } from "@vault/patterns/fullscreen-editorial-menu/fullscreen-editorial-menu";
import {
  renderPatternSandbox,
  triggerVaultAudioById,
} from "./foundations/registry";
import { DummyFloatingDock, DummyOverlayPortal } from "./DummySiteSlots";
import { ComponentFx, ScatterProvider } from "./lab-fx";
import { LandingTemplate } from "./templates/LandingTemplate";
import { WorkbenchTemplate } from "./templates/WorkbenchTemplate";
import { EditorialTemplate } from "./templates/EditorialTemplate";
import { StudioTemplate } from "./templates/StudioTemplate";
import { LayoutShellOverride } from "./templates/LayoutShellOverride";
import { FreeformStage, type FreeformPreset } from "./FreeformStage";
import { useSandboxContext } from "./SocketComposer";
import {
  STUDIO_MENU_LINKS,
  TOTAL_VAULT_ITEMS,
  formatStudioPath,
  resolveStudioMenuRoute,
  type DeployStage,
  type StudioRoute,
} from "./templates/shared";

export interface DummySitePreviewProps {
  theme: ResolvedStyleTheme;
  layoutId: string | null;
  textureId: string | null;
  textureOpacity: number;
  typographyId: string | null;
  telemetryIds: string[];
  patternIds?: string[];
  motifIds?: string[];
  audioId?: string | null;
  audioMuted?: boolean;
  telemetrySeed: number;
  onSimulateTelemetry: () => void;
  template: LabTemplateId;
  viewport: LabViewportMode;
  slots: ResolvedLabSlots;
  /** Selected animation ids (feeds the seeded effect scatter). */
  animationIds?: string[];
  /** Variation seed from LabState (drives effect scatter; Part C layouts reuse it via rngFor(seed, "layout")). */
  seed?: number;
  /** Explicit effect links: effects forced onto every target of a kind / a component slot. */
  fxAssign?: Record<string, string[]>;
  /** Receives the combined variation summary (layout summary + scatter summary). */
  onVariationSummary?: (summary: string) => void;
  backdropOpacity: number;
  inspectSlots: boolean;
  epoch: number;
  reducedMotion: boolean;
  onReplay: () => void;
  drawerOpen?: boolean;
  onDrawerOpenChange?: (open: boolean) => void;
  commandOpen?: boolean;
  onCommandOpenChange?: (open: boolean) => void;
  shortcutsOpen?: boolean;
  onShortcutsOpenChange?: (open: boolean) => void;
  studioMenuOpen?: boolean;
  onStudioMenuOpenChange?: (open: boolean) => void;
  introReplayEpoch?: number;
  fireToastEpoch?: number;
  triggerUndoEpoch?: number;
  onActiveSectionChange?: (section: string) => void;
  onStudioPathChange?: (path: string | null) => void;
  sandboxMode?: "template" | "freeform";
  freeformElements?: PlacedElement[];
  onAddBlankHost?: (hostKind: "headline" | "card" | "cta") => void;
  onLoadFreeformPreset?: (preset: FreeformPreset) => void;
  onMoveFreeformElement?: (instanceId: string, dir: -1 | 1) => void;
  onRemoveFreeformElement?: (instanceId: string) => void;
  onClearFreeformStage?: () => void;
}

const EMPTY_IDS: string[] = [];

const INTEGRATED_PATTERNS = new Set([
  "faceted-filter-bar",
  "hard-state-surface",
  "contextual-action-dock",
  "inline-undo-bar",
  "signature-ink-pad",
  "cascader-select",
  "resizable-split-pane",
  "inertia-scroll-frame",
  "chapter-theme-morph",
  "copyable-terminal",
  "file-tree-explorer",
  "scrollspy-rail",
  "command-palette",
  "shortcut-cheat-sheet",
  "fullscreen-editorial-menu",
]);

export function DummySitePreview({
  theme: baseTheme,
  layoutId,
  textureId,
  textureOpacity,
  typographyId,
  telemetryIds,
  patternIds = [],
  motifIds = [],
  audioId = null,
  audioMuted = true,
  telemetrySeed,
  onSimulateTelemetry,
  template,
  viewport,
  slots,
  animationIds = EMPTY_IDS,
  seed = 0,
  fxAssign,
  onVariationSummary,
  backdropOpacity,
  inspectSlots,
  epoch,
  reducedMotion,
  onReplay,
  drawerOpen = false,
  onDrawerOpenChange,
  commandOpen = false,
  onCommandOpenChange,
  shortcutsOpen = false,
  onShortcutsOpenChange,
  studioMenuOpen = false,
  onStudioMenuOpenChange,
  introReplayEpoch = 0,
  fireToastEpoch = 0,
  triggerUndoEpoch = 0,
  onActiveSectionChange,
  onStudioPathChange,
  sandboxMode = "template",
  freeformElements = [],
  onAddBlankHost,
  onLoadFreeformPreset,
  onMoveFreeformElement,
  onRemoveFreeformElement,
  onClearFreeformStage,
}: DummySitePreviewProps) {
  const browserShellRef = useRef<HTMLDivElement>(null);
  const browserScrollRef = useRef<HTMLDivElement>(null);
  const sandbox = useSandboxContext();
  const { setNodeRef: setStageDropRef, isOver: isStageOver } = useDroppable({
    id: "stage:global",
    disabled: !(sandbox?.editMode ?? false),
    data: {
      scope: "global",
      accepts: GLOBAL_SOCKETS,
    },
  });

  const [activeSection, setActiveSection] = useState("platform");
  const [deployStage, setDeployStage] = useState<DeployStage>("idle");
  const [trafficPulse, setTrafficPulse] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [undoMessage, setUndoMessage] = useState<string | null>(null);
  const deployTimersRef = useRef<number[]>([]);
  const scrollLockUntilRef = useRef<number>(0);

  // Simulated multi-route state for Studio template & Studio layouts
  const [studioRoute, setStudioRoute] = useState<StudioRoute>({ view: "home" });
  const [transitionActive, setTransitionActive] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState("KINETIK // TRANSITION");
  const pendingRouteRef = useRef<StudioRoute | null>(null);

  const isStudioExperience =
    template === "studio" ||
    layoutId === "studio-showcase-curtain" ||
    layoutId === "horizontal-exhibition-rail";

  useEffect(() => {
    onStudioPathChange?.(isStudioExperience ? formatStudioPath(studioRoute) : null);
  }, [isStudioExperience, studioRoute, onStudioPathChange]);

  const theme = useMemo(
    () => applyTypographyOverride(baseTheme, typographyId),
    [baseTheme, typographyId]
  );

  const activeTexture = useMemo(() => {
    if (!textureId) return null;
    const node = nodeById.get(textureId);
    return node?.kind === "texture" ? (node as TextureNode) : null;
  }, [textureId]);

  const scopedStyle = useMemo(() => getScopedStageStyle(theme), [theme]);
  const hasDock = slots.nav.includes("dock-magnify");
  const hasElasticCols = slots.scrollFx.includes("elastic-column-scroll");

  const workspaceIds = useMemo(() => {
    const ids = [
      ...slots.showcaseReel,
      ...slots.visualPlate,
      ...slots.stateControl,
    ];
    if (hasElasticCols) ids.push("elastic-column-scroll");
    if (!isStudioExperience) {
      for (const sId of slots.scrollFx) {
        if (
          sId === "horizontal-scroll-track" ||
          sId === "curtain-stack-sections" ||
          sId === "clip-reveal-media"
        ) {
          ids.push(sId);
        }
      }
    }
    return ids;
  }, [
    slots.showcaseReel,
    slots.visualPlate,
    slots.stateControl,
    slots.scrollFx,
    hasElasticCols,
    isStudioExperience,
  ]);

  const primaryRouteTransition = slots.routeTransition[0] ?? null;

  const handleNavigateStudioRoute = useCallback(
    (nextRoute: StudioRoute, label = "KINETIK // TRANSITION") => {
      onStudioMenuOpenChange?.(false);
      if (!audioMuted && audioId) triggerVaultAudioById(audioId);

      if (primaryRouteTransition) {
        pendingRouteRef.current = nextRoute;
        setTransitionLabel(label);
        setTransitionActive(true);
      } else {
        setStudioRoute(nextRoute);
        browserScrollRef.current?.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [audioId, audioMuted, onStudioMenuOpenChange, primaryRouteTransition, reducedMotion]
  );

  const handleTransitionMidpoint = useCallback(() => {
    if (pendingRouteRef.current) {
      setStudioRoute(pendingRouteRef.current);
      pendingRouteRef.current = null;
    }
    if (browserScrollRef.current) {
      browserScrollRef.current.scrollTop = 0;
    }
  }, []);

  const handleTransitionComplete = useCallback(() => {
    setTransitionActive(false);
  }, []);

  const pushToast = useCallback((title: string, tag = "OK", color = "var(--fui-accent, #38bdf8)") => {
    setToasts((prev) => [
      { id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title, tag, color },
      ...prev,
    ].slice(0, 4));
  }, []);

  // Toolbar "Fire Toast" signal
  useEffect(() => {
    if (fireToastEpoch <= 0) return;
    pushToast(
      `Registry synced (${TOTAL_VAULT_ITEMS} primitives · ${theme.styleId})`,
      "LIVE",
      "var(--fui-signal-ok, #34d399)"
    );
  }, [fireToastEpoch, pushToast, theme.styleId]);

  // Toolbar "Trigger Undo" signal
  useEffect(() => {
    if (triggerUndoEpoch <= 0) return;
    setUndoMessage(`Archived 2 items (#${triggerUndoEpoch})`);
  }, [triggerUndoEpoch]);

  // Cleanup deploy timers
  useEffect(() => {
    return () => {
      for (const t of deployTimersRef.current) window.clearTimeout(t);
    };
  }, []);

  // Track active section via IntersectionObserver on browserScrollRef
  useEffect(() => {
    const root = browserScrollRef.current;
    if (!root || layoutId || typeof IntersectionObserver === "undefined") return;
    const anchors = Array.from(root.querySelectorAll<HTMLElement>("[data-section-anchor]"));
    if (anchors.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < scrollLockUntilRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const sec = (visible.target as HTMLElement).dataset.sectionAnchor;
          if (sec) {
            setActiveSection(sec);
            onActiveSectionChange?.(sec);
          }
        }
      },
      { root, threshold: [0.25, 0.55] }
    );

    anchors.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [layoutId, template, onActiveSectionChange]);

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      scrollLockUntilRef.current = Date.now() + 750;
      setActiveSection(sectionId);
      onActiveSectionChange?.(sectionId);
      const scroller = browserScrollRef.current;
      if (scroller) {
        const target = scroller.querySelector<HTMLElement>(
          `[data-section-anchor="${sectionId}"]`
        );
        if (target) {
          const scrollerRect = scroller.getBoundingClientRect();
          const targetRect = target.getBoundingClientRect();
          const nextTop = Math.max(0, scroller.scrollTop + (targetRect.top - scrollerRect.top) - 56);
          scroller.scrollTo({
            top: nextTop,
            behavior: reducedMotion ? "auto" : "smooth",
          });
        }
      }
      if (!audioMuted && audioId) triggerVaultAudioById(audioId);
    },
    [audioId, audioMuted, onActiveSectionChange, reducedMotion]
  );

  const handleDeploy = useCallback(() => {
    for (const t of deployTimersRef.current) window.clearTimeout(t);
    deployTimersRef.current = [];
    setDeployStage("building");
    pushToast(`Building ${theme.styleId} bundle...`, "CI", "var(--fui-accent, #38bdf8)");
    if (!audioMuted && audioId) triggerVaultAudioById(audioId);

    const t1 = window.setTimeout(() => {
      setDeployStage("validating");
      pushToast(`Validating ${TOTAL_VAULT_ITEMS} primitives...`, "CHECK", "var(--fui-signal-warn, #f59e0b)");
    }, 450);

    const t2 = window.setTimeout(() => {
      setDeployStage("live");
      pushToast(`Deployed ${theme.styleId} to 42 edge PoPs`, "LIVE", "var(--fui-signal-ok, #34d399)");
      if (!audioMuted) triggerVaultAudioById(audioId ?? "harmonic-confirm-chime");
    }, 950);

    deployTimersRef.current = [t1, t2];
  }, [audioId, audioMuted, pushToast, theme.styleId]);

  const handleSimulateTraffic = useCallback(() => {
    setTrafficPulse((n) => n + 1);
    onSimulateTelemetry();
    if (!audioMuted && audioId) triggerVaultAudioById(audioId);
  }, [audioId, audioMuted, onSimulateTelemetry]);

  const handleToggleSelectCard = useCallback((id: string) => {
    setSelectedCardIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleArchiveSelected = useCallback(() => {
    const count = Math.max(1, selectedCardIds.length);
    setUndoMessage(`Archived ${count} capability ${count === 1 ? "card" : "cards"}`);
    setSelectedCardIds([]);
    pushToast(`Archived ${count} item(s) — Undo ready`, "UNDO", "var(--fui-accent, #38bdf8)");
  }, [pushToast, selectedCardIds.length]);

  const templateProps = {
    theme,
    slots,
    workspaceIds,
    telemetryIds,
    patternIds,
    motifIds,
    telemetrySeed,
    trafficPulse,
    onSimulateTraffic: handleSimulateTraffic,
    backdropOpacity,
    inspectSlots,
    epoch,
    reducedMotion,
    browserScrollRef,
    activeSection,
    onNavigateSection: handleNavigateSection,
    deployStage,
    onDeploy: handleDeploy,
    selectedCardIds,
    onToggleSelectCard: handleToggleSelectCard,
    onArchiveSelected: handleArchiveSelected,
    onClearSelection: () => setSelectedCardIds([]),
    undoMessage,
    onUndoArchive: () => {
      setUndoMessage(null);
      pushToast("Restored archived capability cards", "OK", "var(--fui-signal-ok, #34d399)");
    },
    onCommitArchive: () => setUndoMessage(null),
    onOpenCommand: () => onCommandOpenChange?.(true),
    onReplay,
  };

  const osTitlebar =
    theme.profile === "retro-os" ? (
      <div
        className="dummy-os-titlebar"
        style={{
          background: theme.accent,
          color: theme.accentInk,
          borderBottom: `2px solid ${theme.borderStrong}`,
          fontFamily: theme.fontMono,
        }}
      >
        <span>
          ■ AETHER_{template.toUpperCase()}.EXE — [{theme.styleId}]
        </span>
        <span className="dummy-os-controls" aria-hidden="true">
          <span>_</span>
          <span>□</span>
          <span>×</span>
        </span>
      </div>
    ) : null;

  const extraBandPatterns = layoutId
    ? patternIds.filter((id) => id !== "command-palette" && id !== "shortcut-cheat-sheet" && id !== "fullscreen-editorial-menu")
    : patternIds.filter((id) => !INTEGRATED_PATTERNS.has(id));

  return (
    <ScatterProvider
      seed={seed}
      animationIds={animationIds}
      fxAssign={fxAssign}
      theme={theme}
      reducedMotion={reducedMotion}
      epoch={epoch}
      scrollRef={browserScrollRef}
      onSummaryChange={onVariationSummary}
    >
    <div
      ref={browserShellRef}
      className="dummy-browser-shell"
      data-viewport={viewport}
      data-light={theme.isLight}
      style={scopedStyle}
    >
      <div
        ref={(node) => {
          browserScrollRef.current = node;
          setStageDropRef(node);
        }}
        className="dummy-browser-viewport"
        data-testid="dummy-browser-viewport"
        data-stage-over={isStageOver}
      >
        <div
          className={
            typographyId
              ? `dummy-site-root type-${typographyId}`
              : "dummy-site-root"
          }
          data-style-id={theme.styleId}
          data-layout-id={layoutId ?? undefined}
          data-profile={theme.profile}
          data-template={template}
          data-viewport={viewport}
          data-light={theme.isLight}
          data-type-override={Boolean(typographyId)}
          data-texture-id={textureId ?? undefined}
          onClickCapture={(e) => {
            if (!audioMuted && audioId) {
              const target = e.target as HTMLElement | null;
              if (target?.closest("button, a, [role='tab'], [role='option'], [role='switch']")) {
                triggerVaultAudioById(audioId);
              }
            }
          }}
          style={scopedStyle}
        >
          {activeTexture && (
            <div
              className={`dummy-texture-layer tx-${activeTexture.id}`}
              data-layer={activeTexture.layer}
              aria-hidden="true"
              style={
                {
                  "--tx-color":
                    activeTexture.id === "radial-vignette"
                      ? theme.isLight
                        ? "rgba(15, 23, 42, 0.72)"
                        : "rgba(0, 0, 0, 0.92)"
                      : theme.ink,
                  "--tx-opacity": String(textureOpacity),
                } as CSSProperties
              }
            />
          )}

          {inspectSlots &&
            (layoutId ||
              activeTexture ||
              typographyId ||
              telemetryIds.length > 0 ||
              patternIds.length > 0 ||
              motifIds.length > 0 ||
              audioId) && (
              <div className="dummy-foundations-inspector" aria-hidden="true">
                {layoutId && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    LAYOUT: {layoutId}
                  </span>
                )}
                {activeTexture && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    TEXTURE ({activeTexture.layer.toUpperCase()}): {activeTexture.id} ·{" "}
                    {Math.round(textureOpacity * 100)}%
                  </span>
                )}
                {typographyId && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    TYPOGRAPHY: {typographyId}
                  </span>
                )}
                {telemetryIds.length > 0 && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    TELEMETRY: {telemetryIds.join(" + ")}
                  </span>
                )}
                {patternIds.length > 0 && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    PATTERNS: {patternIds.join(" + ")}
                  </span>
                )}
                {motifIds.length > 0 && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    MOTIFS: {motifIds.join(" + ")}
                  </span>
                )}
                {audioId && (
                  <span className="slot-inspector-tag" style={{ position: "static" }}>
                    AUDIO: {audioId} ({audioMuted ? "MUTED" : "LIVE"})
                  </span>
                )}
              </div>
            )}

          {sandboxMode === "freeform" ? (
            <FreeformStage
              theme={theme}
              elements={freeformElements}
              backdropId={slots.heroBgPrimary}
              backdropOpacity={backdropOpacity}
              telemetrySeed={telemetrySeed}
              epoch={epoch}
              reducedMotion={reducedMotion}
              onAddBlankHost={onAddBlankHost ?? (() => {})}
              onLoadPreset={onLoadFreeformPreset ?? (() => {})}
              onMoveElement={onMoveFreeformElement ?? (() => {})}
              onRemoveElement={onRemoveFreeformElement ?? (() => {})}
              onClearStage={onClearFreeformStage ?? (() => {})}
            />
          ) : layoutId ? (
            <ComponentFx id={layoutId}>
            <LayoutShellOverride
              layoutId={layoutId}
              template={template}
              theme={theme}
              slots={slots}
              workspaceIds={workspaceIds}
              telemetryIds={telemetryIds}
              motifIds={motifIds}
              deployStage={deployStage}
              telemetrySeed={telemetrySeed}
              onSimulateTelemetry={handleSimulateTraffic}
              inspectSlots={inspectSlots}
              epoch={epoch}
              reducedMotion={reducedMotion}
              browserScrollRef={browserScrollRef}
              onReplay={onReplay}
              studioRoute={studioRoute}
              onNavigateStudioRoute={handleNavigateStudioRoute}
              onOpenStudioMenu={() => onStudioMenuOpenChange?.(true)}
            />
            </ComponentFx>
          ) : (
            <>
              {osTitlebar}
              {template === "landing" && <LandingTemplate {...templateProps} />}
              {template === "workbench" && <WorkbenchTemplate {...templateProps} />}
              {template === "editorial" && <EditorialTemplate {...templateProps} />}
              {template === "studio" && (
                <StudioTemplate
                  {...templateProps}
                  studioRoute={studioRoute}
                  onNavigateStudioRoute={handleNavigateStudioRoute}
                  onOpenStudioMenu={() => onStudioMenuOpenChange?.(true)}
                />
              )}
            </>
          )}

          {extraBandPatterns.length > 0 && (
            <section
              data-testid="dummy-patterns-band"
              style={{
                padding: "16px 20px 24px",
                display: "grid",
                gridTemplateColumns:
                  extraBandPatterns.length > 1
                    ? "repeat(auto-fit, minmax(280px, 1fr))"
                    : "1fr",
                gap: 14,
                position: "relative",
                zIndex: 2,
              }}
            >
              {extraBandPatterns.map((pId) => (
                <ComponentFx key={pId} id={pId}>
                  <div>{renderPatternSandbox(pId)}</div>
                </ComponentFx>
              ))}
            </section>
          )}
        </div>
      </div>

      {/* Trapped inside .dummy-browser-shell (scoped tokens hoisted!) */}
      <DummyFloatingDock active={hasDock} inspectSlots={inspectSlots} />

      {/* Page-Flow Shell-Contained Overlays (Route Wipes, Intro Preloaders, Fullscreen Menu, Contextual Cursor) */}
      {primaryRouteTransition === "curtain-wipe-transition" && (
        <CurtainWipeTransition
          active={transitionActive}
          label={transitionLabel}
          contained
          reducedMotion={reducedMotion}
          onMidpoint={handleTransitionMidpoint}
          onComplete={handleTransitionComplete}
        />
      )}

      {primaryRouteTransition === "stair-shutter-transition" && (
        <StairShutterTransition
          active={transitionActive}
          contained
          reducedMotion={reducedMotion}
          onMidpoint={handleTransitionMidpoint}
          onComplete={handleTransitionComplete}
        />
      )}

      {slots.introPreloader.includes("counter-curtain-intro") && (
        <CounterCurtainIntro
          contained
          brandLabel="KINETIK // PRACTICE"
          replayKey={epoch + introReplayEpoch}
          reducedMotion={reducedMotion}
        />
      )}

      {slots.introPreloader.includes("expanding-frame-intro") && (
        <ExpandingFrameIntro
          contained
          caption="KINETIK 2026 // EXPANDING REEL"
          replayKey={epoch + introReplayEpoch}
          reducedMotion={reducedMotion}
        />
      )}

      {(patternIds.includes("fullscreen-editorial-menu") || isStudioExperience) && (
        <FullscreenEditorialMenu
          contained
          hideTrigger
          open={studioMenuOpen}
          onOpenChange={onStudioMenuOpenChange}
          links={STUDIO_MENU_LINKS}
          brandLabel="KINETIK // DIRECTORY"
          closeKeyBadge={
            motifIds.includes("tactile-kbd-cap") ? (
              <span style={{ transform: "scale(0.76)", transformOrigin: "center", display: "inline-flex" }}>
                <TactileKbdCap keys={["ESC"]} />
              </span>
            ) : undefined
          }
          onSelect={(link) => {
            const target = resolveStudioMenuRoute(link.id);
            handleNavigateStudioRoute(target.route, target.label);
          }}
        />
      )}

      {slots.cursor.includes("context-morph-cursor") && (
        <ContextMorphCursor
          containerRef={browserShellRef}
          reducedMotion={reducedMotion}
        />
      )}

      <DummyOverlayPortal
        overlayIds={slots.overlay}
        drawerOpen={drawerOpen}
        onDrawerOpenChange={onDrawerOpenChange}
        toasts={toasts}
        onDismissToast={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        commandOpen={commandOpen}
        onCommandOpenChange={onCommandOpenChange}
        shortcutsOpen={shortcutsOpen}
        onShortcutsOpenChange={onShortcutsOpenChange}
        onCommandAction={(actionId) => {
          pushToast(`Executed command: ${actionId}`, "CMD", "var(--fui-accent, #38bdf8)");
          if (actionId === "deploy") handleDeploy();
        }}
        inspectSlots={inspectSlots}
      />
    </div>
    </ScatterProvider>
  );
}
