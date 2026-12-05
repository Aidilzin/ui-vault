import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Check, Maximize2, Plus, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import {
  LAYER_META,
  type GraphNodePoint,
  type KnowledgeGraphData,
  type VaultLayerKind,
} from "../lib/graph-layout";
import { getRelationStatus } from "../lib/vault-data";

export interface KnowledgeGraphCanvasProps {
  graph: KnowledgeGraphData;
  enabledLayers: Set<VaultLayerKind>;
  focusedId: string | null;
  mixIds: Set<string>;
  searchQuery: string;
  focusNeighborhood: boolean;
  compatibleOnly: boolean;
  compatibleIds: Set<string>;
  highlightedLayer: VaultLayerKind | null;
  reducedMotion: boolean;
  focusRequest: { id: string; seq: number } | null;
  cameraTarget: { x: number; y: number; scale?: number; seq: number } | null;
  onSelectNode: (id: string | null) => void;
  onToggleMixNode: (id: string) => void;
}

interface Camera {
  tx: number;
  ty: number;
  scale: number;
}

interface HoverTooltip {
  node: GraphNodePoint;
  screenX: number;
  screenY: number;
}

interface SonarRipple {
  x: number;
  y: number;
  color: string;
  bornAt: number;
}

interface StarPoint {
  nx: number;
  ny: number;
  r: number;
  alpha: number;
  phase: number;
}

const WORLD_BOUNDS = { minX: -610, maxX: 640, minY: -430, maxY: 430 };
const HUB_CENTER = { x: -60, y: 0 };
const ORBITAL_RADII = [188, 316, 456, 608];

// Deterministic starfield for deep parallax cosmos backdrop (0 runtime allocations)
const STARFIELD: StarPoint[] = Array.from({ length: 160 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  const s2 = Math.sin(i * 93.9898 + 67.345) * 24634.6345;
  const s3 = Math.sin(i * 45.164 + 19.811) * 19191.321;
  return {
    nx: s1 - Math.floor(s1),
    ny: s2 - Math.floor(s2),
    r: 0.65 + (s3 - Math.floor(s3)) * 1.15,
    alpha: 0.14 + (s3 - Math.floor(s3)) * 0.34,
    phase: (s1 - Math.floor(s1)) * Math.PI * 2,
  };
});

function getQuadControlPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  bend = 0.13
): { cx: number; cy: number } {
  const mx = (p0.x + p1.x) * 0.5;
  const my = (p0.y + p1.y) * 0.5;
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy) || 1;
  const offset = Math.min(72, len * bend);
  // Consistent curve direction so overlapping chords fan cleanly
  const sign = p0.x + p0.y <= p1.x + p1.y ? 1 : -1;
  return {
    cx: mx - (dy / len) * offset * sign,
    cy: my + (dx / len) * offset * sign,
  };
}

function evalQuadBezier(
  p0: { x: number; y: number },
  cp: { cx: number; cy: number },
  p1: { x: number; y: number },
  t: number
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * cp.cx + t * t * p1.x,
    y: mt * mt * p0.y + 2 * mt * t * cp.cy + t * t * p1.y,
  };
}

function drawLayeredPulsePacket(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  outerRgba: string,
  midRgba: string,
  coreColor: string
) {
  // Zero shadowBlur: 3 fast layered circles give crisp optical bloom at 60fps
  ctx.beginPath();
  ctx.arc(x, y, 7.2 / scale, 0, Math.PI * 2);
  ctx.fillStyle = outerRgba;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, 3.8 / scale, 0, Math.PI * 2);
  ctx.fillStyle = midRgba;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, 1.8 / scale, 0, Math.PI * 2);
  ctx.fillStyle = coreColor;
  ctx.fill();
}

export function KnowledgeGraphCanvas({
  graph,
  enabledLayers,
  focusedId,
  mixIds,
  searchQuery,
  focusNeighborhood,
  compatibleOnly,
  compatibleIds,
  highlightedLayer,
  reducedMotion,
  focusRequest,
  cameraTarget,
  onSelectNode,
  onToggleMixNode,
}: KnowledgeGraphCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [size, setSize] = useState({ width: 900, height: 480 });
  const [camera, setCamera] = useState<Camera>({ tx: 450, ty: 240, scale: 0.65 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<HoverTooltip | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [idleHybridIdx, setIdleHybridIdx] = useState(0);

  const cameraRef = useRef<Camera>(camera);
  cameraRef.current = camera;

  // Smooth spring camera target for fly-to transitions
  const targetCameraRef = useRef<Camera | null>(null);

  // Per-node drag position overrides (world coordinates)
  const overridesRef = useRef<Map<string, { x: number; y: number }>>(new Map());

  // Expanding sonar ripples when a node is added to the Mix
  const ripplesRef = useRef<SonarRipple[]>([]);
  const prevMixRef = useRef<Set<string>>(new Set());

  const dragStateRef = useRef<{
    mode: "none" | "pan" | "node";
    nodeId: string | null;
    startClientX: number;
    startClientY: number;
    startTx: number;
    startTy: number;
    moved: boolean;
  }>({
    mode: "none",
    nodeId: null,
    startClientX: 0,
    startClientY: 0,
    startTx: 0,
    startTy: 0,
    moved: false,
  });

  const getNodeWorldPos = useCallback(
    (node: GraphNodePoint, timeSec: number) => {
      const ov = overridesRef.current.get(node.id);
      if (ov) return ov;
      if (reducedMotion) return { x: node.baseX, y: node.baseY };
      const amp = 1.65;
      return {
        x: node.baseX + Math.cos(timeSec * node.driftSpeed + node.phase) * amp,
        y: node.baseY + Math.sin(timeSec * node.driftSpeed * 0.82 + node.phase * 1.3) * amp,
      };
    },
    [reducedMotion]
  );

  const computeFitCamera = useCallback((w: number, h: number): Camera => {
    const worldW = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
    const worldH = WORLD_BOUNDS.maxY - WORLD_BOUNDS.minY;
    const scale = Math.max(0.38, Math.min(1.15, Math.min((w - 56) / worldW, (h - 56) / worldH)));
    const cx = (WORLD_BOUNDS.minX + WORLD_BOUNDS.maxX) / 2;
    const cy = (WORLD_BOUNDS.minY + WORLD_BOUNDS.maxY) / 2;
    return {
      tx: w / 2 - cx * scale,
      ty: h / 2 - cy * scale,
      scale,
    };
  }, []);

  const flyToCamera = useCallback(
    (next: Camera) => {
      if (reducedMotion) {
        targetCameraRef.current = null;
        cameraRef.current = next;
        setCamera(next);
      } else {
        targetCameraRef.current = next;
      }
    },
    [reducedMotion]
  );

  // Track canvas container dimensions cleanly
  const didInitialFitRef = useRef(false);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(260, Math.round(rect.width));
      const h = Math.max(260, Math.round(rect.height));
      setSize({ width: w, height: h });
      if (!didInitialFitRef.current && w > 260 && h > 260) {
        didInitialFitRef.current = true;
        const fit = computeFitCamera(w, h);
        cameraRef.current = fit;
        setCamera(fit);
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [computeFitCamera]);

  // Emit expanding sonar ripple whenever a new node enters mixIds
  useEffect(() => {
    const prev = prevMixRef.current;
    const now = performance.now();
    for (const id of mixIds) {
      if (!prev.has(id)) {
        const node = graph.nodeMap.get(id);
        if (node) {
          const ov = overridesRef.current.get(id);
          ripplesRef.current.push({
            x: ov ? ov.x : node.baseX,
            y: ov ? ov.y : node.baseY,
            color: LAYER_META[node.kind].color,
            bornAt: now,
          });
        }
      }
    }
    prevMixRef.current = new Set(mixIds);
    if (mixIds.size > 0) setHasInteracted(true);
  }, [mixIds, graph.nodeMap]);

  // Smooth fly-to when search or chip requests focusing a node
  useEffect(() => {
    if (!focusRequest) return;
    const node = graph.nodeMap.get(focusRequest.id);
    if (!node) return;
    setHasInteracted(true);
    const ov = overridesRef.current.get(node.id);
    const pos = ov ?? { x: node.baseX, y: node.baseY };
    const targetScale = Math.max(1.15, Math.min(1.65, cameraRef.current.scale));
    flyToCamera({
      tx: size.width / 2 - pos.x * targetScale,
      ty: size.height / 2 - pos.y * targetScale,
      scale: targetScale,
    });
  }, [focusRequest, graph.nodeMap, size.width, size.height, flyToCamera]);

  // Smooth fly-to when clicking a ghost slot in Blueprint Dock (flies to layer pod)
  useEffect(() => {
    if (!cameraTarget) return;
    setHasInteracted(true);
    const targetScale = cameraTarget.scale ?? Math.max(0.88, cameraRef.current.scale);
    flyToCamera({
      tx: size.width / 2 - cameraTarget.x * targetScale,
      ty: size.height / 2 - cameraTarget.y * targetScale,
      scale: targetScale,
    });
  }, [cameraTarget, size.width, size.height, flyToCamera]);

  // Idle Synaptic Wave timer: cycles through verified Proven Hybrids every 4.0s
  const idleWaveActive =
    !reducedMotion &&
    !hasInteracted &&
    !hoveredId &&
    mixIds.size === 0 &&
    !searchQuery.trim() &&
    graph.hybridConstellations.length > 0;

  useEffect(() => {
    if (!idleWaveActive) return;
    const id = window.setInterval(() => {
      setIdleHybridIdx((prev) => (prev + 1) % graph.hybridConstellations.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [idleWaveActive, graph.hybridConstellations.length]);

  const activeIdleHybrid = idleWaveActive
    ? graph.hybridConstellations[idleHybridIdx % graph.hybridConstellations.length]
    : null;

  // Non-passive wheel zoom strictly locked inside the canvas (prevents main page scroll)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetCameraRef.current = null;
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      setCamera((prev) => {
        const nextScale = Math.max(0.35, Math.min(3.2, prev.scale * factor));
        const ratio = nextScale / prev.scale;
        const next = {
          scale: nextScale,
          tx: sx - (sx - prev.tx) * ratio,
          ty: sy - (sy - prev.ty) * ratio,
        };
        cameraRef.current = next;
        return next;
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const set = new Set<string>();
    for (const n of graph.nodes) {
      if (
        n.id.toLowerCase().includes(q) ||
        n.label.toLowerCase().includes(q) ||
        n.kind.toLowerCase().includes(q)
      ) {
        set.add(n.id);
      }
    }
    return set;
  }, [graph.nodes, searchQuery]);

  const activeNeighborhood = useMemo(() => {
    const anchor = hoveredId ?? (hasInteracted ? focusedId : null);
    if (!anchor) return null;
    const adj = graph.neighborsById.get(anchor);
    const set = new Set<string>([anchor]);
    if (adj) {
      for (const p of adj.pairs) set.add(p);
      for (const c of adj.clashes) set.add(c);
    }
    return { anchor, set };
  }, [hoveredId, focusedId, hasInteracted, graph.neighborsById]);

  const visibleNodes = useMemo(() => {
    return graph.nodes.filter((n) => {
      if (!enabledLayers.has(n.kind)) return false;
      if (focusNeighborhood && focusedId) {
        if (n.id === focusedId || mixIds.has(n.id)) return true;
        const adj = graph.neighborsById.get(focusedId);
        if (!adj) return false;
        return adj.pairs.includes(n.id) || adj.clashes.includes(n.id);
      }
      return true;
    });
  }, [graph.nodes, graph.neighborsById, enabledLayers, focusNeighborhood, focusedId, mixIds]);

  const visibleSet = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);

  // Keep latest render inputs in a ref so the 60fps rAF loop never restarts on hover/mix changes
  const renderStateRef = useRef({
    size,
    graph,
    visibleNodes,
    visibleSet,
    enabledLayers,
    hoveredId,
    focusedId,
    mixIds,
    searchMatches,
    activeNeighborhood,
    compatibleOnly,
    compatibleIds,
    highlightedLayer,
    reducedMotion,
    activeIdleHybrid,
    getNodeWorldPos,
  });
  renderStateRef.current = {
    size,
    graph,
    visibleNodes,
    visibleSet,
    enabledLayers,
    hoveredId,
    focusedId,
    mixIds,
    searchMatches,
    activeNeighborhood,
    compatibleOnly,
    compatibleIds,
    highlightedLayer,
    reducedMotion,
    activeIdleHybrid,
    getNodeWorldPos,
  };

  // Single-frame draw function (zero shadowBlur, capped DPR <= 2)
  const drawFrame = useCallback((nowMs: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const st = renderStateRef.current;
    const { width, height } = st.size;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    // Spring-ease camera toward target if flying
    const camTarget = targetCameraRef.current;
    if (camTarget) {
      const cur = cameraRef.current;
      const ease = 0.16;
      const next: Camera = {
        tx: cur.tx + (camTarget.tx - cur.tx) * ease,
        ty: cur.ty + (camTarget.ty - cur.ty) * ease,
        scale: cur.scale + (camTarget.scale - cur.scale) * ease,
      };
      if (
        Math.abs(next.tx - camTarget.tx) < 0.4 &&
        Math.abs(next.ty - camTarget.ty) < 0.4 &&
        Math.abs(next.scale - camTarget.scale) < 0.002
      ) {
        cameraRef.current = camTarget;
        targetCameraRef.current = null;
        setCamera(camTarget);
      } else {
        cameraRef.current = next;
        setCamera(next);
      }
    }

    const { tx, ty, scale } = cameraRef.current;
    const timeSec = nowMs * 0.001;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Deep Astral Cosmos Backdrop
    const bgGrad = ctx.createRadialGradient(
      width * 0.48,
      height * 0.5,
      Math.min(width, height) * 0.06,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    bgGrad.addColorStop(0, "#0b101d");
    bgGrad.addColorStop(0.55, "#070a12");
    bgGrad.addColorStop(1, "#04060a");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Parallax Micro-Dot Starfield (0.32x camera offset)
    const paraX = tx * 0.32;
    const paraY = ty * 0.32;
    for (let i = 0; i < STARFIELD.length; i++) {
      const star = STARFIELD[i];
      const sx = (((star.nx * width + paraX) % width) + width) % width;
      const sy = (((star.ny * height + paraY) % height) + height) % height;
      const twinkle = st.reducedMotion
        ? 1
        : 0.72 + 0.28 * Math.sin(timeSec * 1.4 + star.phase);
      ctx.fillStyle = `rgba(203, 213, 225, ${(star.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);

    // 3. Concentric Astrolabe Orbital Guide Rings & Radial Meridian Ticks
    ctx.save();
    for (let rIdx = 0; rIdx < ORBITAL_RADII.length; rIdx++) {
      const r = ORBITAL_RADII[rIdx];
      ctx.beginPath();
      ctx.arc(HUB_CENTER.x, HUB_CENTER.y, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        rIdx === 0 ? "rgba(56, 189, 248, 0.09)" : "rgba(148, 163, 184, 0.055)";
      ctx.lineWidth = 1 / scale;
      if (rIdx % 2 === 1) ctx.setLineDash([3 / scale, 7 / scale]);
      else ctx.setLineDash([]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Degree meridian ticks around outer ring
    ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
    ctx.lineWidth = 1 / scale;
    const outerR = ORBITAL_RADII[ORBITAL_RADII.length - 1];
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const isMajor = deg % 45 === 0;
      const tickLen = isMajor ? 14 : 6;
      const r0 = outerR - tickLen;
      ctx.beginPath();
      ctx.moveTo(HUB_CENTER.x + Math.cos(rad) * r0, HUB_CENTER.y + Math.sin(rad) * r0);
      ctx.lineTo(HUB_CENTER.x + Math.cos(rad) * outerR, HUB_CENTER.y + Math.sin(rad) * outerR);
      ctx.stroke();
    }
    ctx.restore();

    // 4. 9 Layer Constellation Nebula Halos + Orbital Rings + Headers
    for (const anchor of st.graph.anchors) {
      if (!st.enabledLayers.has(anchor.kind)) continue;
      const meta = LAYER_META[anchor.kind];
      const isLayerHighlighted = st.highlightedLayer === anchor.kind;
      const haloR = anchor.ringRadius + (isLayerHighlighted ? 52 : 36);

      ctx.save();
      const nebula = ctx.createRadialGradient(
        anchor.cx,
        anchor.cy,
        anchor.ringRadius * 0.1,
        anchor.cx,
        anchor.cy,
        haloR
      );
      nebula.addColorStop(0, `${meta.color}${isLayerHighlighted ? "26" : "13"}`);
      nebula.addColorStop(0.65, `${meta.color}${isLayerHighlighted ? "10" : "06"}`);
      nebula.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = nebula;
      ctx.beginPath();
      ctx.arc(anchor.cx, anchor.cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Dashed constellation perimeter
      ctx.beginPath();
      ctx.arc(anchor.cx, anchor.cy, anchor.ringRadius + 16, 0, Math.PI * 2);
      ctx.strokeStyle = `${meta.color}${isLayerHighlighted ? "80" : "30"}`;
      ctx.lineWidth = (isLayerHighlighted ? 1.8 : 1) / scale;
      ctx.setLineDash([4 / scale, 5 / scale]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Cluster title badge above ring
      ctx.font = `600 ${Math.max(9.5, 11 / Math.sqrt(scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = isLayerHighlighted ? "#ffffff" : `${meta.color}d8`;
      ctx.fillText(
        `${meta.label.toUpperCase()} (${anchor.count})`,
        anchor.cx,
        anchor.cy - anchor.ringRadius - 24
      );
      ctx.restore();
    }

    const posCache = new Map<string, { x: number; y: number }>();
    for (const n of st.visibleNodes) {
      posCache.set(n.id, st.getNodeWorldPos(n, timeSec));
    }

    const getPos = (id: string) => {
      const cached = posCache.get(id);
      if (cached) return cached;
      const n = st.graph.nodeMap.get(id);
      return n ? st.getNodeWorldPos(n, timeSec) : null;
    };

    // 5. Idle Synaptic Wave (softly illuminates one verified Proven Hybrid at a time)
    const idleHybrid = st.activeIdleHybrid;
    const idleNodeSet = idleHybrid ? new Set(idleHybrid.nodeIds) : null;
    if (idleHybrid && !st.activeNeighborhood) {
      ctx.save();
      idleHybrid.edges.forEach((edge, idx) => {
        if (!st.visibleSet.has(edge.a) || !st.visibleSet.has(edge.b)) return;
        const p0 = getPos(edge.a);
        const p1 = getPos(edge.b);
        if (!p0 || !p1) return;
        const cp = getQuadControlPoint(p0, p1, 0.14);

        // Layered glow arc
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(cp.cx, cp.cy, p1.x, p1.y);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
        ctx.lineWidth = 4 / scale;
        ctx.stroke();

        ctx.strokeStyle = "rgba(52, 211, 153, 0.48)";
        ctx.lineWidth = 1.25 / scale;
        ctx.stroke();

        // Traveling energy packet along curved arc
        const t = (timeSec * 0.34 + idx * 0.19) % 1;
        const pt = evalQuadBezier(p0, cp, p1, t);
        drawLayeredPulsePacket(
          ctx,
          pt.x,
          pt.y,
          scale,
          "rgba(52, 211, 153, 0.18)",
          "rgba(56, 189, 248, 0.52)",
          "#e2f8ff"
        );
      });
      ctx.restore();
    }

    // 6. Active Anchor Curved Bézier Arcs + Traveling Signal Pulses (hovered or focused node)
    const activeId = st.activeNeighborhood?.anchor ?? null;
    if (activeId && st.visibleSet.has(activeId)) {
      const p0 = getPos(activeId);
      const adj = st.graph.neighborsById.get(activeId);
      if (p0 && adj) {
        // Paired curved arcs (emerald/cyan)
        ctx.save();
        adj.pairs.forEach((targetId, idx) => {
          if (!st.visibleSet.has(targetId)) return;
          const p1 = getPos(targetId);
          if (!p1) return;
          const cp = getQuadControlPoint(p0, p1, 0.13);

          // Soft outer sheath (zero shadowBlur)
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(cp.cx, cp.cy, p1.x, p1.y);
          ctx.strokeStyle = "rgba(52, 211, 153, 0.14)";
          ctx.lineWidth = 4.2 / scale;
          ctx.stroke();

          ctx.strokeStyle = "rgba(52, 211, 153, 0.64)";
          ctx.lineWidth = 1.35 / scale;
          ctx.stroke();

          if (!st.reducedMotion) {
            const t = (timeSec * 0.42 + idx * 0.23) % 1;
            const pt = evalQuadBezier(p0, cp, p1, t);
            drawLayeredPulsePacket(
              ctx,
              pt.x,
              pt.y,
              scale,
              "rgba(52, 211, 153, 0.2)",
              "rgba(52, 211, 153, 0.58)",
              "#ecfdf5"
            );
          }
        });
        ctx.restore();

        // Clashing curved arcs (pulsing crimson dashed warning)
        if (adj.clashes.length > 0) {
          ctx.save();
          const pulseAlpha = st.reducedMotion
            ? 0.78
            : 0.58 + 0.34 * Math.sin(timeSec * 4.5);
          ctx.strokeStyle = `rgba(244, 63, 94, ${pulseAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.55 / scale;
          ctx.setLineDash([5 / scale, 4 / scale]);
          if (!st.reducedMotion) {
            ctx.lineDashOffset = -(timeSec * 18) / scale;
          }
          for (const targetId of adj.clashes) {
            if (!st.visibleSet.has(targetId)) continue;
            const p1 = getPos(targetId);
            if (!p1) continue;
            const cp = getQuadControlPoint(p0, p1, 0.16);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.quadraticCurveTo(cp.cx, cp.cy, p1.x, p1.y);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    // 7. Live Mix Constellation Overlay (curved arcs + dual-color traveling pulses)
    const mixList = Array.from(st.mixIds).filter((id) => st.visibleSet.has(id));
    if (mixList.length >= 2) {
      let edgeIdx = 0;
      for (let i = 0; i < mixList.length; i++) {
        for (let j = i + 1; j < mixList.length; j++) {
          const pa = getPos(mixList[i]);
          const pb = getPos(mixList[j]);
          if (!pa || !pb) continue;
          const rel = getRelationStatus(mixList[i], mixList[j]);
          const cp = getQuadControlPoint(pa, pb, 0.14);
          ctx.save();
          if (rel === "pairs") {
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.quadraticCurveTo(cp.cx, cp.cy, pb.x, pb.y);
            ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
            ctx.lineWidth = 5.5 / scale;
            ctx.stroke();

            ctx.strokeStyle = "rgba(52, 211, 153, 0.94)";
            ctx.lineWidth = 2.1 / scale;
            ctx.stroke();

            if (!st.reducedMotion) {
              const t = (timeSec * 0.48 + edgeIdx * 0.31) % 1;
              const pt = evalQuadBezier(pa, cp, pb, t);
              drawLayeredPulsePacket(
                ctx,
                pt.x,
                pt.y,
                scale,
                "rgba(56, 189, 248, 0.25)",
                "rgba(52, 211, 153, 0.72)",
                "#ffffff"
              );
            }
          } else if (rel === "clashes") {
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.quadraticCurveTo(cp.cx, cp.cy, pb.x, pb.y);
            ctx.strokeStyle = "rgba(244, 63, 94, 0.95)";
            ctx.lineWidth = 2.2 / scale;
            ctx.setLineDash([6 / scale, 4 / scale]);
            if (!st.reducedMotion) ctx.lineDashOffset = -(timeSec * 22) / scale;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.quadraticCurveTo(cp.cx, cp.cy, pb.x, pb.y);
            ctx.strokeStyle = "rgba(56, 189, 248, 0.38)";
            ctx.lineWidth = 1.25 / scale;
            ctx.setLineDash([3 / scale, 4 / scale]);
            ctx.stroke();
          }
          ctx.restore();
          edgeIdx += 1;
        }
      }
    }

    // 8. Expanding Sonar Shockwave Ripples (when adding nodes to Mix)
    if (!st.reducedMotion && ripplesRef.current.length > 0) {
      const alive: SonarRipple[] = [];
      for (const rip of ripplesRef.current) {
        const age = (nowMs - rip.bornAt) / 850;
        if (age < 1) {
          alive.push(rip);
          const eased = 1 - Math.pow(1 - age, 3);
          const radius = (8 + eased * 44) / Math.sqrt(scale);
          ctx.save();
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = rip.color;
          ctx.globalAlpha = (1 - age) * 0.78;
          ctx.lineWidth = 2.2 / scale;
          ctx.stroke();
          ctx.restore();
        }
      }
      ripplesRef.current = alive;
    }

    // 9. Draw Degree-Scaled Astrolabe Nodes
    const compatFilterActive = st.compatibleOnly && st.mixIds.size > 0;
    for (const node of st.visibleNodes) {
      const pos = posCache.get(node.id) ?? { x: node.baseX, y: node.baseY };
      const meta = LAYER_META[node.kind];
      const isFocused = node.id === st.focusedId;
      const isHovered = node.id === st.hoveredId;
      const isInMix = st.mixIds.has(node.id);
      const isSearchHit = st.searchMatches ? st.searchMatches.has(node.id) : false;
      const isIdleHit = idleNodeSet ? idleNodeSet.has(node.id) : false;
      const isCompatibleCandidate = compatFilterActive && st.compatibleIds.has(node.id);

      let dimmed = false;
      if (st.searchMatches && !isSearchHit && !isInMix && !isFocused) {
        dimmed = true;
      } else if (compatFilterActive && !isCompatibleCandidate && !isInMix && !isFocused && !isHovered) {
        dimmed = true;
      } else if (
        st.activeNeighborhood &&
        !st.activeNeighborhood.set.has(node.id) &&
        !isInMix &&
        !isCompatibleCandidate
      ) {
        dimmed = true;
      } else if (idleNodeSet && !st.activeNeighborhood && !isIdleHit) {
        dimmed = false; // Keep constellation visible, boost idle hybrid nodes
      }

      ctx.save();
      ctx.globalAlpha = dimmed ? 0.16 : 1;

      // Compatible candidate emerald pulse halo
      if (isCompatibleCandidate && !isInMix) {
        const pulse = st.reducedMotion ? 0.5 : 0.45 + 0.45 * Math.sin(timeSec * 3.2 + node.phase);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, node.radius + (4.5 + pulse * 2.5) / scale, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${(0.4 + pulse * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1.6 / scale;
        ctx.stroke();
      }

      // Idle hybrid node gentle luminous halo
      if (isIdleHit && !st.activeNeighborhood) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, node.radius + 5.5 / scale, 0, Math.PI * 2);
        ctx.fillStyle = `${meta.color}28`;
        ctx.fill();
        ctx.strokeStyle = "rgba(52, 211, 153, 0.72)";
        ctx.lineWidth = 1.35 / scale;
        ctx.stroke();
      }

      // High-degree hub soft aura
      if (!dimmed && node.degree >= 6 && !isInMix && !isFocused) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, node.radius + 3.2 / scale, 0, Math.PI * 2);
        ctx.fillStyle = `${meta.color}1c`;
        ctx.fill();
      }

      // Active Mix glowing orbital ring
      if (isInMix) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, node.radius + 6.2 / scale, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.1 / scale;
        ctx.stroke();
      }

      // Focused / hovered / search astrolabe target reticle
      if (isFocused || isHovered || isSearchHit) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        if (isFocused && !st.reducedMotion) {
          ctx.rotate(timeSec * 0.55);
        }
        ctx.beginPath();
        ctx.arc(0, 0, node.radius + (isFocused ? 5.2 : 3.6) / scale, 0, Math.PI * 2);
        ctx.strokeStyle = isFocused ? "#ffffff" : isSearchHit ? "#f59e0b" : meta.color;
        ctx.lineWidth = 1.65 / scale;
        if (isFocused) ctx.setLineDash([4 / scale, 3 / scale]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Node core circle + bright specular center dot
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = meta.color;
      ctx.fill();
      ctx.strokeStyle = "#06080f";
      ctx.lineWidth = 1.15 / scale;
      ctx.stroke();

      if (!dimmed && (isFocused || isHovered || isInMix || isIdleHit || node.degree >= 5)) {
        ctx.beginPath();
        ctx.arc(pos.x - node.radius * 0.24, pos.y - node.radius * 0.24, Math.max(1.1, node.radius * 0.28), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.fill();
      }

      // Node label rendering
      const showLabel =
        isHovered ||
        isFocused ||
        isInMix ||
        isSearchHit ||
        isIdleHit ||
        (scale >= 1.16 && !dimmed);

      if (showLabel) {
        const fontSize = Math.max(8.5, 10.5 / Math.pow(scale, 0.78));
        ctx.font = `${isFocused || isHovered || isInMix ? "600" : "500"} ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isFocused || isHovered ? "#ffffff" : "#cbd5e1";
        ctx.fillText(node.id, pos.x + node.radius + 4.5 / scale, pos.y);
      }

      ctx.restore();
    }

    ctx.restore();
  }, []);

  // 60fps rAF animation loop (automatically single-frame static when reducedMotion is true)
  useEffect(() => {
    if (reducedMotion) {
      drawFrame(0);
      return;
    }
    let rafId = 0;
    const loop = (now: number) => {
      drawFrame(now);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [
    reducedMotion,
    drawFrame,
    size,
    camera,
    visibleNodes,
    enabledLayers,
    hoveredId,
    focusedId,
    mixIds,
    searchMatches,
    activeNeighborhood,
    compatibleOnly,
    compatibleIds,
    highlightedLayer,
    activeIdleHybrid,
  ]);

  const hitTestNode = useCallback(
    (screenX: number, screenY: number): GraphNodePoint | null => {
      const { tx, ty, scale } = cameraRef.current;
      const wx = (screenX - tx) / scale;
      const wy = (screenY - ty) / scale;
      let closest: GraphNodePoint | null = null;
      let bestDistSq = Infinity;
      const hitPad = 8 / scale;
      for (let i = visibleNodes.length - 1; i >= 0; i--) {
        const n = visibleNodes[i];
        const ov = overridesRef.current.get(n.id);
        const px = ov ? ov.x : n.baseX;
        const py = ov ? ov.y : n.baseY;
        const dx = wx - px;
        const dy = wy - py;
        const r = n.radius + hitPad;
        const dSq = dx * dx + dy * dy;
        if (dSq <= r * r && dSq < bestDistSq) {
          bestDistSq = dSq;
          closest = n;
        }
      }
      return closest;
    },
    [visibleNodes]
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    targetCameraRef.current = null;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const hit = hitTestNode(sx, sy);

    e.currentTarget.setPointerCapture(e.pointerId);
    if (hit) {
      dragStateRef.current = {
        mode: "node",
        nodeId: hit.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTx: cameraRef.current.tx,
        startTy: cameraRef.current.ty,
        moved: false,
      };
    } else {
      dragStateRef.current = {
        mode: "pan",
        nodeId: null,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTx: cameraRef.current.tx,
        startTy: cameraRef.current.ty,
        moved: false,
      };
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const ds = dragStateRef.current;

    if (ds.mode === "pan") {
      const dx = e.clientX - ds.startClientX;
      const dy = e.clientY - ds.startClientY;
      if (Math.hypot(dx, dy) > 3) {
        ds.moved = true;
        setHasInteracted(true);
      }
      const next = {
        ...cameraRef.current,
        tx: ds.startTx + dx,
        ty: ds.startTy + dy,
      };
      cameraRef.current = next;
      setCamera(next);
      return;
    }

    if (ds.mode === "node" && ds.nodeId) {
      const dx = e.clientX - ds.startClientX;
      const dy = e.clientY - ds.startClientY;
      if (Math.hypot(dx, dy) > 4) {
        ds.moved = true;
        setHasInteracted(true);
        const { tx, ty, scale } = cameraRef.current;
        overridesRef.current.set(ds.nodeId, {
          x: (sx - tx) / scale,
          y: (sy - ty) / scale,
        });
        if (reducedMotion) drawFrame(0);
      }
      return;
    }

    const hit = hitTestNode(sx, sy);
    if (hit) {
      setHoveredId(hit.id);
      setTooltip({ node: hit, screenX: sx, screenY: sy });
    } else {
      if (hoveredId !== null) setHoveredId(null);
      if (tooltip !== null) setTooltip(null);
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const ds = dragStateRef.current;
    dragStateRef.current.mode = "none";

    if (!ds.moved) {
      if (ds.nodeId) {
        setHasInteracted(true);
        if (e.shiftKey) {
          onToggleMixNode(ds.nodeId);
        } else {
          onSelectNode(ds.nodeId);
        }
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const hit = hitTestNode(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) {
      setHasInteracted(true);
      onToggleMixNode(hit.id);
    }
  };

  const handleResetView = () => {
    overridesRef.current.clear();
    flyToCamera(computeFitCamera(size.width, size.height));
  };

  const zoomBy = (factor: number) => {
    const prev = cameraRef.current;
    const nextScale = Math.max(0.35, Math.min(3.2, prev.scale * factor));
    const cx = size.width / 2;
    const cy = size.height / 2;
    const ratio = nextScale / prev.scale;
    flyToCamera({
      scale: nextScale,
      tx: cx - (cx - prev.tx) * ratio,
      ty: cy - (cy - prev.ty) * ratio,
    });
  };

  // Compute screen-space anchor for the floating contextual 1-click action pill
  const focusedNode = focusedId && visibleSet.has(focusedId) ? graph.nodeMap.get(focusedId) ?? null : null;
  const actionPillPos = useMemo(() => {
    if (!focusedNode) return null;
    const ov = overridesRef.current.get(focusedNode.id);
    const wx = ov ? ov.x : focusedNode.baseX;
    const wy = ov ? ov.y : focusedNode.baseY;
    const sx = wx * camera.scale + camera.tx;
    const sy = wy * camera.scale + camera.ty;
    if (sx < -40 || sx > size.width + 40 || sy < -40 || sy > size.height + 40) {
      return null;
    }
    return {
      left: Math.min(size.width - 236, Math.max(12, sx - 96)),
      top: Math.max(46, Math.min(size.height - 76, sy - focusedNode.radius * camera.scale - 44)),
    };
  }, [focusedNode, camera, size.width, size.height]);

  const focusedInMix = focusedNode ? mixIds.has(focusedNode.id) : false;

  return (
    <div ref={wrapRef} className="kg-canvas-wrap" data-testid="knowledge-graph-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="kg-canvas"
        data-testid="knowledge-graph-canvas"
        style={{
          width: "100%",
          height: "100%",
          cursor: hoveredId ? "pointer" : "grab",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragStateRef.current.mode = "none";
          setHoveredId(null);
          setTooltip(null);
        }}
        onDoubleClick={handleDoubleClick}
      />

      {/* Top-left Idle Synaptic Wave Indicator */}
      {activeIdleHybrid && (
        <div className="kg-synaptic-badge" data-testid="kg-synaptic-badge">
          <Sparkles size={10} color="#34d399" />
          <span>SYNAPTIC WAVE // {activeIdleHybrid.name.toUpperCase()}</span>
        </div>
      )}

      {/* Top-right Canvas Zoom & Reset Controls */}
      <div className="kg-canvas-controls">
        <button
          type="button"
          className="btn-fui"
          onClick={() => zoomBy(1.24)}
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn size={12} />
        </button>
        <button
          type="button"
          className="btn-fui"
          onClick={() => zoomBy(1 / 1.24)}
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut size={12} />
        </button>
        <button
          type="button"
          className="btn-fui"
          onClick={handleResetView}
          title="Reset pan, zoom, and dragged nodes"
        >
          <Maximize2 size={11} />
          <span>Reset View</span>
        </button>
      </div>

      {/* Floating Contextual 1-Click Action Pill near Focused Node */}
      {focusedNode && actionPillPos && (
        <div
          className="kg-action-pill"
          data-testid="canvas-action-pill"
          style={{ left: actionPillPos.left, top: actionPillPos.top }}
        >
          <span
            className="kg-layer-dot"
            style={{ background: LAYER_META[focusedNode.kind].color }}
          />
          <span className="kg-action-pill-label" title={focusedNode.label}>
            {focusedNode.id}
          </span>
          <button
            type="button"
            className={`kg-action-pill-btn ${focusedInMix ? "is-in-mix" : ""}`}
            data-testid="canvas-action-pill-toggle"
            onClick={() => onToggleMixNode(focusedNode.id)}
          >
            {focusedInMix ? (
              <>
                <Check size={10} />
                <span>In Mix · Remove</span>
              </>
            ) : (
              <>
                <Plus size={10} />
                <span>Add to Mix</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Bottom-left Interaction Hint */}
      <div className="kg-canvas-hint">
        <span>Click node to inspect &amp; add · Drag to pan · Wheel to zoom · Double-click quick-adds</span>
      </div>

      {/* Hover Tooltip */}
      {tooltip && tooltip.node.id !== focusedId && (
        <div
          className="kg-tooltip"
          style={{
            left: Math.min(size.width - 210, Math.max(10, tooltip.screenX + 14)),
            top: Math.min(size.height - 84, Math.max(10, tooltip.screenY - 12)),
          }}
        >
          <div className="kg-tooltip-head">
            <span
              className="kg-layer-dot"
              style={{ background: LAYER_META[tooltip.node.kind].color }}
            />
            <strong>{tooltip.node.label}</strong>
          </div>
          <div className="kg-tooltip-meta">
            <span>{tooltip.node.kind}</span>
            <span>·</span>
            <span>{tooltip.node.tier}</span>
            <span>·</span>
            <span style={{ color: "#34d399" }}>{tooltip.node.pairCount} pairs</span>
            {tooltip.node.clashCount > 0 && (
              <>
                <span>·</span>
                <span style={{ color: "#f43f5e" }}>{tooltip.node.clashCount} clashes</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
