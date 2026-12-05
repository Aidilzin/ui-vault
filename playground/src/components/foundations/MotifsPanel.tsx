import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowRight, Code2, Copy, Moon, Sun, Terminal, X } from "lucide-react";
import {
  getShadcnAddCommand,
  motifNodes,
  motifRawById,
  type MotifNode,
  type TierId,
} from "../../lib/vault-data";
import { renderMotifWidget } from "./registry";

export interface MotifsPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

const ACCENT_PRESETS = ["#38bdf8", "#34d399", "#f59e0b", "#a78bfa", "#f43f5e"];

export function MotifsPanel({
  searchQuery,
  tierFilter,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: MotifsPanelProps) {
  const [ground, setGround] = useState<"dark" | "light">("dark");
  const [scale, setScale] = useState(1);
  const [accent, setAccent] = useState("#38bdf8");
  const [drawerNode, setDrawerNode] = useState<MotifNode | null>(null);

  useEffect(() => {
    if (!drawerNode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerNode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerNode]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return motifNodes.filter((m) => {
      if (tierFilter !== "all" && m.tier !== tierFilter) return false;
      if (!q) return true;
      return [m.id, m.name, m.group, m.tier, ...m.pairsWith]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, tierFilter]);

  const stageStyle: CSSProperties = {
    "--mot-ink": ground === "light" ? "#0f172a" : "#e5eaf3",
    "--mot-accent": accent,
    background: ground === "light" ? "#f1f5f9" : "#0b0f17",
    color: ground === "light" ? "#0f172a" : "#e5eaf3",
    minHeight: 120,
    padding: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderTop: "1px solid var(--fui-border)",
    borderBottom: "1px solid var(--fui-border)",
  } as CSSProperties;

  return (
    <>
      <div className="filter-row" style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <button
          type="button"
          className="btn-fui"
          onClick={() => setGround((g) => (g === "dark" ? "light" : "dark"))}
        >
          {ground === "dark" ? <Sun size={12} /> : <Moon size={12} />}
          <span>{ground === "dark" ? "Light Ground" : "Dark Ground"}</span>
        </button>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontFamily: "var(--font-mono)" }}>
          <span>Scale {scale.toFixed(1)}x</span>
          <input
            type="range"
            min="0.8"
            max="1.5"
            step="0.1"
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
          />
        </label>

        <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          {ACCENT_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Accent ${c}`}
              onClick={() => setAccent(c)}
              style={{
                width: 18,
                height: 18,
                borderRadius: 999,
                background: c,
                border: accent === c ? "2px solid #ffffff" : "1px solid rgba(255,255,255,0.25)",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
        {filtered.map((mot) => (
          <article key={mot.id} className="fui-card fnd-card" style={{ display: "flex", flexDirection: "column" }}>
            <div className="fnd-card-head" style={{ padding: "12px 14px", margin: 0 }}>
              <div>
                <div className="fnd-card-title">{mot.name}</div>
                <div className="fui-mono-label" style={{ opacity: 0.72, marginTop: 2 }}>
                  {mot.group} · SVG/CSS
                </div>
              </div>
              <span className={`badge badge-tier-${mot.tier}`}>{mot.tier}</span>
            </div>

            <div style={stageStyle}>{renderMotifWidget(mot.id, scale)}</div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "10px 14px", justifyContent: "space-between", alignItems: "center" }}>
              <div className="fnd-chip-row" style={{ margin: 0 }}>
                {mot.pairsWith.slice(0, 2).map((p) => (
                  <button key={p} type="button" className="rel-chip rel-chip-pair" onClick={() => onJumpToNode(p)}>
                    {p}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 5 }}>
                <button type="button" className="btn-fui" onClick={() => setDrawerNode(mot)}>
                  <Code2 size={12} />
                  <span>Code</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  onClick={() => onCopy(getShadcnAddCommand(mot.registryItem), `Copied ${mot.registryItem}`)}
                >
                  <Terminal size={12} />
                </button>
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  onClick={() => onOpenNodeInLab(mot.id)}
                >
                  <span>Lab</span>
                  <ArrowRight size={11} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {drawerNode && (
        <div className="drawer-backdrop" onClick={() => setDrawerNode(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={drawerNode.name}>
            <div className="drawer-header">
              <div>
                <div className="fui-mono-label">{drawerNode.registryItem}</div>
                <h3 style={{ margin: "4px 0 0" }}>{drawerNode.name}</h3>
              </div>
              <button type="button" className="btn-fui" onClick={() => setDrawerNode(null)} aria-label="Close">
                <X size={14} />
              </button>
            </div>
            <div className="drawer-body" style={{ padding: 16 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  onClick={() => onCopy(motifRawById[drawerNode.id] ?? "", `Copied ${drawerNode.id}.tsx`)}
                >
                  <Copy size={12} />
                  <span>Copy TSX</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  onClick={() => onCopy(getShadcnAddCommand(drawerNode.registryItem), `Copied ${drawerNode.registryItem}`)}
                >
                  <Terminal size={12} />
                  <span>Copy shadcn Add</span>
                </button>
              </div>
              <pre className="code-block">
                <code>{motifRawById[drawerNode.id] ?? ""}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
