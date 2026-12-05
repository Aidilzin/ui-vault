import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Copy, FileText, Monitor, Smartphone, Terminal, X } from "lucide-react";
import {
  TIER_LIST,
  getShadcnAddCommand,
  layoutCssById,
  layoutMdById,
  layoutNodes,
  layoutTsxById,
  type LayoutNode,
  type TierId,
} from "../../lib/vault-data";
import { parseStyleMarkdown } from "../../lib/markdown";
import { renderLayoutMiniPreview } from "./registry";

export interface LayoutsPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onTierFilterChange: (tier: TierId | "all") => void;
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

export function LayoutsPanel({
  searchQuery,
  tierFilter,
  onTierFilterChange: setTierFilter,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: LayoutsPanelProps) {
  const [layoutPreviewMode, setLayoutPreviewMode] = useState<"desktop" | "compact">("desktop");
  const [activeLayoutDrawer, setActiveLayoutDrawer] = useState<LayoutNode | null>(null);
  const [layoutDrawerTab, setLayoutDrawerTab] = useState<"spec" | "tsx" | "css">("spec");

  useEffect(() => {
    if (!activeLayoutDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveLayoutDrawer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeLayoutDrawer]);

  const filteredLayouts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return layoutNodes.filter((lay) => {
      if (tierFilter !== "all" && lay.tier !== tierFilter) return false;
      if (!q) return true;
      return [lay.id, lay.name, lay.tier, lay.pattern, ...lay.slots, ...lay.pairsWith]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, tierFilter]);

  const activeLayoutDoc = useMemo(() => {
    if (!activeLayoutDrawer) return null;
    return parseStyleMarkdown(layoutMdById[activeLayoutDrawer.id] ?? "");
  }, [activeLayoutDrawer]);

  return (
    <>
        <div className="filter-row">
          <div className="filter-group">
            <span className="filter-label">Container Width</span>
            <button
              type="button"
              className="pill-btn"
              data-active={layoutPreviewMode === "desktop"}
              onClick={() => setLayoutPreviewMode("desktop")}
            >
              <Monitor size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
              Desktop
            </button>
            <button
              type="button"
              className="pill-btn"
              data-active={layoutPreviewMode === "compact"}
              onClick={() => setLayoutPreviewMode("compact")}
            >
              <Smartphone size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
              Compact (380px)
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
          <span className="fui-mono-label">
            All shells use @container queries — toggle Compact to inspect live column collapse
          </span>
        </div>
      {filteredLayouts.length === 0 ? (
          <div className="empty-state">No layouts match "{searchQuery}".</div>
        ) : (
          <div className="fnd-layouts-grid">
            {filteredLayouts.map((lay) => (
              <article key={lay.id} className="fui-card fnd-card" data-layout-id={lay.id}>
                <div className="fnd-layout-stage-wrap">
                  <div
                    className="fnd-layout-stage-frame"
                    data-mode={layoutPreviewMode}
                  >
                    {renderLayoutMiniPreview(lay.id)}
                  </div>
                </div>

                <div className="fnd-card-body">
                  <div className="fnd-card-head">
                    <div>
                      <h2 className="fnd-card-title">{lay.name}</h2>
                      <div className="fui-mono-label">{lay.pattern}</div>
                    </div>
                    <span
                      className={`badge ${
                        lay.tier === "production"
                          ? "badge-emerald"
                          : lay.tier === "viral"
                            ? "badge-cyan"
                            : "badge-amber"
                      }`}
                    >
                      {lay.tier}
                    </span>
                  </div>

                  <div className="fnd-chip-row">
                    {(lay.slots ?? []).map((slot) => (
                      <span key={slot} className="badge" style={{ fontSize: 9 }}>
                        {slot}
                      </span>
                    ))}
                  </div>

                  <div className="fnd-chip-row">
                    {lay.pairsWith.slice(0, 4).map((targetId) => (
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
                      onClick={() => {
                        setLayoutDrawerTab("spec");
                        setActiveLayoutDrawer(lay);
                      }}
                    >
                      <FileText size={12} />
                      <span>View Spec</span>
                    </button>
                    <button
                      type="button"
                      className="btn-fui"
                      onClick={() =>
                        onCopy(
                          getShadcnAddCommand(lay.registryItem),
                          `Copied ${lay.registryItem} install`
                        )
                      }
                    >
                      <Terminal size={12} />
                      <span>shadcn Add</span>
                    </button>
                    <button
                      type="button"
                      className="btn-fui btn-fui-primary"
                      onClick={() => onOpenNodeInLab(lay.id)}
                    >
                      <span>Open in Lab</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
      )}
      {activeLayoutDrawer && (
        <div
          className="drawer-backdrop"
          onClick={() => setActiveLayoutDrawer(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeLayoutDrawer.name} Specification`}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title">{activeLayoutDrawer.name}</h2>
                <div className="fui-mono-label">
                  {activeLayoutDrawer.path} · {activeLayoutDrawer.registryItem}
                </div>
              </div>
              <button
                type="button"
                className="btn-fui"
                onClick={() => setActiveLayoutDrawer(null)}
                aria-label="Close layout drawer"
              >
                <X size={14} />
              </button>
            </div>
            <div className="drawer-body">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  marginBottom: 14,
                  flexWrap: "wrap",
                }}
              >
                <div className="rel-subview-tabs">
                  <button
                    type="button"
                    className="pill-btn"
                    data-active={layoutDrawerTab === "spec"}
                    onClick={() => setLayoutDrawerTab("spec")}
                  >
                    LAYOUT.md
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    data-active={layoutDrawerTab === "tsx"}
                    onClick={() => setLayoutDrawerTab("tsx")}
                  >
                    {activeLayoutDrawer.id}.tsx
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    data-active={layoutDrawerTab === "css"}
                    onClick={() => setLayoutDrawerTab("css")}
                  >
                    {activeLayoutDrawer.id}.css
                  </button>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn-fui btn-fui-primary"
                    onClick={() => {
                      const raw =
                        layoutDrawerTab === "spec"
                          ? layoutMdById[activeLayoutDrawer.id] ?? ""
                          : layoutDrawerTab === "tsx"
                            ? layoutTsxById[activeLayoutDrawer.id] ?? ""
                            : layoutCssById[activeLayoutDrawer.id] ?? "";
                      onCopy(raw, `Copied ${layoutDrawerTab.toUpperCase()} for ${activeLayoutDrawer.id}`);
                    }}
                  >
                    <Copy size={12} />
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    className="btn-fui"
                    onClick={() => {
                      const id = activeLayoutDrawer.id;
                      setActiveLayoutDrawer(null);
                      onOpenNodeInLab(id);
                    }}
                  >
                    <span>Open in Lab</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              {layoutDrawerTab === "spec" && activeLayoutDoc ? (
                <div className="spec-doc">
                  {activeLayoutDoc.summary && <p className="spec-summary">{activeLayoutDoc.summary}</p>}
                  {activeLayoutDoc.sections.map((sec) => (
                    <div key={sec.heading} className="spec-section">
                      <h3 className="spec-section-title">{sec.heading}</h3>
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} className="spec-paragraph">{p}</p>
                      ))}
                      {sec.bullets.length > 0 && (
                        <ul className="spec-list">
                          {sec.bullets.map((b, idx) => (
                            <li key={idx}>
                              {b.label && <strong>{b.label}: </strong>}
                              <span>{b.text}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="code-block">
                  <code>
                    {layoutDrawerTab === "tsx"
                      ? layoutTsxById[activeLayoutDrawer.id] ?? ""
                      : layoutCssById[activeLayoutDrawer.id] ?? ""}
                  </code>
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
