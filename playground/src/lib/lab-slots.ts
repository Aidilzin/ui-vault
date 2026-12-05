import { vaultRelations, type VaultNode } from "./vault-data";

export type SlotId =
  | "nav"
  | "hero-bg"
  | "hero-title"
  | "hero-cta"
  | "metrics"
  | "feature-cards"
  | "scroll-fx"
  | "marquee-band"
  | "ambient-section"
  | "showcase-reel"
  | "visual-plate"
  | "state-control"
  | "ai-console"
  | "overlay"
  | "route-transition"
  | "intro-preloader"
  | "cursor"
  | "curtain-footer";

export type ComposeRole =
  | "group"
  | "entrance"
  | "transform"
  | "surface-optic"
  | "text-fx"
  | "click-fx"
  | "standalone"
  | "backdrop"
  | "nav"
  | "metric"
  | "scroll"
  | "marquee"
  | "overlay"
  | "route-transition"
  | "intro-preloader"
  | "cursor"
  | "curtain-footer";

export const SLOT_SHORT_LABEL: Record<SlotId, string> = {
  nav: "→ NAV",
  "hero-bg": "→ HERO BG",
  "hero-title": "→ HERO H1",
  "hero-cta": "→ HERO CTA",
  metrics: "→ METRICS",
  "feature-cards": "→ CARDS",
  "scroll-fx": "→ SCROLL",
  "marquee-band": "→ MARQUEE",
  "ambient-section": "→ AMBIENT",
  "showcase-reel": "→ SHOWCASE",
  "visual-plate": "→ PLATE",
  "state-control": "→ CONTROL",
  "ai-console": "→ AI CONSOLE",
  overlay: "→ OVERLAY",
  "route-transition": "→ ROUTE",
  "intro-preloader": "→ INTRO",
  cursor: "→ CURSOR",
  "curtain-footer": "→ FOOTER",
};

export const SLOT_INSPECTOR_NAME: Record<SlotId, string> = {
  nav: "NAVBAR",
  "hero-bg": "HERO_BG",
  "hero-title": "HERO_TITLE",
  "hero-cta": "HERO_CTA",
  metrics: "METRICS",
  "feature-cards": "CARDS",
  "scroll-fx": "SCROLL_FX",
  "marquee-band": "MARQUEE_BAND",
  "ambient-section": "AMBIENT_SECTION",
  "showcase-reel": "SHOWCASE_REEL",
  "visual-plate": "VISUAL_PLATE",
  "state-control": "STATE_CONTROL",
  "ai-console": "AI_CONSOLE",
  overlay: "OVERLAY",
  "route-transition": "ROUTE_TRANSITION",
  "intro-preloader": "INTRO_PRELOADER",
  cursor: "CONTEXT_CURSOR",
  "curtain-footer": "CURTAIN_FOOTER",
};

/**
 * Deterministic 100% mapping of all 98 vault animation IDs to their semantic slot
 * on the live dummy website preview. Enforced automatically by scripts/check-vault.mjs.
 */
export const ANIMATION_SLOT_MAP: Record<string, SlotId> = {
  // nav (5)
  "spotlight-tabs": "nav",
  "gooey-pill-nav": "nav",
  "dock-magnify": "nav",
  "kinetic-status-pill": "nav",
  "expandable-toolbar": "nav",

  // hero-bg (13)
  "bayer-dither": "hero-bg",
  "aurora-mesh-bg": "hero-bg",
  "orbital-canvas": "hero-bg",
  "meteor-shower": "hero-bg",
  "svg-ripple-pulse": "hero-bg",
  "lamp-horizon-glow": "hero-bg",
  "eclipse-orb": "hero-bg",
  "ascii-filter": "hero-bg",
  "crt-grain-overlay": "hero-bg",
  "pixel-hover-grid": "hero-bg",
  "magnet-lines": "hero-bg",
  "flickering-telemetry-grid": "hero-bg",
  "caustics-shader-bg": "hero-bg",

  // hero-title (10)
  "scramble-text": "hero-title",
  "split-reveal": "hero-title",
  "variable-proximity": "hero-title",
  "shiny-text": "hero-title",
  "blur-text": "hero-title",
  "text-roll": "hero-title",
  "split-flap-clock": "hero-title",
  "true-focus-frame": "hero-title",
  "text-morph-swap": "hero-title",
  "line-shadow-heading": "hero-title",

  // hero-cta (9)
  "magnetic-button": "hero-cta",
  "tactile-push-button": "hero-cta",
  "magnetic-copy-spell": "hero-cta",
  "hold-to-confirm": "hero-cta",
  "tactile-press-badge": "hero-cta",
  "click-spark": "hero-cta",
  "slide-to-commit": "hero-cta",
  "liquid-fill-button": "hero-cta",
  "pull-cord-switch": "hero-cta",

  // metrics (3)
  "count-up": "metrics",
  "odometer-ticker": "metrics",
  "spring-number-flow": "metrics",

  // feature-cards (15)
  "border-spotlight": "feature-cards",
  "border-beam": "feature-cards",
  "star-border": "feature-cards",
  "spring-tilt-card": "feature-cards",
  "holographic-foil-card": "feature-cards",
  "liquid-glass-filter": "feature-cards",
  "glare-hover": "feature-cards",
  "sibling-dim": "feature-cards",
  "flip-card": "feature-cards",
  "blur-fade": "feature-cards",
  "pixel-card": "feature-cards",
  "crosshair-reticle": "feature-cards",
  "svg-turbulence-hover": "feature-cards",
  "make-way-grid": "feature-cards",
  "fluted-glass-panel": "feature-cards",

  // scroll-fx (9 = 6 Wave-1–4 + 3 Wave-5)
  "scroll-progress-bar": "scroll-fx",
  "velocity-skew": "scroll-fx",
  "tracing-scroll-beam": "scroll-fx",
  "scroll-sticky-scale": "scroll-fx",
  "progressive-blur-edge": "scroll-fx",
  "elastic-column-scroll": "scroll-fx",
  "horizontal-scroll-track": "scroll-fx",
  "curtain-stack-sections": "scroll-fx",
  "clip-reveal-media": "scroll-fx",

  // marquee-band (2)
  "infinite-marquee": "marquee-band",
  "marquee-hover-row": "marquee-band",

  // ai-console (8)
  "streaming-token-text": "ai-console",
  "reasoning-trace": "ai-console",
  "tool-call-step": "ai-console",
  "agent-approval-card": "ai-console",
  "inline-code-diff": "ai-console",
  "slash-prompt-composer": "ai-console",
  "chain-of-thought-rail": "ai-console",
  "voice-waveform-bars": "ai-console",

  // ambient-section (1)
  "kinetic-card-trail": "ambient-section",

  // showcase-reel (6)
  "coverflow-carousel": "showcase-reel",
  "stacked-card-deck": "showcase-reel",
  "accordion-gallery": "showcase-reel",
  "folder-paper-fan": "showcase-reel",
  "perspective-book": "showcase-reel",
  "cursor-media-list": "showcase-reel",

  // visual-plate (5)
  "before-after-curtain": "visual-plate",
  "optical-zoom-lens": "visual-plate",
  "scratch-reveal-card": "visual-plate",
  "animated-connector-beam": "visual-plate",
  "target-bracket-cursor": "visual-plate",

  // state-control (3)
  "detent-rotary-knob": "state-control",
  "elastic-slider": "state-control",
  "rotary-type-dial": "state-control",

  // overlay (2)
  "velocity-dismiss-drawer": "overlay",
  "stacked-toast-deck": "overlay",

  // Wave-5 page-flow dedicated slots (7)
  "curtain-wipe-transition": "route-transition",
  "stair-shutter-transition": "route-transition",
  "shared-element-morph": "route-transition",
  "counter-curtain-intro": "intro-preloader",
  "expanding-frame-intro": "intro-preloader",
  "context-morph-cursor": "cursor",
  "sticky-curtain-footer": "curtain-footer",
};

/**
 * Composition role for layered outer-to-inner decorator pipelines:
 * entrance -> transform -> surface-optic -> motif-chrome -> text-fx -> click-fx.
 */
export const ANIMATION_COMPOSE_ROLE: Record<string, ComposeRole> = {
  // group wrappers
  "sibling-dim": "group",
  "make-way-grid": "group",

  // entrance wrappers
  "blur-fade": "entrance",
  "split-reveal": "entrance",
  "blur-text": "entrance",
  "clip-reveal-media": "entrance",

  // transform wrappers
  "spring-tilt-card": "transform",
  "velocity-skew": "transform",
  "magnetic-button": "transform",

  // surface-optic wrappers
  "border-spotlight": "surface-optic",
  "border-beam": "surface-optic",
  "glare-hover": "surface-optic",
  "holographic-foil-card": "surface-optic",
  "pixel-card": "surface-optic",
  "star-border": "surface-optic",
  "liquid-glass-filter": "surface-optic",
  "fluted-glass-panel": "surface-optic",
  "crosshair-reticle": "surface-optic",
  "svg-turbulence-hover": "surface-optic",
  "liquid-fill-button": "surface-optic",
  "tactile-push-button": "surface-optic",
  "tactile-press-badge": "surface-optic",
  "magnetic-copy-spell": "surface-optic",
  "flip-card": "surface-optic",

  // text-fx
  "shiny-text": "text-fx",
  "scramble-text": "text-fx",
  "line-shadow-heading": "text-fx",
  "variable-proximity": "text-fx",
  "text-morph-swap": "text-fx",
  "text-roll": "text-fx",
  "true-focus-frame": "text-fx",
  "split-flap-clock": "text-fx",

  // click-fx
  "click-spark": "click-fx",

  // page-flow roles
  "curtain-wipe-transition": "route-transition",
  "stair-shutter-transition": "route-transition",
  "shared-element-morph": "route-transition",
  "counter-curtain-intro": "intro-preloader",
  "expanding-frame-intro": "intro-preloader",
  "context-morph-cursor": "cursor",
  "sticky-curtain-footer": "curtain-footer",
  "horizontal-scroll-track": "scroll",
  "curtain-stack-sections": "scroll",
  "cursor-media-list": "standalone",

  // standalone interactive widgets
  "stacked-card-deck": "standalone",
  "coverflow-carousel": "standalone",
  "before-after-curtain": "standalone",
  "folder-paper-fan": "standalone",
  "scratch-reveal-card": "standalone",
  "hold-to-confirm": "standalone",
  "slide-to-commit": "standalone",
  "detent-rotary-knob": "standalone",
  "elastic-slider": "standalone",
  "pull-cord-switch": "standalone",
  "optical-zoom-lens": "standalone",
  "target-bracket-cursor": "standalone",
  "rotary-type-dial": "standalone",
  "kinetic-card-trail": "standalone",
  "accordion-gallery": "standalone",
  "perspective-book": "standalone",
  "animated-connector-beam": "standalone",
  "streaming-token-text": "standalone",
  "reasoning-trace": "standalone",
  "tool-call-step": "standalone",
  "agent-approval-card": "standalone",
  "inline-code-diff": "standalone",
  "slash-prompt-composer": "standalone",
  "chain-of-thought-rail": "standalone",
  "voice-waveform-bars": "standalone",
};

export function getAnimationSlot(animationId: string): SlotId {
  return ANIMATION_SLOT_MAP[animationId] ?? "visual-plate";
}

export function getComposeRole(animationId: string): ComposeRole {
  if (ANIMATION_COMPOSE_ROLE[animationId]) return ANIMATION_COMPOSE_ROLE[animationId];
  const slot = getAnimationSlot(animationId);
  if (slot === "hero-bg") return "backdrop";
  if (slot === "nav") return "nav";
  if (slot === "metrics") return "metric";
  if (slot === "scroll-fx") return "scroll";
  if (slot === "marquee-band") return "marquee";
  if (slot === "overlay") return "overlay";
  return "standalone";
}

export function getSlotBadgeLabel(animationId: string): string {
  return SLOT_SHORT_LABEL[getAnimationSlot(animationId)];
}

export interface ResolvedLabSlots {
  nav: string[];
  heroBgPrimary: string | null;
  heroBgSecondary: string | null;
  heroTitle: string[];
  heroTitlePrimary: string | null;
  heroTitleSecondary: string | null;
  heroCta: string[];
  metrics: string[];
  featureCards: string[];
  scrollFx: string[];
  marqueeBand: string[];
  ambientSection: string[];
  showcaseReel: string[];
  visualPlate: string[];
  stateControl: string[];
  aiConsole: string[];
  overlay: string[];
  routeTransition: string[];
  introPreloader: string[];
  cursor: string[];
  curtainFooter: string[];
}

export function resolveLabSlots(animationIds: string[]): ResolvedLabSlots {
  const result: ResolvedLabSlots = {
    nav: [],
    heroBgPrimary: null,
    heroBgSecondary: null,
    heroTitle: [],
    heroTitlePrimary: null,
    heroTitleSecondary: null,
    heroCta: [],
    metrics: [],
    featureCards: [],
    scrollFx: [],
    marqueeBand: [],
    ambientSection: [],
    showcaseReel: [],
    visualPlate: [],
    stateControl: [],
    aiConsole: [],
    overlay: [],
    routeTransition: [],
    introPreloader: [],
    cursor: [],
    curtainFooter: [],
  };

  for (const id of animationIds) {
    const slot = getAnimationSlot(id);
    switch (slot) {
      case "nav":
        result.nav.push(id);
        break;
      case "hero-bg":
        if (!result.heroBgPrimary) {
          result.heroBgPrimary = id;
        } else if (!result.heroBgSecondary) {
          result.heroBgSecondary = id;
        } else {
          result.ambientSection.push(id);
        }
        break;
      case "hero-title":
        result.heroTitle.push(id);
        if (id === "split-flap-clock") {
          if (!result.heroTitleSecondary) result.heroTitleSecondary = id;
        } else if (!result.heroTitlePrimary) {
          result.heroTitlePrimary = id;
        } else if (!result.heroTitleSecondary) {
          result.heroTitleSecondary = id;
        }
        break;
      case "hero-cta":
        result.heroCta.push(id);
        break;
      case "metrics":
        result.metrics.push(id);
        break;
      case "feature-cards":
        result.featureCards.push(id);
        break;
      case "scroll-fx":
        result.scrollFx.push(id);
        break;
      case "marquee-band":
        result.marqueeBand.push(id);
        break;
      case "ambient-section":
        result.ambientSection.push(id);
        break;
      case "showcase-reel":
        result.showcaseReel.push(id);
        break;
      case "visual-plate":
        result.visualPlate.push(id);
        break;
      case "state-control":
        result.stateControl.push(id);
        break;
      case "ai-console":
        result.aiConsole.push(id);
        break;
      case "overlay":
        result.overlay.push(id);
        break;
      case "route-transition":
        result.routeTransition.push(id);
        break;
      case "intro-preloader":
        result.introPreloader.push(id);
        break;
      case "cursor":
        result.cursor.push(id);
        break;
      case "curtain-footer":
        result.curtainFooter.push(id);
        break;
    }
  }

  return result;
}

/* ============================================================================
   Sandbox Capability Taxonomy & Nested Socket Model (Milestone 1)
   ============================================================================ */

export type SocketKind =
  | "theme"
  | "layout"
  | "backdrop"
  | "texture"
  | "typography"
  | "cursor"
  | "audio"
  | "block"
  | "text-fx"
  | "surface-fx"
  | "border-fx"
  | "micro-fx"
  | "motif";

export type ExclusivityGroup = "cursor" | "backdrop" | "pointer-capture";

export interface VaultDraggableMeta {
  id: string;
  provides: SocketKind;
  accepts?: SocketKind[];
  exclusivityGroup?: ExclusivityGroup;
  perfWeight: 1 | 2 | 3;
  /** True for standalone control-swap micro-fx (only valid in CTA/control sockets, not generic card wrappers). */
  controlSwap?: boolean;
  /** True for continuous ambient/looping kinetic animations counted toward the Motion Noise Budget. */
  continuousMotion?: boolean;
}

export interface PlacedElement {
  instanceId: string;
  itemId: string;
  label?: string;
  /** Host archetype for Freeform Stage blocks (e.g. "headline", "card", "cta", or "vault" for real vault patterns/telemetry/widgets). */
  hostKind?: "headline" | "card" | "cta" | "vault";
  sockets: Partial<Record<SocketKind, string>>;
}

export interface SandboxRecipe {
  mode: "template" | "freeform";
  templateId: "landing" | "workbench" | "editorial" | "studio";
  globals: {
    theme: string;
    layout: string | null;
    backdrop: string | null;
    texture: string | null;
    typography: string | null;
    cursor: string | null;
    audio: string | null;
  };
  regions: {
    freeform: PlacedElement[];
  };
  /** Element-level socket overrides for Template Mode (takes precedence over resolveLabSlots). */
  templateSockets: Record<string, Partial<Record<SocketKind, string>>>;
  /** Active template-level animation/block IDs for auditing full recipes. */
  activeAnimationIds: string[];
  activePatternIds: string[];
  activeTelemetryIds: string[];
  activeMotifIds: string[];
}

export const SOCKET_LABELS: Record<SocketKind, string> = {
  theme: "Style",
  layout: "Layout",
  backdrop: "Backdrop",
  texture: "Texture",
  typography: "Typography",
  cursor: "Cursor",
  audio: "Sound",
  block: "Block",
  "text-fx": "Text FX",
  "surface-fx": "Surface",
  "border-fx": "Border",
  "micro-fx": "Micro FX",
  motif: "Motif",
};

export const GLOBAL_SOCKETS: SocketKind[] = [
  "theme",
  "layout",
  "backdrop",
  "texture",
  "typography",
  "cursor",
  "audio",
];

export const ELEMENT_SOCKETS: SocketKind[] = [
  "text-fx",
  "surface-fx",
  "border-fx",
  "micro-fx",
  "audio",
  "motif",
];

/** Standalone button/control micro-fx that swap a CTA control rather than wrapping arbitrary cards. */
export const CONTROL_SWAP_MICRO_FX = new Set<string>([
  "hold-to-confirm",
  "slide-to-commit",
  "liquid-fill-button",
  "tactile-push-button",
  "pull-cord-switch",
  "tactile-press-badge",
  "magnetic-copy-spell",
]);

const BORDER_FX_IDS = new Set<string>([
  "border-spotlight",
  "border-beam",
  "star-border",
  "crosshair-reticle",
]);

const SURFACE_FX_IDS = new Set<string>([
  "spring-tilt-card",
  "holographic-foil-card",
  "liquid-glass-filter",
  "glare-hover",
  "fluted-glass-panel",
  "pixel-card",
  "svg-turbulence-hover",
  "blur-fade",
  "flip-card",
  "velocity-skew",
  "magnetic-button",
]);

const CURSOR_IDS = new Set<string>([
  "context-morph-cursor",
  "target-bracket-cursor",
]);

const POINTER_CAPTURE_IDS = new Set<string>([
  "scratch-reveal-card",
  "spring-tilt-card",
  "optical-zoom-lens",
  "before-after-curtain",
  "holographic-foil-card",
  "detent-rotary-knob",
  "elastic-slider",
  "slide-to-commit",
  "signature-ink-pad",
]);

const HEAVY_PERF_IDS = new Set<string>([
  "aurora-mesh-bg",
  "caustics-shader-bg",
  "orbital-canvas",
  "bayer-dither",
  "flickering-telemetry-grid",
  "pixel-hover-grid",
  "svg-turbulence-hover",
  "liquid-glass-filter",
  "crt-grain-overlay",
  "kinetic-card-trail",
]);

const CONTINUOUS_MOTION_IDS = new Set<string>([
  "aurora-mesh-bg",
  "caustics-shader-bg",
  "orbital-canvas",
  "bayer-dither",
  "flickering-telemetry-grid",
  "meteor-shower",
  "svg-ripple-pulse",
  "eclipse-orb",
  "ascii-filter",
  "infinite-marquee",
  "border-beam",
  "star-border",
  "shiny-text",
  "text-morph-swap",
  "animated-connector-beam",
  "voice-waveform-bars",
  "streaming-token-text",
  "braille-spinner",
  "orbital-ring-loader",
  "stepped-block-loader",
]);

const DEFAULT_BLOCK_ACCEPTS: SocketKind[] = [
  "surface-fx",
  "border-fx",
  "audio",
  "motif",
];

function deriveMetaForNode(node: VaultNode): VaultDraggableMeta {
  // Base perf weight from node metadata
  let perfWeight: 1 | 2 | 3 = 1;
  if (HEAVY_PERF_IDS.has(node.id)) {
    perfWeight = 3;
  } else if ("perfTier" in node) {
    if (node.perfTier === "high") perfWeight = 3;
    else if (node.perfTier === "medium") perfWeight = 2;
  } else if (node.kind === "texture" && node.mechanism === "svg-turbulence") {
    perfWeight = 3;
  }

  const continuousMotion = CONTINUOUS_MOTION_IDS.has(node.id);

  switch (node.kind) {
    case "style":
      return { id: node.id, provides: "theme", perfWeight: 1 };
    case "layout":
      return { id: node.id, provides: "layout", perfWeight: 1 };
    case "texture":
      return { id: node.id, provides: "texture", perfWeight };
    case "typography":
      return { id: node.id, provides: "typography", perfWeight: 1 };
    case "audio":
      return { id: node.id, provides: "audio", perfWeight: 1 };
    case "motif":
      return {
        id: node.id,
        provides: "motif",
        perfWeight: 1,
        continuousMotion,
      };
    case "pattern":
    case "telemetry":
      return {
        id: node.id,
        provides: "block",
        accepts: [...DEFAULT_BLOCK_ACCEPTS],
        exclusivityGroup: POINTER_CAPTURE_IDS.has(node.id)
          ? "pointer-capture"
          : undefined,
        perfWeight,
        continuousMotion,
      };
    case "animation": {
      const slot = ANIMATION_SLOT_MAP[node.id];
      if (CURSOR_IDS.has(node.id)) {
        return {
          id: node.id,
          provides: "cursor",
          exclusivityGroup: "cursor",
          perfWeight: Math.max(perfWeight, 2) as 1 | 2 | 3,
          continuousMotion: true,
        };
      }
      if (slot === "hero-bg") {
        return {
          id: node.id,
          provides: "backdrop",
          exclusivityGroup: "backdrop",
          perfWeight: Math.max(perfWeight, 2) as 1 | 2 | 3,
          continuousMotion,
        };
      }
      if (node.mechanic === "text-kinetic" && node.id !== "marquee-hover-row") {
        return {
          id: node.id,
          provides: "text-fx",
          perfWeight,
          continuousMotion,
        };
      }
      if (BORDER_FX_IDS.has(node.id)) {
        return {
          id: node.id,
          provides: "border-fx",
          perfWeight,
          continuousMotion,
        };
      }
      if (SURFACE_FX_IDS.has(node.id)) {
        return {
          id: node.id,
          provides: "surface-fx",
          exclusivityGroup: POINTER_CAPTURE_IDS.has(node.id)
            ? "pointer-capture"
            : undefined,
          perfWeight,
          continuousMotion,
        };
      }
      if (node.mechanic === "micro-feedback" && (slot === "hero-cta" || node.id === "click-spark")) {
        return {
          id: node.id,
          provides: "micro-fx",
          controlSwap: CONTROL_SWAP_MICRO_FX.has(node.id),
          exclusivityGroup: POINTER_CAPTURE_IDS.has(node.id)
            ? "pointer-capture"
            : undefined,
          perfWeight,
          continuousMotion,
        };
      }
      // Everything else (layout-morph, page-flow, ai-agentic, showcase-reel, visual-plate, state-control, scroll-fx, nav, metrics, overlay)
      return {
        id: node.id,
        provides: "block",
        accepts: [...DEFAULT_BLOCK_ACCEPTS],
        exclusivityGroup: POINTER_CAPTURE_IDS.has(node.id)
          ? "pointer-capture"
          : undefined,
        perfWeight,
        continuousMotion,
      };
    }
  }
}

/** Programmatically derived draggable capability metadata for every item in relations.json. */
export const VAULT_DRAGGABLE_META: Record<string, VaultDraggableMeta> = (() => {
  const map: Record<string, VaultDraggableMeta> = {};
  for (const node of vaultRelations.nodes) {
    map[node.id] = deriveMetaForNode(node);
  }
  return map;
})();

export function getDraggableMeta(itemId: string): VaultDraggableMeta | null {
  return VAULT_DRAGGABLE_META[itemId] ?? null;
}

export function getItemsBySocketKind(kind: SocketKind): VaultDraggableMeta[] {
  return Object.values(VAULT_DRAGGABLE_META).filter((m) => m.provides === kind);
}

/** Check if a dragged item can be accepted by a specific socket (enforcing controlSwap restriction). */
export function canAcceptInSocket(
  meta: VaultDraggableMeta | null,
  socket: SocketKind,
  allowControlSwap = false
): boolean {
  if (!meta) return false;
  if (meta.provides !== socket) return false;
  if (socket === "micro-fx" && meta.controlSwap && !allowControlSwap) {
    return false;
  }
  return true;
}
