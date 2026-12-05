import { chance, range, rangeInt, rngFor, shuffleSeeded } from "./lab-random";
import { getComposeRole } from "./lab-slots";

/**
 * Instance-level effect scatter.
 *
 * Instead of applying a decorator animation to EVERY card / button / heading (which is what
 * Labs used to do, and what made velocity-skew lag the whole page), each selected decorator is
 * assigned to a seeded random subset of the eligible "targets" currently rendered on the page.
 * Same seed + same targets => identical result.
 */
export type TargetKind =
  | "card"
  | "button"
  | "heading"
  | "metric"
  | "media"
  | "panel"
  | "nav-item"
  | "chip"
  /** A vault component's rendered slot (id `component:<vault-id>`); only ever receives forced effects. */
  | "component";

export interface ScatterTargetDef {
  id: string;
  kind: TargetKind;
}

/** Which kinds of target each decorator may land on. */
export const SCATTER_TARGETS: Record<string, TargetKind[]> = {
  // entrance
  "blur-fade": ["card", "media", "panel", "chip"],
  // transform
  "velocity-skew": ["card", "media", "heading", "panel"],
  "spring-tilt-card": ["card", "media", "panel"],
  "magnetic-button": ["button", "chip", "nav-item"],
  "scroll-sticky-scale": ["panel", "media", "card"],
  // surface-optic
  "border-spotlight": ["card", "panel", "button"],
  "border-beam": ["card", "panel"],
  "glare-hover": ["card", "media", "panel"],
  "holographic-foil-card": ["card", "media"],
  "pixel-card": ["card", "panel"],
  "star-border": ["card", "button", "chip"],
  "liquid-glass-filter": ["card", "panel"],
  "fluted-glass-panel": ["card", "media"],
  "crosshair-reticle": ["card", "media"],
  "svg-turbulence-hover": ["card", "media"],
  "flip-card": ["card"],
  "liquid-fill-button": ["button"],
  "tactile-push-button": ["button"],
  // text-fx (hero title keeps its own text-fx; shiny-text additionally sprinkles on labels)
  "shiny-text": ["button"],
  // click-fx
  "click-spark": ["button", "chip", "nav-item"],
  // metrics
  "count-up": ["metric"],
  "odometer-ticker": ["metric"],
};

/** Decorators rendered by the target's own children function (not generic wrappers). */
export const INLINE_FX = new Set([
  "liquid-fill-button",
  "tactile-push-button",
  "shiny-text",
  "count-up",
  "odometer-ticker",
]);

const HEAVY_CAP = 2;
const DEFAULT_CAP = 3;
const EXTRA_CHANCE = 0.35;
const MAX_DECORATORS_PER_TARGET = 2;

const CAPS: Record<string, number> = {
  "velocity-skew": HEAVY_CAP,
  "spring-tilt-card": HEAVY_CAP,
  "pixel-card": HEAVY_CAP,
};

export type ScatterParams = Record<string, number>;

export interface ScatterInstance {
  animId: string;
  params: ScatterParams;
}

export type ScatterAssignment = Map<string, ScatterInstance[]>;

export interface ScatterResult {
  assignment: ScatterAssignment;
  /** Instance count per animation id (only ids with >= 1 instance). */
  counts: Record<string, number>;
  /** e.g. "skew ×2 · spotlight ×3" (random part only) */
  summary: string;
  /** e.g. "Pinned: button ← magnetic, spark · card ← spotlight" (empty when nothing is linked). */
  pinnedSummary: string;
}

/** Explicit effect links: target key (a TargetKind, or `component:<id>`) -> effects forced onto it. */
export type ForcedFx = Readonly<Record<string, readonly string[]>>;

export const COMPONENT_TARGET_PREFIX = "component:";

export function isScatterId(animId: string): boolean {
  return animId in SCATTER_TARGETS;
}

/** Compose role used for per-target exclusivity (scroll-fx/metrics get mapped to sensible roles). */
export function scatterRole(animId: string): string {
  if (animId === "velocity-skew" || animId === "scroll-sticky-scale") return "transform";
  if (animId === "count-up" || animId === "odometer-ticker") return "metric";
  return getComposeRole(animId);
}

const SHORT_NAME: Record<string, string> = {
  "velocity-skew": "skew",
  "spring-tilt-card": "tilt",
  "magnetic-button": "magnetic",
  "scroll-sticky-scale": "sticky-scale",
  "border-spotlight": "spotlight",
  "border-beam": "beam",
  "glare-hover": "glare",
  "holographic-foil-card": "foil",
  "pixel-card": "pixel",
  "star-border": "star",
  "liquid-glass-filter": "glass",
  "fluted-glass-panel": "fluted",
  "crosshair-reticle": "reticle",
  "svg-turbulence-hover": "turbulence",
  "flip-card": "flip",
  "liquid-fill-button": "liquid-fill",
  "tactile-push-button": "tactile",
  "shiny-text": "shiny",
  "click-spark": "spark",
  "count-up": "count-up",
  "odometer-ticker": "odometer",
  "blur-fade": "blur-fade",
};

function makeParams(animId: string, targetId: string, seed: number): ScatterParams {
  const rng = rngFor(seed, `param:${targetId}:${animId}`);
  switch (animId) {
    case "velocity-skew":
      return { amp: range(rng, 2, 6) * (chance(rng, 0.5) ? 1 : -1) };
    case "spring-tilt-card":
      return { tilt: range(rng, 6, 12) };
    case "scroll-sticky-scale":
      return { from: range(rng, 0.92, 0.97) };
    case "blur-fade":
      return { delay: rangeInt(rng, 0, 320) };
    case "magnetic-button":
      return { strength: range(rng, 0.25, 0.42) };
    case "border-spotlight":
      return { radius: rangeInt(rng, 150, 230) };
    case "star-border":
      return { speed: range(rng, 3.5, 6) };
    case "border-beam":
      return { speed: range(rng, 3.5, 6) };
    case "click-spark":
      return { count: rangeInt(rng, 8, 14) };
    default:
      return {};
  }
}

export function assignScatter(
  selectedIds: readonly string[],
  targets: readonly ScatterTargetDef[],
  seed: number,
  forced: ForcedFx = {}
): ScatterResult {
  const assignment: ScatterAssignment = new Map();
  const counts: Record<string, number> = {};
  const sortedTargets = [...targets].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const anims = Array.from(new Set(selectedIds.filter(isScatterId)));

  const roleUsed = new Map<string, Set<string>>();
  const canTake = (t: ScatterTargetDef, animId: string, force = false): boolean => {
    if (!force && !SCATTER_TARGETS[animId]?.includes(t.kind)) return false;
    const list = assignment.get(t.id);
    if (list && list.length >= MAX_DECORATORS_PER_TARGET) return false;
    if (list?.some((i) => i.animId === animId)) return false;
    return !roleUsed.get(t.id)?.has(scatterRole(animId));
  };
  const give = (t: ScatterTargetDef, animId: string) => {
    const list = assignment.get(t.id) ?? [];
    list.push({ animId, params: makeParams(animId, t.id, seed) });
    assignment.set(t.id, list);
    const roles = roleUsed.get(t.id) ?? new Set<string>();
    roles.add(scatterRole(animId));
    roleUsed.set(t.id, roles);
    counts[animId] = (counts[animId] ?? 0) + 1;
  };

  // Pass 1 - Explicit effect links win: a linked effect lands on EVERY target of that kind (or on the
  // named component slot), still honouring the one-per-role and max-2-decorators caps.
  const linked = new Set<string>();
  const pinnedParts: string[] = [];
  const selectedSet = new Set(anims);
  for (const [key, ids] of Object.entries(forced)) {
    const isComponent = key.startsWith(COMPONENT_TARGET_PREFIX);
    const wanted = ids.filter(
      (id) => selectedSet.has(id) && (isComponent ? !INLINE_FX.has(id) : SCATTER_TARGETS[id]?.includes(key as TargetKind))
    );
    if (wanted.length === 0) continue;
    const hits = sortedTargets.filter((t) => (isComponent ? t.id === key : t.kind === key));
    const placed = new Set<string>();
    for (const t of hits) {
      for (const animId of wanted) {
        if (canTake(t, animId, true)) {
          give(t, animId);
          placed.add(animId);
        }
      }
    }
    if (placed.size > 0) {
      for (const id of placed) linked.add(id);
      const label = isComponent ? key.slice(COMPONENT_TARGET_PREFIX.length) : key;
      pinnedParts.push(`${label} ← ${[...placed].map((id) => SHORT_NAME[id] ?? id).join(", ")}`);
    }
  }

  // Scarcest first, so rare-target decorators still get a spot (deterministic tie-break by id).
  const eligibleCount = (animId: string) =>
    sortedTargets.filter((t) => SCATTER_TARGETS[animId]?.includes(t.kind)).length;
  const ordered = anims.filter((id) => !linked.has(id)).sort((a, b) => eligibleCount(a) - eligibleCount(b) || (a < b ? -1 : 1));

  for (const animId of ordered) {
    const rng = rngFor(seed, `scatter:${animId}`);
    const pool = shuffleSeeded(
      rng,
      sortedTargets.filter((t) => SCATTER_TARGETS[animId]?.includes(t.kind))
    );
    const cap = CAPS[animId] ?? DEFAULT_CAP;

    // Guarantee: first takeable target in the shuffled order always gets it.
    const first = pool.find((t) => canTake(t, animId));
    if (!first) continue;
    give(first, animId);

    for (const t of pool) {
      if ((counts[animId] ?? 0) >= cap) break;
      if (t === first || !canTake(t, animId)) continue;
      if (chance(rng, EXTRA_CHANCE)) give(t, animId);
    }
  }

  const randomSummary = Object.keys(counts)
    .filter((id) => !linked.has(id))
    .sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0) || (a < b ? -1 : 1))
    .map((id) => `${SHORT_NAME[id] ?? id} ×${counts[id]}`)
    .join(" · ");
  const pinnedSummary = pinnedParts.length > 0 ? `Pinned: ${pinnedParts.join(" · ")}` : "";

  return { assignment, counts, summary: randomSummary, pinnedSummary };
}
