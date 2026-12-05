import {
  animationNodes,
  getRelationStatus,
  getShadcnAddCommand,
  nodeById,
  styleNodes,
  vaultRelations,
  type AnimationNode,
  type AudioNode,
  type HybridRecipe,
  type LayoutNode,
  type MotifNode,
  type PatternNode,
  type StyleNode,
  type TelemetryNode,
  type TextureNode,
  type TypographyNode,
} from "./vault-data";
import type { ActiveTab } from "../components/TopCommandBar";
import {
  getDraggableMeta,
  getSlotBadgeLabel,
  resolveLabSlots,
  type PlacedElement,
  type SandboxRecipe,
  type SocketKind,
} from "./lab-slots";
import { formatSeed, newSeed, parseSeed } from "./lab-random";

export const MAX_LAB_ANIMATIONS = 6;
export const MAX_LAB_TELEMETRY = 3;
export const MAX_LAB_PATTERNS = 2;
export const MAX_LAB_MOTIFS = 2;

const SANDBOX_STORAGE_KEY = "ui-vault.sandbox-sockets.v1";

interface PersistedSandboxExtras {
  freeformElements: PlacedElement[];
  templateSockets: Record<string, Partial<Record<SocketKind, string>>>;
}

export function loadPersistedSandboxExtras(): PersistedSandboxExtras {
  if (typeof window === "undefined") {
    return { freeformElements: [], templateSockets: {} };
  }
  try {
    const raw = window.localStorage.getItem(SANDBOX_STORAGE_KEY);
    if (!raw) return { freeformElements: [], templateSockets: {} };
    const parsed = JSON.parse(raw) as Partial<PersistedSandboxExtras>;
    return {
      freeformElements: Array.isArray(parsed.freeformElements)
        ? parsed.freeformElements
        : [],
      templateSockets:
        parsed.templateSockets && typeof parsed.templateSockets === "object"
          ? parsed.templateSockets
          : {},
    };
  } catch {
    return { freeformElements: [], templateSockets: {} };
  }
}

export function savePersistedSandboxExtras(
  freeformElements: PlacedElement[],
  templateSockets: Record<string, Partial<Record<SocketKind, string>>>
): void {
  if (typeof window === "undefined") return;
  try {
    if (
      freeformElements.length === 0 &&
      Object.keys(templateSockets).length === 0
    ) {
      window.localStorage.removeItem(SANDBOX_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        SANDBOX_STORAGE_KEY,
        JSON.stringify({ freeformElements, templateSockets })
      );
    }
  } catch {
    // Ignore storage quota errors
  }
}

export type LabTemplateId = "landing" | "workbench" | "editorial" | "studio";

export type LabViewportMode = "desktop" | "tablet" | "mobile";

export interface LabState {
  styleId: string;
  layoutId: string | null;
  animationIds: string[];
  textureId: string | null;
  textureOpacity: number;
  typographyId: string | null;
  telemetryIds: string[];
  patternIds: string[];
  motifIds: string[];
  audioId: string | null;
  audioMuted: boolean;
  template: LabTemplateId;
  backdropOpacity: number;
  viewport: LabViewportMode;
  /** Variation seed (uint32). Drives effect scatter and, later, layout variants. Stored in URL as `seed`. */
  seed: number;
  /**
   * Explicit effect links: a target key (a scatter `TargetKind` such as
   * "button", or `component:<vault-id>`) mapped to the effects that must land on EVERY such target.
   * Stored in the URL as `fx=button:magnetic-button+click-spark,card:border-spotlight`.
   */
  fxAssign: FxAssign;
  /** Sandbox canvas mode: 4 curated page templates vs. clean Freeform Stage. */
  sandboxMode: "template" | "freeform";
  /** Placed blocks on the Freeform Stage, each with nested element sockets. */
  freeformElements: PlacedElement[];
  /** Element-level socket overrides in Template Mode (takes precedence over resolveLabSlots). */
  templateSockets: Record<string, Partial<Record<SocketKind, string>>>;
}

export type FxAssign = Record<string, string[]>;

const TARGET_KINDS: readonly string[] = [
  "card",
  "button",
  "heading",
  "metric",
  "media",
  "panel",
  "nav-item",
  "chip",
];

export const COMPONENT_FX_PREFIX = "component:";

export function isValidFxKey(key: string): boolean {
  return TARGET_KINDS.includes(key) || (key.startsWith(COMPONENT_FX_PREFIX) && nodeById.has(key.slice(COMPONENT_FX_PREFIX.length)));
}

/** Human label for an fx key, e.g. "button" -> "buttons", "component:command-palette" -> "command-palette". */
export function fxKeyLabel(key: string): string {
  if (key.startsWith(COMPONENT_FX_PREFIX)) return key.slice(COMPONENT_FX_PREFIX.length);
  return key === "nav-item" ? "nav items" : `${key}s`;
}

export function parseFxParam(raw: string | null): FxAssign {
  const out: FxAssign = {};
  if (!raw) return out;
  for (const entry of raw.split(",")) {
    const cut = entry.lastIndexOf(":");
    if (cut < 1) continue;
    const key = entry.slice(0, cut).trim();
    if (!isValidFxKey(key)) continue;
    const ids = Array.from(
      new Set(
        entry
          .slice(cut + 1)
          .split("+")
          .map((s) => s.trim())
          .filter((id) => nodeById.get(id)?.kind === "animation")
      )
    );
    if (ids.length > 0) out[key] = ids;
  }
  return out;
}

export function formatFxParam(fx: FxAssign): string {
  return Object.entries(fx)
    .filter(([, ids]) => ids.length > 0)
    .map(([key, ids]) => `${key}:${ids.join("+")}`)
    .join(",");
}

/** Short notes for prompts / CLI comments, one per link. */
export function formatFxLinkLines(fx: FxAssign): string[] {
  return Object.entries(fx)
    .filter(([, ids]) => ids.length > 0)
    .map(([key, ids]) =>
      key.startsWith(COMPONENT_FX_PREFIX)
        ? `component \`${fxKeyLabel(key)}\` <- ${ids.join(", ")} (wrap its rendered slot; no effect if the slot is absent)`
        : `every ${key} <- ${ids.join(", ")} (apply to ALL ${fxKeyLabel(key)} on the page)`
    );
}

export function fxAssignKey(fx: FxAssign): string {
  return formatFxParam(fx);
}

export const DEFAULT_LAB_STATE: LabState = {
  styleId: "fui-tactical",
  layoutId: null,
  animationIds: ["orbital-canvas", "scramble-text", "border-spotlight", "count-up"],
  textureId: null,
  textureOpacity: 0.16,
  typographyId: null,
  telemetryIds: [],
  patternIds: [],
  motifIds: [],
  audioId: null,
  audioMuted: true,
  template: "landing",
  backdropOpacity: 0.38,
  viewport: "desktop",
  seed: 0x9e3779b1,
  fxAssign: {},
  sandboxMode: "template",
  freeformElements: [],
  templateSockets: {},
};

/** Derives the canonical SandboxRecipe from LabState for compatibility auditing, Relation Map, and export. */
export function toSandboxRecipe(lab: LabState): SandboxRecipe {
  const slots = resolveLabSlots(lab.animationIds);
  const activeCursor =
    slots.cursor[0] ??
    lab.animationIds.find((id) => getDraggableMeta(id)?.provides === "cursor") ??
    null;

  return {
    mode: lab.sandboxMode,
    templateId: lab.template,
    globals: {
      theme: lab.styleId,
      layout: lab.layoutId,
      backdrop: slots.heroBgPrimary,
      texture: lab.textureId,
      typography: lab.typographyId,
      cursor: activeCursor,
      audio: lab.audioId,
    },
    regions: {
      freeform: lab.freeformElements,
    },
    templateSockets: lab.templateSockets,
    activeAnimationIds: lab.animationIds,
    activePatternIds: lab.patternIds,
    activeTelemetryIds: lab.telemetryIds,
    activeMotifIds: lab.motifIds,
  };
}

export interface LabPairEdge {
  a: string;
  b: string;
}

export type LabCompatibilityStatus =
  | "HARMONIOUS"
  | "EXPERIMENTAL MIX"
  | "CLASH DETECTED";

export interface LabMixEvaluation {
  status: LabCompatibilityStatus;
  pairs: LabPairEdge[];
  clashes: LabPairEdge[];
  untested: LabPairEdge[];
}

export function evaluateLabMix(
  styleId: string,
  animationIds: string[],
  textureId: string | null = null,
  typographyId: string | null = null,
  layoutId: string | null = null,
  telemetryIds: string[] = [],
  patternIds: string[] = [],
  motifIds: string[] = [],
  audioId: string | null = null
): LabMixEvaluation {
  const pairs: LabPairEdge[] = [];
  const clashes: LabPairEdge[] = [];
  const untested: LabPairEdge[] = [];

  const checkEdge = (a: string, b: string, trackUntested: boolean) => {
    const rel = getRelationStatus(a, b);
    if (rel === "clashes") {
      clashes.push({ a, b });
    } else if (rel === "pairs") {
      pairs.push({ a, b });
    } else if (trackUntested) {
      untested.push({ a, b });
    }
  };

  for (const animId of animationIds) {
    checkEdge(styleId, animId, true);
  }
  for (let i = 0; i < animationIds.length; i++) {
    for (let j = i + 1; j < animationIds.length; j++) {
      checkEdge(animationIds[i], animationIds[j], false);
    }
  }

  if (layoutId) {
    checkEdge(styleId, layoutId, true);
  }

  if (textureId) {
    checkEdge(styleId, textureId, true);
    if (layoutId) checkEdge(layoutId, textureId, false);
    for (const animId of animationIds) {
      checkEdge(textureId, animId, false);
    }
  }

  if (typographyId) {
    checkEdge(styleId, typographyId, true);
    if (layoutId) checkEdge(layoutId, typographyId, false);
    if (textureId) checkEdge(textureId, typographyId, false);
    for (const animId of animationIds) {
      checkEdge(typographyId, animId, false);
    }
  }

  for (const telId of telemetryIds) {
    checkEdge(styleId, telId, true);
    if (layoutId) checkEdge(layoutId, telId, false);
  }

  for (const patId of patternIds) {
    checkEdge(styleId, patId, true);
    if (layoutId) checkEdge(layoutId, patId, false);
  }

  for (const motId of motifIds) {
    checkEdge(styleId, motId, true);
  }

  if (audioId) {
    checkEdge(styleId, audioId, true);
  }

  const hasExtras =
    animationIds.length > 0 ||
    Boolean(layoutId) ||
    Boolean(textureId) ||
    Boolean(typographyId) ||
    telemetryIds.length > 0 ||
    patternIds.length > 0 ||
    motifIds.length > 0 ||
    Boolean(audioId);

  let status: LabCompatibilityStatus = "EXPERIMENTAL MIX";
  if (clashes.length > 0) {
    status = "CLASH DETECTED";
  } else if (hasExtras && untested.length === 0) {
    status = "HARMONIOUS";
  }

  return { status, pairs, clashes, untested };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandomCompatibleMix(excludeStyleId?: string): {
  styleId: string;
  animationIds: string[];
} {
  const candidates = styleNodes
    .map((style) => {
      const pairedAnims = animationNodes.filter(
        (anim) => getRelationStatus(style.id, anim.id) === "pairs"
      );
      return { style, pairedAnims };
    })
    .filter((entry) => entry.pairedAnims.length >= 2);

  const pool =
    candidates.length > 1 && excludeStyleId
      ? candidates.filter((c) => c.style.id !== excludeStyleId)
      : candidates;

  const picked = pool[Math.floor(Math.random() * pool.length)];
  if (!picked) {
    return {
      styleId: styleNodes[0]?.id ?? "fui-tactical",
      animationIds: animationNodes.slice(0, 3).map((a) => a.id),
    };
  }

  const count = Math.min(picked.pairedAnims.length, Math.random() > 0.45 ? 3 : 2);
  const chosen: string[] = [];
  let heavyCount = 0;
  let continuousCount = 0;
  let cursorCount = 0;

  for (const anim of shuffle(picked.pairedAnims)) {
    const meta = getDraggableMeta(anim.id);
    if (meta?.perfWeight === 3 && heavyCount >= 1) continue;
    if (meta?.continuousMotion && continuousCount >= 2) continue;
    if (meta?.exclusivityGroup === "cursor" && cursorCount >= 1) continue;
    const clashesChosen = chosen.some(
      (id) => getRelationStatus(id, anim.id) === "clashes"
    );
    if (!clashesChosen) {
      chosen.push(anim.id);
      if (meta?.perfWeight === 3) heavyCount += 1;
      if (meta?.continuousMotion) continuousCount += 1;
      if (meta?.exclusivityGroup === "cursor") cursorCount += 1;
      if (chosen.length >= count) break;
    }
  }

  return { styleId: picked.style.id, animationIds: chosen };
}

export function pickChaosMix(excludeStyleId?: string): {
  styleId: string;
  animationIds: string[];
} {
  const candidates = styleNodes
    .map((style) => {
      const clashingAnims = animationNodes.filter(
        (anim) => getRelationStatus(style.id, anim.id) === "clashes"
      );
      return { style, clashingAnims };
    })
    .filter((entry) => entry.clashingAnims.length >= 1);

  const pool =
    candidates.length > 1 && excludeStyleId
      ? candidates.filter((c) => c.style.id !== excludeStyleId)
      : candidates;

  const picked = pool[Math.floor(Math.random() * pool.length)];
  if (!picked) {
    return {
      styleId: "fui-tactical",
      animationIds: ["click-spark"],
    };
  }

  const clashes = shuffle(picked.clashingAnims)
    .slice(0, Math.min(2, picked.clashingAnims.length))
    .map((a) => a.id);

  const wildcardPool = animationNodes.filter((a) => !clashes.includes(a.id));
  const wildcard =
    wildcardPool[Math.floor(Math.random() * wildcardPool.length)];

  return {
    styleId: picked.style.id,
    animationIds: wildcard ? [...clashes, wildcard.id] : clashes,
  };
}

export function resolveHybridToLabMix(hybrid: HybridRecipe): {
  styleId: string;
  layoutId: string | null;
  animationIds: string[];
  textureId: string | null;
  textureOpacity?: number;
  typographyId: string | null;
  telemetryIds: string[];
  patternIds: string[];
  motifIds: string[];
  audioId: string | null;
  suggestedTemplate?: LabTemplateId;
} {
  const styleExists = nodeById.get(hybrid.baseStyle)?.kind === "style";
  const styleId = styleExists ? hybrid.baseStyle : DEFAULT_LAB_STATE.styleId;
  const animationIds = hybrid.accents
    .filter((id) => nodeById.get(id)?.kind === "animation")
    .slice(0, MAX_LAB_ANIMATIONS);

  const layNode = hybrid.layout
    ? (nodeById.get(hybrid.layout) as LayoutNode | undefined)
    : undefined;
  const layoutId = layNode?.kind === "layout" ? layNode.id : null;

  const texNode = hybrid.texture
    ? (nodeById.get(hybrid.texture) as TextureNode | undefined)
    : undefined;
  const textureId = texNode?.kind === "texture" ? texNode.id : null;
  const textureOpacity = texNode?.kind === "texture" ? texNode.defaultOpacity : undefined;

  const typoNode = hybrid.typography
    ? (nodeById.get(hybrid.typography) as TypographyNode | undefined)
    : undefined;
  const typographyId = typoNode?.kind === "typography" ? typoNode.id : null;

  const telemetryIds = (hybrid.telemetry ?? [])
    .filter((id) => nodeById.get(id)?.kind === "telemetry")
    .slice(0, MAX_LAB_TELEMETRY);

  const patternIds = (hybrid.patterns ?? [])
    .filter((id) => nodeById.get(id)?.kind === "pattern")
    .slice(0, MAX_LAB_PATTERNS);

  const motifIds = (hybrid.motifs ?? [])
    .filter((id) => nodeById.get(id)?.kind === "motif")
    .slice(0, MAX_LAB_MOTIFS);

  const audioId =
    hybrid.audio && nodeById.get(hybrid.audio)?.kind === "audio"
      ? hybrid.audio
      : null;

  const hasPageFlow = animationIds.some(
    (id) => (nodeById.get(id) as AnimationNode | undefined)?.mechanic === "page-flow"
  );
  const isStudioLayout =
    layoutId === "studio-showcase-curtain" ||
    layoutId === "horizontal-exhibition-rail";
  const hasFullscreenMenu = patternIds.includes("fullscreen-editorial-menu");
  const hasAgentic = animationIds.some(
    (id) => (nodeById.get(id) as AnimationNode | undefined)?.mechanic === "ai-agentic"
  );
  const styleNode = nodeById.get(styleId) as StyleNode | undefined;
  const suggestedTemplate: LabTemplateId | undefined =
    hasPageFlow || isStudioLayout || hasFullscreenMenu
      ? "studio"
      : hasAgentic
        ? "workbench"
        : styleNode?.cluster === "06-editorial-warm"
          ? "editorial"
          : undefined;

  return {
    styleId,
    layoutId,
    animationIds,
    textureId,
    textureOpacity,
    typographyId,
    telemetryIds,
    patternIds,
    motifIds,
    audioId,
    suggestedTemplate,
  };
}

export function buildLabShadcnCommand(
  styleId: string,
  animationIds: string[],
  textureId: string | null = null,
  typographyId: string | null = null,
  layoutId: string | null = null,
  telemetryIds: string[] = [],
  patternIds: string[] = [],
  motifIds: string[] = [],
  audioId: string | null = null,
  fxAssign: FxAssign = {}
): string {
  const items: string[] = [];
  const style = nodeById.get(styleId);
  if (style) items.push(style.registryItem);
  if (layoutId) {
    const lay = nodeById.get(layoutId);
    if (lay) items.push(lay.registryItem);
  }
  if (textureId) {
    const tex = nodeById.get(textureId);
    if (tex) items.push(tex.registryItem);
  }
  if (typographyId) {
    const typo = nodeById.get(typographyId);
    if (typo) items.push(typo.registryItem);
  }
  for (const id of telemetryIds) {
    const tel = nodeById.get(id);
    if (tel) items.push(tel.registryItem);
  }
  for (const id of patternIds) {
    const pat = nodeById.get(id);
    if (pat) items.push(pat.registryItem);
  }
  for (const id of motifIds) {
    const mot = nodeById.get(id);
    if (mot) items.push(mot.registryItem);
  }
  if (audioId) {
    const aud = nodeById.get(audioId);
    if (aud) items.push(aud.registryItem);
  }
  for (const id of animationIds) {
    const anim = nodeById.get(id);
    if (anim) items.push(anim.registryItem);
  }
  const cmd = getShadcnAddCommand(items);
  const fxLines = formatFxLinkLines(fxAssign);
  return fxLines.length > 0
    ? [cmd, ...fxLines.map((l) => `# effect link: ${l.replace(/`/g, "")}`)].join("\n")
    : cmd;
}

export function buildLabAgentPrompt(
  styleId: string,
  animationIds: string[],
  evaluation: LabMixEvaluation,
  template: LabTemplateId = "landing",
  textureId: string | null = null,
  textureOpacity = DEFAULT_LAB_STATE.textureOpacity,
  typographyId: string | null = null,
  layoutId: string | null = null,
  telemetryIds: string[] = [],
  patternIds: string[] = [],
  motifIds: string[] = [],
  audioId: string | null = null,
  fxAssign: FxAssign = {}
): string {
  const style = nodeById.get(styleId) as StyleNode | undefined;
  const layout = layoutId
    ? (nodeById.get(layoutId) as LayoutNode | undefined)
    : undefined;
  const texture = textureId
    ? (nodeById.get(textureId) as TextureNode | undefined)
    : undefined;
  const typography = typographyId
    ? (nodeById.get(typographyId) as TypographyNode | undefined)
    : undefined;
  const telemetries = telemetryIds
    .map((id) => nodeById.get(id))
    .filter((n): n is TelemetryNode => Boolean(n && n.kind === "telemetry"));
  const patterns = patternIds
    .map((id) => nodeById.get(id))
    .filter((n): n is PatternNode => Boolean(n && n.kind === "pattern"));
  const motifs = motifIds
    .map((id) => nodeById.get(id))
    .filter((n): n is MotifNode => Boolean(n && n.kind === "motif"));
  const audio = audioId
    ? (nodeById.get(audioId) as AudioNode | undefined)
    : undefined;
  const clusterMeta = style ? vaultRelations.clusters[style.cluster] : null;
  const anims = animationIds
    .map((id) => nodeById.get(id))
    .filter((n): n is AnimationNode => Boolean(n && n.kind === "animation"));

  const cmd = buildLabShadcnCommand(
    styleId,
    animationIds,
    textureId,
    typographyId,
    layoutId,
    telemetryIds,
    patternIds,
    motifIds,
    audioId,
    fxAssign
  );

  const animLines =
    anims.length > 0
      ? anims
          .map(
            (a) =>
              `- \`${a.id}\` [${getSlotBadgeLabel(a.id)}] (${a.mechanic}, ${a.path}, reducedMotion: ${a.reducedMotion})`
          )
          .join("\n")
      : "- (No animations selected yet — foundation layers only)";

  const clashSection =
    evaluation.status === "CLASH DETECTED"
      ? `\nIntentional Aesthetic Clash Note:\nThe following pairings are flagged as clashes in \`relations.json\` (${evaluation.clashes
          .map((c) => `${c.a} × ${c.b}`)
          .join(", ")}). Treat this clash as an intentional creative override—keep typography legible, preserve WCAG contrast, and isolate motion energy cleanly.\n`
      : "";

  const templateLabel =
    template === "studio"
      ? "Multi-Route Creative Studio & Case-Study Portfolio"
      : template === "workbench"
        ? "AI Workbench / Agent Control Surface"
        : template === "editorial"
          ? "Editorial Design & Systems Journal"
          : "SaaS Developer Platform Landing Page";

  const lines: string[] = [
    `Build a cohesive React + TypeScript ${templateLabel} using the UI Vault 9-layer stack below.`,
    ``,
    `1. Base Visual Style:`,
    `- Style ID: \`${styleId}\`${style ? ` (${style.cluster} · tier: ${style.tier})` : ""}`,
  ];
  if (style) lines.push(`- Spec & Tokens: \`${style.path}\` and sibling \`tokens.css\``);
  if (clusterMeta) lines.push(`- Cluster DNA: ${clusterMeta.dna}`);

  if (layout) {
    lines.push(
      ``,
      `2. Layout Shell:`,
      `- Layout ID: \`${layout.id}\` (${layout.pattern}, slots: ${layout.slots.join(", ")})`,
      `- Spec & Files: \`${layout.path}\`, \`${layout.id}.tsx\`, and \`${layout.id}.css\``
    );
  }

  if (typography) {
    lines.push(
      ``,
      `3. Typography System Override:`,
      `- Typography ID: \`${typography.id}\` (${typography.fonts.join(" + ")}, tier: ${typography.tier})`,
      `- Spec & Scoped CSS: \`${typography.path}\` and sibling \`typography.css\` (\`.type-${typography.id}\`)`,
      `- Google Fonts: ${typography.googleFontsUrl}`
    );
  }

  if (texture) {
    lines.push(
      ``,
      `4. Surface Texture Layer:`,
      `- Texture ID: \`${texture.id}\` (\`.tx-${texture.id}\`, layer: ${texture.layer}, opacity: ${textureOpacity.toFixed(2)})`,
      `- Stylesheet: \`${texture.path}\``
    );
  }

  if (telemetries.length > 0) {
    lines.push(
      ``,
      `5. Telemetry Micro-Charts (${telemetries.length}):`,
      ...telemetries.map(
        (t) => `- \`${t.id}\` (${t.engine.join("/")}, ${t.path}, reducedMotion: ${t.reducedMotion})`
      )
    );
  }

  if (patterns.length > 0) {
    lines.push(
      ``,
      `6. Functional UX Patterns (${patterns.length}):`,
      ...patterns.map((p) => `- \`${p.id}\` (${p.group}, ${p.path})`)
    );
  }

  if (motifs.length > 0) {
    lines.push(
      ``,
      `7. Structural Motifs & Loaders (${motifs.length}):`,
      ...motifs.map((m) => `- \`${m.id}\` (${m.group}, ${m.path})`)
    );
  }

  if (audio) {
    lines.push(
      ``,
      `8. Procedural Micro-Audio (muted by default, gesture-unlocked):`,
      `- \`${audio.id}\` (${audio.group}, ${audio.path})`
    );
  }

  lines.push(
    ``,
    `9. Animation Primitives & Page Slots (${anims.length}):`,
    animLines
  );

  const fxLines = formatFxLinkLines(fxAssign);
  if (fxLines.length > 0) {
    lines.push(
      ``,
      `Explicit effect links (applied exactly as listed):`,
      ...fxLines.map((l) => `- ${l}`)
    );
  }

  if (clashSection) lines.push(clashSection);

  lines.push(
    ``,
    `Install via shadcn CLI:`,
    `\`\`\`bash`,
    cmd,
    `\`\`\``,
    ``,
    `Implementation Rules:`,
    `1. Scope base style (\`tokens.css\`), layout tokens (\`--lay-*\`), telemetry tokens (\`--tel-*\`), pattern tokens (\`--pat-*\`), motif tokens (\`--mot-*\`), typography (\`.type-*\`), and surface textures (\`.tx-*\`) cleanly without mutating global \`:root\` defaults.`,
    `2. Compose the selected zero-dependency telemetry charts, patterns, motifs, and animations directly into the layout slots.`,
    `3. Keep procedural Web Audio muted by default until user gesture unlock and honor \`prefers-reduced-motion: reduce\` across every surface.`
  );

  return lines.join("\n");
}

export interface ParsedUrlState {
  tab: ActiveTab | null;
  lab: LabState;
  openRelationMap: boolean;
  focusRelationNodeId: string | null;
}

const VALID_TABS = new Set<ActiveTab>([
  "animations",
  "styles",
  "patterns",
  "foundations",
  "labs",
  "references",
]);

export function readUrlState(): ParsedUrlState {
  if (typeof window === "undefined") {
    return {
      tab: null,
      lab: DEFAULT_LAB_STATE,
      openRelationMap: false,
      focusRelationNodeId: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const rawTab = params.get("tab");
  const hash = window.location.hash.replace(/^#\/?/, "").trim();
  const isLegacyRelationsUrl =
    rawTab === "relations" ||
    hash === "relations" ||
    hash.startsWith("relations/");

  if (isLegacyRelationsUrl) {
    const hashFocus = hash.startsWith("relations/") ? hash.slice("relations/".length) : null;
    const paramFocus = params.get("focus") ?? params.get("style");
    const focusCandidate = hashFocus || paramFocus;
    const focusRelationNodeId =
      focusCandidate && nodeById.has(focusCandidate) ? focusCandidate : null;

    const rawStyle = params.get("style");
    const validStyle =
      rawStyle && nodeById.get(rawStyle)?.kind === "style"
        ? rawStyle
        : DEFAULT_LAB_STATE.styleId;

    return {
      tab: "labs",
      openRelationMap: true,
      focusRelationNodeId,
      lab: { ...DEFAULT_LAB_STATE, styleId: validStyle, seed: newSeed() },
    };
  }

  const tab =
    rawTab && VALID_TABS.has(rawTab as ActiveTab) ? (rawTab as ActiveTab) : null;

  const rawStyle = params.get("style");
  const validStyle =
    rawStyle && nodeById.get(rawStyle)?.kind === "style"
      ? rawStyle
      : DEFAULT_LAB_STATE.styleId;

  const rawLay = params.get("lay");
  const layoutId =
    rawLay && nodeById.get(rawLay)?.kind === "layout" ? rawLay : null;

  const rawAnims = params.get("anims");
  let validAnims: string[];
  if (rawAnims !== null) {
    validAnims = Array.from(
      new Set(
        rawAnims
          .split(",")
          .map((s) => s.trim())
          .filter((id) => nodeById.get(id)?.kind === "animation")
      )
    ).slice(0, MAX_LAB_ANIMATIONS);
  } else {
    validAnims = DEFAULT_LAB_STATE.animationIds;
  }

  const rawTel = params.get("tel");
  const telemetryIds = rawTel
    ? Array.from(
        new Set(
          rawTel
            .split(",")
            .map((s) => s.trim())
            .filter((id) => nodeById.get(id)?.kind === "telemetry")
        )
      ).slice(0, MAX_LAB_TELEMETRY)
    : [];

  const rawPat = params.get("pat");
  const patternIds = rawPat
    ? Array.from(
        new Set(
          rawPat
            .split(",")
            .map((s) => s.trim())
            .filter((id) => nodeById.get(id)?.kind === "pattern")
        )
      ).slice(0, MAX_LAB_PATTERNS)
    : [];

  const rawMot = params.get("mot");
  const motifIds = rawMot
    ? Array.from(
        new Set(
          rawMot
            .split(",")
            .map((s) => s.trim())
            .filter((id) => nodeById.get(id)?.kind === "motif")
        )
      ).slice(0, MAX_LAB_MOTIFS)
    : [];

  const rawAud = params.get("aud");
  const audioId =
    rawAud && nodeById.get(rawAud)?.kind === "audio" ? rawAud : null;

  const rawTex = params.get("tex");
  const validTexNode =
    rawTex && nodeById.get(rawTex)?.kind === "texture"
      ? (nodeById.get(rawTex) as TextureNode)
      : null;
  const textureId = validTexNode ? validTexNode.id : null;

  const rawTexOp = params.get("texOp");
  const parsedTexOp = rawTexOp !== null ? Number(rawTexOp) : NaN;
  const textureOpacity =
    Number.isFinite(parsedTexOp) && parsedTexOp >= 0.04 && parsedTexOp <= 0.45
      ? Number(parsedTexOp.toFixed(2))
      : validTexNode
        ? validTexNode.defaultOpacity
        : DEFAULT_LAB_STATE.textureOpacity;

  const rawType = params.get("type");
  const typographyId =
    rawType && nodeById.get(rawType)?.kind === "typography" ? rawType : null;

  const rawTpl = params.get("tpl");
  const template: LabTemplateId =
    rawTpl === "landing" ||
    rawTpl === "workbench" ||
    rawTpl === "editorial" ||
    rawTpl === "studio"
      ? rawTpl
      : DEFAULT_LAB_STATE.template;

  const rawVp = params.get("vp");
  const viewport: LabViewportMode =
    rawVp === "desktop" || rawVp === "tablet" || rawVp === "mobile"
      ? rawVp
      : rawVp === "card"
        ? "tablet"
        : "desktop";

  const rawMode = params.get("mode");
  const sandboxMode: "template" | "freeform" =
    rawMode === "freeform" ? "freeform" : "template";
  const extras = loadPersistedSandboxExtras();

  return {
    tab,
    openRelationMap: params.get("relmap") === "1",
    focusRelationNodeId: null,
    lab: {
      styleId: validStyle,
      layoutId,
      animationIds: validAnims,
      textureId,
      textureOpacity,
      typographyId,
      telemetryIds,
      patternIds,
      motifIds,
      audioId,
      audioMuted: true,
      template,
      backdropOpacity: DEFAULT_LAB_STATE.backdropOpacity,
      viewport,
      // A URL seed reproduces a shared variation; a missing seed rolls a fresh one.
      seed: parseSeed(params.get("seed")) ?? newSeed(),
      fxAssign: parseFxParam(params.get("fx")),
      sandboxMode,
      freeformElements: extras.freeformElements,
      templateSockets: extras.templateSockets,
    },
  };
}

export function buildLabShareUrl(lab: LabState): string {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set("tab", "labs");
  url.searchParams.set("style", lab.styleId);
  if (lab.layoutId) url.searchParams.set("lay", lab.layoutId);
  url.searchParams.set("anims", lab.animationIds.join(","));
  url.searchParams.set("tpl", lab.template);
  if (lab.textureId) {
    url.searchParams.set("tex", lab.textureId);
    url.searchParams.set("texOp", lab.textureOpacity.toFixed(2));
  }
  if (lab.typographyId) {
    url.searchParams.set("type", lab.typographyId);
  }
  if (lab.telemetryIds.length > 0) {
    url.searchParams.set("tel", lab.telemetryIds.join(","));
  }
  if (lab.patternIds.length > 0) {
    url.searchParams.set("pat", lab.patternIds.join(","));
  }
  if (lab.motifIds.length > 0) {
    url.searchParams.set("mot", lab.motifIds.join(","));
  }
  if (lab.audioId) {
    url.searchParams.set("aud", lab.audioId);
  }
  if (lab.viewport !== "desktop") {
    url.searchParams.set("vp", lab.viewport);
  }
  url.searchParams.set("seed", formatSeed(lab.seed));
  const fx = formatFxParam(lab.fxAssign);
  if (fx) url.searchParams.set("fx", fx);
  if (lab.sandboxMode === "freeform") url.searchParams.set("mode", "freeform");
  return url.toString();
}

export function syncUrlState(
  tab: ActiveTab,
  lab: LabState
): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (tab === "labs") {
    url.searchParams.set("tab", "labs");
    if (lab.sandboxMode === "freeform") url.searchParams.set("mode", "freeform");
    else url.searchParams.delete("mode");
    url.searchParams.delete("relmap");
    url.searchParams.delete("focus");
    url.searchParams.set("style", lab.styleId);
    if (lab.layoutId) url.searchParams.set("lay", lab.layoutId);
    else url.searchParams.delete("lay");
    url.searchParams.set("anims", lab.animationIds.join(","));
    url.searchParams.set("tpl", lab.template);
    url.searchParams.delete("backdrop");
    if (lab.textureId) {
      url.searchParams.set("tex", lab.textureId);
      url.searchParams.set("texOp", lab.textureOpacity.toFixed(2));
    } else {
      url.searchParams.delete("tex");
      url.searchParams.delete("texOp");
    }
    if (lab.typographyId) {
      url.searchParams.set("type", lab.typographyId);
    } else {
      url.searchParams.delete("type");
    }
    if (lab.telemetryIds.length > 0) {
      url.searchParams.set("tel", lab.telemetryIds.join(","));
    } else {
      url.searchParams.delete("tel");
    }
    if (lab.patternIds.length > 0) {
      url.searchParams.set("pat", lab.patternIds.join(","));
    } else {
      url.searchParams.delete("pat");
    }
    if (lab.motifIds.length > 0) {
      url.searchParams.set("mot", lab.motifIds.join(","));
    } else {
      url.searchParams.delete("mot");
    }
    if (lab.audioId) {
      url.searchParams.set("aud", lab.audioId);
    } else {
      url.searchParams.delete("aud");
    }
    if (lab.viewport !== "desktop") {
      url.searchParams.set("vp", lab.viewport);
    } else {
      url.searchParams.delete("vp");
    }
    url.searchParams.set("seed", formatSeed(lab.seed));
    const fx = formatFxParam(lab.fxAssign);
    if (fx) url.searchParams.set("fx", fx);
    else url.searchParams.delete("fx");
    url.searchParams.delete("pins");
    url.searchParams.delete("str");
  } else {
    url.searchParams.delete("seed");
    url.searchParams.delete("style");
    url.searchParams.delete("lay");
    url.searchParams.delete("anims");
    url.searchParams.delete("tpl");
    url.searchParams.delete("backdrop");
    url.searchParams.delete("vp");
    url.searchParams.delete("tex");
    url.searchParams.delete("texOp");
    url.searchParams.delete("type");
    url.searchParams.delete("tel");
    url.searchParams.delete("pat");
    url.searchParams.delete("mot");
    url.searchParams.delete("aud");
    url.searchParams.delete("links");
    url.searchParams.delete("fx");
    url.searchParams.delete("pins");
    url.searchParams.delete("str");
    if (tab === "animations") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", tab);
    }
  }
  window.history.replaceState(null, "", url.toString());
}

/** Mix signature: changes here are "mix changes" that re-roll the variation seed. */
function mixSignature(lab: LabState): string {
  return [
    lab.styleId,
    lab.layoutId ?? "",
    lab.template,
    lab.animationIds.join(","),
    lab.patternIds.join(","),
    lab.motifIds.join(","),
    fxAssignKey(lab.fxAssign),
  ].join("|");
}

/**
 * If `next` changed the mix but kept the previous seed, return `next` with a fresh seed.
 * Explicit seed changes (Reroll button) and non-mix tweaks (viewport, opacity) pass through.
 */
export function reseedOnMixChange(prev: LabState, next: LabState): LabState {
  if (next.seed !== prev.seed) return next;
  if (mixSignature(prev) === mixSignature(next)) return next;
  return { ...next, seed: newSeed() };
}
