import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  FlaskConical,
  GitFork,
  Layers,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  formatNodeLabel,
  getRelationStatus,
  nodeById,
  vaultRelations,
  type HybridRecipe,
  type VaultNode,
} from "../lib/vault-data";
import {
  getVaultGraph,
  LAYER_META,
  LAYER_ORDER,
  type VaultLayerKind,
} from "../lib/graph-layout";
import {
  getDraggableMeta,
  SOCKET_LABELS,
  type SandboxRecipe,
} from "../lib/lab-slots";
import { auditRecipe, getRecipeEquippedIds } from "../lib/compatibility-engine";

export interface RelationMapDrawerProps {
  open: boolean;
  onClose: () => void;
  recipe: SandboxRecipe;
  focusNodeId?: string | null;
  onEquipNode: (nodeId: string) => void;
  onApplyHybrid: (hybridId: string) => void;
}

type DrawerTab = "graph" | "hybrids";

interface PositionedNode {
  id: string;
  node: VaultNode;
  x: number;
  y: number;
  ring: "equipped" | "synergy" | "clash";
  equipped: boolean;
}

const SVG_W = 680;
const SVG_H = 440;
const CX = SVG_W / 2;
const CY = SVG_H / 2;

export function RelationMapDrawer({
  open,
  onClose,
  recipe,
  focusNodeId,
  onEquipNode,
  onApplyHybrid,
}: RelationMapDrawerProps) {
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("graph");
  const [layerFilter, setLayerFilter] = useState<VaultLayerKind | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    focusNodeId && nodeById.has(focusNodeId) ? focusNodeId : recipe.globals.theme
  );

  useEffect(() => {
    if (focusNodeId && nodeById.has(focusNodeId)) {
      setSelectedId(focusNodeId);
    }
  }, [focusNodeId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const graph = useMemo(() => getVaultGraph(), []);
  const audit = useMemo(() => auditRecipe(recipe), [recipe]);

  const equippedIds = useMemo(() => getRecipeEquippedIds(recipe), [recipe]);

  const { positionedNodes, visibleEdges, synergyIds, clashIds } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchesFilter = (node: VaultNode) => {
      if (layerFilter !== "all" && node.kind !== layerFilter) return false;
      if (!q) return true;
      return `${node.id} ${node.kind} ${formatNodeLabel(node.id)}`
        .toLowerCase()
        .includes(q);
    };

    const equippedList = Array.from(equippedIds)
      .map((id) => nodeById.get(id))
      .filter((n): n is VaultNode => Boolean(n));

    // Gather union of neighbors around the active recipe (or selectedId if outside recipe)
    const anchorIds = new Set<string>(equippedIds);
    if (selectedId && nodeById.has(selectedId)) anchorIds.add(selectedId);

    const synSet = new Set<string>();
    const clshSet = new Set<string>();

    for (const aId of anchorIds) {
      const nb = graph.neighborsById.get(aId);
      if (!nb) continue;
      for (const p of nb.pairs) {
        if (!equippedIds.has(p)) synSet.add(p);
      }
      for (const c of nb.clashes) {
        if (!equippedIds.has(c)) clshSet.add(c);
      }
    }
    // If an item clashes with any equipped node, classify it as clash over synergy
    for (const c of clshSet) synSet.delete(c);

    const filteredSynergies = Array.from(synSet)
      .map((id) => nodeById.get(id))
      .filter((n): n is VaultNode => Boolean(n && matchesFilter(n)))
      .slice(0, 14);

    const filteredClashes = Array.from(clshSet)
      .map((id) => nodeById.get(id))
      .filter((n): n is VaultNode => Boolean(n && matchesFilter(n)))
      .slice(0, 10);

    const nodes: PositionedNode[] = [];
    const posById = new Map<string, PositionedNode>();

    // Place equipped nodes on inner ring (or center if 1)
    const innerR = equippedList.length <= 1 ? 0 : Math.min(92, 48 + equippedList.length * 6);
    equippedList.forEach((node, idx) => {
      const angle = (idx / Math.max(1, equippedList.length)) * Math.PI * 2 - Math.PI / 2;
      const p: PositionedNode = {
        id: node.id,
        node,
        x: CX + Math.cos(angle) * innerR,
        y: CY + Math.sin(angle) * innerR,
        ring: "equipped",
        equipped: true,
      };
      nodes.push(p);
      posById.set(node.id, p);
    });

    // Place synergistic neighbors on left/top outer arc, clashing nodes on right/bottom outer arc
    const outerRx = 275;
    const outerRy = 178;
    const totalOuter = filteredSynergies.length + filteredClashes.length;
    const outerCombined: Array<{ node: VaultNode; ring: "synergy" | "clash" }> = [
      ...filteredSynergies.map((node) => ({ node, ring: "synergy" as const })),
      ...filteredClashes.map((node) => ({ node, ring: "clash" as const })),
    ];

    outerCombined.forEach(({ node, ring }, idx) => {
      const angle = (idx / Math.max(1, totalOuter)) * Math.PI * 2 - Math.PI / 2;
      const p: PositionedNode = {
        id: node.id,
        node,
        x: CX + Math.cos(angle) * outerRx,
        y: CY + Math.sin(angle) * outerRy,
        ring,
        equipped: false,
      };
      nodes.push(p);
      posById.set(node.id, p);
    });

    // Collect edges between visible nodes where at least one endpoint is equipped
    const edges: Array<{
      a: PositionedNode;
      b: PositionedNode;
      type: "pairs" | "clashes";
    }> = [];
    for (const e of graph.edges) {
      const pa = posById.get(e.a);
      const pb = posById.get(e.b);
      if (!pa || !pb) continue;
      if (!pa.equipped && !pb.equipped) continue;
      edges.push({ a: pa, b: pb, type: e.type });
    }

    return {
      positionedNodes: nodes,
      visibleEdges: edges,
      synergyIds: filteredSynergies.map((n) => n.id),
      clashIds: filteredClashes.map((n) => n.id),
    };
  }, [equippedIds, graph, layerFilter, search, selectedId]);

  const visibleHybrids = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vaultRelations.hybrids;
    return vaultRelations.hybrids.filter((h: HybridRecipe) =>
      `${h.id} ${h.name} ${h.baseStyle} ${h.accents.join(" ")} ${h.bestFor}`
        .toLowerCase()
        .includes(q)
    );
  }, [search]);

  if (!open) return null;

  const focusedNode = nodeById.get(selectedId) ?? nodeById.get(recipe.globals.theme);
  const focusedMeta = focusedNode ? getDraggableMeta(focusedNode.id) : null;
  const focusedNeighbors = focusedNode
    ? graph.neighborsById.get(focusedNode.id) ?? { pairs: [], clashes: [] }
    : { pairs: [], clashes: [] };

  return (
    <div
      className="rel-map-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Recipe Relation Map"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rel-map-drawer">
        {/* Header */}
        <div className="rel-map-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="fui-mono-label" style={{ color: "var(--fui-signal-active)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              <GitFork size={13} />
              <span>RELATION MAP</span>
            </span>
            <div className="lab-vp-group" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={drawerTab === "graph"}
                className="pill-btn rel-mini-pill"
                data-active={drawerTab === "graph"}
                onClick={() => setDrawerTab("graph")}
              >
                Recipe Graph ({equippedIds.size} equipped)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={drawerTab === "hybrids"}
                className="pill-btn rel-mini-pill"
                data-active={drawerTab === "hybrids"}
                onClick={() => setDrawerTab("hybrids")}
              >
                <Layers size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                Proven Hybrids ({vaultRelations.hybrids.length})
              </button>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="badge badge-emerald">
              <Sparkles size={10} /> {audit.synergies.length} synergies
            </span>
            {audit.clashes.length > 0 && (
              <span className="badge badge-crimson">
                <AlertTriangle size={10} /> {audit.clashes.length} clashes
              </span>
            )}
            <button
              type="button"
              className="btn-fui"
              style={{ height: 24, fontSize: 10, padding: "0 8px" }}
              onClick={onClose}
              aria-label="Close Relation Map"
            >
              <X size={12} />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Search & Layer Filter Bar */}
        <div className="rel-map-toolbar">
          <div className="rel-pane-search-wrap" style={{ width: 220 }}>
            <Search size={11} className="rel-pane-search-icon" />
            <input
              type="text"
              className="rel-pane-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                drawerTab === "graph"
                  ? "Filter graph neighbors..."
                  : "Filter hybrid recipes..."
              }
              aria-label="Filter relation map"
            />
            {search && (
              <button
                type="button"
                className="rel-pane-search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={10} />
              </button>
            )}
          </div>

          {drawerTab === "graph" && (
            <div className="rel-chip-strip" style={{ flex: 1 }}>
              <button
                type="button"
                className="pill-btn rel-mini-pill"
                data-active={layerFilter === "all"}
                onClick={() => setLayerFilter("all")}
              >
                All layers
              </button>
              {LAYER_ORDER.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className="pill-btn rel-mini-pill"
                  data-active={layerFilter === kind}
                  onClick={() => setLayerFilter(kind)}
                >
                  {LAYER_META[kind].shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        {drawerTab === "graph" ? (
          <div className="rel-map-body">
            <div className="rel-map-canvas-wrap">
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="rel-map-svg"
                role="img"
                aria-label="Interactive recipe compatibility graph"
              >
                {/* Guide rings */}
                <circle
                  cx={CX}
                  cy={CY}
                  r={105}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="3 4"
                />
                <ellipse
                  cx={CX}
                  cy={CY}
                  rx={275}
                  ry={178}
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeDasharray="3 4"
                />

                {/* Edges */}
                {visibleEdges.map((edge, idx) => {
                  const isFocused =
                    edge.a.id === selectedId || edge.b.id === selectedId;
                  return (
                    <line
                      key={`${edge.a.id}-${edge.b.id}-${idx}`}
                      x1={edge.a.x}
                      y1={edge.a.y}
                      x2={edge.b.x}
                      y2={edge.b.y}
                      stroke={
                        edge.type === "clashes"
                          ? "rgba(251, 113, 133, 0.55)"
                          : "rgba(52, 211, 153, 0.42)"
                      }
                      strokeWidth={isFocused ? 2 : 1}
                      strokeDasharray={edge.type === "clashes" ? "4 3" : undefined}
                      opacity={isFocused ? 0.95 : 0.45}
                    />
                  );
                })}

                {/* Nodes */}
                {positionedNodes.map((pn) => {
                  const meta = LAYER_META[pn.node.kind];
                  const isSelected = pn.id === selectedId;
                  const ringColor = pn.equipped
                    ? meta.color
                    : pn.ring === "synergy"
                      ? "#34d399"
                      : "#fb7185";
                  return (
                    <g
                      key={pn.id}
                      transform={`translate(${pn.x}, ${pn.y})`}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setSelectedId(pn.id);
                        onEquipNode(pn.id);
                      }}
                      onMouseEnter={() => setSelectedId(pn.id)}
                    >
                      <circle
                        r={pn.equipped ? 11 : 7.5}
                        fill={pn.equipped ? meta.color : "var(--fui-canvas, #0b0d12)"}
                        stroke={isSelected ? "#ffffff" : ringColor}
                        strokeWidth={isSelected ? 2.5 : 1.6}
                      />
                      <text
                        y={pn.equipped ? 22 : 18}
                        textAnchor="middle"
                        fill={pn.equipped ? "#f8fafc" : "#cbd5e1"}
                        fontSize={pn.equipped ? 10 : 9}
                        fontFamily="var(--font-mono)"
                      >
                        {pn.id.length > 20 ? `${pn.id.slice(0, 18)}…` : pn.id}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="rel-map-legend">
                <span>
                  <i style={{ background: "#38bdf8" }} /> Equipped ({equippedIds.size})
                </span>
                <span>
                  <i style={{ background: "#34d399" }} /> Synergy ({synergyIds.length})
                </span>
                <span>
                  <i style={{ background: "#fb7185" }} /> Clash ({clashIds.length})
                </span>
                <span style={{ marginLeft: "auto", opacity: 0.7 }}>
                  Click any node to equip / swap into Sandbox
                </span>
              </div>
            </div>

            {/* Right Inspector Column */}
            <aside className="rel-map-inspector">
              {focusedNode && (
                <>
                  <div className="fui-mono-label" style={{ color: LAYER_META[focusedNode.kind].color }}>
                    {focusedNode.kind.toUpperCase()}
                    {focusedMeta ? ` · ${SOCKET_LABELS[focusedMeta.provides].toUpperCase()} SOCKET` : ""}
                  </div>
                  <h3 style={{ margin: "2px 0 6px", fontSize: 14, color: "var(--fui-ink)" }}>
                    {formatNodeLabel(focusedNode.id)}
                  </h3>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                    <button
                      type="button"
                      className="btn-fui btn-fui-primary"
                      style={{ height: 26, fontSize: 10, padding: "0 10px" }}
                      onClick={() => onEquipNode(focusedNode.id)}
                    >
                      {equippedIds.has(focusedNode.id) ? (
                        <>
                          <Check size={11} />
                          <span>Equipped in Sandbox</span>
                        </>
                      ) : (
                        <>
                          <FlaskConical size={11} />
                          <span>Equip into Sandbox</span>
                        </>
                      )}
                    </button>
                    {getRelationStatus(recipe.globals.theme, focusedNode.id) === "pairs" && (
                      <span className="badge badge-emerald">PAIRS WITH STYLE</span>
                    )}
                    {getRelationStatus(recipe.globals.theme, focusedNode.id) === "clashes" && (
                      <span className="badge badge-crimson">CLASHES WITH STYLE</span>
                    )}
                  </div>

                  <div className="rel-map-nb-group">
                    <div className="fui-mono-label" style={{ color: "#34d399" }}>
                      SYNERGIES ({focusedNeighbors.pairs.length})
                    </div>
                    <div className="rel-chip-strip">
                      {focusedNeighbors.pairs.slice(0, 12).map((pId) => (
                        <button
                          key={pId}
                          type="button"
                          className="rel-chip rel-chip-pair"
                          onClick={() => {
                            setSelectedId(pId);
                            onEquipNode(pId);
                          }}
                          title={`Equip ${pId}`}
                        >
                          {pId}
                        </button>
                      ))}
                      {focusedNeighbors.pairs.length === 0 && (
                        <span className="fui-mono-label">None listed</span>
                      )}
                    </div>
                  </div>

                  <div className="rel-map-nb-group">
                    <div className="fui-mono-label" style={{ color: "#fb7185" }}>
                      CLASHES ({focusedNeighbors.clashes.length})
                    </div>
                    <div className="rel-chip-strip">
                      {focusedNeighbors.clashes.slice(0, 10).map((cId) => (
                        <button
                          key={cId}
                          type="button"
                          className="rel-chip rel-chip-clash"
                          onClick={() => setSelectedId(cId)}
                        >
                          {cId}
                        </button>
                      ))}
                      {focusedNeighbors.clashes.length === 0 && (
                        <span className="fui-mono-label">No recorded clashes</span>
                      )}
                    </div>
                  </div>
                </>
              )}
            </aside>
          </div>
        ) : (
          /* Proven Hybrids Picker */
          <div className="rel-map-hybrids-grid">
            {visibleHybrids.map((hybrid) => (
              <article key={hybrid.id} className="fui-card rel-map-hybrid-card">
                <div className="fui-mono-label" style={{ color: "var(--fui-signal-active)" }}>
                  RECIPE // {hybrid.id}
                </div>
                <h4 style={{ margin: "2px 0 4px", fontSize: 13 }}>{hybrid.name}</h4>
                <p style={{ margin: "0 0 8px", fontSize: 11.5, color: "var(--fui-ink-muted)", lineHeight: 1.45 }}>
                  {hybrid.bestFor}
                </p>
                <div className="rel-chip-strip" style={{ marginBottom: 10 }}>
                  <span className="badge badge-cyan">{hybrid.baseStyle}</span>
                  {hybrid.layout && <span className="badge badge-emerald">{hybrid.layout}</span>}
                  {hybrid.accents.slice(0, 3).map((acc) => (
                    <span key={acc} className="badge">
                      {acc}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  style={{ height: 24, fontSize: 10, alignSelf: "flex-start" }}
                  onClick={() => {
                    onApplyHybrid(hybrid.id);
                    onClose();
                  }}
                >
                  <FlaskConical size={11} />
                  <span>Load in Sandbox</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
