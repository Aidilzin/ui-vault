import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowRight, Code2, Copy, Moon, Sun, Terminal, X } from "lucide-react";
import {
  TIER_LIST,
  getShadcnAddCommand,
  textureNodes,
  textureRawById,
  type TextureNode,
  type TierId,
} from "../../lib/vault-data";

export interface TexturesPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onTierFilterChange: (tier: TierId | "all") => void;
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

function scaleCssSize(baseSize: string, multiplier: number): string {
  const match = baseSize.trim().match(/^([0-9.]+)(px|%|rem|em)$/);
  if (!match) return baseSize;
  const val = parseFloat(match[1]);
  const unit = match[2];
  if (unit === "%") return `${Math.round(val * multiplier)}%`;
  return `${Math.max(1, Number((val * multiplier).toFixed(1)))}${unit}`;
}

export function TexturesPanel({
  searchQuery,
  tierFilter,
  onTierFilterChange: setTierFilter,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: TexturesPanelProps) {
  const [groundMode, setGroundMode] = useState<"dark" | "light">("dark");
  const [opacityOverride, setOpacityOverride] = useState<number | null>(null);
  const [scaleMultiplier, setScaleMultiplier] = useState<number>(1);
  const [activeTextureDrawer, setActiveTextureDrawer] = useState<TextureNode | null>(null);

  useEffect(() => {
    if (!activeTextureDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveTextureDrawer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTextureDrawer]);

  const filteredTextures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return textureNodes.filter((tex) => {
      if (tierFilter !== "all" && tex.tier !== tierFilter) return false;
      if (!q) return true;
      return [tex.id, tex.name, tex.tier, tex.layer, tex.mechanism, ...tex.pairsWith]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, tierFilter]);

  const isLightGround = groundMode === "light";
  const stageBg = isLightGround ? "#f5f4ef" : "#0f1115";
  const stageInk = isLightGround ? "#14171f" : "#e8ecf2";
  const stageMuted = isLightGround ? "#555c68" : "#8b94a3";
  const stageBorder = isLightGround ? "rgba(17, 19, 24, 0.12)" : "rgba(255, 255, 255, 0.1)";

  return (
    <>
        <div className="filter-row">
          <div className="filter-group">
            <span className="filter-label">Ground</span>
            <button
              type="button"
              className="pill-btn"
              data-active={groundMode === "dark"}
              onClick={() => setGroundMode("dark")}
            >
              <Moon size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
              Dark (#0f1115)
            </button>
            <button
              type="button"
              className="pill-btn"
              data-active={groundMode === "light"}
              onClick={() => setGroundMode("light")}
            >
              <Sun size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
              Light (#f5f4ef)
            </button>

            <span className="filter-label" style={{ marginLeft: 8 }}>Tier</span>
            <button
              type="button"
              className="pill-btn"
              data-active={tierFilter === "all"}
              onClick={() => setTierFilter("all")}
            >
              all
            </button>
            {TIER_LIST.map((tier) => (
              <button
                key={tier}
                type="button"
                className="pill-btn"
                data-active={tierFilter === tier}
                onClick={() => setTierFilter(tier)}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="filter-group">
            <label className="fnd-slider-control">
              <span className="filter-label" style={{ marginRight: 0 }}>Opacity</span>
              <input
                type="range"
                min={0.04}
                max={0.45}
                step={0.01}
                value={opacityOverride ?? 0.16}
                onChange={(e) => setOpacityOverride(Number(e.target.value))}
                aria-label="Texture preview opacity"
              />
              <span className="fui-mono-label" style={{ minWidth: 34 }}>
                {opacityOverride !== null ? `${Math.round(opacityOverride * 100)}%` : "AUTO"}
              </span>
            </label>

            <label className="fnd-slider-control">
              <span className="filter-label" style={{ marginRight: 0 }}>Scale</span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={scaleMultiplier}
                onChange={(e) => setScaleMultiplier(Number(e.target.value))}
                aria-label="Texture preview scale"
              />
              <span className="fui-mono-label" style={{ minWidth: 30 }}>
                {scaleMultiplier.toFixed(1)}×
              </span>
            </label>

            {(opacityOverride !== null || scaleMultiplier !== 1) && (
              <button
                type="button"
                className="pill-btn"
                onClick={() => {
                  setOpacityOverride(null);
                  setScaleMultiplier(1);
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      {filteredTextures.length === 0 ? (
          <div className="empty-state">No textures match "{searchQuery}".</div>
        ) : (
          <div className="fnd-textures-grid">
            {filteredTextures.map((tex) => {
              const effOpacity = opacityOverride ?? tex.defaultOpacity;
              const effSize = scaleCssSize(tex.defaultSize, scaleMultiplier);
              const txColor =
                tex.id === "radial-vignette"
                  ? isLightGround
                    ? "rgba(15, 23, 42, 0.72)"
                    : "rgba(0, 0, 0, 0.92)"
                  : stageInk;

              const stageStyle = {
                backgroundColor: stageBg,
                color: stageInk,
                borderColor: stageBorder,
                "--tx-color": txColor,
                "--tx-opacity": String(effOpacity),
                "--tx-size": effSize,
              } as CSSProperties;

              return (
                <article key={tex.id} className="fui-card fnd-card" data-texture-id={tex.id}>
                  <div className={`fnd-texture-stage tx-${tex.id}`} style={stageStyle}>
                    <div className="fnd-texture-stage-content">
                      <span
                        className="fnd-texture-stage-tag"
                        style={{
                          color: stageMuted,
                          borderColor: stageBorder,
                          background: isLightGround
                            ? "rgba(255,255,255,0.72)"
                            : "rgba(9,10,12,0.72)",
                        }}
                      >
                        .tx-{tex.id} · {Math.round(effOpacity * 100)}%
                      </span>
                      <div
                        className="fnd-texture-sample-card"
                        style={{
                          background: isLightGround
                            ? "rgba(255,255,255,0.78)"
                            : "rgba(21,24,30,0.78)",
                          borderColor: stageBorder,
                          color: stageInk,
                        }}
                      >
                        <div style={{ fontSize: 12, fontWeight: 600 }}>{tex.name}</div>
                        <div
                          style={{
                            fontSize: 10,
                            fontFamily: "var(--font-mono)",
                            color: stageMuted,
                          }}
                        >
                          {tex.layer.toUpperCase()} · {tex.mechanism} · {effSize}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="fnd-card-body">
                    <div className="fnd-card-head">
                      <div>
                        <h2 className="fnd-card-title">{tex.name}</h2>
                        <div className="fui-mono-label">{tex.registryItem}</div>
                      </div>
                      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                        <span className="badge">{tex.layer}</span>
                        <span
                          className={`badge ${
                            tex.tier === "production"
                              ? "badge-emerald"
                              : tex.tier === "viral"
                                ? "badge-cyan"
                                : "badge-amber"
                          }`}
                        >
                          {tex.tier}
                        </span>
                      </div>
                    </div>

                    <div className="fnd-chip-row">
                      {tex.pairsWith.slice(0, 4).map((targetId) => (
                        <button
                          key={targetId}
                          type="button"
                          className="rel-chip rel-chip-pair"
                          onClick={() => onJumpToNode(targetId)}
                        >
                          {targetId}
                        </button>
                      ))}
                    </div>

                    <div className="fnd-card-actions">
                      <button
                        type="button"
                        className="btn-fui"
                        onClick={() => setActiveTextureDrawer(tex)}
                      >
                        <Code2 size={12} />
                        <span>View CSS</span>
                      </button>
                      <button
                        type="button"
                        className="btn-fui"
                        onClick={() =>
                          onCopy(
                            getShadcnAddCommand(tex.registryItem),
                            `Copied ${tex.registryItem} install`
                          )
                        }
                      >
                        <Terminal size={12} />
                        <span>shadcn Add</span>
                      </button>
                      <button
                        type="button"
                        className="btn-fui btn-fui-primary"
                        onClick={() => onOpenNodeInLab(tex.id)}
                      >
                        <span>Open in Lab</span>
                        <ArrowRight size={12} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
      )}
      {activeTextureDrawer && (
        <div
          className="drawer-backdrop"
          onClick={() => setActiveTextureDrawer(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeTextureDrawer.name} CSS`}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title">{activeTextureDrawer.name}</h2>
                <div className="fui-mono-label">
                  {activeTextureDrawer.path} · {activeTextureDrawer.registryItem}
                </div>
              </div>
              <button
                type="button"
                className="btn-fui"
                onClick={() => setActiveTextureDrawer(null)}
                aria-label="Close CSS drawer"
              >
                <X size={14} />
              </button>
            </div>
            <div className="drawer-body">
              <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  onClick={() =>
                    onCopy(
                      textureRawById[activeTextureDrawer.id] ?? "",
                      `Copied ${activeTextureDrawer.id}.css`
                    )
                  }
                >
                  <Copy size={12} />
                  <span>Copy CSS</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  onClick={() =>
                    onCopy(
                      getShadcnAddCommand(activeTextureDrawer.registryItem),
                      `Copied ${activeTextureDrawer.registryItem}`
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
                    const id = activeTextureDrawer.id;
                    setActiveTextureDrawer(null);
                    onOpenNodeInLab(id);
                  }}
                >
                  <span>Open in Lab</span>
                  <ArrowRight size={12} />
                </button>
              </div>
              <pre className="code-block">
                <code>{textureRawById[activeTextureDrawer.id] ?? ""}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
