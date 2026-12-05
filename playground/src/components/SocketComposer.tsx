import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useDroppable } from "@dnd-kit/core";
import { Plus, Sparkles, X } from "lucide-react";

// Transform / Physics wrappers
import { SpringTiltCard } from "@vault/animations/physics-optics/spring-tilt-card";
import { BlurFade } from "@vault/animations/layout-morph/blur-fade";
import { FlipCard } from "@vault/animations/layout-morph/flip-card";

// Surface / Border FX wrappers
import { BorderSpotlight } from "@vault/animations/cursor-reactive/border-spotlight";
import { BorderBeam } from "@vault/animations/cursor-reactive/border-beam";
import { StarBorder } from "@vault/animations/cursor-reactive/star-border";
import { CrosshairReticle } from "@vault/animations/cursor-reactive/crosshair-reticle";
import { GlareHover } from "@vault/animations/physics-optics/glare-hover";
import { HolographicFoilCard } from "@vault/animations/physics-optics/holographic-foil-card";
import { LiquidGlassSurface } from "@vault/animations/physics-optics/liquid-glass-filter";
import { FlutedGlassPanel } from "@vault/animations/physics-optics/fluted-glass-panel";
import { SvgTurbulenceHover } from "@vault/animations/physics-optics/svg-turbulence-hover";
import { PixelCard } from "@vault/animations/shader-canvas/pixel-card";
import { ClickSpark } from "@vault/animations/micro-feedback/click-spark";
import { HoldToConfirm } from "@vault/animations/micro-feedback/hold-to-confirm";
import { SlideToCommit } from "@vault/animations/micro-feedback/slide-to-commit";
import { LiquidFillButton } from "@vault/animations/micro-feedback/liquid-fill-button";
import { TactilePushButton } from "@vault/animations/micro-feedback/tactile-push-button";
import { PullCordSwitch } from "@vault/animations/micro-feedback/pull-cord-switch";
import { TactilePressBadge } from "@vault/animations/micro-feedback/tactile-press-badge";
import { MagneticCopySpell } from "@vault/animations/micro-feedback/magnetic-copy-spell";

// Motifs
import { HudCornerBrackets } from "@vault/motifs/hud-corner-brackets";
import { StatusBeaconPill } from "@vault/motifs/status-beacon-pill";
import { SerialBarcodeTag } from "@vault/motifs/serial-barcode-tag";
import { TactileKbdCap } from "@vault/motifs/tactile-kbd-cap";
import { BrailleSpinner } from "@vault/motifs/braille-spinner";
import { OrbitalRingLoader } from "@vault/motifs/orbital-ring-loader";
import { SteppedBlockLoader } from "@vault/motifs/stepped-block-loader";
import { EditorialFleuron } from "@vault/motifs/editorial-fleuron";
import { MeasurementRuler } from "@vault/motifs/measurement-ruler";

import type { ResolvedStyleTheme } from "../lib/style-theme";
import {
  canAcceptInSocket,
  CONTROL_SWAP_MICRO_FX,
  getDraggableMeta,
  SOCKET_LABELS,
  type SandboxRecipe,
  type SocketKind,
  type VaultDraggableMeta,
} from "../lib/lab-slots";
import { evaluateDrop } from "../lib/compatibility-engine";
import { formatNodeLabel } from "../lib/vault-data";
import { triggerVaultAudioById } from "./foundations/registry";
import { ScatterMagnet, ScatterSkew } from "./lab-fx/ScatterMotion";

export interface ActiveDragPayload {
  itemId: string;
  meta: VaultDraggableMeta;
}

export interface DebouncedHoverTarget {
  droppableId: string;
  itemId: string;
  socket: SocketKind;
  elementId?: string;
}

export interface FocusedSocketTarget {
  elementId: string;
  socket: SocketKind;
  allowControlSwap: boolean;
}

export interface SandboxContextValue {
  editMode: boolean;
  activeDrag: ActiveDragPayload | null;
  debouncedHover: DebouncedHoverTarget | null;
  recipe: SandboxRecipe;
  theme: ResolvedStyleTheme;
  epoch: number;
  reducedMotion: boolean;
  audioMuted: boolean;
  focusedSocketTarget: FocusedSocketTarget | null;
  onAssignElementSocket: (
    elementId: string,
    socket: SocketKind,
    itemId: string
  ) => void;
  onRemoveElementSocket: (elementId: string, socket: SocketKind) => void;
  onFocusSocketFilter: (target: FocusedSocketTarget | null) => void;
}

const SandboxContext = createContext<SandboxContextValue | null>(null);

export function SandboxProvider({
  value,
  children,
}: {
  value: SandboxContextValue;
  children: ReactNode;
}) {
  return (
    <SandboxContext.Provider value={value}>{children}</SandboxContext.Provider>
  );
}

export function useSandboxContext(): SandboxContextValue | null {
  return useContext(SandboxContext);
}

/** Shared renderer for standalone CTA control-swap micro-fx (used by DummyHeroCta & FreeformStage). */
export function renderCtaControlSwap(
  swapId: string,
  theme: ResolvedStyleTheme,
  label: string,
  onAction: () => void = () => {}
): ReactNode {
  switch (swapId) {
    case "hold-to-confirm":
      return (
        <HoldToConfirm
          label={label}
          confirmedLabel="Confirmed ✓"
          accentColor={theme.accent}
          onConfirm={onAction}
        />
      );
    case "slide-to-commit":
      return (
        <SlideToCommit
          label={label}
          committedLabel="Committed ✓"
          accentColor={theme.accent}
          onCommit={onAction}
        />
      );
    case "liquid-fill-button":
      return <LiquidFillButton onClick={onAction}>{label}</LiquidFillButton>;
    case "tactile-push-button":
      return (
        <TactilePushButton
          label={label}
          faceColor={theme.accent}
          lipColor={theme.borderStrong}
          inkColor={theme.accentInk}
          onClick={onAction}
        />
      );
    case "pull-cord-switch":
      return <PullCordSwitch />;
    case "tactile-press-badge":
      return (
        <TactilePressBadge
          label={label}
          initialCount={142}
          accentColor={theme.accent}
        />
      );
    case "magnetic-copy-spell":
      return <MagneticCopySpell />;
    default:
      return null;
  }
}

/* ============================================================================
   Deterministic Wrapper Pipeline Helpers
   Order: AudioTrigger -> Physics/Transform -> Surface/Border -> Core + Motif
   ============================================================================ */

function wrapTransform(
  node: ReactNode,
  fxId: string | undefined,
  ctx: {
    elementId: string;
    epoch: number;
    reducedMotion: boolean;
  }
): ReactNode {
  if (!fxId) return node;
  const key = `tr-${fxId}-${ctx.elementId}-${ctx.epoch}`;
  switch (fxId) {
    case "spring-tilt-card":
      return (
        <SpringTiltCard key={key} maxTiltDeg={8} perspectivePx={780}>
          {node}
        </SpringTiltCard>
      );
    case "magnetic-button":
      return (
        <ScatterMagnet
          key={key}
          strength={0.28}
          reducedMotion={ctx.reducedMotion}
        >
          {node}
        </ScatterMagnet>
      );
    case "velocity-skew":
      return (
        <ScatterSkew key={key} amp={4}>
          {node}
        </ScatterSkew>
      );
    case "blur-fade":
      return (
        <BlurFade key={key} durationMs={400}>
          {node}
        </BlurFade>
      );
    case "flip-card":
      return (
        <FlipCard key={key} layoutKey={ctx.epoch} durationMs={260}>
          {node}
        </FlipCard>
      );
    default:
      return node;
  }
}

function wrapSurfaceOrBorder(
  node: ReactNode,
  fxId: string | undefined,
  ctx: {
    elementId: string;
    theme: ResolvedStyleTheme;
    epoch: number;
  }
): ReactNode {
  if (!fxId) return node;
  const { theme, elementId, epoch } = ctx;
  const key = `sf-${fxId}-${elementId}-${epoch}`;
  switch (fxId) {
    case "border-spotlight":
      return (
        <BorderSpotlight
          key={key}
          spotlightColor={theme.accent}
          radius={190}
          style={{ borderRadius: theme.radius }}
        >
          {node}
        </BorderSpotlight>
      );
    case "border-beam":
      return (
        <BorderBeam
          key={key}
          colorFrom={theme.accent}
          colorTo={theme.accentAlt}
          durationSec={4.5}
        >
          {node}
        </BorderBeam>
      );
    case "star-border":
      return (
        <StarBorder key={key} color={theme.accent} speedSec={4.5}>
          {node}
        </StarBorder>
      );
    case "crosshair-reticle":
      return (
        <CrosshairReticle key={key} color={theme.accent}>
          {node}
        </CrosshairReticle>
      );
    case "glare-hover":
      return (
        <GlareHover
          key={key}
          width="100%"
          height="100%"
          background={theme.surface}
          borderColor={theme.border}
          borderRadius={theme.radius}
          glareColor={theme.accent}
          glareOpacity={0.38}
          rimGlint
        >
          {node}
        </GlareHover>
      );
    case "holographic-foil-card":
      return (
        <HolographicFoilCard key={key} style={{ padding: 0 }}>
          {node}
        </HolographicFoilCard>
      );
    case "liquid-glass-filter":
      return (
        <LiquidGlassSurface
          key={key}
          blurPx={14}
          displacementScale={10}
          style={{ borderRadius: theme.radius }}
        >
          {node}
        </LiquidGlassSurface>
      );
    case "fluted-glass-panel":
      return <FlutedGlassPanel key={key}>{node}</FlutedGlassPanel>;
    case "svg-turbulence-hover":
      return (
        <SvgTurbulenceHover key={key} maxScale={14}>
          {node}
        </SvgTurbulenceHover>
      );
    case "pixel-card":
      return (
        <PixelCard
          key={key}
          colors={[theme.accent, theme.accentAlt, theme.surfaceMuted]}
        >
          {node}
        </PixelCard>
      );
    case "click-spark":
      return (
        <ClickSpark key={key} sparkColor={theme.accent} sparkCount={10}>
          {node}
        </ClickSpark>
      );
    default:
      return node;
  }
}

function wrapMotif(
  node: ReactNode,
  motifId: string | undefined,
  label?: string
): ReactNode {
  if (!motifId) return node;
  if (motifId === "hud-corner-brackets") {
    return (
      <HudCornerBrackets size={11} label={label ?? "SOCKET"}>
        {node}
      </HudCornerBrackets>
    );
  }

  let badge: ReactNode = null;
  switch (motifId) {
    case "status-beacon-pill":
      badge = <StatusBeaconPill label="ACTIVE" tone="ok" />;
      break;
    case "serial-barcode-tag":
      badge = <SerialBarcodeTag code="UV-SANDBOX-01" />;
      break;
    case "tactile-kbd-cap":
      badge = <TactileKbdCap keys={["⌘", "K"]} />;
      break;
    case "braille-spinner":
      badge = <BrailleSpinner size={14} label="Live" />;
      break;
    case "orbital-ring-loader":
      badge = <OrbitalRingLoader size={18} label="Sync" />;
      break;
    case "stepped-block-loader":
      badge = <SteppedBlockLoader size={16} label="Run" />;
      break;
    case "editorial-fleuron":
      badge = <EditorialFleuron />;
      break;
    case "measurement-ruler":
      badge = <MeasurementRuler />;
      break;
    default:
      return node;
  }

  return (
    <div style={{ position: "relative" }}>
      {node}
      <div
        className="socket-motif-overlay"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 6,
          right: 6,
          zIndex: 4,
          pointerEvents: "none",
          transform: "scale(0.84)",
          transformOrigin: "top right",
        }}
      >
        {badge}
      </div>
    </div>
  );
}

const TRANSFORM_IDS = new Set<string>([
  "spring-tilt-card",
  "magnetic-button",
  "velocity-skew",
  "blur-fade",
  "flip-card",
]);

/* ============================================================================
   Droppable Socket Pill (rendered ONLY in Edit Mode, outside overflow:hidden)
   ============================================================================ */

function SocketDropPill({
  elementId,
  socket,
  assignedId,
  allowControlSwap,
  existingSockets,
  hostItemId,
  ctx,
}: {
  elementId: string;
  socket: SocketKind;
  assignedId?: string;
  allowControlSwap: boolean;
  existingSockets: Partial<Record<SocketKind, string>>;
  hostItemId?: string;
  ctx: SandboxContextValue;
}) {
  const droppableId = `socket:${elementId}:${socket}`;
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId,
    data: {
      scope: "element",
      elementId,
      socket,
      accepts: [socket],
      allowControlSwap,
      existingSockets,
      hostItemId,
    },
  });

  const isFocused =
    ctx.focusedSocketTarget?.elementId === elementId &&
    ctx.focusedSocketTarget?.socket === socket;

  let dragState: "idle" | "incompatible" | "synergy" | "compatible" | "clash" =
    "idle";
  let clashTooltip: string | undefined;

  if (ctx.activeDrag) {
    if (canAcceptInSocket(ctx.activeDrag.meta, socket, allowControlSwap)) {
      const evaluation = evaluateDrop(
        ctx.recipe,
        {
          scope: "element",
          elementId,
          socket,
          allowControlSwap,
          existingSockets,
          hostItemId,
        },
        ctx.activeDrag.itemId
      );
      dragState = evaluation.status;
      if (evaluation.status === "clash") {
        clashTooltip = evaluation.reason;
      }
    } else {
      dragState = "incompatible";
    }
  }

  return (
    <div
      ref={setNodeRef}
      className="socket-pill"
      data-filled={Boolean(assignedId)}
      data-drag-state={dragState}
      data-over={isOver && dragState !== "incompatible"}
      data-focused={isFocused}
      title={
        clashTooltip ??
        (assignedId
          ? `${SOCKET_LABELS[socket]}: ${formatNodeLabel(assignedId)} (click × to remove)`
          : `Drop a ${SOCKET_LABELS[socket]} item here or click to filter Left Dock`)
      }
      onClick={(e) => {
        e.stopPropagation();
        if (!assignedId) {
          ctx.onFocusSocketFilter(
            isFocused ? null : { elementId, socket, allowControlSwap }
          );
        }
      }}
    >
      {assignedId ? (
        <>
          <span className="socket-pill-kind">{SOCKET_LABELS[socket]}</span>
          <span className="socket-pill-val">{assignedId}</span>
          <button
            type="button"
            className="socket-pill-clear"
            aria-label={`Remove ${assignedId} from ${SOCKET_LABELS[socket]}`}
            onClick={(e) => {
              e.stopPropagation();
              ctx.onRemoveElementSocket(elementId, socket);
            }}
          >
            <X size={9} />
          </button>
        </>
      ) : (
        <>
          <Plus size={9} />
          <span>{SOCKET_LABELS[socket]}</span>
        </>
      )}
    </div>
  );
}

/* ============================================================================
   SocketComposer Component
   ============================================================================ */

export interface SocketComposerRenderArgs {
  textFxId: string | null;
  controlSwapId: string | null;
}

export interface SocketComposerProps {
  elementId: string;
  label?: string;
  hostItemId?: string;
  accepts: SocketKind[];
  allowControlSwap?: boolean;
  /** Baseline sockets (e.g. from Freeform block or template resolveLabSlots). */
  sockets?: Partial<Record<SocketKind, string>>;
  className?: string;
  style?: CSSProperties;
  children: ReactNode | ((args: SocketComposerRenderArgs) => ReactNode);
}

export function SocketComposer({
  elementId,
  label,
  hostItemId,
  accepts,
  allowControlSwap = false,
  sockets: baseSockets,
  className,
  style,
  children,
}: SocketComposerProps) {
  const ctx = useSandboxContext();

  // Merge templateSockets override (takes precedence over baseSockets)
  const overrideSockets = ctx?.recipe.templateSockets[elementId];
  const mergedSockets: Partial<Record<SocketKind, string>> = {
    ...(baseSockets ?? {}),
    ...(overrideSockets ?? {}),
  };

  // Hover-to-Preview (debounced ~120ms in MixLabsStudio; skip live mount for perfWeight === 3)
  let perfPreviewNotice: string | null = null;
  const effectiveSockets: Partial<Record<SocketKind, string>> = {
    ...mergedSockets,
  };

  if (
    ctx?.editMode &&
    ctx.debouncedHover &&
    ctx.debouncedHover.elementId === elementId &&
    accepts.includes(ctx.debouncedHover.socket)
  ) {
    const hoverMeta = getDraggableMeta(ctx.debouncedHover.itemId);
    if (canAcceptInSocket(hoverMeta, ctx.debouncedHover.socket, allowControlSwap)) {
      if (hoverMeta && hoverMeta.perfWeight === 3) {
        perfPreviewNotice = `Drop to mount heavy GPU effect: ${formatNodeLabel(
          ctx.debouncedHover.itemId
        )}`;
      } else {
        effectiveSockets[ctx.debouncedHover.socket] = ctx.debouncedHover.itemId;
      }
    }
  }

  const textFxId = effectiveSockets["text-fx"] ?? null;
  const microFxId = effectiveSockets["micro-fx"] ?? null;
  const controlSwapId =
    allowControlSwap && microFxId && CONTROL_SWAP_MICRO_FX.has(microFxId)
      ? microFxId
      : null;

  // Build deterministic pipeline:
  // Core Component (with textFx + controlSwap) -> Motif -> Surface/Border -> Transform -> AudioTrigger
  const coreNode =
    typeof children === "function"
      ? children({ textFxId, controlSwapId })
      : children;

  let composed: ReactNode = coreNode;

  if (ctx) {
    // 1. Motif Overlay
    if (effectiveSockets.motif) {
      composed = wrapMotif(composed, effectiveSockets.motif, label);
    }

    // 2. Surface / Border / Non-control-swap Micro-FX Wrapper
    const surfaceId = effectiveSockets["surface-fx"];
    const borderId = effectiveSockets["border-fx"];
    const wrapMicroId =
      microFxId && !CONTROL_SWAP_MICRO_FX.has(microFxId) ? microFxId : undefined;

    if (surfaceId && !TRANSFORM_IDS.has(surfaceId)) {
      composed = wrapSurfaceOrBorder(composed, surfaceId, {
        elementId,
        theme: ctx.theme,
        epoch: ctx.epoch,
      });
    }
    if (borderId) {
      composed = wrapSurfaceOrBorder(composed, borderId, {
        elementId,
        theme: ctx.theme,
        epoch: ctx.epoch,
      });
    }
    if (wrapMicroId) {
      composed = wrapSurfaceOrBorder(composed, wrapMicroId, {
        elementId,
        theme: ctx.theme,
        epoch: ctx.epoch,
      });
    }

    // 3. Physics / Transform Wrapper
    if (surfaceId && TRANSFORM_IDS.has(surfaceId)) {
      composed = wrapTransform(composed, surfaceId, {
        elementId,
        epoch: ctx.epoch,
        reducedMotion: ctx.reducedMotion,
      });
    }

    // 4. AudioTriggerWrapper
    const soundId = effectiveSockets.audio;
    if (soundId) {
      composed = (
        <div
          onClickCapture={() => {
            if (!ctx.audioMuted) triggerVaultAudioById(soundId);
          }}
        >
          {composed}
        </div>
      );
    }
  }

  // Preview Mode: zero drop chrome, zero DnD listeners, unobstructed interaction!
  if (!ctx || !ctx.editMode) {
    return className || style ? (
      <div className={className} style={style}>
        {composed}
      </div>
    ) : (
      <>{composed}</>
    );
  }

  // Edit Mode: socket pills live in an outer sibling bar ABOVE any overflow:hidden wrapper
  return (
    <div
      className={`socket-host ${className ?? ""}`}
      data-dragging={Boolean(ctx.activeDrag)}
      style={style}
    >
      <div className="socket-pill-bar" role="group" aria-label={`${label ?? elementId} sockets`}>
        {label && <span className="socket-host-label">{label}</span>}
        {accepts.map((sock) => (
          <SocketDropPill
            key={sock}
            elementId={elementId}
            socket={sock}
            assignedId={mergedSockets[sock]}
            allowControlSwap={allowControlSwap}
            existingSockets={mergedSockets}
            hostItemId={hostItemId}
            ctx={ctx}
          />
        ))}
      </div>

      {perfPreviewNotice && (
        <div className="socket-perf-preview-badge">
          <Sparkles size={10} />
          <span>{perfPreviewNotice}</span>
        </div>
      )}

      <div className="socket-stage-body">{composed}</div>
    </div>
  );
}
