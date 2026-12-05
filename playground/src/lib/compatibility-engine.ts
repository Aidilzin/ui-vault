import {
  formatNodeLabel,
  getRelationStatus,
  nodeById,
  vaultRelations,
  type StyleNode,
} from "./vault-data";
import {
  canAcceptInSocket,
  getDraggableMeta,
  getItemsBySocketKind,
  SOCKET_LABELS,
  type SandboxRecipe,
  type SocketKind,
} from "./lab-slots";

export type DropTargetDescriptor =
  | { scope: "global"; socket: SocketKind }
  | { scope: "region"; region: "freeform" }
  | {
      scope: "element";
      elementId: string;
      socket: SocketKind;
      allowControlSwap?: boolean;
      existingSockets?: Partial<Record<SocketKind, string>>;
      hostItemId?: string;
    };

export interface DropEvaluation {
  status: "synergy" | "compatible" | "clash";
  score: number;
  reason: string;
  suggestions: string[];
}

export interface ClashDiagnostic {
  id: string;
  category: "aesthetic" | "pointer" | "motion" | "gpu-legibility";
  itemA: string;
  itemB?: string;
  targetLabel?: string;
  targetSocket?: SocketKind;
  targetElementId?: string;
  reason: string;
  suggestions: string[];
}

export interface RecipeAudit {
  status: "HARMONIOUS" | "EXPERIMENTAL" | "CLASH DETECTED";
  score: number;
  synergies: Array<{ a: string; b: string }>;
  clashes: ClashDiagnostic[];
  gpuScore: number;
  gpuBudget: "low" | "moderate" | "heavy";
  activeContinuousAnimations: number;
}

/* ============================================================================
   Deterministic Polarity, Pointer, Motion & GPU Rule Sets
   ============================================================================ */

const HARD_OFFSET_STYLES = new Set<string>([
  "neo-brutalism",
  "eight-bit-arcade",
  "ditherpunk",
  "avant-poster",
  "os-core",
  "retro-web-96",
  "acid-y2k",
]);

const REFRACTIVE_GLASS_ITEMS = new Set<string>([
  "liquid-glass",
  "orbital-ceramic",
  "velvet-chrome-prism",
  "ambient-orbit",
  "liquid-glass-filter",
  "fluted-glass-panel",
  "holographic-foil-card",
]);

const HIGH_FREQ_BACKDROPS = new Set<string>([
  "flickering-telemetry-grid",
  "bayer-dither",
  "ascii-filter",
  "crt-grain-overlay",
  "pixel-hover-grid",
]);

const HIGH_FREQ_TEXTURES = new Set<string>([
  "crt-scanlines",
  "checker-dither",
  "halftone-screen",
  "dot-matrix",
]);

const MOTION_NOISE_LIMIT = 3;

export function getRecipeEquippedIds(recipe: SandboxRecipe): Set<string> {
  const ids = new Set<string>();
  ids.add(recipe.globals.theme);
  if (recipe.globals.layout) ids.add(recipe.globals.layout);
  if (recipe.globals.backdrop) ids.add(recipe.globals.backdrop);
  if (recipe.globals.texture) ids.add(recipe.globals.texture);
  if (recipe.globals.typography) ids.add(recipe.globals.typography);
  if (recipe.globals.cursor) ids.add(recipe.globals.cursor);
  if (recipe.globals.audio) ids.add(recipe.globals.audio);

  for (const id of recipe.activeAnimationIds) ids.add(id);
  for (const id of recipe.activePatternIds) ids.add(id);
  for (const id of recipe.activeTelemetryIds) ids.add(id);
  for (const id of recipe.activeMotifIds) ids.add(id);

  for (const el of recipe.regions.freeform) {
    if (nodeById.has(el.itemId)) ids.add(el.itemId);
    for (const val of Object.values(el.sockets)) {
      if (val) ids.add(val);
    }
  }
  for (const sockMap of Object.values(recipe.templateSockets)) {
    for (const val of Object.values(sockMap)) {
      if (val) ids.add(val);
    }
  }
  return ids;
}

function getAllEquippedIds(recipe: SandboxRecipe): string[] {
  return Array.from(getRecipeEquippedIds(recipe));
}

function isAestheticPolarityClash(idA: string, idB: string): string | null {
  if (getRelationStatus(idA, idB) === "clashes") {
    return `${formatNodeLabel(idA)} explicitly clashes with ${formatNodeLabel(idB)} in relations.json.`;
  }

  const nodeA = nodeById.get(idA);
  const nodeB = nodeById.get(idB);
  if (!nodeA || !nodeB) return null;

  const aHard =
    HARD_OFFSET_STYLES.has(idA) ||
    (nodeA.kind === "style" &&
      ((nodeA as StyleNode).cluster === "03-kinetic-rebel" ||
        (nodeA as StyleNode).cluster === "02-retro-compute"));
  const bHard =
    HARD_OFFSET_STYLES.has(idB) ||
    (nodeB.kind === "style" &&
      ((nodeB as StyleNode).cluster === "03-kinetic-rebel" ||
        (nodeB as StyleNode).cluster === "02-retro-compute"));

  const aRefractive = REFRACTIVE_GLASS_ITEMS.has(idA);
  const bRefractive = REFRACTIVE_GLASS_ITEMS.has(idB);

  if ((aHard && bRefractive) || (bHard && aRefractive)) {
    return `Aesthetic polarity clash: hard-offset/retro ${formatNodeLabel(
      aHard ? idA : idB
    )} conflicts with refractive glass ${formatNodeLabel(aRefractive ? idA : idB)}.`;
  }

  return null;
}

export function suggestReplacements(
  recipe: SandboxRecipe,
  targetSocket: SocketKind,
  excludeIds: string[] = [],
  allowControlSwap = false
): string[] {
  const excluded = new Set(excludeIds);
  const equipped = getAllEquippedIds(recipe);
  const candidates = getItemsBySocketKind(targetSocket).filter(
    (m) =>
      !excluded.has(m.id) &&
      canAcceptInSocket(m, targetSocket, allowControlSwap)
  );

  const scored = candidates.map((cand) => {
    let score = 0;
    let hasClash = false;

    for (const eqId of equipped) {
      if (excluded.has(eqId) || eqId === cand.id) continue;
      const rel = getRelationStatus(eqId, cand.id);
      if (rel === "clashes" || isAestheticPolarityClash(eqId, cand.id)) {
        hasClash = true;
        score -= 10;
      } else if (rel === "pairs") {
        score += eqId === recipe.globals.theme ? 5 : 2;
      }
    }

    // Prefer lighter GPU items when suggesting replacements
    if (cand.perfWeight === 1) score += 1;
    if (cand.perfWeight === 3) score -= 1;

    return { id: cand.id, score, hasClash };
  });

  return scored
    .filter((s) => !s.hasClash)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, 3)
    .map((s) => s.id);
}

/**
 * Evaluates dropping `candidateItemId` onto `target` against the current `recipe`.
 */
export function evaluateDrop(
  recipe: SandboxRecipe,
  target: DropTargetDescriptor,
  candidateItemId: string
): DropEvaluation {
  const candMeta = getDraggableMeta(candidateItemId);
  const candNode = nodeById.get(candidateItemId);
  if (!candMeta || !candNode) {
    return {
      status: "compatible",
      score: 0,
      reason: "Unknown vault item.",
      suggestions: [],
    };
  }

  const targetSocket: SocketKind =
    target.scope === "region" ? candMeta.provides : target.socket;
  const allowControlSwap =
    target.scope === "element" ? Boolean(target.allowControlSwap) : false;

  // 1. Check control-swap restriction on element sockets
  if (
    target.scope === "element" &&
    !canAcceptInSocket(candMeta, target.socket, allowControlSwap)
  ) {
    return {
      status: "clash",
      score: -10,
      reason: `${formatNodeLabel(candidateItemId)} is a standalone CTA control and cannot wrap this element socket.`,
      suggestions: suggestReplacements(
        recipe,
        target.socket,
        [candidateItemId],
        allowControlSwap
      ),
    };
  }

  const equippedIds = getAllEquippedIds(recipe);
  let synergyCount = 0;
  const synergyWith: string[] = [];

  // 2. Aesthetic polarity & relations.json clash check
  for (const eqId of equippedIds) {
    if (eqId === candidateItemId) continue;
    // Skip checking against the item we're about to replace in the same global slot
    if (
      target.scope === "global" &&
      ((target.socket === "theme" && eqId === recipe.globals.theme) ||
        (target.socket === "layout" && eqId === recipe.globals.layout) ||
        (target.socket === "backdrop" && eqId === recipe.globals.backdrop) ||
        (target.socket === "texture" && eqId === recipe.globals.texture) ||
        (target.socket === "typography" && eqId === recipe.globals.typography) ||
        (target.socket === "cursor" && eqId === recipe.globals.cursor) ||
        (target.socket === "audio" && eqId === recipe.globals.audio))
    ) {
      continue;
    }

    const polarityReason = isAestheticPolarityClash(eqId, candidateItemId);
    if (polarityReason) {
      return {
        status: "clash",
        score: -8,
        reason: polarityReason,
        suggestions: suggestReplacements(
          recipe,
          targetSocket,
          [candidateItemId],
          allowControlSwap
        ),
      };
    }

    if (getRelationStatus(eqId, candidateItemId) === "pairs") {
      synergyCount += eqId === recipe.globals.theme ? 2 : 1;
      synergyWith.push(formatNodeLabel(eqId));
    }
  }

  // 3. Pointer & Event Contention check (element-level pointer-capture or multiple cursors)
  if (candMeta.exclusivityGroup === "pointer-capture" && target.scope === "element") {
    const siblings: string[] = [];
    if (target.hostItemId) siblings.push(target.hostItemId);
    if (target.existingSockets) {
      for (const [sock, id] of Object.entries(target.existingSockets)) {
        if (sock !== target.socket && id) siblings.push(id);
      }
    }
    for (const sibId of siblings) {
      if (sibId === candidateItemId) continue;
      const sibMeta = getDraggableMeta(sibId);
      if (sibMeta?.exclusivityGroup === "pointer-capture") {
        return {
          status: "clash",
          score: -7,
          reason: `Pointer contention: stacking ${formatNodeLabel(candidateItemId)} with ${formatNodeLabel(sibId)} on the same element hijacks pointer events.`,
          suggestions: suggestReplacements(
            recipe,
            targetSocket,
            [candidateItemId, sibId],
            allowControlSwap
          ),
        };
      }
    }
  }

  if (candMeta.exclusivityGroup === "cursor") {
    const otherCursor = equippedIds.find(
      (id) =>
        id !== candidateItemId &&
        id !== recipe.globals.cursor &&
        getDraggableMeta(id)?.exclusivityGroup === "cursor"
    );
    if (otherCursor) {
      return {
        status: "clash",
        score: -7,
        reason: `Cursor contention: ${formatNodeLabel(candidateItemId)} conflicts with active cursor ${formatNodeLabel(otherCursor)}.`,
        suggestions: suggestReplacements(recipe, "cursor", [candidateItemId]),
      };
    }
  }

  // 4. GPU & Legibility Budget check
  if (candMeta.perfWeight === 3) {
    const heavyOthers = equippedIds.filter((id) => {
      if (id === candidateItemId) return false;
      if (target.scope === "global" && target.socket === "backdrop" && id === recipe.globals.backdrop) {
        return false;
      }
      return getDraggableMeta(id)?.perfWeight === 3;
    });
    if (heavyOthers.length >= 1) {
      return {
        status: "clash",
        score: -6,
        reason: `GPU budget warning: stacking heavy shader/filter ${formatNodeLabel(candidateItemId)} with ${formatNodeLabel(heavyOthers[0])} risks frame drops.`,
        suggestions: suggestReplacements(
          recipe,
          targetSocket,
          [candidateItemId],
          allowControlSwap
        ),
      };
    }
  }

  // Refractive overlay over high-frequency backdrop or texture
  const activeBackdrop =
    target.scope === "global" && target.socket === "backdrop"
      ? candidateItemId
      : recipe.globals.backdrop;
  const activeTexture =
    target.scope === "global" && target.socket === "texture"
      ? candidateItemId
      : recipe.globals.texture;

  if (
    REFRACTIVE_GLASS_ITEMS.has(candidateItemId) &&
    ((activeBackdrop && HIGH_FREQ_BACKDROPS.has(activeBackdrop)) ||
      (activeTexture && HIGH_FREQ_TEXTURES.has(activeTexture)))
  ) {
    const freqSource =
      activeBackdrop && HIGH_FREQ_BACKDROPS.has(activeBackdrop)
        ? activeBackdrop
        : activeTexture!;
    return {
      status: "clash",
      score: -6,
      reason: `Legibility clash: refractive ${formatNodeLabel(candidateItemId)} blurs illegibly over high-frequency ${formatNodeLabel(freqSource)}.`,
      suggestions: suggestReplacements(
        recipe,
        targetSocket,
        [candidateItemId],
        allowControlSwap
      ),
    };
  }

  if (
    (HIGH_FREQ_BACKDROPS.has(candidateItemId) || HIGH_FREQ_TEXTURES.has(candidateItemId)) &&
    equippedIds.some((id) => REFRACTIVE_GLASS_ITEMS.has(id))
  ) {
    const glassItem = equippedIds.find((id) => REFRACTIVE_GLASS_ITEMS.has(id))!;
    return {
      status: "clash",
      score: -6,
      reason: `Legibility clash: high-frequency ${formatNodeLabel(candidateItemId)} degrades contrast under refractive ${formatNodeLabel(glassItem)}.`,
      suggestions: suggestReplacements(
        recipe,
        targetSocket,
        [candidateItemId],
        allowControlSwap
      ),
    };
  }

  // 5. Motion Noise Budget check (>3 continuous ambient/kinetic animations)
  if (candMeta.continuousMotion) {
    const activeContinuous = equippedIds.filter(
      (id) => id !== candidateItemId && getDraggableMeta(id)?.continuousMotion
    );
    if (activeContinuous.length >= MOTION_NOISE_LIMIT) {
      return {
        status: "clash",
        score: -5,
        reason: `Motion noise budget: ${activeContinuous.length + 1} continuous animations running concurrently (recommended max ${MOTION_NOISE_LIMIT}).`,
        suggestions: suggestReplacements(
          recipe,
          targetSocket,
          [candidateItemId],
          allowControlSwap
        ),
      };
    }
  }

  if (synergyCount > 0) {
    return {
      status: "synergy",
      score: 5 + synergyCount,
      reason: `Verified synergy with ${synergyWith.slice(0, 2).join(" & ")}.`,
      suggestions: [],
    };
  }

  return {
    status: "compatible",
    score: 1,
    reason: `Compatible with ${SOCKET_LABELS[targetSocket]} socket (no clashes detected).`,
    suggestions: [],
  };
}

/**
 * Full real-time audit of the active SandboxRecipe:
 * returns active synergies, all 4 clash diagnostics with one-click swap suggestions,
 * and GPU/motion load budget summary.
 */
export function auditRecipe(recipe: SandboxRecipe): RecipeAudit {
  const equipped = getAllEquippedIds(recipe);
  const synergies: Array<{ a: string; b: string }> = [];
  const clashes: ClashDiagnostic[] = [];
  const seenClashKeys = new Set<string>();

  const pushClash = (diag: ClashDiagnostic) => {
    if (seenClashKeys.has(diag.id)) return;
    seenClashKeys.add(diag.id);
    clashes.push(diag);
  };

  // 1. Pairwise synergies & Aesthetic Polarity clashes
  for (let i = 0; i < equipped.length; i++) {
    for (let j = i + 1; j < equipped.length; j++) {
      const a = equipped[i];
      const b = equipped[j];
      const polarity = isAestheticPolarityClash(a, b);
      if (polarity) {
        // Suggest replacing the non-theme item (or b if neither is theme)
        const replaceTarget = a === recipe.globals.theme ? b : a;
        const meta = getDraggableMeta(replaceTarget);
        pushClash({
          id: `aesthetic:${a}:${b}`,
          category: "aesthetic",
          itemA: a,
          itemB: b,
          targetSocket: meta?.provides,
          reason: polarity,
          suggestions: meta
            ? suggestReplacements(recipe, meta.provides, [replaceTarget])
            : [],
        });
      } else if (getRelationStatus(a, b) === "pairs") {
        synergies.push({ a, b });
      }
    }
  }

  // 2. Pointer & Event Contention
  // 2a. Multiple custom cursors
  const activeCursors = equipped.filter(
    (id) => getDraggableMeta(id)?.exclusivityGroup === "cursor"
  );
  if (activeCursors.length > 1) {
    pushClash({
      id: `pointer:cursor:${activeCursors.join("+")}`,
      category: "pointer",
      itemA: activeCursors[0],
      itemB: activeCursors[1],
      targetSocket: "cursor",
      reason: `Cursor contention: ${activeCursors.map(formatNodeLabel).join(" + ")} compete for global pointer tracking.`,
      suggestions: suggestReplacements(recipe, "cursor", activeCursors),
    });
  }

  // 2b. Stacked pointer-capture mechanics on the same element (Freeform + Template sockets)
  const checkElementSockets = (
    elementId: string,
    hostItemId: string | undefined,
    sockets: Partial<Record<SocketKind, string>>
  ) => {
    const items: Array<{ id: string; socket: SocketKind }> = [];
    if (hostItemId && nodeById.has(hostItemId)) {
      items.push({ id: hostItemId, socket: "block" });
    }
    for (const [sock, id] of Object.entries(sockets)) {
      if (id) items.push({ id, socket: sock as SocketKind });
    }
    const pointerItems = items.filter(
      (entry) => getDraggableMeta(entry.id)?.exclusivityGroup === "pointer-capture"
    );
    if (pointerItems.length > 1) {
      const first = pointerItems[0];
      const second = pointerItems[1];
      pushClash({
        id: `pointer:el:${elementId}:${first.id}:${second.id}`,
        category: "pointer",
        itemA: first.id,
        itemB: second.id,
        targetLabel: elementId,
        targetElementId: elementId,
        targetSocket: second.socket,
        reason: `Pointer contention on "${elementId}": ${formatNodeLabel(first.id)} + ${formatNodeLabel(second.id)} compete for drag/pointer events.`,
        suggestions: suggestReplacements(recipe, second.socket, [
          first.id,
          second.id,
        ]),
      });
    }
  };

  for (const el of recipe.regions.freeform) {
    checkElementSockets(el.instanceId, el.itemId, el.sockets);
  }
  for (const [elId, sockMap] of Object.entries(recipe.templateSockets)) {
    checkElementSockets(elId, undefined, sockMap);
  }

  // 3. Motion Noise Budget (>3 continuous animations)
  const continuousItems = equipped.filter(
    (id) => getDraggableMeta(id)?.continuousMotion
  );
  if (continuousItems.length > MOTION_NOISE_LIMIT) {
    const offender = continuousItems[continuousItems.length - 1];
    const meta = getDraggableMeta(offender);
    pushClash({
      id: `motion:budget:${continuousItems.length}`,
      category: "motion",
      itemA: offender,
      targetSocket: meta?.provides,
      reason: `Motion noise budget exceeded: ${continuousItems.length} continuous animations (${continuousItems
        .slice(0, 4)
        .map(formatNodeLabel)
        .join(", ")}) active simultaneously (max ${MOTION_NOISE_LIMIT}).`,
      suggestions: meta
        ? suggestReplacements(recipe, meta.provides, continuousItems).filter(
            (id) => !getDraggableMeta(id)?.continuousMotion
          )
        : [],
    });
  }

  // 4. GPU & Legibility Budget
  let gpuScore = 0;
  const heavyItems: string[] = [];
  for (const id of equipped) {
    const meta = getDraggableMeta(id);
    if (!meta) continue;
    gpuScore += meta.perfWeight;
    if (meta.perfWeight === 3) heavyItems.push(id);
  }

  if (heavyItems.length >= 2) {
    const second = heavyItems[1];
    const meta = getDraggableMeta(second);
    pushClash({
      id: `gpu:heavy:${heavyItems[0]}:${second}`,
      category: "gpu-legibility",
      itemA: heavyItems[0],
      itemB: second,
      targetSocket: meta?.provides,
      reason: `GPU shader budget: stacking heavy ${formatNodeLabel(heavyItems[0])} + ${formatNodeLabel(second)} may degrade frame rate.`,
      suggestions: meta
        ? suggestReplacements(recipe, meta.provides, heavyItems).filter(
            (id) => (getDraggableMeta(id)?.perfWeight ?? 1) < 3
          )
        : [],
    });
  }

  const glassEquipped = equipped.filter((id) => REFRACTIVE_GLASS_ITEMS.has(id));
  const freqEquipped = equipped.filter(
    (id) => HIGH_FREQ_BACKDROPS.has(id) || HIGH_FREQ_TEXTURES.has(id)
  );
  if (glassEquipped.length > 0 && freqEquipped.length > 0) {
    const glass = glassEquipped[0];
    const freq = freqEquipped[0];
    const meta = getDraggableMeta(freq);
    pushClash({
      id: `gpu:legibility:${glass}:${freq}`,
      category: "gpu-legibility",
      itemA: glass,
      itemB: freq,
      targetSocket: meta?.provides,
      reason: `Legibility risk: refractive ${formatNodeLabel(glass)} over high-frequency ${formatNodeLabel(freq)} reduces text contrast.`,
      suggestions: meta
        ? suggestReplacements(recipe, meta.provides, [freq])
        : [],
    });
  }

  const gpuBudget: "low" | "moderate" | "heavy" =
    heavyItems.length >= 2 || gpuScore >= 14
      ? "heavy"
      : heavyItems.length === 1 || gpuScore >= 8
        ? "moderate"
        : "low";

  const status: RecipeAudit["status"] =
    clashes.length > 0
      ? "CLASH DETECTED"
      : synergies.length > 0
        ? "HARMONIOUS"
        : "EXPERIMENTAL";

  const score = Math.max(
    0,
    Math.min(100, 70 + synergies.length * 6 - clashes.length * 18)
  );

  return {
    status,
    score,
    synergies,
    clashes,
    gpuScore,
    gpuBudget,
    activeContinuousAnimations: continuousItems.length,
  };
}

/** Convenience helper to check whether a vault item exists in relations.json. */
export function getVaultNodeCount(): number {
  return vaultRelations.nodes.length;
}
