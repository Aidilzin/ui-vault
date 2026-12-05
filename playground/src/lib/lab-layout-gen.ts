/**
 * Seeded layout generator for the four Labs templates (Part C).
 *
 * `generateLayoutPlan(template, seed, ctx)` is pure + deterministic: the same (template, seed, ctx)
 * always yields the same plan. The plan never switches the template archetype; it only varies
 * section order, per-section variants (applied as `data-*` attributes + CSS in dummy-site.css),
 * rhythm tokens (`--dl-gap`, `--dl-maxw`, ...) and the feature-card count/arrangement.
 *
 * Uses the independent "layout" RNG namespace so effect scatter never shifts the layout.
 */
import {
  chance,
  pick,
  rangeInt,
  rngFor,
  shuffleSeeded,
  type Rng,
} from "./lab-random";

export type LayoutTemplateId = "landing" | "studio" | "editorial" | "workbench";

export type CardLayout = "cols-3" | "grid-2x2" | "bento-lead" | "staggered-masonry" | "list-rows";

export interface LayoutCtx {
  /**
   * Which optional sections currently have content. A key mapped to `false` is dropped from the
   * order; missing keys count as active.
   */
  active?: Readonly<Record<string, boolean>>;
  /** Workbench: a ResizableSplitPane owns center + inspector, so the inspector cannot be a drawer. */
  hasSplitPane?: boolean;
}

export interface LayoutRhythm {
  /** Vertical gap between sections in px. */
  gap: number;
  /** CSS max-width for the section stack ("none" or a px value). */
  maxw: string;
  align: "start" | "center";
  /** Alternate surface bands behind every other section. */
  bands: boolean;
  /** Editorial measure in ch. */
  measure: number;
}

export interface LayoutPlan {
  template: LayoutTemplateId;
  seed: number;
  /** True for the "no randomness" plan (no provider): reproduces the original hard-coded layout. */
  isDefault: boolean;
  /** Ordered section keys (hero/closing are fixed elsewhere). Includes floating dividers. */
  order: string[];
  /** Variant names keyed by slot (hero, cards, metrics, work, toc, figure, ...). */
  variants: Record<string, string>;
  flags: Record<string, boolean>;
  cardCount: number;
  rhythm: LayoutRhythm;
  /** CSS custom properties for the section stack. */
  cssVars: Record<string, string>;
  summary: string;
}

/** Keys that are decorative dividers rather than real sections. */
export const DIVIDER_KEYS: ReadonlySet<string> = new Set(["fleuron", "ruler", "divider"]);

const LANDING_MIDDLE = ["marquee", "telemetry", "capabilities", "pricing", "architecture"] as const;
const STUDIO_MIDDLE = [
  "telemetry",
  "marquee",
  "work",
  "morph",
  "cursor",
  "track",
  "craft",
  "curtain",
  "chapter",
] as const;

const CARD_LAYOUT_COUNTS: Record<CardLayout, readonly number[]> = {
  "cols-3": [3, 6],
  "grid-2x2": [4, 6],
  "bento-lead": [4, 5, 6],
  "staggered-masonry": [3, 5, 6],
  "list-rows": [3, 4, 5],
};

const CARD_LABEL: Record<CardLayout, string> = {
  "cols-3": "3-col",
  "grid-2x2": "2×2",
  "bento-lead": "bento",
  "staggered-masonry": "stagger",
  "list-rows": "rows",
};

const HERO_LABEL: Record<string, string> = {
  "split-left": "split",
  "split-right": "split-flip",
  "centered-stack": "centered",
  "offset-asymmetric": "offset",
  reel: "reel",
  split: "split",
  giant: "giant",
};

function isActive(ctx: LayoutCtx, key: string): boolean {
  return ctx.active?.[key] !== false;
}

/** Drop inactive sections, then float decorative dividers between the remaining sections. */
function floatDividers(rng: Rng, sections: string[], dividers: string[]): string[] {
  const out = [...sections];
  for (const d of dividers) {
    // Never first (right under the hero) and never last (right above the closing block).
    const slot = out.length <= 1 ? out.length : rangeInt(rng, 1, out.length - 1);
    out.splice(slot, 0, d);
  }
  return out;
}

function realSectionCount(order: readonly string[]): number {
  return order.filter((k) => !DIVIDER_KEYS.has(k)).length;
}

function baseRhythm(rng: Rng): LayoutRhythm {
  return {
    gap: pick(rng, [14, 18, 22, 28, 36]),
    maxw: pick(rng, ["none", "none", "1120px", "960px"]),
    align: pick(rng, ["center", "center", "start"] as const),
    bands: chance(rng, 0.5),
    measure: rangeInt(rng, 58, 68),
  };
}

function rhythmVars(r: LayoutRhythm): Record<string, string> {
  return {
    "--dl-gap": `${r.gap}px`,
    "--dl-maxw": r.maxw,
    "--dl-measure": `${r.measure}ch`,
  };
}

/** The original, hard-coded arrangement. Used whenever there is no seed provider. */
export function defaultLayoutPlan(template: LayoutTemplateId, ctx: LayoutCtx = {}): LayoutPlan {
  const rhythm: LayoutRhythm = { gap: 22, maxw: "none", align: "start", bands: false, measure: 62 };
  let order: string[];
  let variants: Record<string, string>;
  const flags: Record<string, boolean> = {};
  switch (template) {
    case "landing":
      order = ["marquee", "telemetry", "capabilities", "fleuron", "pricing", "ruler", "architecture"];
      variants = { hero: "split-left", cards: "default", metrics: "strip", pricing: "split", arch: "split" };
      break;
    case "studio":
      order = [
        "telemetry",
        "marquee",
        "ruler",
        "work",
        "morph",
        "cursor",
        "track",
        "craft",
        "curtain",
        "chapter",
        "fleuron",
      ];
      variants = { hero: "reel", work: "grid" };
      break;
    case "editorial":
      order = ["abstract", "divider", "measure", "ruler", "motion", "colophon"];
      variants = { toc: "left", figure: "inline" };
      flags.dropcap = true;
      flags.pullquote = true;
      break;
    default:
      order = [];
      variants = { explorer: "left", inspector: "right", ratio: "balanced", density: "default" };
  }
  order = order.filter((k) => isActive(ctx, k));
  return {
    template,
    seed: 0,
    isDefault: true,
    order,
    variants,
    flags,
    cardCount: 3,
    rhythm,
    cssVars: {},
    summary: "",
  };
}

function pickCards(rng: Rng): { layout: CardLayout; count: number } {
  const layout = pick(rng, Object.keys(CARD_LAYOUT_COUNTS) as CardLayout[]);
  return { layout, count: pick(rng, CARD_LAYOUT_COUNTS[layout]) };
}

function landingPlan(rng: Rng, seed: number, ctx: LayoutCtx): LayoutPlan {
  const hero = pick(rng, ["split-left", "split-right", "centered-stack", "offset-asymmetric"]);
  const { layout, count } = pickCards(rng);
  const metrics = pick(rng, ["strip", "big-number"]);
  const pricing = pick(rng, ["split", "flip"]);
  const arch = pick(rng, ["split", "flip"]);
  const rhythm = baseRhythm(rng);

  let middle: string[] = shuffleSeeded<string>(rng, LANDING_MIDDLE).filter((k) => isActive(ctx, k));
  // The social-proof strip reads best hugging the hero; give it a head start.
  if (middle.includes("marquee") && chance(rng, 0.5)) {
    middle = ["marquee", ...middle.filter((k) => k !== "marquee")];
  }
  const order = floatDividers(rng, middle, ["fleuron", "ruler"].filter((k) => isActive(ctx, k)));

  return {
    template: "landing",
    seed,
    isDefault: false,
    order,
    variants: { hero, cards: layout, metrics, pricing, arch },
    flags: {},
    cardCount: count,
    rhythm,
    cssVars: rhythmVars(rhythm),
    summary: `Hero ${HERO_LABEL[hero]} · Cards ${CARD_LABEL[layout]} · ${realSectionCount(order)} sections`,
  };
}

function studioPlan(rng: Rng, seed: number, ctx: LayoutCtx): LayoutPlan {
  const hero = pick(rng, ["reel", "split", "giant"]);
  const work = pick(rng, ["masonry", "rows", "big"]);
  const rhythm = baseRhythm(rng);

  const middle: string[] = shuffleSeeded<string>(rng, STUDIO_MIDDLE).filter((k) => isActive(ctx, k));
  // Curtain-stack and the horizontal track both hijack scroll; keep them from touching so each
  // one gets room to play.
  for (let i = 0; i < middle.length - 1; i++) {
    const a = middle[i];
    const b = middle[i + 1];
    if ((a === "curtain" && b === "track") || (a === "track" && b === "curtain")) {
      const swapWith = (i + 2) % middle.length;
      [middle[i + 1], middle[swapWith]] = [middle[swapWith] as string, middle[i + 1] as string];
    }
  }
  const order = floatDividers(rng, middle, ["ruler", "fleuron"].filter((k) => isActive(ctx, k)));

  const workLabel = work === "big" ? "single" : work;
  return {
    template: "studio",
    seed,
    isDefault: false,
    order,
    variants: { hero, work },
    flags: {},
    cardCount: 4,
    rhythm,
    cssVars: rhythmVars(rhythm),
    summary: `Hero ${HERO_LABEL[hero]} · Work ${workLabel} · ${realSectionCount(order)} blocks`,
  };
}

function editorialPlan(rng: Rng, seed: number, ctx: LayoutCtx): LayoutPlan {
  const toc = pick(rng, ["left", "right", "inline-top"]);
  const figure = pick(rng, ["inline", "full-bleed", "margin"]);
  const dropcap = chance(rng, 0.65);
  const pullquote = chance(rng, 0.7);
  const rhythm = baseRhythm(rng);

  // abstract stays first (it owns the title) and colophon stays last; the two body chapters swap.
  const chapters = shuffleSeeded(rng, ["measure", "motion"]);
  const ruler = isActive(ctx, "ruler") ? ["ruler"] : [];
  const middle = floatDividers(rng, chapters, ruler);
  const order = ["abstract", "divider", ...middle, "colophon"];

  const figLabel = figure === "full-bleed" ? "bleed" : figure;
  return {
    template: "editorial",
    seed,
    isDefault: false,
    order,
    variants: { toc, figure },
    flags: { dropcap, pullquote },
    cardCount: 3,
    rhythm,
    cssVars: rhythmVars(rhythm),
    summary: `TOC ${toc === "inline-top" ? "top" : toc} · Fig ${figLabel} · ${rhythm.measure}ch`,
  };
}

function workbenchPlan(rng: Rng, seed: number, ctx: LayoutCtx): LayoutPlan {
  const explorer = pick(rng, ["left", "left", "right"]);
  const inspector = ctx.hasSplitPane ? "right" : pick(rng, ["right", "right", "drawer"]);
  const ratio = pick(rng, ["balanced", "wide-center", "wide-side"]);
  const density = pick(rng, ["comfy", "dense"]);
  const rhythm = baseRhythm(rng);

  return {
    template: "workbench",
    seed,
    isDefault: false,
    order: [],
    variants: { explorer, inspector, ratio, density },
    flags: {},
    cardCount: 3,
    rhythm,
    cssVars: {},
    summary: `Explorer ${explorer} · Inspector ${inspector} · ${density}`,
  };
}

export function generateLayoutPlan(
  template: LayoutTemplateId,
  seed: number,
  ctx: LayoutCtx = {}
): LayoutPlan {
  const rng = rngFor(seed, "layout");
  switch (template) {
    case "landing":
      return landingPlan(rng, seed, ctx);
    case "studio":
      return studioPlan(rng, seed, ctx);
    case "editorial":
      return editorialPlan(rng, seed, ctx);
    case "workbench":
      return workbenchPlan(rng, seed, ctx);
  }
}
