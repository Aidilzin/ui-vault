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
