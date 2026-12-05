import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowRight, Code2, Copy, Moon, RefreshCw, Sun, Terminal, X } from "lucide-react";
import {
  TIER_LIST,
  getShadcnAddCommand,
  telemetryNodes,
  telemetryRawById,
  type TelemetryNode,
  type TierId,
} from "../../lib/vault-data";
import { LazyStage } from "../LazyStage";
import { renderTelemetryWidget } from "./registry";

export interface TelemetryPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onTierFilterChange: (tier: TierId | "all") => void;
  reducedMotion: boolean;
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

export function TelemetryPanel({
  searchQuery,
  tierFilter,
  onTierFilterChange: setTierFilter,
  reducedMotion,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: TelemetryPanelProps) {
  const [telemetryGround, setTelemetryGround] = useState<"dark" | "light">("dark");
  const [simSeed, setSimSeed] = useState(0);
  const [activeTelemetryDrawer, setActiveTelemetryDrawer] = useState<TelemetryNode | null>(null);

  useEffect(() => {
    if (!activeTelemetryDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveTelemetryDrawer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTelemetryDrawer]);

  const filteredTelemetry = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return telemetryNodes.filter((tel) => {
      if (tierFilter !== "all" && tel.tier !== tierFilter) return false;
      if (!q) return true;
      return [tel.id, tel.name, tel.tier, ...tel.engine, ...tel.pairsWith]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, tierFilter]);

  const isTelLight = telemetryGround === "light";
  const telStageVars = {
    backgroundColor: isTelLight ? "#f5f4ef" : "#0f1115",
    color: isTelLight ? "#14171f" : "#e8ecf2",
    borderColor: isTelLight ? "rgba(17, 19, 24, 0.14)" : "rgba(255, 255, 255, 0.08)",
    "--tel-surface": isTelLight ? "#ffffff" : "#15181e",
    "--tel-ink": isTelLight ? "#14171f" : "#e8ecf2",
    "--tel-muted": isTelLight ? "#4b5563" : "#8b94a3",
    "--tel-border": isTelLight ? "rgba(17, 19, 24, 0.16)" : "rgba(255, 255, 255, 0.12)",
    "--tel-accent": isTelLight ? "#0369a1" : "#38bdf8",
    "--tel-ok": isTelLight ? "#047857" : "#34d399",
    "--tel-warn": isTelLight ? "#b45309" : "#f59e0b",
    "--tel-danger": isTelLight ? "#be123c" : "#f43f5e",
  } as CSSProperties;

  return (
    <>
        <div className="filter-row">
          <div className="filter-group">
            <span className="filter-label">Ground</span>
            <button
              type="button"
              className="pill-btn"
              data-active={telemetryGround === "dark"}
              onClick={() => setTelemetryGround("dark")}
            >
              <Moon size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
              Dark (#0f1115)
            </button>
            <button
              type="button"
              className="pill-btn"
              data-active={telemetryGround === "light"}
              onClick={() => setTelemetryGround("light")}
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

          <button
            type="button"
            className="btn-fui btn-fui-primary"
            onClick={() => setSimSeed((n) => n + 1)}
          >
            <RefreshCw size={12} />
            <span>Simulate Live Data</span>
          </button>
        </div>
      {filteredTelemetry.length === 0 ? (
          <div className="empty-state">No telemetry widgets match "{searchQuery}".</div>
        ) : (
          <div className="fnd-textures-grid">
            {filteredTelemetry.map((tel) => {
              const needsLazy =
                tel.id === "live-oscilloscope" ||
                tel.id === "led-status-matrix" ||
                tel.id === "live-equalizer-bars";
              const widget = renderTelemetryWidget(tel.id, {
                seed: simSeed,
                reducedMotion,
              });

              return (
                <article key={tel.id} className="fui-card fnd-card" data-telemetry-id={tel.id}>
                  {needsLazy ? (
                    <LazyStage
                      className="fnd-telemetry-stage"
                      minHeight={132}
                      style={telStageVars}
                    >
                      {widget}
                    </LazyStage>
                  ) : (
                    <div className="fnd-telemetry-stage" style={telStageVars}>
                      {widget}
                    </div>
                  )}

                  <div className="fnd-card-body">
                    <div className="fnd-card-head">
                      <div>
                        <h2 className="fnd-card-title">{tel.name}</h2>
                        <div className="fui-mono-label">
                          {tel.engine.join(" + ")} · perf: {tel.perfTier}
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          tel.tier === "production"
                            ? "badge-emerald"
                            : tel.tier === "viral"
                              ? "badge-cyan"
                              : "badge-amber"
                        }`}
                      >
                        {tel.tier}
                      </span>
                    </div>

                    <div className="fnd-chip-row">
                      {tel.pairsWith.slice(0, 4).map((targetId) => (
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
                        onClick={() => setActiveTelemetryDrawer(tel)}
                      >
                        <Code2 size={12} />
                        <span>View Code</span>
                      </button>
                      <button
                        type="button"
                        className="btn-fui"
                        onClick={() =>
                          onCopy(
                            getShadcnAddCommand(tel.registryItem),
                            `Copied ${tel.registryItem} install`
                          )
                        }
                      >
                        <Terminal size={12} />
                        <span>shadcn Add</span>
                      </button>
                      <button
                        type="button"
                        className="btn-fui btn-fui-primary"
                        onClick={() => onOpenNodeInLab(tel.id)}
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
      {activeTelemetryDrawer && (
        <div
          className="drawer-backdrop"
          onClick={() => setActiveTelemetryDrawer(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeTelemetryDrawer.name} Code`}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title">{activeTelemetryDrawer.name}</h2>
                <div className="fui-mono-label">
                  {activeTelemetryDrawer.path} · {activeTelemetryDrawer.registryItem}
                </div>
              </div>
              <button
                type="button"
                className="btn-fui"
                onClick={() => setActiveTelemetryDrawer(null)}
                aria-label="Close telemetry code drawer"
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
                      telemetryRawById[activeTelemetryDrawer.id] ?? "",
                      `Copied ${activeTelemetryDrawer.id}.tsx`
                    )
                  }
                >
                  <Copy size={12} />
                  <span>Copy TSX</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  onClick={() =>
                    onCopy(
                      getShadcnAddCommand(activeTelemetryDrawer.registryItem),
                      `Copied ${activeTelemetryDrawer.registryItem}`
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
                    const id = activeTelemetryDrawer.id;
                    setActiveTelemetryDrawer(null);
                    onOpenNodeInLab(id);
                  }}
                >
                  <span>Open in Lab</span>
                  <ArrowRight size={12} />
                </button>
              </div>
              <pre className="code-block">
                <code>{telemetryRawById[activeTelemetryDrawer.id] ?? ""}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
