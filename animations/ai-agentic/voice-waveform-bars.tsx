import { useEffect, useState } from "react";

export type VoiceAgentState = "idle" | "listening" | "thinking" | "speaking";

export interface VoiceWaveformBarsProps {
  state?: VoiceAgentState;
  bars?: number;
  interactive?: boolean;
  className?: string;
}

const STATES: VoiceAgentState[] = ["idle", "listening", "thinking", "speaking"];

export function VoiceWaveformBars({
  state: controlledState,
  bars = 18,
  interactive = true,
  className = "",
}: VoiceWaveformBarsProps) {
  const [internalState, setInternalState] = useState<VoiceAgentState>("speaking");
  const [phase, setPhase] = useState(0);
  const mode = controlledState ?? internalState;

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let raf = 0;
    const loop = (t: number) => {
      setPhase(t * 0.005);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={className}
      role="status"
      aria-label={`Voice agent ${mode}`}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          height: 56,
          width: "100%",
        }}
      >
        {Array.from({ length: bars }, (_, i) => {
          const centerWeight = 1 - Math.abs(i - (bars - 1) / 2) / (bars / 2);
          let h = 10;
          if (mode === "idle") h = 10 + Math.sin(phase * 0.5 + i * 0.4) * 4;
          else if (mode === "listening") h = 14 + Math.abs(Math.sin(phase * 1.1 + i * 0.5)) * 22 * (0.4 + centerWeight);
          else if (mode === "thinking") h = 12 + (Math.sin(phase * 1.8 - i * 0.65) * 0.5 + 0.5) * 26;
          else h = 14 + (Math.sin(phase * 2.4 + i * 0.8) * 0.5 + 0.5) * 38 * (0.35 + centerWeight * 0.8);

          return (
            <span
              key={i}
              style={{
                width: 4,
                height: Math.max(6, Math.min(52, h)),
                borderRadius: 999,
                background:
                  mode === "thinking"
                    ? "#a78bfa"
                    : mode === "listening"
                      ? "#34d399"
                      : "var(--accent, #38bdf8)",
                opacity: 0.45 + centerWeight * 0.55,
              }}
            />
          );
        })}
      </div>

      {interactive && !controlledState && (
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "center" }}>
          {STATES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInternalState(s)}
              style={{
                padding: "3px 8px",
                borderRadius: 999,
                border: "1px solid var(--fui-border, rgba(148,163,184,0.28))",
                background: mode === s ? "rgba(56,189,248,0.18)" : "transparent",
                color: mode === s ? "#38bdf8" : "inherit",
                fontSize: 10,
                fontFamily: "ui-monospace, monospace",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default VoiceWaveformBars;
