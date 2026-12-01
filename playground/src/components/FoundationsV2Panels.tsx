import { useMemo, useState, type CSSProperties } from "react";
import { ArrowRight, Code2, Copy, Moon, Sun, Terminal, Volume2, VolumeX, X } from "lucide-react";
import {
  audioNodes,
  audioRawById,
  getShadcnAddCommand,
  motifNodes,
  motifRawById,
  type AudioNode,
  type MotifNode,
  type TierId,
} from "../lib/vault-data";
import {
  AUDIO_META_BY_ID,
  renderMotifWidget,
  triggerVaultAudioById,
} from "../lib/v2-registry";

interface MotifsPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

const ACCENT_PRESETS = ["#38bdf8", "#34d399", "#f59e0b", "#a78bfa", "#f43f5e"];

export function MotifsSubView({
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
          <article key={mot.id} className="vault-card" style={{ display: "flex", flexDirection: "column" }}>
            <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div>
                <div className="card-title">{mot.name}</div>
                <div className="fui-mono-label" style={{ opacity: 0.72 }}>
                  {mot.group} · SVG/CSS
                </div>
              </div>
              <span className={`badge badge-tier-${mot.tier}`}>{mot.tier}</span>
            </div>

            <div style={stageStyle}>{renderMotifWidget(mot.id, scale)}</div>

            <div className="card-footer" style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 10, justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {mot.pairsWith.slice(0, 2).map((p) => (
                  <button key={p} type="button" className="chip-link" onClick={() => onJumpToNode(p)}>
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

interface AudioPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

export function AudioSubView({
  searchQuery,
  tierFilter,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: AudioPanelProps) {
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [pitch, setPitch] = useState(1.0);
  const [pulsingId, setPulsingId] = useState<string | null>(null);
  const [drawerNode, setDrawerNode] = useState<AudioNode | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return audioNodes.filter((a) => {
      if (tierFilter !== "all" && a.tier !== tierFilter) return false;
      if (!q) return true;
      return [a.id, a.name, a.group, a.tier, ...a.pairsWith]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, tierFilter]);

  const handlePadClick = (id: string) => {
    setPulsingId(id);
    window.setTimeout(() => setPulsingId((cur) => (cur === id ? null : cur)), 320);
    if (!muted) {
      triggerVaultAudioById(id, { volume, pitch });
    }
  };

  return (
    <>
      <div className="filter-row" style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 14 }}>
        <button
          type="button"
          className="btn-fui"
          data-active={!muted}
          onClick={() => setMuted((m) => !m)}
        >
          {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          <span>{muted ? "Soundboard Muted" : "Soundboard Active"}</span>
        </button>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontFamily: "var(--font-mono)" }}>
          <span>Gain {Math.round(volume * 100)}%</span>
          <input
            type="range"
            min="0.05"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
          />
        </label>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontFamily: "var(--font-mono)" }}>
          <span>Pitch {pitch.toFixed(2)}x</span>
          <input
            type="range"
            min="0.6"
            max="1.6"
            step="0.05"
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
          />
        </label>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
        {filtered.map((aud) => {
          const meta = AUDIO_META_BY_ID[aud.id];
          const bars = meta?.waveformPreview ?? [0.4, 0.8, 0.5, 0.3, 0.2, 0.1];
          const isPulsing = pulsingId === aud.id;
          return (
            <article key={aud.id} className="vault-card" style={{ display: "flex", flexDirection: "column" }}>
              <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <div className="card-title">{aud.name}</div>
                  <div className="fui-mono-label" style={{ opacity: 0.72 }}>
                    {aud.group} · {meta?.durationMs ? `${meta.durationMs}ms` : "Engine"} · 0 assets
                  </div>
                </div>
                <span className={`badge badge-tier-${aud.tier}`}>{aud.tier}</span>
              </div>

              <button
                type="button"
                onClick={() => handlePadClick(aud.id)}
                style={{
                  border: 0,
                  borderTop: "1px solid var(--fui-border)",
                  borderBottom: "1px solid var(--fui-border)",
                  background: isPulsing ? "rgba(56, 189, 248, 0.16)" : "#0b0f17",
                  color: "#e5eaf3",
                  padding: "20px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  transition: "background-color 140ms ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 5, height: 42 }}>
                  {bars.map((v, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: 6,
                        height: Math.max(6, Math.round(v * (isPulsing ? 42 : 30))),
                        borderRadius: 999,
                        background: isPulsing ? "#38bdf8" : "rgba(148, 163, 184, 0.55)",
                        transition: "height 140ms ease, background-color 140ms ease",
                      }}
                    />
                  ))}
                </div>
                <span className="fui-mono-label" style={{ color: isPulsing ? "#38bdf8" : "var(--fui-ink-muted)" }}>
                  {muted ? "UNMUTE TO TRIGGER PAD" : "CLICK PAD TO SYNTHESIZE"}
                </span>
              </button>

              <div className="card-footer" style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 10, justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {aud.pairsWith.slice(0, 2).map((p) => (
                    <button key={p} type="button" className="chip-link" onClick={() => onJumpToNode(p)}>
                      {p}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 5 }}>
                  <button type="button" className="btn-fui" onClick={() => setDrawerNode(aud)}>
                    <Code2 size={12} />
                    <span>Code</span>
                  </button>
                  <button
                    type="button"
                    className="btn-fui"
                    onClick={() => onCopy(getShadcnAddCommand(aud.registryItem), `Copied ${aud.registryItem}`)}
                  >
                    <Terminal size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn-fui btn-fui-primary"
                    onClick={() => onOpenNodeInLab(aud.id)}
                  >
                    <span>Lab</span>
                    <ArrowRight size={11} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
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
                  onClick={() => onCopy(audioRawById[drawerNode.id] ?? "", `Copied ${drawerNode.id}.ts`)}
                >
                  <Copy size={12} />
                  <span>Copy TS</span>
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
                <code>{audioRawById[drawerNode.id] ?? ""}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
