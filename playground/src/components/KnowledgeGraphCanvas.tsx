import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";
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
  focusRequest: { id: string; seq: number } | null;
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

const WORLD_BOUNDS = { minX: -590, maxX: 620, minY: -410, maxY: 410 };

export function KnowledgeGraphCanvas({
  graph,
  enabledLayers,
  focusedId,
  mixIds,
  searchQuery,
  focusNeighborhood,
  focusRequest,
  onSelectNode,
  onToggleMixNode,
}: KnowledgeGraphCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [size, setSize] = useState({ width: 900, height: 480 });
  const [camera, setCamera] = useState<Camera>({ tx: 450, ty: 240, scale: 0.65 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<HoverTooltip | null>(null);
  const [dragRevision, setDragRevision] = useState(0);

  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  // Per-node drag position overrides (world coordinates)
  const overridesRef = useRef<Map<string, { x: number; y: number }>>(new Map());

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

  const getNodePos = useCallback((node: GraphNodePoint) => {
    const ov = overridesRef.current.get(node.id);
    return ov ?? { x: node.baseX, y: node.baseY };
  }, []);

  const fitCamera = useCallback((w: number, h: number) => {
    const worldW = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
    const worldH = WORLD_BOUNDS.maxY - WORLD_BOUNDS.minY;
    const scale = Math.max(0.38, Math.min(1.15, Math.min((w - 48) / worldW, (h - 48) / worldH)));
    const cx = (WORLD_BOUNDS.minX + WORLD_BOUNDS.maxX) / 2;
    const cy = (WORLD_BOUNDS.minY + WORLD_BOUNDS.maxY) / 2;
    setCamera({
      tx: w / 2 - cx * scale,
      ty: h / 2 - cy * scale,
      scale,
    });
  }, []);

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
        fitCamera(w, h);
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitCamera]);

  // Center camera on node when search-to-focus requests it
  useEffect(() => {
    if (!focusRequest) return;
    const node = graph.nodeMap.get(focusRequest.id);
    if (!node) return;
    const pos = getNodePos(node);
    const targetScale = Math.max(1.2, cameraRef.current.scale);
    setCamera({
      tx: size.width / 2 - pos.x * targetScale,
      ty: size.height / 2 - pos.y * targetScale,
      scale: targetScale,
    });
  }, [focusRequest, graph.nodeMap, getNodePos, size.width, size.height]);

  // Non-passive wheel zoom strictly locked inside the canvas (prevents main page scroll)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      setCamera((prev) => {
        const nextScale = Math.max(0.35, Math.min(3.2, prev.scale * factor));
        const ratio = nextScale / prev.scale;
        return {
          scale: nextScale,
          tx: sx - (sx - prev.tx) * ratio,
          ty: sy - (sy - prev.ty) * ratio,
        };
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
    const anchor = hoveredId ?? focusedId;
    if (!anchor) return null;
    const adj = graph.neighborsById.get(anchor);
    const set = new Set<string>([anchor]);
    if (adj) {
      for (const p of adj.pairs) set.add(p);
      for (const c of adj.clashes) set.add(c);
    }
    return { anchor, set };
  }, [hoveredId, focusedId, graph.neighborsById]);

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

  const hitTestNode = useCallback(
    (screenX: number, screenY: number): GraphNodePoint | null => {
      const { tx, ty, scale } = cameraRef.current;
      const wx = (screenX - tx) / scale;
      const wy = (screenY - ty) / scale;
      let closest: GraphNodePoint | null = null;
      let bestDistSq = Infinity;
      const hitPad = 7 / scale;
      for (let i = visibleNodes.length - 1; i >= 0; i--) {
        const n = visibleNodes[i];
        const pos = getNodePos(n);
        const dx = wx - pos.x;
        const dy = wy - pos.y;
        const r = n.radius + hitPad;
        const dSq = dx * dx + dy * dy;
        if (dSq <= r * r && dSq < bestDistSq) {
          bestDistSq = dSq;
          closest = n;
        }
      }
      return closest;
    },
    [visibleNodes, getNodePos]
  );

  // Main HiDPI Canvas draw routine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);

    // Subtle dark FUI canvas background
    ctx.fillStyle = "#080a0f";
    ctx.fillRect(0, 0, size.width, size.height);

    const { tx, ty, scale } = camera;

    // Subtle world-space dot grid
    const gridStep = 60 * scale;
    if (gridStep >= 18) {
      ctx.fillStyle = "rgba(148, 163, 184, 0.09)";
      const offsetX = ((tx % gridStep) + gridStep) % gridStep;
      const offsetY = ((ty % gridStep) + gridStep) % gridStep;
      for (let x = offsetX; x < size.width; x += gridStep) {
        for (let y = offsetY; y < size.height; y += gridStep) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);

    // 1. Draw 9 orbital constellation rings + cluster headers
    for (const anchor of graph.anchors) {
      if (!enabledLayers.has(anchor.kind)) continue;
      const meta = LAYER_META[anchor.kind];
      ctx.save();
      ctx.beginPath();
      ctx.arc(anchor.cx, anchor.cy, anchor.ringRadius + 16, 0, Math.PI * 2);
      ctx.strokeStyle = `${meta.color}26`;
      ctx.lineWidth = 1 / scale;
      ctx.setLineDash([4 / scale, 5 / scale]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = `${meta.color}08`;
      ctx.fill();

      // Cluster title badge above ring
      ctx.font = `600 ${Math.max(9.5, 11 / Math.sqrt(scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = `${meta.color}cc`;
      ctx.fillText(
        `${meta.label.toUpperCase()} (${anchor.count})`,
        anchor.cx,
        anchor.cy - anchor.ringRadius - 24
      );
      ctx.restore();
    }

    const visibleSet = new Set(visibleNodes.map((n) => n.id));

    // 2. Draw active anchor edges (hovered or focused node)
    const activeId = hoveredId ?? focusedId;
    if (activeId && visibleSet.has(activeId)) {
      const originNode = graph.nodeMap.get(activeId);
      const adj = graph.neighborsById.get(activeId);
      if (originNode && adj) {
        const p0 = getNodePos(originNode);

        // Paired edges (emerald)
        ctx.save();
        ctx.strokeStyle = "rgba(52, 211, 153, 0.58)";
        ctx.lineWidth = 1.35 / scale;
        for (const targetId of adj.pairs) {
          if (!visibleSet.has(targetId)) continue;
          const targetNode = graph.nodeMap.get(targetId);
          if (!targetNode) continue;
          const p1 = getNodePos(targetNode);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();

        // Clashing edges (crimson dashed)
        ctx.save();
        ctx.strokeStyle = "rgba(244, 63, 94, 0.72)";
        ctx.lineWidth = 1.45 / scale;
        ctx.setLineDash([5 / scale, 4 / scale]);
        for (const targetId of adj.clashes) {
          if (!visibleSet.has(targetId)) continue;
          const targetNode = graph.nodeMap.get(targetId);
          if (!targetNode) continue;
          const p1 = getNodePos(targetNode);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 3. Live Mix Graph Overlay: pairwise edges between all nodes in the Custom Mix
    const mixList = Array.from(mixIds).filter((id) => visibleSet.has(id));
    if (mixList.length >= 2) {
      for (let i = 0; i < mixList.length; i++) {
        for (let j = i + 1; j < mixList.length; j++) {
          const a = graph.nodeMap.get(mixList[i]);
          const b = graph.nodeMap.get(mixList[j]);
          if (!a || !b) continue;
          const rel = getRelationStatus(a.id, b.id);
          const pa = getNodePos(a);
          const pb = getNodePos(b);
          ctx.save();
          if (rel === "pairs") {
            ctx.strokeStyle = "rgba(52, 211, 153, 0.92)";
            ctx.lineWidth = 2.2 / scale;
          } else if (rel === "clashes") {
            ctx.strokeStyle = "rgba(244, 63, 94, 0.95)";
            ctx.lineWidth = 2.2 / scale;
            ctx.setLineDash([6 / scale, 4 / scale]);
          } else {
            ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
            ctx.lineWidth = 1.2 / scale;
            ctx.setLineDash([3 / scale, 4 / scale]);
          }
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 4. Draw nodes
    for (const node of visibleNodes) {
      const pos = getNodePos(node);
      const meta = LAYER_META[node.kind];
      const isFocused = node.id === focusedId;
      const isHovered = node.id === hoveredId;
      const isInMix = mixIds.has(node.id);
      const isSearchHit = searchMatches ? searchMatches.has(node.id) : false;

      let dimmed = false;
      if (searchMatches && !isSearchHit && !isInMix && !isFocused) {
        dimmed = true;
      } else if (activeNeighborhood && !activeNeighborhood.set.has(node.id) && !isInMix) {
        dimmed = true;
      }

      ctx.save();
      ctx.globalAlpha = dimmed ? 0.18 : 1;

      // Mix ring glow
      if (isInMix) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, node.radius + 5 / scale, 0, Math.PI * 2);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.2 / scale;
        ctx.stroke();
        ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
        ctx.fill();
      }

      // Focus / hover / search halo
      if (isFocused || isHovered || isSearchHit) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, node.radius + (isFocused ? 4 : 3) / scale, 0, Math.PI * 2);
        ctx.strokeStyle = isFocused ? "#ffffff" : isSearchHit ? "#f59e0b" : meta.color;
        ctx.lineWidth = 1.6 / scale;
        ctx.stroke();
      }

      // Node core circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = meta.color;
      ctx.fill();
      ctx.strokeStyle = "#080a0f";
      ctx.lineWidth = 1.1 / scale;
      ctx.stroke();

      // Label rendering (hovered, focused, in mix, search match, or zoomed in)
      const showLabel =
        isHovered ||
        isFocused ||
        isInMix ||
        isSearchHit ||
        (scale >= 1.18 && !dimmed);

      if (showLabel) {
        const fontSize = Math.max(8.5, 10.5 / Math.pow(scale, 0.78));
        ctx.font = `${isFocused || isHovered || isInMix ? "600" : "500"} ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isFocused || isHovered ? "#ffffff" : "#cbd5e1";
        ctx.fillText(node.id, pos.x + node.radius + 4 / scale, pos.y);
      }

      ctx.restore();
    }

    ctx.restore();
  }, [
    size,
    camera,
    graph,
    visibleNodes,
    enabledLayers,
    hoveredId,
    focusedId,
    mixIds,
    searchMatches,
    activeNeighborhood,
    getNodePos,
    dragRevision,
  ]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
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
        startTx: camera.tx,
        startTy: camera.ty,
        moved: false,
      };
    } else {
      dragStateRef.current = {
        mode: "pan",
        nodeId: null,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTx: camera.tx,
        startTy: camera.ty,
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
      if (Math.hypot(dx, dy) > 3) ds.moved = true;
      setCamera((prev) => ({
        ...prev,
        tx: ds.startTx + dx,
        ty: ds.startTy + dy,
      }));
      return;
    }

    if (ds.mode === "node" && ds.nodeId) {
      const dx = e.clientX - ds.startClientX;
      const dy = e.clientY - ds.startClientY;
      if (Math.hypot(dx, dy) > 4) {
        ds.moved = true;
        const { tx, ty, scale } = cameraRef.current;
        overridesRef.current.set(ds.nodeId, {
          x: (sx - tx) / scale,
          y: (sy - ty) / scale,
        });
        setDragRevision((r) => r + 1);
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
      onToggleMixNode(hit.id);
    }
  };

  const handleResetView = () => {
    overridesRef.current.clear();
    setDragRevision((r) => r + 1);
    fitCamera(size.width, size.height);
  };

  const zoomBy = (factor: number) => {
    setCamera((prev) => {
      const nextScale = Math.max(0.35, Math.min(3.2, prev.scale * factor));
      const cx = size.width / 2;
      const cy = size.height / 2;
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        tx: cx - (cx - prev.tx) * ratio,
        ty: cy - (cy - prev.ty) * ratio,
      };
    });
  };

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

      {/* Top-right Canvas Zoom & Reset Controls */}
      <div className="kg-canvas-controls">
        <button
          type="button"
          className="btn-fui"
          onClick={() => zoomBy(1.22)}
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn size={12} />
        </button>
        <button
          type="button"
          className="btn-fui"
          onClick={() => zoomBy(1 / 1.22)}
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

      {/* Bottom-left Interaction Hint */}
      <div className="kg-canvas-hint">
        <span>Drag canvas to pan · Wheel to zoom · Drag nodes · Shift+Click or DblClick to add to Mix</span>
      </div>

      {/* Hover Tooltip */}
      {tooltip && (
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
