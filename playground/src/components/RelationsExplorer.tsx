import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Filter,
  FlaskConical,
  GitFork,
  Layers,
  Plus,
  Search,
  Sparkles,
  Terminal,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import {
  animationRawById,
  audioRawById,
  formatNodeLabel,
  getHybridBundleCommand,
  getRelationStatus,
  getShadcnAddCommand,
  layoutMdById,
  motifRawById,
  nodeById,
  patternMdById,
  styleRawById,
  telemetryRawById,
  textureRawById,
  typographyRawById,
  vaultRelations,
  type HybridRecipe,
  type VaultNode,
} from "../lib/vault-data";
import {
  EMPTY_CUSTOM_MIX,
  MAX_LAB_ANIMATIONS,
  MAX_LAB_MOTIFS,
  MAX_LAB_PATTERNS,
  MAX_LAB_TELEMETRY,
  buildLabShadcnCommand,
  evaluateLabMix,
  inferLabTemplateFromMix,
  resolveBestStyleForMix,
  resolveHybridToLabMix,
  type CustomLabMix,
  type LabTemplateId,
} from "../lib/lab-helpers";
import {
  CORE_LAYER_KINDS,
  LAYER_META,
  LAYER_ORDER,
  MOTION_LAYER_KINDS,
  getKnowledgeGraphData,
  getLayerPodCenter,
  type VaultLayerKind,
} from "../lib/graph-layout";
import { KnowledgeGraphCanvas } from "./KnowledgeGraphCanvas";
import { MarkdownSpec } from "./MarkdownSpec";

type RelationsSubView = "graph" | "hybrids";

const TEMPLATE_DISPLAY: Record<LabTemplateId, string> = {
  studio: "Studio",
  workbench: "Workbench",
  editorial: "Editorial",
  landing: "Landing",
};

interface RelationsExplorerProps {
  searchQuery: string;
  activeLabStyleId: string;
  reducedMotion: boolean;
  onClearGlobalSearch: () => void;
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
  onOpenHybridInLab: (hybrid: HybridRecipe) => void;
  onOpenMixInLab: (mix: CustomLabMix) => void;
}

function getSpecOrSource(node: VaultNode): {
  mode: "markdown" | "code";
  label: string;
  content: string;
} {
  switch (node.kind) {
    case "style":
      return { mode: "markdown", label: "STYLE.md", content: styleRawById[node.id] ?? "" };
    case "layout":
      return { mode: "markdown", label: "LAYOUT.md", content: layoutMdById[node.id] ?? "" };
    case "typography":
      return { mode: "markdown", label: "TYPOGRAPHY.md", content: typographyRawById[node.id] ?? "" };
    case "pattern":
      return { mode: "markdown", label: "PATTERN.md", content: patternMdById[node.id] ?? "" };
    case "animation":
      return { mode: "code", label: node.path, content: animationRawById[node.id] ?? "" };
    case "texture":
      return { mode: "code", label: node.path, content: textureRawById[node.id] ?? "" };
    case "telemetry":
      return { mode: "code", label: node.path, content: telemetryRawById[node.id] ?? "" };
    case "motif":
      return { mode: "code", label: node.path, content: motifRawById[node.id] ?? "" };
    case "audio":
      return { mode: "code", label: node.path, content: audioRawById[node.id] ?? "" };
  }
}

function getMixNodeIds(mix: CustomLabMix): string[] {
  return [
    ...(mix.styleId ? [mix.styleId] : []),
    ...(mix.layoutId ? [mix.layoutId] : []),
    ...(mix.typographyId ? [mix.typographyId] : []),
    ...(mix.textureId ? [mix.textureId] : []),
    ...(mix.audioId ? [mix.audioId] : []),
    ...mix.animationIds,
    ...mix.telemetryIds,
    ...mix.patternIds,
    ...mix.motifIds,
  ];
}

function toggleNodeInMix(prev: CustomLabMix, nodeId: string): CustomLabMix {
  const node = nodeById.get(nodeId);
  if (!node) return prev;

  switch (node.kind) {
    case "style":
      return { ...prev, styleId: prev.styleId === node.id ? null : node.id };
    case "layout":
      return { ...prev, layoutId: prev.layoutId === node.id ? null : node.id };
    case "texture":
      return { ...prev, textureId: prev.textureId === node.id ? null : node.id };
    case "typography":
      return { ...prev, typographyId: prev.typographyId === node.id ? null : node.id };
    case "audio":
      return { ...prev, audioId: prev.audioId === node.id ? null : node.id };
    case "animation":
      return {
        ...prev,
        animationIds: prev.animationIds.includes(node.id)
          ? prev.animationIds.filter((id) => id !== node.id)
          : [...prev.animationIds, node.id].slice(-MAX_LAB_ANIMATIONS),
      };
    case "telemetry":
      return {
        ...prev,
        telemetryIds: prev.telemetryIds.includes(node.id)
          ? prev.telemetryIds.filter((id) => id !== node.id)
          : [...prev.telemetryIds, node.id].slice(-MAX_LAB_TELEMETRY),
      };
    case "pattern":
      return {
        ...prev,
        patternIds: prev.patternIds.includes(node.id)
          ? prev.patternIds.filter((id) => id !== node.id)
          : [...prev.patternIds, node.id].slice(-MAX_LAB_PATTERNS),
      };
    case "motif":
      return {
        ...prev,
        motifIds: prev.motifIds.includes(node.id)
          ? prev.motifIds.filter((id) => id !== node.id)
          : [...prev.motifIds, node.id].slice(-MAX_LAB_MOTIFS),
      };
  }
}

function autoCompleteMixFromGraph(
  prev: CustomLabMix,
  fallbackStyleId: string
): CustomLabMix {
  const next: CustomLabMix = {
    ...prev,
    animationIds: [...prev.animationIds],
    telemetryIds: [...prev.telemetryIds],
    patternIds: [...prev.patternIds],
    motifIds: [...prev.motifIds],
  };

  if (!next.styleId) {
    next.styleId = resolveBestStyleForMix(next, fallbackStyleId);
  }

  const pickBestPartner = (kind: VaultLayerKind, exclude: Set<string>): string | null => {
    const activeIds = getMixNodeIds(next);
    let bestId: string | null = null;
    let bestScore = 0;

    for (const node of vaultRelations.nodes) {
      if (node.kind !== kind || exclude.has(node.id)) continue;
      let score = 0;
      let hasClash = false;
      for (const anchor of activeIds) {
        const rel = getRelationStatus(anchor, node.id);
        if (rel === "clashes") {
          hasClash = true;
          break;
        }
        if (rel === "pairs") score += anchor === next.styleId ? 3 : 2;
      }
      if (!hasClash && score > bestScore) {
        bestScore = score;
        bestId = node.id;
      }
    }
    return bestId;
  };

  const used = new Set(getMixNodeIds(next));

  if (!next.layoutId) {
    const pick = pickBestPartner("layout", used);
    if (pick) {
      next.layoutId = pick;
      used.add(pick);
    }
  }
  if (!next.typographyId) {
    const pick = pickBestPartner("typography", used);
    if (pick) {
      next.typographyId = pick;
      used.add(pick);
    }
  }
  if (!next.textureId) {
    const pick = pickBestPartner("texture", used);
    if (pick) {
      next.textureId = pick;
      used.add(pick);
    }
  }
  if (!next.audioId) {
    const pick = pickBestPartner("audio", used);
    if (pick) {
      next.audioId = pick;
      used.add(pick);
    }
  }

  while (next.animationIds.length < 2) {
    const pick = pickBestPartner("animation", used);
    if (!pick) break;
    next.animationIds.push(pick);
    used.add(pick);
  }
  if (next.patternIds.length === 0) {
    const pick = pickBestPartner("pattern", used);
    if (pick) {
      next.patternIds.push(pick);
      used.add(pick);
    }
  }
  if (next.telemetryIds.length === 0) {
    const pick = pickBestPartner("telemetry", used);
    if (pick) {
      next.telemetryIds.push(pick);
      used.add(pick);
    }
  }
  if (next.motifIds.length === 0) {
    const pick = pickBestPartner("motif", used);
    if (pick) {
      next.motifIds.push(pick);
      used.add(pick);
    }
  }

  return next;
}

export function RelationsExplorer({
  searchQuery,
  activeLabStyleId,
  reducedMotion,
  onClearGlobalSearch,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
  onOpenHybridInLab,
  onOpenMixInLab,
}: RelationsExplorerProps) {
  const graph = useMemo(() => getKnowledgeGraphData(), []);

  const [subView, setSubView] = useState<RelationsSubView>("graph");
  const [focusedId, setFocusedId] = useState<string | null>("fui-tactical");
  const [enabledLayers, setEnabledLayers] = useState<Set<VaultLayerKind>>(
    () => new Set(LAYER_ORDER)
  );
  const [graphSearch, setGraphSearch] = useState("");
  const [focusNeighborhood, setFocusNeighborhood] = useState(false);
  const [compatibleOnly, setCompatibleOnly] = useState(false);
  const [highlightedLayer, setHighlightedLayer] = useState<VaultLayerKind | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ id: string; seq: number } | null>(null);
  const [cameraTarget, setCameraTarget] = useState<{
    x: number;
    y: number;
    scale?: number;
    seq: number;
  } | null>(null);
  const [customMix, setCustomMix] = useState<CustomLabMix>(EMPTY_CUSTOM_MIX);
  const [specDrawerNode, setSpecDrawerNode] = useState<VaultNode | null>(null);
  const [hybridSearch, setHybridSearch] = useState("");

  useEffect(() => {
    if (!specDrawerNode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSpecDrawerNode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [specDrawerNode]);

  const globalQ = searchQuery.trim().toLowerCase();
  const focusedNode = focusedId ? nodeById.get(focusedId) ?? null : null;
  const focusedAdj = focusedId
    ? graph.neighborsById.get(focusedId) ?? { pairs: [], clashes: [] }
    : { pairs: [], clashes: [] };

  const mixIdList = useMemo(() => getMixNodeIds(customMix), [customMix]);
  const mixIdSet = useMemo(() => new Set(mixIdList), [mixIdList]);

  // Reset Compatible Only if mix is cleared
  useEffect(() => {
    if (mixIdList.length === 0 && compatibleOnly) {
      setCompatibleOnly(false);
    }
  }, [mixIdList.length, compatibleOnly]);

  const compatibleIds = useMemo(() => {
    const set = new Set<string>();
    if (mixIdList.length === 0) return set;
    for (const node of graph.nodes) {
      if (mixIdSet.has(node.id)) continue;
      let hasPair = false;
      let hasClash = false;
      for (const mId of mixIdList) {
        const rel = getRelationStatus(mId, node.id);
        if (rel === "clashes") {
          hasClash = true;
          break;
        }
        if (rel === "pairs") hasPair = true;
      }
      if (hasPair && !hasClash) set.add(node.id);
    }
    return set;
  }, [graph.nodes, mixIdList, mixIdSet]);

  const effectiveStyleId = useMemo(
    () => resolveBestStyleForMix(customMix, activeLabStyleId),
    [customMix, activeLabStyleId]
  );

  const mixEval = useMemo(
    () =>
      evaluateLabMix(
        effectiveStyleId,
        customMix.animationIds,
        customMix.textureId,
        customMix.typographyId,
        customMix.layoutId,
        customMix.telemetryIds,
        customMix.patternIds,
        customMix.motifIds,
        customMix.audioId
      ),
    [effectiveStyleId, customMix]
  );

  const inferredTemplate = useMemo(
    () => inferLabTemplateFromMix(customMix),
    [customMix]
  );

  const mixCliCmd = useMemo(
    () =>
      buildLabShadcnCommand(
        effectiveStyleId,
        customMix.animationIds,
        customMix.textureId,
        customMix.typographyId,
        customMix.layoutId,
        customMix.telemetryIds,
        customMix.patternIds,
        customMix.motifIds,
        customMix.audioId
      ),
    [effectiveStyleId, customMix]
  );

  const searchSuggestions = useMemo(() => {
    const q = graphSearch.trim().toLowerCase();
    if (!q) return [];
    return graph.nodes
      .filter(
        (n) =>
          enabledLayers.has(n.kind) &&
          (n.id.toLowerCase().includes(q) || n.label.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [graph.nodes, graphSearch, enabledLayers]);

  const visibleHybrids = useMemo(() => {
    const q = (hybridSearch.trim() || globalQ).toLowerCase();
    if (!q) return vaultRelations.hybrids;
    return vaultRelations.hybrids.filter((h) =>
      `${h.id} ${h.name} ${h.baseStyle} ${h.accents.join(" ")} ${h.bestFor}`
        .toLowerCase()
        .includes(q)
    );
  }, [hybridSearch, globalQ]);

  const toggleLayer = (kind: VaultLayerKind) => {
    setHighlightedLayer(null);
    setEnabledLayers((prev) => {
      const next = new Set(prev);
      if (next.has(kind)) {
        if (next.size > 1) next.delete(kind);
      } else {
        next.add(kind);
      }
      return next;
    });
  };

  const focusAndCenterNode = (id: string) => {
    const node = nodeById.get(id);
    if (!node) return;
    setHighlightedLayer(null);
    setEnabledLayers((prev) => {
      if (prev.has(node.kind)) return prev;
      const next = new Set(prev);
      next.add(node.kind);
      return next;
    });
    setFocusedId(id);
    setFocusRequest((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
  };

  const guideToLayer = (kind: VaultLayerKind) => {
    setEnabledLayers((prev) => {
      if (prev.has(kind)) return prev;
      const next = new Set(prev);
      next.add(kind);
      return next;
    });
    setHighlightedLayer((prev) => (prev === kind ? null : kind));
    const pod = getLayerPodCenter(kind);
    setCameraTarget((prev) => ({
      x: pod.cx,
      y: pod.cy,
      scale: kind === "animation" ? 0.85 : 1.05,
      seq: (prev?.seq ?? 0) + 1,
    }));
  };

  const handleToggleMixNode = (id: string) => {
    setHighlightedLayer(null);
    setCustomMix((prev) => toggleNodeInMix(prev, id));
  };

  const handleAutoCompleteMix = () => {
    const preferredStyle =
      focusedNode?.kind === "style" ? focusedNode.id : activeLabStyleId;
    setCustomMix((prev) => autoCompleteMixFromGraph(prev, preferredStyle));
  };

  const handleExploreHybridInGraph = (hybrid: HybridRecipe) => {
    const resolved = resolveHybridToLabMix(hybrid);
    setCustomMix({
      styleId: resolved.styleId,
      layoutId: resolved.layoutId,
      textureId: resolved.textureId,
      typographyId: resolved.typographyId,
      audioId: resolved.audioId,
      animationIds: resolved.animationIds,
      telemetryIds: resolved.telemetryIds,
      patternIds: resolved.patternIds,
      motifIds: resolved.motifIds,
    });
    setEnabledLayers(new Set(LAYER_ORDER));
    setHighlightedLayer(null);
    setSubView("graph");
    setFocusedId(resolved.styleId);
    setFocusRequest((prev) => ({ id: resolved.styleId, seq: (prev?.seq ?? 0) + 1 }));
  };

  const getCoreSlotValue = (kind: VaultLayerKind): string | null => {
    switch (kind) {
      case "style":
        return customMix.styleId;
      case "layout":
        return customMix.layoutId;
      case "typography":
        return customMix.typographyId;
      case "texture":
        return customMix.textureId;
      case "audio":
        return customMix.audioId;
      default:
        return null;
    }
  };

  const getMotionSlotValues = (kind: VaultLayerKind): { ids: string[]; max: number } => {
    switch (kind) {
      case "animation":
        return { ids: customMix.animationIds, max: MAX_LAB_ANIMATIONS };
      case "pattern":
        return { ids: customMix.patternIds, max: MAX_LAB_PATTERNS };
      case "telemetry":
        return { ids: customMix.telemetryIds, max: MAX_LAB_TELEMETRY };
      case "motif":
        return { ids: customMix.motifIds, max: MAX_LAB_MOTIFS };
      default:
        return { ids: [], max: 0 };
    }
  };

  const specDrawerPayload = specDrawerNode ? getSpecOrSource(specDrawerNode) : null;

  return (
    <section
      className="rel-workbench"
      aria-label="Relations Knowledge Graph and Hybrids Explorer"
    >
      {/* Compact Header + Sub-view Switcher */}
      <div className="rel-top-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h1 className="section-title" style={{ fontSize: 16 }}>
            Relations &amp; Hybrids
          </h1>
          <div className="rel-subview-tabs" role="tablist" aria-label="Relations sub-view">
            <button
              type="button"
              role="tab"
              aria-selected={subView === "graph"}
              className="pill-btn"
              data-active={subView === "graph"}
              onClick={() => setSubView("graph")}
            >
              <GitFork size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
              Knowledge Graph ({graph.nodes.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === "hybrids"}
              className="pill-btn"
              data-active={subView === "hybrids"}
              onClick={() => setSubView("hybrids")}
            >
              <Layers size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
              Proven Hybrids ({vaultRelations.hybrids.length})
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {globalQ && (
            <button
              type="button"
              className="badge badge-amber"
              style={{ cursor: "pointer" }}
              onClick={onClearGlobalSearch}
              title="Relations uses local graph search. Click to clear top-bar search."
            >
              <span>Top search: "{searchQuery}"</span>
              <X size={10} />
            </button>
          )}
          <span className="badge badge-cyan">IN MIX</span>
          <span className="badge badge-emerald">PAIRS</span>
          <span className="badge badge-crimson">CLASHES</span>
        </div>
      </div>

      {subView === "graph" ? (
        <div className="kg-shell">
          {/* Layer Filter Pills + Search-to-Focus + Compatible Only + Focus Neighborhood */}
          <div className="kg-toolbar">
            <div className="kg-layer-pills" role="group" aria-label="Filter 9 vault layers">
              <button
                type="button"
                className="pill-btn rel-mini-pill"
                data-active={enabledLayers.size === LAYER_ORDER.length && !highlightedLayer}
                onClick={() => {
                  setEnabledLayers(new Set(LAYER_ORDER));
                  setHighlightedLayer(null);
                }}
              >
                All ({graph.nodes.length})
              </button>
              {LAYER_ORDER.map((kind) => {
                const meta = LAYER_META[kind];
                const anchor = graph.anchors.find((a) => a.kind === kind);
                const active = enabledLayers.has(kind);
                return (
                  <button
                    key={kind}
                    type="button"
                    className="pill-btn rel-mini-pill kg-layer-pill"
                    data-active={active}
                    onClick={() => toggleLayer(kind)}
                    title={`Toggle ${meta.label} layer`}
                  >
                    <span
                      className="kg-layer-dot"
                      style={{
                        background: meta.color,
                        opacity: active ? 1 : 0.35,
                      }}
                    />
                    <span>{meta.label}</span>
                    <span style={{ opacity: 0.65 }}>{anchor?.count ?? 0}</span>
                  </button>
                );
              })}
            </div>

            <div className="kg-toolbar-right">
              <div className="rel-pane-search-wrap" style={{ width: 195 }}>
                <Search size={11} className="rel-pane-search-icon" />
                <input
                  type="text"
                  className="rel-pane-search"
                  value={graphSearch}
                  onChange={(e) => setGraphSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchSuggestions[0]) {
                      focusAndCenterNode(searchSuggestions[0].id);
                    }
                  }}
                  placeholder="Search & focus node..."
                  aria-label="Search knowledge graph nodes"
                />
                {graphSearch && (
                  <button
                    type="button"
                    className="rel-pane-search-clear"
                    onClick={() => setGraphSearch("")}
                    aria-label="Clear graph search"
                  >
                    <X size={10} />
                  </button>
                )}
                {searchSuggestions.length > 0 && (
                  <div className="kg-search-dropdown" role="listbox">
                    {searchSuggestions.map((hit) => (
                      <button
                        key={hit.id}
                        type="button"
                        className="kg-search-option"
                        onClick={() => {
                          focusAndCenterNode(hit.id);
                          setGraphSearch("");
                        }}
                      >
                        <span
                          className="kg-layer-dot"
                          style={{ background: LAYER_META[hit.kind].color }}
                        />
                        <span className="kg-search-option-id">{hit.id}</span>
                        <span className="kg-search-option-kind">{hit.kind}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="pill-btn rel-mini-pill"
                data-testid="compatible-only-toggle"
                data-active={compatibleOnly}
                disabled={mixIdList.length === 0}
                onClick={() => setCompatibleOnly((v) => !v)}
                title={
                  mixIdList.length === 0
                    ? "Add at least 1 node to your Mix to highlight compatible partners"
                    : `Dim unrelated nodes and pulse ${compatibleIds.size} verified compatible partners`
                }
              >
                <Filter size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                Compatible Only{mixIdList.length > 0 ? ` (${compatibleIds.size})` : ""}
              </button>

              <button
                type="button"
                className="pill-btn rel-mini-pill"
                data-active={focusNeighborhood}
                disabled={!focusedId}
                onClick={() => setFocusNeighborhood((v) => !v)}
                title="Isolate focused node and its direct pairs/clashes"
              >
                <Eye size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                Focus
              </button>
            </div>
          </div>

          {/* Main Astral Graph Stage + Right Inspector Card */}
          <div className="kg-main-grid">
            <KnowledgeGraphCanvas
              graph={graph}
              enabledLayers={enabledLayers}
              focusedId={focusedId}
              mixIds={mixIdSet}
              searchQuery={graphSearch}
              focusNeighborhood={focusNeighborhood}
              compatibleOnly={compatibleOnly}
              compatibleIds={compatibleIds}
              highlightedLayer={highlightedLayer}
              reducedMotion={reducedMotion}
              focusRequest={focusRequest}
              cameraTarget={cameraTarget}
              onSelectNode={(id) => {
                setHighlightedLayer(null);
                setFocusedId(id);
              }}
              onToggleMixNode={handleToggleMixNode}
            />

            {/* Right Inspector Card */}
            <aside className="fui-card kg-inspector" aria-label="Node Inspector">
              {focusedNode ? (
                <>
                  <div className="kg-inspector-head">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span
                          className="kg-layer-dot"
                          style={{ background: LAYER_META[focusedNode.kind].color }}
                        />
                        <span className="fui-mono-label" style={{ color: LAYER_META[focusedNode.kind].color }}>
                          {focusedNode.kind}
                        </span>
                        <span className={`badge badge-${focusedNode.tier === "production" ? "emerald" : focusedNode.tier === "viral" ? "cyan" : "amber"}`}>
                          {focusedNode.tier}
                        </span>
                      </div>
                      <h2 className="kg-inspector-title">
                        {"name" in focusedNode && focusedNode.name
                          ? focusedNode.name
                          : formatNodeLabel(focusedNode.id)}
                      </h2>
                      <div className="fui-mono-label" style={{ opacity: 0.7 }}>
                        {focusedNode.id}
                      </div>
                    </div>
                  </div>

                  <div className="kg-inspector-stats">
                    <span className="badge badge-emerald">
                      <CheckCircle2 size={10} />
                      {focusedAdj.pairs.length} pairs
                    </span>
                    <span className="badge badge-crimson">
                      <AlertTriangle size={10} />
                      {focusedAdj.clashes.length} clashes
                    </span>
                  </div>

                  {/* Unmistakable Primary 1-Click Add/Remove CTA + Secondary Actions */}
                  <div className="kg-inspector-cta-stack">
                    <button
                      type="button"
                      className={`btn-fui kg-inspector-primary-btn ${mixIdSet.has(focusedNode.id) ? "is-in-mix" : "btn-fui-primary"}`}
                      data-testid="inspector-add-to-mix"
                      onClick={() => handleToggleMixNode(focusedNode.id)}
                    >
                      {mixIdSet.has(focusedNode.id) ? (
                        <>
                          <Check size={12} />
                          <span>In Mix · Remove</span>
                        </>
                      ) : (
                        <>
                          <Plus size={12} />
                          <span>Add to Mix</span>
                        </>
                      )}
                    </button>
                    <div className="kg-inspector-secondary-row">
                      <button
                        type="button"
                        className="btn-fui"
                        onClick={() => setSpecDrawerNode(focusedNode)}
                      >
                        <FileText size={11} />
                        <span>View Spec</span>
                      </button>
                      <button
                        type="button"
                        className="btn-fui"
                        onClick={() => onOpenNodeInLab(focusedNode.id)}
                        title="Open this single node in Labs"
                      >
                        <ArrowUpRight size={11} />
                        <span>Solo Lab</span>
                      </button>
                    </div>
                  </div>

                  <div className="kg-inspector-scroll">
                    <div className="kg-neighbor-section">
                      <div className="filter-label">
                        Add Paired Neighbors ({focusedAdj.pairs.length})
                      </div>
                      {focusedAdj.pairs.length === 0 ? (
                        <div className="fui-mono-label" style={{ opacity: 0.6 }}>None declared</div>
                      ) : (
                        <div className="kg-neighbor-chips">
                          {focusedAdj.pairs.map((pid) => {
                            const pNode = nodeById.get(pid);
                            const inMix = mixIdSet.has(pid);
                            return (
                              <div key={pid} className="kg-neighbor-chip-wrap">
                                <button
                                  type="button"
                                  className="rel-chip rel-chip-pair"
                                  onClick={() => focusAndCenterNode(pid)}
                                  title={`Focus ${pid} (${pNode?.kind ?? "node"})`}
                                >
                                  <span
                                    className="kg-layer-dot"
                                    style={{
                                      background: pNode ? LAYER_META[pNode.kind].color : "#34d399",
                                    }}
                                  />
                                  <span>{pid}</span>
                                </button>
                                <button
                                  type="button"
                                  className="kg-chip-add-btn"
                                  data-active={inMix}
                                  onClick={() => handleToggleMixNode(pid)}
                                  title={inMix ? `Remove ${pid} from mix` : `Add ${pid} to mix`}
                                  aria-label={inMix ? `Remove ${pid} from mix` : `Add ${pid} to mix`}
                                >
                                  {inMix ? <Check size={10} /> : <Plus size={10} />}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {focusedAdj.clashes.length > 0 && (
                      <div className="kg-neighbor-section">
                        <div className="filter-label">Clashes ({focusedAdj.clashes.length})</div>
                        <div className="kg-neighbor-chips">
                          {focusedAdj.clashes.map((cid) => (
                            <button
                              key={cid}
                              type="button"
                              className="rel-chip rel-chip-clash"
                              onClick={() => focusAndCenterNode(cid)}
                            >
                              ! {cid}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rel-empty-inline">
                  Click any node on the 9-layer constellation to inspect its pairings or add it to your Mix Blueprint.
                </div>
              )}
            </aside>
          </div>

          {/* Guided Slot-Based Mix Blueprint Dock */}
          <div className="fui-card kg-blueprint-dock" data-testid="knowledge-graph-mix-dock">
            <div className="kg-blueprint-top">
              <div className="kg-mix-dock-header">
                <span className="kg-mix-title">
                  <Sparkles size={12} color="#38bdf8" />
                  <span>Mix Blueprint ({mixIdList.length})</span>
                </span>
                {mixIdList.length > 0 ? (
                  <span
                    data-testid="mix-compatibility-badge"
                    className={`badge ${
                      mixEval.status === "HARMONIOUS"
                        ? "badge-emerald"
                        : mixEval.status === "CLASH DETECTED"
                          ? "badge-crimson"
                          : "badge-amber"
                    }`}
                  >
                    {mixEval.status}
                    {mixEval.pairs.length > 0 ? ` · ${mixEval.pairs.length}p` : ""}
                    {mixEval.clashes.length > 0 ? ` · ${mixEval.clashes.length}c` : ""}
                  </span>
                ) : (
                  <span className="fui-mono-label" style={{ opacity: 0.72 }}>
                    Click any slot below to highlight its constellation, or click Auto-Complete Mix
                  </span>
                )}
                {mixIdList.length > 0 && !customMix.styleId && (
                  <span className="badge" title="Auto-matched compatible base style when opening in Labs">
                    auto-style: {effectiveStyleId}
                  </span>
                )}
              </div>

              <div className="kg-mix-dock-actions">
                <button
                  type="button"
                  className="btn-fui"
                  data-testid="auto-complete-mix"
                  onClick={handleAutoCompleteMix}
                  title="Fill empty slots with verified compatible partners from relations.json"
                >
                  <Wand2 size={12} color="#34d399" />
                  <span>Auto-Complete Mix</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  disabled={mixIdList.length === 0}
                  onClick={() =>
                    onCopy(mixCliCmd, `Copied CLI for ${mixIdList.length}-item custom mix`)
                  }
                >
                  <Terminal size={12} />
                  <span>Copy CLI</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  disabled={mixIdList.length === 0}
                  onClick={() => {
                    setCustomMix(EMPTY_CUSTOM_MIX);
                    setCompatibleOnly(false);
                  }}
                  title="Clear custom mix"
                >
                  <Trash2 size={12} />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  data-testid="open-mix-in-labs"
                  disabled={mixIdList.length === 0}
                  onClick={() => onOpenMixInLab(customMix)}
                >
                  <FlaskConical size={12} />
                  <span>Open Mix in Labs ({TEMPLATE_DISPLAY[inferredTemplate]}) →</span>
                </button>
              </div>
            </div>

            {/* Structured Guided Slots: Core Foundation + Motion & Layers */}
            <div className="kg-blueprint-rows" data-testid="mix-dock-chips">
              <div className="kg-blueprint-group">
                <span className="kg-blueprint-group-label">CORE FOUNDATION</span>
                <div className="kg-slot-strip">
                  {CORE_LAYER_KINDS.map((kind) => {
                    const meta = LAYER_META[kind];
                    const value = getCoreSlotValue(kind);
                    const isGuided = highlightedLayer === kind;
                    if (value) {
                      return (
                        <span
                          key={kind}
                          className="kg-mix-chip"
                          style={{
                            borderColor: `${meta.color}70`,
                            background: meta.bgTint,
                          }}
                        >
                          <span className="kg-layer-dot" style={{ background: meta.color }} />
                          <span className="kg-mix-chip-kind">{meta.shortLabel}:</span>
                          <button
                            type="button"
                            className="kg-mix-chip-label"
                            onClick={() => focusAndCenterNode(value)}
                          >
                            {value}
                          </button>
                          <button
                            type="button"
                            className="kg-mix-chip-remove"
                            onClick={() => handleToggleMixNode(value)}
                            aria-label={`Remove ${value} from mix`}
                          >
                            <X size={10} />
                          </button>
                        </span>
                      );
                    }
                    return (
                      <button
                        key={kind}
                        type="button"
                        className="kg-ghost-slot"
                        data-guided={isGuided}
                        onClick={() => guideToLayer(kind)}
                        title={`Highlight ${meta.label} constellation to pick a ${meta.shortLabel}`}
                      >
                        <span className="kg-layer-dot" style={{ background: meta.color, opacity: 0.7 }} />
                        <span>+ Pick {meta.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="kg-blueprint-group">
                <span className="kg-blueprint-group-label">MOTION &amp; LAYERS</span>
                <div className="kg-slot-strip">
                  {MOTION_LAYER_KINDS.map((kind) => {
                    const meta = LAYER_META[kind];
                    const { ids, max } = getMotionSlotValues(kind);
                    const isGuided = highlightedLayer === kind;
                    return (
                      <div key={kind} className="kg-multi-slot-cluster">
                        {ids.map((id) => (
                          <span
                            key={id}
                            className="kg-mix-chip"
                            style={{
                              borderColor: `${meta.color}70`,
                              background: meta.bgTint,
                            }}
                          >
                            <span className="kg-layer-dot" style={{ background: meta.color }} />
                            <span className="kg-mix-chip-kind">{meta.shortLabel}:</span>
                            <button
                              type="button"
                              className="kg-mix-chip-label"
                              onClick={() => focusAndCenterNode(id)}
                            >
                              {id}
                            </button>
                            <button
                              type="button"
                              className="kg-mix-chip-remove"
                              onClick={() => handleToggleMixNode(id)}
                              aria-label={`Remove ${id} from mix`}
                            >
                              <X size={10} />
                            </button>
                          </span>
                        ))}
                        {ids.length < max && (
                          <button
                            type="button"
                            className="kg-ghost-slot"
                            data-guided={isGuided}
                            onClick={() => guideToLayer(kind)}
                            title={`Highlight ${meta.label} constellation (${ids.length}/${max})`}
                          >
                            <span className="kg-layer-dot" style={{ background: meta.color, opacity: 0.7 }} />
                            <span>
                              + {meta.shortLabel}
                              {ids.length > 0 ? ` (${ids.length}/${max})` : ""}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* PROVEN HYBRIDS SUB-VIEW */
        <div className="rel-hybrids-pane">
          <div className="rel-hybrids-toolbar">
            <span className="fui-mono-label" style={{ color: "var(--fui-ink-muted)" }}>
              {visibleHybrids.length} curated multi-style + motion recipes — launch in Labs or remix inside the Knowledge Graph
            </span>
            <div className="rel-pane-search-wrap" style={{ width: 220 }}>
              <Search size={11} className="rel-pane-search-icon" />
              <input
                type="text"
                className="rel-pane-search"
                value={hybridSearch}
                onChange={(e) => setHybridSearch(e.target.value)}
                placeholder="Filter hybrid recipes..."
                aria-label="Filter hybrid recipes"
              />
              {hybridSearch && (
                <button
                  type="button"
                  className="rel-pane-search-clear"
                  onClick={() => setHybridSearch("")}
                  aria-label="Clear hybrid search"
                >
                  <X size={10} />
                </button>
              )}
            </div>
          </div>

          <div className="rel-hybrids-scroll">
            <div className="hybrids-grid">
              {visibleHybrids.map((hybrid) => {
                const bundleCmd = getHybridBundleCommand(hybrid);
                return (
                  <article
                    key={hybrid.id}
                    className="fui-card hybrid-card"
                  >
                    <div>
                      <div
                        className="fui-mono-label"
                        style={{ color: "var(--fui-signal-active)" }}
                      >
                        RECIPE // {hybrid.id}
                      </div>
                      <h3 style={{ margin: "3px 0 0", fontSize: 15, fontWeight: 600 }}>
                        {hybrid.name}
                      </h3>
                    </div>

                    <div className="hybrid-chips-group">
                      <div className="hybrid-chip-line">
                        <span className="filter-label" style={{ marginRight: 0 }}>
                          Base:
                        </span>
                        <button
                          type="button"
                          className="rel-chip rel-chip-pair"
                          onClick={() => {
                            focusAndCenterNode(hybrid.baseStyle);
                            setSubView("graph");
                          }}
                        >
                          {hybrid.baseStyle}
                        </button>
                        {hybrid.layout && (
                          <button
                            type="button"
                            className="badge badge-emerald"
                            style={{ cursor: "pointer" }}
                            onClick={() => onJumpToNode(hybrid.layout!)}
                            title={`Inspect layout: ${hybrid.layout}`}
                          >
                            lay: {hybrid.layout}
                          </button>
                        )}
                        {hybrid.texture && (
                          <button
                            type="button"
                            className="badge badge-cyan"
                            style={{ cursor: "pointer" }}
                            onClick={() => onJumpToNode(hybrid.texture!)}
                            title={`Inspect texture: ${hybrid.texture}`}
                          >
                            tex: {hybrid.texture}
                          </button>
                        )}
                        {hybrid.typography && (
                          <button
                            type="button"
                            className="badge badge-amber"
                            style={{ cursor: "pointer" }}
                            onClick={() => onJumpToNode(hybrid.typography!)}
                            title={`Inspect typography: ${hybrid.typography}`}
                          >
                            type: {hybrid.typography}
                          </button>
                        )}
                        {(hybrid.telemetry ?? []).map((telId) => (
                          <button
                            key={telId}
                            type="button"
                            className="badge"
                            style={{ cursor: "pointer" }}
                            onClick={() => onJumpToNode(telId)}
                            title={`Inspect telemetry: ${telId}`}
                          >
                            tel: {telId}
                          </button>
                        ))}
                      </div>

                      <div className="hybrid-chip-line">
                        <span className="filter-label" style={{ marginRight: 0 }}>
                          Accents:
                        </span>
                        {hybrid.accents.map((acc) => {
                          const kind = nodeById.get(acc)?.kind;
                          return (
                            <button
                              key={acc}
                              type="button"
                              className="pill-btn"
                              style={{ padding: "2px 6px", fontSize: 10 }}
                              onClick={() => {
                                focusAndCenterNode(acc);
                                setSubView("graph");
                              }}
                              title={kind ? `Inspect ${kind}: ${acc}` : acc}
                            >
                              + {acc}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <p className="hybrid-bestfor">
                      <strong style={{ color: "var(--fui-ink)" }}>Best for:</strong>{" "}
                      {hybrid.bestFor}
                    </p>

                    <div className="hybrid-footer">
                      <div className="hybrid-cli-strip" title={bundleCmd}>
                        {bundleCmd}
                      </div>

                      <div className="hybrid-action-row">
                        <button
                          type="button"
                          className="btn-fui btn-fui-primary"
                          onClick={() => onOpenHybridInLab(hybrid)}
                        >
                          <FlaskConical size={12} />
                          <span>Open in Lab →</span>
                        </button>
                        <button
                          type="button"
                          className="btn-fui"
                          data-testid="hybrid-explore-graph"
                          onClick={() => handleExploreHybridInGraph(hybrid)}
                          title="Load this full recipe into the Knowledge Graph Mix Blueprint to tweak & remix"
                        >
                          <GitFork size={12} />
                          <span>Explore in Graph</span>
                        </button>
                        <button
                          type="button"
                          className="btn-fui"
                          onClick={() =>
                            onCopy(bundleCmd, `Copied bundle CLI for ${hybrid.name}`)
                          }
                          aria-label={`Copy CLI for ${hybrid.name}`}
                          title="Copy shadcn CLI command"
                        >
                          <Terminal size={12} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Inline Spec / Source Drawer for Knowledge Graph Inspector */}
      {specDrawerNode && specDrawerPayload && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${specDrawerNode.id} specification`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSpecDrawerNode(null);
          }}
        >
          <div className="drawer-panel">
            <div className="drawer-header">
              <div>
                <div className="fui-mono-label" style={{ color: "var(--fui-signal-active)" }}>
                  {specDrawerNode.kind} // {specDrawerPayload.label}
                </div>
                <h2 style={{ margin: "2px 0 0", fontSize: 16, fontWeight: 600 }}>
                  {"name" in specDrawerNode && specDrawerNode.name
                    ? specDrawerNode.name
                    : formatNodeLabel(specDrawerNode.id)}
                </h2>
              </div>
              <button
                type="button"
                className="btn-fui"
                onClick={() => setSpecDrawerNode(null)}
                aria-label="Close spec drawer"
              >
                <X size={13} />
                <span>Close</span>
              </button>
            </div>
            <div className="drawer-body">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  onClick={() => handleToggleMixNode(specDrawerNode.id)}
                >
                  {mixIdSet.has(specDrawerNode.id) ? <Check size={12} /> : <Plus size={12} />}
                  <span>{mixIdSet.has(specDrawerNode.id) ? "In Mix · Remove" : "Add to Mix"}</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  onClick={() =>
                    onCopy(
                      getShadcnAddCommand(specDrawerNode.registryItem),
                      `Copied CLI for ${specDrawerNode.id}`
                    )
                  }
                >
                  <Terminal size={12} />
                  <span>Copy shadcn Add</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  onClick={() => {
                    const id = specDrawerNode.id;
                    setSpecDrawerNode(null);
                    onJumpToNode(id);
                  }}
                >
                  <ArrowUpRight size={12} />
                  <span>Open in Gallery</span>
                </button>
              </div>

              {specDrawerPayload.mode === "markdown" ? (
                <MarkdownSpec markdown={specDrawerPayload.content} stripFirstH1 />
              ) : (
                <pre className="code-block">
                  <code>{specDrawerPayload.content || "// Source unavailable"}</code>
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
