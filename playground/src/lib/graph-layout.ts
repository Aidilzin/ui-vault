import { vaultRelations, type VaultNode } from "./vault-data";

export type VaultLayerKind = VaultNode["kind"];

export interface LayerMeta {
  kind: VaultLayerKind;
  label: string;
  shortLabel: string;
  color: string;
  bgTint: string;
  multiSelect: boolean;
}

export const LAYER_ORDER: VaultLayerKind[] = [
  "style",
  "animation",
  "layout",
  "texture",
  "typography",
  "telemetry",
  "pattern",
  "motif",
  "audio",
];

export const CORE_LAYER_KINDS: VaultLayerKind[] = [
  "style",
  "layout",
  "typography",
  "texture",
  "audio",
];

export const MOTION_LAYER_KINDS: VaultLayerKind[] = [
  "animation",
  "pattern",
  "telemetry",
  "motif",
];

export const LAYER_META: Record<VaultLayerKind, LayerMeta> = {
  style: {
    kind: "style",
    label: "Styles",
    shortLabel: "Style",
    color: "#38bdf8",
    bgTint: "rgba(56, 189, 248, 0.14)",
    multiSelect: false,
  },
  animation: {
    kind: "animation",
    label: "Animations",
    shortLabel: "Anim",
    color: "#a78bfa",
    bgTint: "rgba(167, 139, 250, 0.14)",
    multiSelect: true,
  },
  layout: {
    kind: "layout",
    label: "Layouts",
    shortLabel: "Layout",
    color: "#34d399",
    bgTint: "rgba(52, 211, 153, 0.14)",
    multiSelect: false,
  },
  texture: {
    kind: "texture",
    label: "Textures",
    shortLabel: "Texture",
    color: "#22d3ee",
    bgTint: "rgba(34, 211, 238, 0.14)",
    multiSelect: false,
  },
  typography: {
    kind: "typography",
    label: "Typography",
    shortLabel: "Type",
    color: "#f59e0b",
    bgTint: "rgba(245, 158, 11, 0.14)",
    multiSelect: false,
  },
  telemetry: {
    kind: "telemetry",
    label: "Telemetry",
    shortLabel: "Telem",
    color: "#fb7185",
    bgTint: "rgba(251, 113, 133, 0.14)",
    multiSelect: true,
  },
  pattern: {
    kind: "pattern",
    label: "Patterns",
    shortLabel: "Pattern",
    color: "#4ade80",
    bgTint: "rgba(74, 222, 128, 0.14)",
    multiSelect: true,
  },
  motif: {
    kind: "motif",
    label: "Motifs",
    shortLabel: "Motif",
    color: "#facc15",
    bgTint: "rgba(250, 204, 21, 0.14)",
    multiSelect: true,
  },
  audio: {
    kind: "audio",
    label: "Audio",
    shortLabel: "Audio",
    color: "#f472b6",
    bgTint: "rgba(244, 114, 182, 0.14)",
    multiSelect: false,
  },
};

export interface GraphEdge {
  a: string;
  b: string;
  type: "pairs" | "clashes";
}

export interface VaultGraph {
  edges: GraphEdge[];
  neighborsById: Map<string, { pairs: string[]; clashes: string[] }>;
}

let cachedGraph: VaultGraph | null = null;

/** Symmetric, deduplicated compatibility graph derived from relations.json. */
export function getVaultGraph(): VaultGraph {
  if (cachedGraph) return cachedGraph;

  const pairSets = new Map<string, Set<string>>();
  const clashSets = new Map<string, Set<string>>();
  for (const node of vaultRelations.nodes) {
    pairSets.set(node.id, new Set());
    clashSets.set(node.id, new Set());
  }

  const seenEdges = new Set<string>();
  const edges: GraphEdge[] = [];

  for (const node of vaultRelations.nodes) {
    for (const target of node.pairsWith) {
      if (!pairSets.has(target) || target === node.id) continue;
      pairSets.get(node.id)!.add(target);
      pairSets.get(target)!.add(node.id);
      const key = node.id < target ? `p:${node.id}|${target}` : `p:${target}|${node.id}`;
      if (!seenEdges.has(key)) {
        seenEdges.add(key);
        edges.push({ a: node.id, b: target, type: "pairs" });
      }
    }
    for (const target of node.clashesWith) {
      if (!clashSets.has(target) || target === node.id) continue;
      clashSets.get(node.id)!.add(target);
      clashSets.get(target)!.add(node.id);
      const key = node.id < target ? `c:${node.id}|${target}` : `c:${target}|${node.id}`;
      if (!seenEdges.has(key)) {
        seenEdges.add(key);
        edges.push({ a: node.id, b: target, type: "clashes" });
      }
    }
  }

  const neighborsById = new Map<string, { pairs: string[]; clashes: string[] }>();
  for (const node of vaultRelations.nodes) {
    neighborsById.set(node.id, {
      pairs: Array.from(pairSets.get(node.id) ?? []).sort(),
      clashes: Array.from(clashSets.get(node.id) ?? []).sort(),
    });
  }

  cachedGraph = { edges, neighborsById };
  return cachedGraph;
}
