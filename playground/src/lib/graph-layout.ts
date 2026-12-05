import {
  formatNodeLabel,
  vaultRelations,
  type VaultNode,
} from "./vault-data";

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

export interface GraphNodePoint {
  id: string;
  label: string;
  kind: VaultLayerKind;
  tier: VaultNode["tier"];
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  radius: number;
  degree: number;
  phase: number;
  driftSpeed: number;
  pairCount: number;
  clashCount: number;
}

export interface GraphEdge {
  a: string;
  b: string;
  type: "pairs" | "clashes";
}

export interface ClusterAnchor {
  kind: VaultLayerKind;
  cx: number;
  cy: number;
  ringRadius: number;
  count: number;
}

export interface HybridConstellation {
  id: string;
  name: string;
  nodeIds: string[];
  edges: Array<{ a: string; b: string }>;
}

export interface KnowledgeGraphData {
  nodes: GraphNodePoint[];
  nodeMap: Map<string, GraphNodePoint>;
  edges: GraphEdge[];
  neighborsById: Map<string, { pairs: string[]; clashes: string[] }>;
  anchors: ClusterAnchor[];
  hybridConstellations: HybridConstellation[];
}

interface PodSpec {
  cx: number;
  cy: number;
  ringRadius: number;
}

// Well-spaced orbital constellation pods in world coordinates (-620..620 x -430..430)
// Styles sit at the hub; Animations form a spacious outer-right constellation;
// the 7 foundation/pattern layers orbit cleanly around the perimeter with zero overlap.
const POD_LAYOUT: Record<VaultLayerKind, PodSpec> = {
  style: { cx: -60, cy: 0, ringRadius: 158 },
  animation: { cx: 380, cy: 0, ringRadius: 215 },
  layout: { cx: -410, cy: -210, ringRadius: 96 },
  texture: { cx: -460, cy: 15, ringRadius: 108 },
  typography: { cx: -380, cy: 235, ringRadius: 90 },
  telemetry: { cx: -90, cy: -305, ringRadius: 106 },
  pattern: { cx: -90, cy: 305, ringRadius: 92 },
  motif: { cx: 155, cy: -310, ringRadius: 74 },
  audio: { cx: 155, cy: 310, ringRadius: 64 },
};

export function getLayerPodCenter(kind: VaultLayerKind): PodSpec {
  return POD_LAYOUT[kind];
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function layoutPodPoints(
  count: number,
  cx: number,
  cy: number,
  maxRadius: number
): Array<{ x: number; y: number }> {
  if (count <= 0) return [];
  if (count === 1) return [{ x: cx, y: cy }];

  // Distribute nodes across concentric rings (golden-angle offset per ring)
  // so every node has generous breathing room and zero hairball clumping.
  const rings: number[] =
    count <= 10
      ? [count]
      : count <= 26
        ? [Math.floor(count * 0.36), count - Math.floor(count * 0.36)]
        : count <= 50
          ? [10, 16, count - 26]
          : [14, 24, 30, count - 68];

  const coords: Array<{ x: number; y: number }> = [];
  const ringCount = rings.length;

  rings.forEach((nInRing, rIdx) => {
    const frac = ringCount === 1 ? 0.72 : (rIdx + 1) / ringCount;
    const r = maxRadius * (0.28 + frac * 0.68);
    const angleOffset = rIdx * 0.618 * Math.PI * 2;
    for (let i = 0; i < nInRing; i++) {
      const theta = angleOffset + (i / Math.max(1, nInRing)) * Math.PI * 2;
      coords.push({
        x: cx + Math.cos(theta) * r,
        y: cy + Math.sin(theta) * r,
      });
    }
  });

  return coords;
}

let cachedGraph: KnowledgeGraphData | null = null;

export function getKnowledgeGraphData(): KnowledgeGraphData {
  if (cachedGraph) return cachedGraph;

  const byKind = new Map<VaultLayerKind, VaultNode[]>();
  for (const kind of LAYER_ORDER) byKind.set(kind, []);
  for (const node of vaultRelations.nodes) {
    byKind.get(node.kind)?.push(node);
  }

  // Build symmetric adjacency map and deduplicated edge list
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

  const nodes: GraphNodePoint[] = [];
  const nodeMap = new Map<string, GraphNodePoint>();
  const anchors: ClusterAnchor[] = [];

  for (const kind of LAYER_ORDER) {
    const list = [...(byKind.get(kind) ?? [])].sort((a, b) => a.id.localeCompare(b.id));
    const pod = POD_LAYOUT[kind];
    anchors.push({
      kind,
      cx: pod.cx,
      cy: pod.cy,
      ringRadius: pod.ringRadius,
      count: list.length,
    });

    const pts = layoutPodPoints(list.length, pod.cx, pod.cy, pod.ringRadius);
    list.forEach((n, idx) => {
      const pt = pts[idx] ?? { x: pod.cx, y: pod.cy };
      const adj = neighborsById.get(n.id) ?? { pairs: [], clashes: [] };
      const degree = adj.pairs.length + adj.clashes.length;
      const radius = Math.max(4.4, Math.min(9.2, 4.2 + Math.sqrt(degree) * 0.96));
      const h = hashString(n.id);
      const point: GraphNodePoint = {
        id: n.id,
        label: "name" in n && n.name ? n.name : formatNodeLabel(n.id),
        kind: n.kind,
        tier: n.tier,
        x: pt.x,
        y: pt.y,
        baseX: pt.x,
        baseY: pt.y,
        radius,
        degree,
        phase: h * Math.PI * 2,
        driftSpeed: 0.48 + (h * 0.42),
        pairCount: adj.pairs.length,
        clashCount: adj.clashes.length,
      };
      nodes.push(point);
      nodeMap.set(point.id, point);
    });
  }

  // Pre-build verified hybrid constellations for the idle synaptic wave
  const hybridConstellations: HybridConstellation[] = vaultRelations.hybrids
    .map((h) => {
      const rawIds = [
        h.baseStyle,
        ...(h.layout ? [h.layout] : []),
        ...(h.texture ? [h.texture] : []),
        ...(h.typography ? [h.typography] : []),
        ...(h.audio ? [h.audio] : []),
        ...(h.accents ?? []),
        ...(h.telemetry ?? []),
        ...(h.patterns ?? []),
        ...(h.motifs ?? []),
      ];
      const nodeIds = Array.from(new Set(rawIds)).filter((id) => nodeMap.has(id));
      const edgesList: Array<{ a: string; b: string }> = [];
      for (const id of nodeIds) {
        if (id !== h.baseStyle && nodeMap.has(h.baseStyle)) {
          edgesList.push({ a: h.baseStyle, b: id });
        }
      }
      return { id: h.id, name: h.name, nodeIds, edges: edgesList };
    })
    .filter((hc) => hc.nodeIds.length >= 3);

  cachedGraph = {
    nodes,
    nodeMap,
    edges,
    neighborsById,
    anchors,
    hybridConstellations,
  };
  return cachedGraph;
}
