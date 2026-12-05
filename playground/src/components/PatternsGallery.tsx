import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowRight, Code2, Copy, FileText, Keyboard, Moon, Sun, Terminal, X } from "lucide-react";
import {
  TIER_LIST,
  getShadcnAddCommand,
  patternCssById,
  patternMdById,
  patternNodes,
  patternTsxById,
  type PatternNode,
  type TierId,
} from "../lib/vault-data";
import { PATTERN_KEYBOARD_HINTS, renderPatternSandbox } from "./foundations/registry";
import { parseStyleMarkdown } from "../lib/markdown";

interface PatternsGalleryProps {
  searchQuery: string;
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

export function PatternsGallery({
  searchQuery,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: PatternsGalleryProps) {
  const [tierFilter, setTierFilter] = useState<TierId | "all">("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [groundMode, setGroundMode] = useState<"dark" | "light">("dark");
  const [activeDrawer, setActiveDrawer] = useState<PatternNode | null>(null);
  const [drawerTab, setDrawerTab] = useState<"spec" | "tsx" | "css">("spec");

  useEffect(() => {
    if (!activeDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveDrawer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeDrawer]);

  const groups = useMemo(
    () => Array.from(new Set(patternNodes.map((p) => p.group))),
    []
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return patternNodes.filter((p) => {
      if (tierFilter !== "all" && p.tier !== tierFilter) return false;
      if (groupFilter !== "all" && p.group !== groupFilter) return false;
      if (!q) return true;
      return [p.id, p.name, p.group, p.tier, ...p.pairsWith]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, tierFilter, groupFilter]);

  const stageThemeVars: CSSProperties =
    groundMode === "light"
      ? ({
          "--pat-canvas": "#f1f5f9",
          "--pat-surface": "#ffffff",
          "--pat-elevated": "#f8fafc",
          "--pat-border": "rgba(15, 23, 42, 0.16)",
          "--pat-ink": "#0f172a",
          "--pat-muted": "#475569",
          "--pat-accent": "#0284c7",
          "--pat-radius": "10px",
          background: "#e2e8f0",
          color: "#0f172a",
        } as CSSProperties)
      : ({
          "--pat-canvas": "#0b0e14",
          "--pat-surface": "#111620",
          "--pat-elevated": "rgba(255, 255, 255, 0.05)",
          "--pat-border": "rgba(148, 163, 184, 0.22)",
          "--pat-ink": "#e5eaf3",
          "--pat-muted": "#94a3b8",
          "--pat-accent": "#38bdf8",
          "--pat-radius": "10px",
          background: "#090c12",
          color: "#e5eaf3",
        } as CSSProperties);

  const drawerDoc = useMemo(() => {
    if (!activeDrawer) return null;
    return parseStyleMarkdown(patternMdById[activeDrawer.id] ?? "");
  }, [activeDrawer]);

  return (
    <section aria-label="Functional UX Patterns Gallery">
      <div className="section-bar">
        <div>
          <h1 className="section-title">Patterns</h1>
          <p className="section-subtitle">
            {patternNodes.length} keyboard-first, ARIA-compliant UX workflows and hard-state primitives parameterized by adaptive --pat-* tokens with zero external dependencies.
          </p>
        </div>
        <span className="badge badge-cyan">{patternNodes.length} PATTERNS // 0 DEPS</span>
      </div>

      <div className="filter-row">
        <div className="filter-group">
          <span className="filter-label">Group</span>
          <button
            type="button"
            className="pill-btn"
            data-active={groupFilter === "all"}
            onClick={() => setGroupFilter("all")}
          >
            All ({patternNodes.length})
          </button>
          {groups.map((grp) => (
            <button
              key={grp}
              type="button"
              className="pill-btn"
              data-active={groupFilter === grp}
              onClick={() => setGroupFilter(grp)}
            >
              {grp.replace(/-/g, " ")}
            </button>
          ))}
        </div>

        <div className="filter-group">
          <span className="filter-label">Tier</span>
          <button
            type="button"
            className="pill-btn"
            data-active={tierFilter === "all"}
            onClick={() => setTierFilter("all")}
          >
            all
          </button>
          {TIER_LIST.map((t) => (
            <button
              key={t}
              type="button"
              className="pill-btn"
              data-active={tierFilter === t}
              onClick={() => setTierFilter(t)}
            >
              {t}
            </button>
          ))}

          <button
            type="button"
            className="btn-fui"
            onClick={() => setGroundMode((m) => (m === "dark" ? "light" : "dark"))}
            title="Toggle Dark / Light adaptive preview ground"
          >
            {groundMode === "dark" ? <Sun size={12} /> : <Moon size={12} />}
            <span>{groundMode === "dark" ? "Light Ground" : "Dark Ground"}</span>
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
          gap: 16,
          marginTop: 14,
        }}
      >
        {filtered.map((pat) => {
          const addCmd = getShadcnAddCommand(pat.registryItem);
          const hint = PATTERN_KEYBOARD_HINTS[pat.id];
          return (
            <article key={pat.id} className="fui-card fnd-card" style={{ display: "flex", flexDirection: "column" }}>
              <div className="fnd-card-head" style={{ padding: "12px 14px", margin: 0 }}>
                <div>
                  <div className="fnd-card-title">{pat.name}</div>
                  <div className="fui-mono-label" style={{ opacity: 0.72, marginTop: 2 }}>
                    {pat.group} · 0 deps
                  </div>
                </div>
                <span className={`badge badge-tier-${pat.tier}`}>{pat.tier}</span>
              </div>

              <div
                style={{
                  ...stageThemeVars,
                  padding: 14,
                  minHeight: 196,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderTop: "1px solid var(--fui-border)",
                  borderBottom: "1px solid var(--fui-border)",
                }}
              >
                {renderPatternSandbox(pat.id)}
              </div>

              {hint && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 14px",
                    fontSize: 10.5,
                    fontFamily: "var(--font-mono)",
                    color: "var(--fui-ink-muted)",
                    borderBottom: "1px solid var(--fui-border)",
                  }}
                >
                  <Keyboard size={12} style={{ flexShrink: 0, color: "var(--fui-signal-active)" }} />
                  <span>{hint}</span>
                </div>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "10px 14px", justifyContent: "space-between", alignItems: "center" }}>
                <div className="fnd-chip-row" style={{ margin: 0 }}>
                  {pat.pairsWith.slice(0, 3).map((target) => (
                    <button
                      key={target}
                      type="button"
                      className="rel-chip rel-chip-pair"
                      onClick={() => onJumpToNode(target)}
                    >
                      {target}
                    </button>
                  ))}
                </div>
                <div className="fnd-card-actions" style={{ margin: 0, display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn-fui"
                    onClick={() => {
                      setActiveDrawer(pat);
                      setDrawerTab("tsx");
                    }}
                  >
                    <Code2 size={12} />
                    <span>Code</span>
                  </button>
                  <button
                    type="button"
                    className="btn-fui"
                    onClick={() => onCopy(addCmd, `Copied ${pat.registryItem}`)}
                  >
                    <Terminal size={12} />
                    <span>shadcn</span>
                  </button>
                  <button
                    type="button"
                    className="btn-fui btn-fui-primary"
                    onClick={() => onOpenNodeInLab(pat.id)}
                  >
                    <span>Lab</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {activeDrawer && (
        <div className="drawer-backdrop" onClick={() => setActiveDrawer(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={activeDrawer.name}>
            <div className="drawer-header">
              <div>
                <div className="fui-mono-label">{activeDrawer.registryItem}</div>
                <h3 style={{ margin: "4px 0 0" }}>{activeDrawer.name}</h3>
              </div>
              <button type="button" className="btn-fui" onClick={() => setActiveDrawer(null)} aria-label="Close drawer">
                <X size={14} />
              </button>
            </div>
            <div className="drawer-tabs" style={{ display: "flex", gap: 6, padding: "10px 16px", borderBottom: "1px solid var(--fui-border)" }}>
              <button type="button" className="pill-btn" data-active={drawerTab === "spec"} onClick={() => setDrawerTab("spec")}>
                <FileText size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                PATTERN.md
              </button>
              <button type="button" className="pill-btn" data-active={drawerTab === "tsx"} onClick={() => setDrawerTab("tsx")}>
                <Code2 size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                {activeDrawer.id}.tsx
              </button>
              <button type="button" className="pill-btn" data-active={drawerTab === "css"} onClick={() => setDrawerTab("css")}>
                <Code2 size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                {activeDrawer.id}.css
              </button>
              <button
                type="button"
                className="btn-fui"
                style={{ marginLeft: "auto" }}
                onClick={() => {
                  const raw =
                    drawerTab === "spec"
                      ? patternMdById[activeDrawer.id] ?? ""
                      : drawerTab === "tsx"
                        ? patternTsxById[activeDrawer.id] ?? ""
                        : patternCssById[activeDrawer.id] ?? "";
                  onCopy(raw, `Copied ${activeDrawer.id} ${drawerTab}`);
                }}
              >
                <Copy size={12} />
                <span>Copy</span>
              </button>
            </div>
            <div className="drawer-body" style={{ padding: 16, overflowY: "auto" }}>
              {drawerTab === "spec" && drawerDoc ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "var(--fui-ink-muted)" }}>
                    {drawerDoc.summary}
                  </p>
                  {drawerDoc.sections.map((sec) => (
                    <div key={sec.heading}>
                      <h4 style={{ margin: "0 0 6px", fontSize: 12.5 }}>{sec.heading}</h4>
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} style={{ margin: "0 0 6px", fontSize: 12, color: "var(--fui-ink-muted)" }}>{p}</p>
                      ))}
                      {sec.bullets.length > 0 && (
                        <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: "var(--fui-ink-muted)" }}>
                          {sec.bullets.map((b, idx) => (
                            <li key={idx}>{b.label ? <strong>{b.label}: </strong> : null}{b.text}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="code-block">
                  <code>
                    {drawerTab === "tsx"
                      ? patternTsxById[activeDrawer.id] ?? ""
                      : patternCssById[activeDrawer.id] ?? ""}
                  </code>
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
