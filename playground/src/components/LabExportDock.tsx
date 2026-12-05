import { AlertTriangle, CheckCircle2, Copy, Link2, Sparkles, Terminal } from "lucide-react";
import type { ResolvedStyleTheme } from "../lib/style-theme";
import {
  buildLabAgentPrompt,
  buildLabShadcnCommand,
  buildLabShareUrl,
  type LabMixEvaluation,
  type LabState,
} from "../lib/lab-helpers";

export interface LabExportDockProps {
  labState: LabState;
  theme: ResolvedStyleTheme;
  evaluation: LabMixEvaluation;
  totalShadcnItems: number;
  onCopy: (text: string, label: string) => void;
}

export function LabExportDock({
  labState,
  theme,
  evaluation,
  totalShadcnItems,
  onCopy,
}: LabExportDockProps) {
  return (
      <footer className="lab-dock" aria-label="Compatibility and Export Dock">
        <div className="lab-dock-status">
          {evaluation.status === "HARMONIOUS" && (
            <span className="badge badge-emerald" data-testid="lab-compat-status">
              <CheckCircle2 size={12} />
              <span>HARMONIOUS</span>
            </span>
          )}
          {evaluation.status === "EXPERIMENTAL MIX" && (
            <span className="badge badge-cyan" data-testid="lab-compat-status">
              <Sparkles size={12} />
              <span>EXPERIMENTAL MIX</span>
            </span>
          )}
          {evaluation.status === "CLASH DETECTED" && (
            <span className="badge badge-crimson" data-testid="lab-compat-status">
              <AlertTriangle size={12} />
              <span>CLASH DETECTED</span>
            </span>
          )}

          <div className="lab-dock-detail">
            {evaluation.status === "CLASH DETECTED" ? (
              <span style={{ color: "var(--fui-signal-fault)" }}>
                Clashes:{" "}
                {evaluation.clashes.map((c) => `${c.a} × ${c.b}`).join(", ")}
              </span>
            ) : evaluation.status === "HARMONIOUS" ? (
              <span>
                {evaluation.pairs.length} verified compatible{" "}
                {evaluation.pairs.length === 1 ? "pairing" : "pairings"} with{" "}
                <strong>{labState.styleId}</strong> ({theme.profile})
              </span>
            ) : (
              <span>
                {`${evaluation.pairs.length} paired · ${evaluation.untested.length} untested (preview unlocked)`}
              </span>
            )}
          </div>
        </div>

        <div className="lab-dock-actions">
          <button
            type="button"
            className="btn-fui btn-fui-primary"
            onClick={() =>
              onCopy(
                buildLabShadcnCommand(
                  labState.styleId,
                  labState.animationIds,
                  labState.textureId,
                  labState.typographyId,
                  labState.layoutId,
                  labState.telemetryIds,
                  labState.patternIds,
                  labState.motifIds,
                  labState.audioId
                ),
                `Copied shadcn add (${totalShadcnItems} items)`
              )
            }
          >
            <Terminal size={12} />
            <span>Copy shadcn Add</span>
          </button>

          <button
            type="button"
            className="btn-fui"
            onClick={() =>
              onCopy(
                buildLabAgentPrompt(
                  labState.styleId,
                  labState.animationIds,
                  evaluation,
                  labState.template,
                  labState.textureId,
                  labState.textureOpacity,
                  labState.typographyId,
                  labState.layoutId,
                  labState.telemetryIds,
                  labState.patternIds,
                  labState.motifIds,
                  labState.audioId
                ),
                `Copied 9-Layer Agent Prompt for ${labState.styleId}`
              )
            }
          >
            <Copy size={12} />
            <span>Copy Agent Prompt</span>
          </button>

          <button
            type="button"
            className="btn-fui"
            onClick={() =>
              onCopy(buildLabShareUrl(labState), "Copied shareable Lab link")
            }
          >
            <Link2 size={12} />
            <span>Copy Share Link</span>
          </button>
        </div>
      </footer>
  );
}
