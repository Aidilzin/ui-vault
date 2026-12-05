import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Copy, FileText, Terminal, X } from "lucide-react";
import {
  TIER_LIST,
  formatNodeLabel,
  getShadcnAddCommand,
  typographyCssById,
  typographyNodes,
  typographyRawById,
  type TierId,
  type TypographyNode,
} from "../../lib/vault-data";
import { loadGoogleFonts } from "../../lib/font-loader";
import { parseStyleMarkdown } from "../../lib/markdown";

export interface TypographyPanelProps {
  searchQuery: string;
  tierFilter: TierId | "all";
  onTierFilterChange: (tier: TierId | "all") => void;
  reducedMotion: boolean;
  onCopy: (text: string, label: string) => void;
  onJumpToNode: (nodeId: string) => void;
  onOpenNodeInLab: (nodeId: string) => void;
}

export function TypographyPanel({
  searchQuery,
  tierFilter,
  onTierFilterChange: setTierFilter,
  reducedMotion,
  onCopy,
  onJumpToNode,
  onOpenNodeInLab,
}: TypographyPanelProps) {
  const [specimenText, setSpecimenText] = useState(
    "Precision craft meets expressive hierarchy."
  );
  const [tickCounter, setTickCounter] = useState(1428);
  const [activeTypeDrawer, setActiveTypeDrawer] = useState<TypographyNode | null>(null);
  const [typeDrawerTab, setTypeDrawerTab] = useState<"spec" | "css">("spec");
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    if (!activeTypeDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveTypeDrawer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTypeDrawer]);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setTickCounter((n) => (n >= 9999 ? 1024 : n + 7));
    }, 900);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      typographyNodes.forEach((t) => loadGoogleFonts(t.googleFontsUrl));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const url = (entry.target as HTMLElement).dataset.fontUrl;
            if (url) loadGoogleFonts(url);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "240px" }
    );

    cardRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [tierFilter, searchQuery]);

  const filteredTypography = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return typographyNodes.filter((typo) => {
      if (tierFilter !== "all" && typo.tier !== tierFilter) return false;
      if (!q) return true;
      return [typo.id, typo.name, typo.tier, typo.voice, ...typo.fonts, ...typo.pairsWith]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, tierFilter]);

  const activeTypeDoc = useMemo(() => {
    if (!activeTypeDrawer) return null;
    return parseStyleMarkdown(typographyRawById[activeTypeDrawer.id] ?? "");
  }, [activeTypeDrawer]);

  return (
    <>
        <div className="filter-row fnd-specimen-bar">
          <div className="fnd-specimen-input-wrap">
            <span className="filter-label" style={{ marginRight: 0 }}>Specimen</span>
            <input
              type="text"
              className="fnd-specimen-input"
              value={specimenText}
              onChange={(e) => setSpecimenText(e.target.value)}
              placeholder="Type a custom headline to preview live across all 9 systems..."
              aria-label="Custom typography specimen headline"
            />
          </div>

          <div className="filter-group">
            <div className="fnd-tabular-pill" title="Live tabular-nums alignment preview">
              <span className="fui-mono-label">TABULAR</span>
              <span className="fnd-tabular-val">
                {(tickCounter / 100).toFixed(2)}ms · {tickCounter.toLocaleString()}
              </span>
            </div>

            <span className="filter-label" style={{ marginLeft: 4 }}>Tier</span>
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
        </div>
      {filteredTypography.length === 0 ? (
          <div className="empty-state">No typography systems match "{searchQuery}".</div>
        ) : (
          <div className="fnd-type-grid">
            {filteredTypography.map((typo) => {
              const displayLine = specimenText.trim() || "Precision craft meets hierarchy.";
              return (
                <article
                  key={typo.id}
                  ref={(el) => {
                    if (el) cardRefs.current.set(typo.id, el);
                    else cardRefs.current.delete(typo.id);
                  }}
                  data-font-url={typo.googleFontsUrl}
                  data-typography-id={typo.id}
                  className="fui-card fnd-card"
                  onMouseEnter={() => loadGoogleFonts(typo.googleFontsUrl)}
                >
                  <div className={`fnd-type-stage type-${typo.id}`}>
                    <div className="fnd-type-ladder-eyebrow">
                      <span
                        style={{
                          fontFamily: "var(--type-mono)",
                          fontSize: "var(--text-micro)",
                          letterSpacing: "var(--tracking-label)",
                          textTransform: "uppercase",
                          color: "var(--fui-signal-active)",
                        }}
                      >
                        {typo.id} // 01 SPECIMEN
                      </span>
                      <span
                        className="type-tabular"
                        style={{
                          fontFamily: "var(--type-mono)",
                          fontSize: "var(--text-micro)",
                          color: "var(--fui-ink-muted)",
                        }}
                      >
                        {(tickCounter / 100).toFixed(2)}ms
                      </span>
                    </div>

                    <div
                      className="type-display fnd-type-hero-sample"
                      style={{
                        fontFamily: "var(--type-display)",
                        fontWeight: "var(--display-weight)",
                        letterSpacing: "var(--tracking-display)",
                        lineHeight: "var(--leading-display)",
                        textTransform: "var(--display-transform)" as CSSProperties["textTransform"],
                      }}
                    >
                      {displayLine}
                    </div>

                    <div
                      className="fnd-type-h2-sample"
                      style={{
                        fontFamily: "var(--type-display)",
                        fontWeight: "var(--display-weight)",
                        letterSpacing: "var(--tracking-display)",
                        lineHeight: 1.15,
                      }}
                    >
                      Fluid modular hierarchy across viewports
                    </div>

                    <p
                      className="fnd-type-body-sample"
                      style={{
                        fontFamily: "var(--type-body)",
                        lineHeight: "var(--leading-body)",
                      }}
                    >
                      Scoped CSS custom properties drive display, body, and monospace rhythm with zero global leakage.
                    </p>
                  </div>

                  <div className="fnd-card-body">
                    <div className="fnd-card-head">
                      <div>
                        <h2 className="fnd-card-title">{typo.name}</h2>
                        <div className="fui-mono-label">{typo.fonts.join(" + ")}</div>
                      </div>
                      <span
                        className={`badge ${
                          typo.tier === "production"
                            ? "badge-emerald"
                            : typo.tier === "viral"
                              ? "badge-cyan"
                              : "badge-amber"
                        }`}
                      >
                        {typo.tier}
                      </span>
                    </div>

                    <div className="fnd-chip-row">
                      {typo.pairsWith.slice(0, 4).map((targetId) => (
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
                          loadGoogleFonts(typo.googleFontsUrl);
                          setTypeDrawerTab("spec");
                          setActiveTypeDrawer(typo);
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
                            getShadcnAddCommand(typo.registryItem),
                            `Copied ${typo.registryItem} install`
                          )
                        }
                      >
                        <Terminal size={12} />
                        <span>shadcn Add</span>
                      </button>
                      <button
                        type="button"
                        className="btn-fui btn-fui-primary"
                        onClick={() => onOpenNodeInLab(typo.id)}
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
      {activeTypeDrawer && (
        <div
          className="drawer-backdrop"
          onClick={() => setActiveTypeDrawer(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeTypeDrawer.name} Specification`}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title">{activeTypeDrawer.name}</h2>
                <div className="fui-mono-label">
                  {activeTypeDrawer.fonts.join(" + ")} · {activeTypeDrawer.registryItem}
                </div>
              </div>
              <button
                type="button"
                className="btn-fui"
                onClick={() => setActiveTypeDrawer(null)}
                aria-label="Close typography drawer"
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
                    data-active={typeDrawerTab === "spec"}
                    onClick={() => setTypeDrawerTab("spec")}
                  >
                    TYPOGRAPHY.md
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    data-active={typeDrawerTab === "css"}
                    onClick={() => setTypeDrawerTab("css")}
                  >
                    typography.css
                  </button>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn-fui btn-fui-primary"
                    onClick={() =>
                      onCopy(
                        typeDrawerTab === "spec"
                          ? typographyRawById[activeTypeDrawer.id] ?? ""
                          : typographyCssById[activeTypeDrawer.id] ?? "",
                        `Copied ${typeDrawerTab === "spec" ? "TYPOGRAPHY.md" : "typography.css"}`
                      )
                    }
                  >
                    <Copy size={12} />
                    <span>Copy {typeDrawerTab === "spec" ? "Spec" : "CSS"}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-fui"
                    onClick={() => {
                      const id = activeTypeDrawer.id;
                      setActiveTypeDrawer(null);
                      onOpenNodeInLab(id);
                    }}
                  >
                    <span>Open in Lab</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
              {typeDrawerTab === "spec" && activeTypeDoc ? (
                <div className="spec-doc">
                  {activeTypeDoc.summary && <p className="spec-summary">{activeTypeDoc.summary}</p>}
                  {activeTypeDoc.sections.map((sec) => (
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
                  <div className="spec-section">
                    <h3 className="spec-section-title">Compatible Pairings</h3>
                    <div className="fnd-chip-row">
                      {activeTypeDrawer.pairsWith.map((id) => (
                        <button
                          key={id}
                          type="button"
                          className="rel-chip rel-chip-pair"
                          onClick={() => {
                            setActiveTypeDrawer(null);
                            onJumpToNode(id);
                          }}
                        >
                          {formatNodeLabel(id)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <pre className="code-block">
                  <code>{typographyCssById[activeTypeDrawer.id] ?? ""}</code>
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
