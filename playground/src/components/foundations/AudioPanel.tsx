import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Code2, Copy, Terminal, Volume2, VolumeX, X } from "lucide-react";
import {
  audioNodes,
  audioRawById,
  getShadcnAddCommand,
  type AudioNode,
  type TierId,
} from "../../lib/vault-data";
import { AUDIO_META_BY_ID, triggerVaultAudioById } from "./registry";

export interface AudioPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

export function AudioPanel({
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
            <article key={aud.id} className="fui-card fnd-card" style={{ display: "flex", flexDirection: "column" }}>
              <div className="fnd-card-head" style={{ padding: "12px 14px", margin: 0 }}>
                <div>
                  <div className="fnd-card-title">{aud.name}</div>
                  <div className="fui-mono-label" style={{ opacity: 0.72, marginTop: 2 }}>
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

              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "10px 14px", justifyContent: "space-between", alignItems: "center" }}>
                <div className="fnd-chip-row" style={{ margin: 0 }}>
                  {aud.pairsWith.slice(0, 2).map((p) => (
                    <button key={p} type="button" className="rel-chip rel-chip-pair" onClick={() => onJumpToNode(p)}>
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
