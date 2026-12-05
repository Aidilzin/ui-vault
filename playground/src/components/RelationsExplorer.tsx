import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  FlaskConical,
  GitFork,
  Layers,
  Plus,
  Search,
  Sparkles,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import {
  animationRawById,
  audioRawById,
  formatNodeLabel,
  getHybridBundleCommand,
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
  type CustomLabMix,
} from "../lib/lab-helpers";
import {
  LAYER_META,
  LAYER_ORDER,
  getKnowledgeGraphData,
  type VaultLayerKind,
} from "../lib/graph-layout";
import { KnowledgeGraphCanvas } from "./KnowledgeGraphCanvas";
import { MarkdownSpec } from "./MarkdownSpec";

type RelationsSubView = "graph" | "hybrids";

interface RelationsExplorerProps {
  searchQuery: string;
  activeLabStyleId: string;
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

export function RelationsExplorer({
  searchQuery,
  activeLabStyleId,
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
  const [focusRequest, setFocusRequest] = useState<{ id: string; seq: number } | null>(null);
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
    setEnabledLayers((prev) => {
      if (prev.has(node.kind)) return prev;
      const next = new Set(prev);
      next.add(node.kind);
      return next;
    });
    setFocusedId(id);
    setFocusRequest((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleToggleMixNode = (id: string) => {
    setCustomMix((prev) => toggleNodeInMix(prev, id));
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
          {/* Layer Filter Pills + Search-to-Focus + Focus Neighborhood */}
          <div className="kg-toolbar">
            <div className="kg-layer-pills" role="group" aria-label="Filter 9 vault layers">
              <button
                type="button"
                className="pill-btn rel-mini-pill"
                data-active={enabledLayers.size === LAYER_ORDER.length}
                onClick={() => setEnabledLayers(new Set(LAYER_ORDER))}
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
              <div className="rel-pane-search-wrap" style={{ width: 205 }}>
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
                data-active={focusNeighborhood}
                disabled={!focusedId}
                onClick={() => setFocusNeighborhood((v) => !v)}
                title="Isolate focused node and its direct pairs/clashes"
              >
                <Eye size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                Focus Neighborhood
              </button>
            </div>
          </div>

          {/* Main Graph Stage + Right Inspector Card */}
          <div className="kg-main-grid">
            <KnowledgeGraphCanvas
              graph={graph}
              enabledLayers={enabledLayers}
              focusedId={focusedId}
              mixIds={mixIdSet}
              searchQuery={graphSearch}
              focusNeighborhood={focusNeighborhood}
              focusRequest={focusRequest}
              onSelectNode={setFocusedId}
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

                  <div className="kg-inspector-actions">
                    <button
                      type="button"
                      className={`btn-fui ${mixIdSet.has(focusedNode.id) ? "" : "btn-fui-primary"}`}
                      data-testid="inspector-add-to-mix"
                      onClick={() => handleToggleMixNode(focusedNode.id)}
                    >
                      {mixIdSet.has(focusedNode.id) ? (
                        <>
                          <Check size={12} />
                          <span>In Mix</span>
                        </>
                      ) : (
                        <>
                          <Plus size={12} />
                          <span>Add to Mix</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn-fui"
                      onClick={() => setSpecDrawerNode(focusedNode)}
                    >
                      <FileText size={12} />
                      <span>View Spec</span>
                    </button>
                    <button
                      type="button"
                      className="btn-fui"
                      onClick={() => onOpenNodeInLab(focusedNode.id)}
                      title="Open this single node in Labs"
                    >
                      <ArrowUpRight size={12} />
                      <span>Solo Lab</span>
                    </button>
                  </div>

                  <div className="kg-inspector-scroll">
                    <div className="kg-neighbor-section">
                      <div className="filter-label">Paired Neighbors ({focusedAdj.pairs.length})</div>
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
                  Click any node on the 9-layer graph to inspect its pairings, spec, or add it to your Custom Mix.
                </div>
              )}
            </aside>
          </div>

          {/* Live Mix-and-Match Composer ("Mish-Mash Dock") */}
          <div className="fui-card kg-mix-dock" data-testid="knowledge-graph-mix-dock">
            <div className="kg-mix-dock-left">
              <div className="kg-mix-dock-header">
                <span className="kg-mix-title">
                  <Sparkles size={12} color="#38bdf8" />
                  <span>Custom Mix ({mixIdList.length})</span>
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
                    Click + Add to Mix or Shift+Click graph nodes across all 9 layers
                  </span>
                )}
                {mixIdList.length > 0 && !customMix.styleId && (
                  <span className="badge" title="Auto-matched compatible base style when opening in Labs">
                    auto-style: {effectiveStyleId}
                  </span>
                )}
                {mixIdList.length > 0 && (
                  <span className="badge badge-cyan" title="Auto-routed Labs archetype template">
                    tpl: {inferredTemplate}
                  </span>
                )}
              </div>

              {mixIdList.length > 0 && (
                <div className="kg-mix-chips" data-testid="mix-dock-chips">
                  {mixIdList.map((id) => {
                    const node = nodeById.get(id);
                    if (!node) return null;
                    const meta = LAYER_META[node.kind];
                    return (
                      <span
                        key={id}
                        className="kg-mix-chip"
                        style={{
                          borderColor: `${meta.color}66`,
                          background: meta.bgTint,
                        }}
                      >
                        <span
                          className="kg-layer-dot"
                          style={{ background: meta.color }}
                        />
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
                    );
                  })}
                </div>
              )}
            </div>

            <div className="kg-mix-dock-actions">
              <button
                type="button"
                className="btn-fui btn-fui-primary"
                data-testid="open-mix-in-labs"
                disabled={mixIdList.length === 0}
                onClick={() => onOpenMixInLab(customMix)}
              >
                <FlaskConical size={12} />
                <span>Open Mix in Labs →</span>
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
                onClick={() => setCustomMix(EMPTY_CUSTOM_MIX)}
                title="Clear custom mix"
              >
                <Trash2 size={12} />
                <span>Clear Mix</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* PROVEN HYBRIDS SUB-VIEW */
        <div className="rel-hybrids-pane">
          <div className="rel-hybrids-toolbar">
            <span className="fui-mono-label" style={{ color: "var(--fui-ink-muted)" }}>
              {visibleHybrids.length} curated multi-style + motion recipes — load any recipe directly in Labs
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

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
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
                          onClick={() =>
                            onCopy(bundleCmd, `Copied bundle CLI for ${hybrid.name}`)
                          }
                        >
                          <Terminal size={12} />
                          <span>Copy CLI</span>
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
                  <span>{mixIdSet.has(specDrawerNode.id) ? "In Mix" : "Add to Mix"}</span>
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
