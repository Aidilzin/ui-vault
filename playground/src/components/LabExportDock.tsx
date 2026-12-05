import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FileJson,
  Link2,
  Palette,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import type { ResolvedStyleTheme } from "../lib/style-theme";
import {
  buildLabAgentPrompt,
  buildLabShadcnCommand,
  buildLabShareUrl,
  type LabMixEvaluation,
  type LabState,
} from "../lib/lab-helpers";
import type { SandboxRecipe, SocketKind } from "../lib/lab-slots";
import type { ClashDiagnostic, RecipeAudit } from "../lib/compatibility-engine";
import {
  formatNodeLabel,
  nodeById,
  styleTokensById,
  typographyCssById,
} from "../lib/vault-data";

export interface LabExportDockProps {
  labState: LabState;
  recipe: SandboxRecipe;
  theme: ResolvedStyleTheme;
  evaluation: LabMixEvaluation;
  audit: RecipeAudit;
  totalShadcnItems: number;
  onCopy: (text: string, label: string) => void;
  onSwapClashItem: (clash: ClashDiagnostic, replacementId: string) => void;
}

type ExportTab = "jsx" | "tokens" | "json";

function toPascal(id: string): string {
  return id
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");
}

function buildReactJsxExport(recipe: SandboxRecipe): string {
  const imports = new Set<string>();
  const addImport = (id: string | null | undefined) => {
    if (!id) return;
    const node = nodeById.get(id);
    if (!node) return;
    if (node.kind === "style") {
      imports.add(`import "@vault/${node.path.replace(/STYLE\.md$/, "tokens.css")}";`);
    } else if (node.kind === "texture") {
      imports.add(`import "@vault/${node.path}";`);
    } else if (node.kind === "typography") {
      imports.add(`import "@vault/${node.path.replace(/TYPOGRAPHY\.md$/, "typography.css")}";`);
    } else if (node.kind === "audio") {
      imports.add(`import { play${toPascal(node.id)} } from "@vault/${node.path.replace(/\.ts$/, "")}";`);
    } else {
      const cleanPath = node.path.replace(/\.(tsx|css)$/, "");
      imports.add(`import { ${toPascal(node.id)} } from "@vault/${cleanPath}";`);
    }
  };

  addImport(recipe.globals.theme);
  addImport(recipe.globals.layout);
  addImport(recipe.globals.backdrop);
  addImport(recipe.globals.texture);
  addImport(recipe.globals.typography);
  addImport(recipe.globals.cursor);
  addImport(recipe.globals.audio);

  const wrapElementJsx = (
    core: string,
    sockets: Partial<Record<SocketKind, string>>,
    indent = "      "
  ): string => {
    let out = core;
    if (sockets["text-fx"]) {
      addImport(sockets["text-fx"]);
      out = `<${toPascal(sockets["text-fx"])} text="${core}" />`;
    }
    if (sockets.motif) {
      addImport(sockets.motif);
      out = `<${toPascal(sockets.motif)}>\n${indent}  ${out}\n${indent}</${toPascal(sockets.motif)}>`;
    }
    if (sockets["border-fx"]) {
      addImport(sockets["border-fx"]);
      out = `<${toPascal(sockets["border-fx"])}>\n${indent}  ${out}\n${indent}</${toPascal(sockets["border-fx"])}>`;
    }
    if (sockets["surface-fx"]) {
      addImport(sockets["surface-fx"]);
      out = `<${toPascal(sockets["surface-fx"])}>\n${indent}  ${out}\n${indent}</${toPascal(sockets["surface-fx"])}>`;
    }
    if (sockets["micro-fx"]) {
      addImport(sockets["micro-fx"]);
      out = `<${toPascal(sockets["micro-fx"])}>\n${indent}  ${out}\n${indent}</${toPascal(sockets["micro-fx"])}>`;
    }
    if (sockets.audio) {
      addImport(sockets.audio);
      out = `<div onClickCapture={() => play${toPascal(sockets.audio)}()}>\n${indent}  ${out}\n${indent}</div>`;
    }
    return out;
  };

  const bodyLines: string[] = [];
  if (recipe.mode === "freeform" && recipe.regions.freeform.length > 0) {
    for (const el of recipe.regions.freeform) {
      if (el.hostKind === "vault") addImport(el.itemId);
      const core =
        el.hostKind === "headline"
          ? `<h1>${el.label ?? "Kinetic Headline"}</h1>`
          : el.hostKind === "cta"
            ? `<button type="button">${el.label ?? "Launch Action"}</button>`
            : el.hostKind === "card"
              ? `<article className="vault-card">${el.label ?? "Surface Card"}</article>`
              : `<${toPascal(el.itemId)} />`;
      bodyLines.push(`      ${wrapElementJsx(core, el.sockets)}`);
    }
  } else {
    const socketEntries = Object.entries(recipe.templateSockets).filter(
      ([, socks]) => Object.keys(socks).length > 0
    );
    if (socketEntries.length > 0) {
      for (const [elId, socks] of socketEntries) {
        bodyLines.push(`      {/* Element socket: ${elId} */}`);
        bodyLines.push(
          `      ${wrapElementJsx(`<section data-slot="${elId}" />`, socks)}`
        );
      }
    } else {
      bodyLines.push(
        `      {/* Template: ${recipe.templateId} (${recipe.activeAnimationIds.length} animations) */}`
      );
      for (const id of recipe.activeAnimationIds) {
        addImport(id);
        bodyLines.push(`      <${toPascal(id)} />`);
      }
    }
  }

  const rootClass = [
    "vault-stage",
    recipe.globals.typography ? `type-${recipe.globals.typography}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return [
    ...Array.from(imports),
    "",
    `export function ComposedSandbox() {`,
    `  return (`,
    `    <div className="${rootClass}" data-style="${recipe.globals.theme}">`,
    recipe.globals.texture
      ? `      <div className="tx-${recipe.globals.texture}" aria-hidden="true" />`
      : null,
    recipe.globals.backdrop
      ? `      <${toPascal(recipe.globals.backdrop)} />`
      : null,
    ...bodyLines,
    `    </div>`,
    `  );`,
    `}`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

function buildCssTokensExport(
  recipe: SandboxRecipe,
  labState: LabState
): string {
  const parts: string[] = [
    `/* Active Style Tokens: ${recipe.globals.theme} */`,
    styleTokensById[recipe.globals.theme]?.trim() || "/* tokens.css unavailable */",
  ];
  if (recipe.globals.typography && typographyCssById[recipe.globals.typography]) {
    parts.push(
      "",
      `/* Typography Override: .type-${recipe.globals.typography} */`,
      typographyCssById[recipe.globals.typography].trim()
    );
  }
  if (recipe.globals.texture) {
    parts.push(
      "",
      `/* Active Surface Texture Override */`,
      `.tx-${recipe.globals.texture} {`,
      `  --tx-opacity: ${labState.textureOpacity.toFixed(2)};`,
      `}`
    );
  }
  return parts.join("\n");
}

export function LabExportDock({
  labState,
  recipe,
  theme,
  evaluation,
  audit,
  totalShadcnItems,
  onCopy,
  onSwapClashItem,
}: LabExportDockProps) {
  const [clashesExpanded, setClashesExpanded] = useState(false);
  const [exportDrawerOpen, setExportDrawerOpen] = useState(false);
  const [exportTab, setExportTab] = useState<ExportTab>("jsx");

  const jsxCode = useMemo(() => buildReactJsxExport(recipe), [recipe]);
  const cssCode = useMemo(
    () => buildCssTokensExport(recipe, labState),
    [recipe, labState]
  );
  const agentSpec = useMemo(
    () =>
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
        labState.audioId,
        labState.fxAssign
      ),
    [labState, evaluation]
  );
  const recipeJsonAndSpec = useMemo(() => {
    const jsonBlock = JSON.stringify(recipe, null, 2);
    return `## SandboxRecipe JSON\n\`\`\`json\n${jsonBlock}\n\`\`\`\n\n## Agent Implementation Spec\n${agentSpec}`;
  }, [recipe, agentSpec]);

  const activeExportText =
    exportTab === "jsx"
      ? jsxCode
      : exportTab === "tokens"
        ? cssCode
        : recipeJsonAndSpec;

  return (
    <footer className="lab-dock-wrap" aria-label="Compatibility Linter and Export Dock">
      {/* Expandable Clash Diagnostics Strip */}
      {clashesExpanded && audit.clashes.length > 0 && (
        <div className="lab-clash-drawer">
          <div className="lab-clash-drawer-head">
            <span className="fui-mono-label" style={{ color: "var(--fui-signal-fault)" }}>
              ACTIVE CLASH DIAGNOSTICS ({audit.clashes.length})
            </span>
            <button
              type="button"
              className="lab-chip-remove"
              onClick={() => setClashesExpanded(false)}
              aria-label="Collapse clash diagnostics"
            >
              <X size={12} />
            </button>
          </div>
          <div className="lab-clash-list">
            {audit.clashes.map((clash) => (
              <div key={clash.id} className="lab-clash-row">
                <div className="lab-clash-row-main">
                  <span className="badge badge-crimson" style={{ fontSize: 9 }}>
                    {clash.category.toUpperCase()}
                  </span>
                  <span className="lab-clash-reason">{clash.reason}</span>
                </div>
                {clash.suggestions.length > 0 && (
                  <div className="lab-clash-swaps">
                    <span className="fui-mono-label" style={{ fontSize: 9 }}>
                      <ArrowRightLeft size={9} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                      SWAP:
                    </span>
                    {clash.suggestions.map((sugId) => (
                      <button
                        key={sugId}
                        type="button"
                        className="rel-chip rel-chip-pair"
                        onClick={() => onSwapClashItem(clash, sugId)}
                        title={`Replace with compatible ${formatNodeLabel(sugId)}`}
                      >
                        {sugId}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Compact Bottom Compatibility & Export Bar */}
      <div className="lab-dock">
        <div className="lab-dock-status">
          {audit.status === "HARMONIOUS" && (
            <span className="badge badge-emerald" data-testid="lab-compat-status">
              <CheckCircle2 size={12} />
              <span>HARMONIOUS · {audit.score}</span>
            </span>
          )}
          {audit.status === "EXPERIMENTAL" && (
            <span className="badge badge-cyan" data-testid="lab-compat-status">
              <Sparkles size={12} />
              <span>EXPERIMENTAL · {audit.score}</span>
            </span>
          )}
          {audit.status === "CLASH DETECTED" && (
            <button
              type="button"
              className="badge badge-crimson"
              data-testid="lab-compat-status"
              style={{ cursor: "pointer" }}
              onClick={() => setClashesExpanded((v) => !v)}
              title="Click to inspect clashes & one-click swaps"
            >
              <AlertTriangle size={12} />
              <span>
                {audit.clashes.length} {audit.clashes.length === 1 ? "CLASH" : "CLASHES"}
              </span>
              {clashesExpanded ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
            </button>
          )}

          <span
            className={`badge ${
              audit.gpuBudget === "heavy"
                ? "badge-amber"
                : audit.gpuBudget === "moderate"
                  ? "badge-cyan"
                  : ""
            }`}
            title={`GPU weight score: ${audit.gpuScore}, Continuous animations: ${audit.activeContinuousAnimations}/3`}
          >
            <Activity size={10} />
            <span>
              GPU: {audit.gpuBudget.toUpperCase()} · MOT: {audit.activeContinuousAnimations}/3
            </span>
          </span>

          <div className="lab-dock-detail">
            {audit.clashes.length > 0 ? (
              <span style={{ color: "var(--fui-signal-fault)" }}>
                {audit.clashes[0].reason}
              </span>
            ) : (
              <span>
                {audit.synergies.length} verified{" "}
                {audit.synergies.length === 1 ? "synergy" : "synergies"} ·{" "}
                <strong>{labState.styleId}</strong> ({theme.profile})
              </span>
            )}
          </div>
        </div>

        <div className="lab-dock-actions">
          <button
            type="button"
            className="btn-fui btn-fui-primary"
            onClick={() => setExportDrawerOpen((v) => !v)}
          >
            <Code2 size={12} />
            <span>Export Recipe</span>
          </button>

          <button
            type="button"
            className="btn-fui"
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
                  labState.audioId,
                  labState.fxAssign
                ),
                `Copied shadcn add (${totalShadcnItems} items)`
              )
            }
          >
            <Terminal size={12} />
            <span>shadcn Add</span>
          </button>

          <button
            type="button"
            className="btn-fui"
            onClick={() =>
              onCopy(buildLabShareUrl(labState), "Copied shareable Sandbox link")
            }
          >
            <Link2 size={12} />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* 3-Tab Export Modal Drawer */}
      {exportDrawerOpen && (
        <div
          className="rel-map-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Export Sandbox Recipe"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExportDrawerOpen(false);
          }}
        >
          <div className="lab-export-modal">
            <div className="rel-map-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className="fui-mono-label" style={{ color: "var(--fui-signal-active)" }}>
                  EXPORT SANDBOX RECIPE
                </span>
                <div className="lab-vp-group" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={exportTab === "jsx"}
                    className="pill-btn rel-mini-pill"
                    data-active={exportTab === "jsx"}
                    onClick={() => setExportTab("jsx")}
                  >
                    <Code2 size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                    React JSX
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={exportTab === "tokens"}
                    className="pill-btn rel-mini-pill"
                    data-active={exportTab === "tokens"}
                    onClick={() => setExportTab("tokens")}
                  >
                    <Palette size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                    CSS Tokens
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={exportTab === "json"}
                    className="pill-btn rel-mini-pill"
                    data-active={exportTab === "json"}
                    onClick={() => setExportTab("json")}
                  >
                    <FileJson size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                    Recipe JSON / Agent Spec
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  className="btn-fui btn-fui-primary"
                  style={{ height: 24, fontSize: 10, padding: "0 9px" }}
                  onClick={() =>
                    onCopy(
                      activeExportText,
                      `Copied ${
                        exportTab === "jsx"
                          ? "React JSX"
                          : exportTab === "tokens"
                            ? "CSS Tokens"
                            : "Recipe JSON & Agent Spec"
                      }`
                    )
                  }
                >
                  <Copy size={11} />
                  <span>Copy Tab</span>
                </button>
                <button
                  type="button"
                  className="btn-fui"
                  style={{ height: 24, fontSize: 10, padding: "0 8px" }}
                  onClick={() => setExportDrawerOpen(false)}
                >
                  <X size={12} />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <pre className="lab-export-code">
              <code>{activeExportText}</code>
            </pre>
          </div>
        </div>
      )}
    </footer>
  );
}
