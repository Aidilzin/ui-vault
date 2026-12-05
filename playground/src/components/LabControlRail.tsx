import { useMemo, useState } from "react";
import {
  Activity,
  Blocks,
  Check,
  ChevronDown,
  ChevronRight,
  Dices,
  Flame,
  Grid2x2,
  LayoutGrid,
  Search,
  Shapes,
  Trash2,
  Type,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { resolveStyleTheme } from "../lib/style-theme";
import {
  TIER_LIST,
  animationNodes,
  audioNodes,
  clusterList,
  formatNodeLabel,
  getRelationStatus,
  layoutNodes,
  motifNodes,
  patternNodes,
  styleNodes,
  telemetryNodes,
  textureNodes,
  typographyNodes,
  vaultRelations,
  type ClusterId,
  type MechanicId,
  type TierId,
} from "../lib/vault-data";
import {
  MAX_LAB_ANIMATIONS,
  MAX_LAB_MOTIFS,
  MAX_LAB_PATTERNS,
  MAX_LAB_TELEMETRY,
  type LabState,
} from "../lib/lab-helpers";
import { getSlotBadgeLabel } from "../lib/lab-slots";

export interface LabControlRailProps {
  labState: LabState;
  selectedPresetId: string;
  onUpdateLabState: (updater: (prev: LabState) => LabState) => void;
  onApplyHybrid: (hybridId: string) => void;
  onRandomCompatible: () => void;
  onChaosMix: () => void;
  onClearLayers: () => void;
  onSelectStyle: (styleId: string) => void;
  onSelectLayout: (layoutId: string | null) => void;
  onSelectTexture: (textureId: string | null) => void;
  onSelectTypography: (typographyId: string | null) => void;
  onToggleTelemetry: (telId: string) => void;
  onTogglePattern: (patId: string) => void;
  onToggleMotif: (motId: string) => void;
  onSelectAudio: (audId: string | null) => void;
  onToggleAnimation: (animId: string) => void;
}

export function LabControlRail({
  labState,
  selectedPresetId,
  onUpdateLabState,
  onApplyHybrid: handleApplyHybrid,
  onRandomCompatible: handleRandomCompatible,
  onChaosMix: handleChaosMix,
  onClearLayers: handleClearLayers,
  onSelectStyle: handleSelectStyle,
  onSelectLayout: handleSelectLayout,
  onSelectTexture: handleSelectTexture,
  onSelectTypography: handleSelectTypography,
  onToggleTelemetry: handleToggleTelemetry,
  onTogglePattern: handleTogglePattern,
  onToggleMotif: handleToggleMotif,
  onSelectAudio: handleSelectAudio,
  onToggleAnimation: handleToggleAnimation,
}: LabControlRailProps) {
  const [styleSearch, setStyleSearch] = useState("");
  const [styleTier, setStyleTier] = useState<TierId | "all">("all");
  const [collapsedClusters, setCollapsedClusters] = useState<Record<string, boolean>>({});
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [textureOpen, setTextureOpen] = useState(false);
  const [typographyOpen, setTypographyOpen] = useState(false);
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [patternsOpen, setPatternsOpen] = useState(false);
  const [motifsOpen, setMotifsOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [animSearch, setAnimSearch] = useState("");
  const [animMechanic, setAnimMechanic] = useState<MechanicId | "all">("all");
  const [pairsFirst, setPairsFirst] = useState(true);

  const groupedStyles = useMemo(() => {
    const q = styleSearch.trim().toLowerCase();
    return clusterList
      .map((cluster) => {
        const items = styleNodes.filter((s) => {
          if (s.cluster !== cluster.id) return false;
          if (styleTier !== "all" && s.tier !== styleTier) return false;
          if (!q) return true;
          return `${s.id} ${s.cluster} ${s.tier} ${formatNodeLabel(s.id)}`
            .toLowerCase()
            .includes(q);
        });
        return { cluster, items };
      })
      .filter((group) => group.items.length > 0);
  }, [styleSearch, styleTier]);

  const rankAgainstStyle = (id: string) => {
    const st = getRelationStatus(labState.styleId, id);
    if (st === "pairs") return 0;
    if (st === "neutral") return 1;
    return 2;
  };

  const sortedLayouts = useMemo(
    () => [...layoutNodes].sort((a, b) => rankAgainstStyle(a.id) - rankAgainstStyle(b.id)),
    [labState.styleId]
  );

  const sortedTextures = useMemo(
    () => [...textureNodes].sort((a, b) => rankAgainstStyle(a.id) - rankAgainstStyle(b.id)),
    [labState.styleId]
  );

  const sortedTypography = useMemo(
    () => [...typographyNodes].sort((a, b) => rankAgainstStyle(a.id) - rankAgainstStyle(b.id)),
    [labState.styleId]
  );

  const sortedTelemetry = useMemo(
    () => [...telemetryNodes].sort((a, b) => rankAgainstStyle(a.id) - rankAgainstStyle(b.id)),
    [labState.styleId]
  );

  const sortedPatterns = useMemo(
    () => [...patternNodes].sort((a, b) => rankAgainstStyle(a.id) - rankAgainstStyle(b.id)),
    [labState.styleId]
  );

  const sortedMotifs = useMemo(
    () => [...motifNodes].sort((a, b) => rankAgainstStyle(a.id) - rankAgainstStyle(b.id)),
    [labState.styleId]
  );

  const sortedAudio = useMemo(
    () => [...audioNodes].sort((a, b) => rankAgainstStyle(a.id) - rankAgainstStyle(b.id)),
    [labState.styleId]
  );

  const filteredAnimations = useMemo(() => {
    const q = animSearch.trim().toLowerCase();
    const list = animationNodes.filter((a) => {
      if (animMechanic !== "all" && a.mechanic !== animMechanic) return false;
      if (!q) return true;
      return `${a.id} ${a.mechanic} ${a.tier} ${a.engine.join(" ")} ${formatNodeLabel(a.id)}`
        .toLowerCase()
        .includes(q);
    });

    if (!pairsFirst) return list;

    return [...list].sort(
      (a, b) =>
        rankAgainstStyle(a.id) - rankAgainstStyle(b.id) || a.id.localeCompare(b.id)
    );
  }, [animSearch, animMechanic, pairsFirst, labState.styleId]);

  const toggleCluster = (clusterId: ClusterId) => {
    setCollapsedClusters((prev) => ({ ...prev, [clusterId]: !prev[clusterId] }));
  };

  return (
          <aside className="lab-rail" aria-label="Lab Controls">
            {/* Quick Presets */}
            <div className="lab-rail-section">
              <div className="lab-rail-section-head">
                <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                  Quick Presets
                </span>
                <span className="fui-mono-label">
                  {vaultRelations.hybrids.length} hybrids
                </span>
              </div>

              <select
                className="lab-preset-select"
                value={selectedPresetId}
                onChange={(e) => handleApplyHybrid(e.target.value)}
                aria-label="Load hybrid recipe preset"
              >
                <option value="">Load Hybrid Recipe...</option>
                {vaultRelations.hybrids.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.baseStyle})
                  </option>
                ))}
              </select>

              <div className="lab-preset-actions">
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  style={{ flex: 1, fontSize: 10, padding: "0 8px" }}
                  onClick={handleRandomCompatible}
                >
                  <Dices size={12} />
                  <span>Random Compatible</span>
                </button>
                <button
                  type="button"
                  className="btn-fui lab-btn-chaos"
                  style={{ fontSize: 10, padding: "0 8px" }}
                  onClick={handleChaosMix}
                >
                  <Flame size={12} />
                  <span>Chaos Mix</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  style={{ fontSize: 10, padding: "0 7px" }}
                  onClick={handleClearLayers}
                  title="Clear active layout, texture, typography, telemetry & animations"
                  aria-label="Clear active layers"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>

            {/* 1. Base Style */}
            <div className="lab-rail-section">
              <div className="lab-rail-section-head">
                <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                  1. Base Style
                </span>
                <span className="badge badge-cyan" style={{ fontSize: 9 }}>
                  {labState.styleId}
                </span>
              </div>

              <div className="rel-pane-search-wrap" style={{ width: "100%" }}>
                <Search size={11} className="rel-pane-search-icon" />
                <input
                  type="text"
                  className="rel-pane-search"
                  style={{ width: "100%" }}
                  value={styleSearch}
                  onChange={(e) => setStyleSearch(e.target.value)}
                  placeholder={`Search ${styleNodes.length} styles...`}
                  aria-label="Search base styles"
                />
                {styleSearch && (
                  <button
                    type="button"
                    className="rel-pane-search-clear"
                    onClick={() => setStyleSearch("")}
                    aria-label="Clear style search"
                  >
                    <X size={10} />
                  </button>
                )}
              </div>

              <div className="rel-chip-strip">
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  data-active={styleTier === "all"}
                  onClick={() => setStyleTier("all")}
                >
                  all
                </button>
                {TIER_LIST.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className="pill-btn rel-mini-pill"
                    data-active={styleTier === tier}
                    onClick={() => setStyleTier(tier)}
                  >
                    {tier}
                  </button>
                ))}
              </div>

              <div className="lab-style-groups">
                {groupedStyles.map(({ cluster, items }) => {
                  const isCollapsed = Boolean(collapsedClusters[cluster.id]) && !styleSearch;
                  return (
                    <div key={cluster.id} className="lab-cluster-group">
                      <button
                        type="button"
                        className="lab-cluster-toggle"
                        onClick={() => toggleCluster(cluster.id)}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {isCollapsed ? <ChevronRight size={11} /> : <ChevronDown size={11} />}
                          <span>
                            {cluster.id.slice(0, 2)} · {cluster.label}
                          </span>
                        </span>
                        <span className="fui-mono-label">{items.length}</span>
                      </button>

                      {!isCollapsed && (
                        <div className="lab-style-list">
                          {items.map((style) => {
                            const stTheme = resolveStyleTheme(style.id);
                            const active = style.id === labState.styleId;
                            return (
                              <button
                                key={style.id}
                                type="button"
                                className="lab-rail-row"
                                data-active={active}
                                onClick={() => handleSelectStyle(style.id)}
                              >
                                <span className="lab-rail-row-left">
                                  <span className="lab-palette-dots" aria-hidden="true">
                                    {stTheme.paletteDots.map((color, idx) => (
                                      <span key={idx} style={{ background: color }} />
                                    ))}
                                  </span>
                                  <span className="lab-rail-row-name">
                                    {formatNodeLabel(style.id)}
                                  </span>
                                </span>
                                <span className={`tier-dot tier-dot-${style.tier}`} />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Layout Shell (Collapsible) */}
            <div className="lab-rail-section">
              <button
                type="button"
                className="lab-collapse-toggle"
                onClick={() => setLayoutOpen((v) => !v)}
                aria-expanded={layoutOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {layoutOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  <LayoutGrid size={11} />
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    2. Layout Shell
                  </span>
                </span>
                <span
                  className={`badge ${labState.layoutId ? "badge-emerald" : ""}`}
                  style={{ fontSize: 9 }}
                >
                  {labState.layoutId ?? "Auto"}
                </span>
              </button>

              {layoutOpen && (
                <div className="lab-compact-list">
                  <button
                    type="button"
                    className="lab-rail-row"
                    data-active={labState.layoutId === null}
                    onClick={() => handleSelectLayout(null)}
                  >
                    <span className="lab-rail-row-name">Auto / Template Default</span>
                  </button>
                  {sortedLayouts.map((lay) => {
                    const active = labState.layoutId === lay.id;
                    const rel = getRelationStatus(labState.styleId, lay.id);
                    return (
                      <button
                        key={lay.id}
                        type="button"
                        className="lab-rail-row"
                        data-active={active}
                        onClick={() => handleSelectLayout(lay.id)}
                      >
                        <span className="lab-rail-row-left">
                          <span className="lab-rail-row-name">{lay.name}</span>
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {rel === "pairs" && (
                            <span className="badge badge-emerald rel-status-tag">PAIR</span>
                          )}
                          {rel === "clashes" && (
                            <span className="badge badge-crimson rel-status-tag">CLASH</span>
                          )}
                          <span className={`tier-dot tier-dot-${lay.tier}`} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Surface Texture (Collapsible) */}
            <div className="lab-rail-section">
              <button
                type="button"
                className="lab-collapse-toggle"
                onClick={() => setTextureOpen((v) => !v)}
                aria-expanded={textureOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {textureOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  <Grid2x2 size={11} />
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    3. Surface Texture
                  </span>
                </span>
                <span
                  className={`badge ${labState.textureId ? "badge-cyan" : ""}`}
                  style={{ fontSize: 9 }}
                >
                  {labState.textureId ?? "None"}
                </span>
              </button>

              {labState.textureId && (
                <label className="lab-texture-opacity-bar">
                  <span className="fui-mono-label">OPACITY</span>
                  <input
                    type="range"
                    min={0.04}
                    max={0.45}
                    step={0.01}
                    value={labState.textureOpacity}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateLabState((prev) => ({ ...prev, textureOpacity: val }));
                    }}
                    aria-label="Surface texture opacity"
                  />
                  <span className="fui-mono-label" style={{ minWidth: 28, textAlign: "right" }}>
                    {Math.round(labState.textureOpacity * 100)}%
                  </span>
                </label>
              )}

              {textureOpen && (
                <div className="lab-compact-list">
                  <button
                    type="button"
                    className="lab-rail-row"
                    data-active={labState.textureId === null}
                    onClick={() => handleSelectTexture(null)}
                  >
                    <span className="lab-rail-row-name">None (Style Ground)</span>
                  </button>
                  {sortedTextures.map((tex) => {
                    const active = labState.textureId === tex.id;
                    const rel = getRelationStatus(labState.styleId, tex.id);
                    return (
                      <button
                        key={tex.id}
                        type="button"
                        className="lab-rail-row"
                        data-active={active}
                        onClick={() => handleSelectTexture(tex.id)}
                      >
                        <span className="lab-rail-row-left">
                          <span className="lab-rail-row-name">{tex.name}</span>
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {rel === "pairs" && (
                            <span className="badge badge-emerald rel-status-tag">PAIR</span>
                          )}
                          {rel === "clashes" && (
                            <span className="badge badge-crimson rel-status-tag">CLASH</span>
                          )}
                          <span className={`tier-dot tier-dot-${tex.tier}`} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 4. Typography Override (Collapsible) */}
            <div className="lab-rail-section">
              <button
                type="button"
                className="lab-collapse-toggle"
                onClick={() => setTypographyOpen((v) => !v)}
                aria-expanded={typographyOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {typographyOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  <Type size={11} />
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    4. Typography
                  </span>
                </span>
                <span
                  className={`badge ${labState.typographyId ? "badge-amber" : ""}`}
                  style={{ fontSize: 9 }}
                >
                  {labState.typographyId ?? "Style Default"}
                </span>
              </button>

              {typographyOpen && (
                <div className="lab-compact-list">
                  <button
                    type="button"
                    className="lab-rail-row"
                    data-active={labState.typographyId === null}
                    onClick={() => handleSelectTypography(null)}
                  >
                    <span className="lab-rail-row-name">Style Default</span>
                  </button>
                  {sortedTypography.map((typo) => {
                    const active = labState.typographyId === typo.id;
                    const rel = getRelationStatus(labState.styleId, typo.id);
                    return (
                      <button
                        key={typo.id}
                        type="button"
                        className="lab-rail-row"
                        data-active={active}
                        onClick={() => handleSelectTypography(typo.id)}
                      >
                        <span className="lab-rail-row-left">
                          <span className="lab-rail-row-name">{typo.name}</span>
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {rel === "pairs" && (
                            <span className="badge badge-emerald rel-status-tag">PAIR</span>
                          )}
                          {rel === "clashes" && (
                            <span className="badge badge-crimson rel-status-tag">CLASH</span>
                          )}
                          <span className={`tier-dot tier-dot-${typo.tier}`} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 5. Telemetry Stack (Collapsible, max 3) */}
            <div className="lab-rail-section">
              <button
                type="button"
                className="lab-collapse-toggle"
                onClick={() => setTelemetryOpen((v) => !v)}
                aria-expanded={telemetryOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {telemetryOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  <Activity size={11} />
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    5. Telemetry
                  </span>
                </span>
                <span
                  className={`badge ${
                    labState.telemetryIds.length >= MAX_LAB_TELEMETRY
                      ? "badge-amber"
                      : labState.telemetryIds.length > 0
                        ? "badge-cyan"
                        : ""
                  }`}
                  style={{ fontSize: 9 }}
                >
                  {labState.telemetryIds.length}/{MAX_LAB_TELEMETRY}
                </span>
              </button>

              {telemetryOpen && (
                <div className="lab-compact-list">
                  {sortedTelemetry.map((tel) => {
                    const selected = labState.telemetryIds.includes(tel.id);
                    const disabled =
                      !selected && labState.telemetryIds.length >= MAX_LAB_TELEMETRY;
                    const rel = getRelationStatus(labState.styleId, tel.id);
                    return (
                      <button
                        key={tel.id}
                        type="button"
                        className="lab-rail-row"
                        data-active={selected}
                        disabled={disabled}
                        onClick={() => handleToggleTelemetry(tel.id)}
                      >
                        <span className="lab-rail-row-left">
                          <span
                            className="lab-check-box"
                            data-checked={selected}
                            aria-hidden="true"
                          >
                            {selected && <Check size={9} strokeWidth={3} />}
                          </span>
                          <span className="lab-rail-row-name">{tel.name}</span>
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {rel === "pairs" && (
                            <span className="badge badge-emerald rel-status-tag">PAIR</span>
                          )}
                          {rel === "clashes" && (
                            <span className="badge badge-crimson rel-status-tag">CLASH</span>
                          )}
                          <span className={`tier-dot tier-dot-${tel.tier}`} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 6. Functional UX Patterns (Collapsible, Max 2) */}
            <div className="lab-rail-section">
              <button
                type="button"
                className="lab-rail-collapse-btn"
                onClick={() => setPatternsOpen((v) => !v)}
                aria-expanded={patternsOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {patternsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  <Blocks size={11} />
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    6. Patterns
                  </span>
                </span>
                <span className={`badge ${labState.patternIds.length > 0 ? "badge-cyan" : ""}`} style={{ fontSize: 9 }}>
                  {labState.patternIds.length}/{MAX_LAB_PATTERNS}
                </span>
              </button>

              {patternsOpen && (
                <div className="lab-compact-list">
                  {sortedPatterns.map((pat) => {
                    const selected = labState.patternIds.includes(pat.id);
                    const disabled = !selected && labState.patternIds.length >= MAX_LAB_PATTERNS;
                    const rel = getRelationStatus(labState.styleId, pat.id);
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        className="lab-rail-row"
                        data-active={selected}
                        disabled={disabled}
                        onClick={() => handleTogglePattern(pat.id)}
                      >
                        <span className="lab-rail-row-left">
                          <span className="lab-check-box" data-checked={selected} aria-hidden="true">
                            {selected && <Check size={9} strokeWidth={3} />}
                          </span>
                          <span className="lab-rail-row-name">{pat.name}</span>
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {rel === "pairs" && <span className="badge badge-emerald rel-status-tag">PAIR</span>}
                          {rel === "clashes" && <span className="badge badge-crimson rel-status-tag">CLASH</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 7. Structural Motifs (Collapsible, Max 2) */}
            <div className="lab-rail-section">
              <button
                type="button"
                className="lab-rail-collapse-btn"
                onClick={() => setMotifsOpen((v) => !v)}
                aria-expanded={motifsOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {motifsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  <Shapes size={11} />
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    7. Motifs
                  </span>
                </span>
                <span className={`badge ${labState.motifIds.length > 0 ? "badge-cyan" : ""}`} style={{ fontSize: 9 }}>
                  {labState.motifIds.length}/{MAX_LAB_MOTIFS}
                </span>
              </button>

              {motifsOpen && (
                <div className="lab-compact-list">
                  {sortedMotifs.map((mot) => {
                    const selected = labState.motifIds.includes(mot.id);
                    const disabled = !selected && labState.motifIds.length >= MAX_LAB_MOTIFS;
                    const rel = getRelationStatus(labState.styleId, mot.id);
                    return (
                      <button
                        key={mot.id}
                        type="button"
                        className="lab-rail-row"
                        data-active={selected}
                        disabled={disabled}
                        onClick={() => handleToggleMotif(mot.id)}
                      >
                        <span className="lab-rail-row-left">
                          <span className="lab-check-box" data-checked={selected} aria-hidden="true">
                            {selected && <Check size={9} strokeWidth={3} />}
                          </span>
                          <span className="lab-rail-row-name">{mot.name}</span>
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {rel === "pairs" && <span className="badge badge-emerald rel-status-tag">PAIR</span>}
                          {rel === "clashes" && <span className="badge badge-crimson rel-status-tag">CLASH</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 8. Micro-Audio (Collapsible, Muted by Default) */}
            <div className="lab-rail-section">
              <button
                type="button"
                className="lab-rail-collapse-btn"
                onClick={() => setAudioOpen((v) => !v)}
                aria-expanded={audioOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {audioOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  {labState.audioMuted || !labState.audioId ? <VolumeX size={11} /> : <Volume2 size={11} />}
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    8. Micro-Audio
                  </span>
                </span>
                <span className={`badge ${labState.audioId && !labState.audioMuted ? "badge-emerald" : ""}`} style={{ fontSize: 9 }}>
                  {labState.audioId ? (labState.audioMuted ? "MUTED" : "ON") : "OFF"}
                </span>
              </button>

              {audioOpen && (
                <div className="lab-compact-list">
                  <button
                    type="button"
                    className="lab-rail-row"
                    data-active={!labState.audioId}
                    onClick={() => handleSelectAudio(null)}
                  >
                    <span className="lab-rail-row-name">Muted (Default)</span>
                  </button>
                  {sortedAudio.map((aud) => {
                    const selected = labState.audioId === aud.id;
                    return (
                      <button
                        key={aud.id}
                        type="button"
                        className="lab-rail-row"
                        data-active={selected}
                        onClick={() => handleSelectAudio(aud.id)}
                      >
                        <span className="lab-rail-row-name">{aud.name}</span>
                        <span className={`tier-dot tier-dot-${aud.tier}`} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 9. Animation Stack */}
            <div className="lab-rail-section">
              <div className="lab-rail-section-head">
                <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                  9. Animation Stack
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    type="button"
                    className="pill-btn rel-mini-pill"
                    data-active={pairsFirst}
                    onClick={() => setPairsFirst((v) => !v)}
                  >
                    Pairs First
                  </button>
                  <span
                    className={`badge ${
                      labState.animationIds.length >= MAX_LAB_ANIMATIONS
                        ? "badge-amber"
                        : "badge-cyan"
                    }`}
                    style={{ fontSize: 9 }}
                  >
                    {labState.animationIds.length}/{MAX_LAB_ANIMATIONS}
                  </span>
                </div>
              </div>

              <div className="rel-pane-search-wrap" style={{ width: "100%" }}>
                <Search size={11} className="rel-pane-search-icon" />
                <input
                  type="text"
                  className="rel-pane-search"
                  style={{ width: "100%" }}
                  value={animSearch}
                  onChange={(e) => setAnimSearch(e.target.value)}
                  placeholder={`Search ${animationNodes.length} animations...`}
                  aria-label="Search animations"
                />
                {animSearch && (
                  <button
                    type="button"
                    className="rel-pane-search-clear"
                    onClick={() => setAnimSearch("")}
                    aria-label="Clear animation search"
                  >
                    <X size={10} />
                  </button>
                )}
              </div>

              <div className="rel-chip-strip">
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  data-active={animMechanic === "all"}
                  onClick={() => setAnimMechanic("all")}
                >
                  all
                </button>
                {vaultRelations.mechanics.map((mech) => (
                  <button
                    key={mech}
                    type="button"
                    className="pill-btn rel-mini-pill"
                    data-active={animMechanic === mech}
                    onClick={() => setAnimMechanic(mech)}
                  >
                    {mech}
                  </button>
                ))}
              </div>

              <div className="lab-anim-list">
                {filteredAnimations.map((anim) => {
                  const selected = labState.animationIds.includes(anim.id);
                  const disabled =
                    !selected && labState.animationIds.length >= MAX_LAB_ANIMATIONS;
                  const rel = getRelationStatus(labState.styleId, anim.id);

                  return (
                    <button
                      key={anim.id}
                      type="button"
                      className="lab-rail-row"
                      data-active={selected}
                      disabled={disabled}
                      onClick={() => handleToggleAnimation(anim.id)}
                    >
                      <span className="lab-rail-row-left">
                        <span
                          className="lab-check-box"
                          data-checked={selected}
                          aria-hidden="true"
                        >
                          {selected && <Check size={9} strokeWidth={3} />}
                        </span>
                        <span className="lab-rail-row-name">
                          {formatNodeLabel(anim.id)}
                        </span>
                      </span>

                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          flexShrink: 0,
                        }}
                      >
                        {selected && (
                          <span className="badge badge-cyan rel-status-tag">
                            {getSlotBadgeLabel(anim.id)}
                          </span>
                        )}
                        {rel === "pairs" && (
                          <span className="badge badge-emerald rel-status-tag">PAIR</span>
                        )}
                        {rel === "clashes" && (
                          <span className="badge badge-crimson rel-status-tag">CLASH</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
  );
}
