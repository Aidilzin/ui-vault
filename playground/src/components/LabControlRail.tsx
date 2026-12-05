import { useMemo, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import {
  ChevronDown,
  ChevronRight,
  Dices,
  Filter,
  Flame,
  GripVertical,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  formatNodeLabel,
  nodeById,
  vaultRelations,
  type VaultNode,
} from "../lib/vault-data";
import type { LabState } from "../lib/lab-helpers";
import {
  canAcceptInSocket,
  getDraggableMeta,
  SOCKET_LABELS,
  type SandboxRecipe,
  type SocketKind,
  type VaultDraggableMeta,
} from "../lib/lab-slots";
import { evaluateDrop, getRecipeEquippedIds } from "../lib/compatibility-engine";
import type { FocusedSocketTarget } from "./SocketComposer";

export interface LabControlRailProps {
  labState: LabState;
  recipe: SandboxRecipe;
  selectedPresetId: string;
  focusedSocketTarget: FocusedSocketTarget | null;
  onClearFocusedSocket: () => void;
  onAssignFocusedSocket: (itemId: string) => void;
  onUpdateLabState: (updater: (prev: LabState) => LabState) => void;
  onApplyHybrid: (hybridId: string) => void;
  onRandomCompatible: () => void;
  onChaosMix: () => void;
  onClearLayers: () => void;
  onEquipItem: (itemId: string) => void;
}

type PaletteGroupId = "globals" | "blocks" | "sockets";

interface PaletteSectionSpec {
  id: string;
  group: PaletteGroupId;
  title: string;
  socket: SocketKind;
}

const PALETTE_SECTIONS: PaletteSectionSpec[] = [
  // Stage & Globals
  { id: "theme", group: "globals", title: "Base Styles", socket: "theme" },
  { id: "layout", group: "globals", title: "Layouts", socket: "layout" },
  { id: "backdrop", group: "globals", title: "Shader Backdrops", socket: "backdrop" },
  { id: "texture", group: "globals", title: "Surface Textures", socket: "texture" },
  { id: "typography", group: "globals", title: "Typography", socket: "typography" },
  { id: "cursor", group: "globals", title: "Global Cursor", socket: "cursor" },
  { id: "audio", group: "globals", title: "Global Audio", socket: "audio" },
  // Structural Blocks
  { id: "block", group: "blocks", title: "Patterns, Telemetry & Widgets", socket: "block" },
  // Element Sockets
  { id: "text-fx", group: "sockets", title: "Text FX", socket: "text-fx" },
  { id: "surface-fx", group: "sockets", title: "Surface & Optics", socket: "surface-fx" },
  { id: "border-fx", group: "sockets", title: "Border & Reticle", socket: "border-fx" },
  { id: "micro-fx", group: "sockets", title: "Micro-Feedback & CTAs", socket: "micro-fx" },
  { id: "motif", group: "sockets", title: "Motifs & Loaders", socket: "motif" },
];

const GROUP_TABS: Array<{ id: PaletteGroupId | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "globals", label: "Globals" },
  { id: "blocks", label: "Blocks" },
  { id: "sockets", label: "Sockets" },
];

function DraggablePaletteChip({
  node,
  meta,
  equipped,
  compatStatus,
  compatReason,
  onClick,
}: {
  node: VaultNode;
  meta: VaultDraggableMeta;
  equipped: boolean;
  compatStatus: "synergy" | "compatible" | "clash";
  compatReason: string;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${node.id}`,
    data: {
      itemId: node.id,
      meta,
    },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className="lab-palette-chip"
      data-active={equipped}
      data-compat={compatStatus}
      data-dragging={isDragging}
      onClick={onClick}
      title={`${formatNodeLabel(node.id)} (${SOCKET_LABELS[meta.provides]}) — ${compatReason}`}
      {...listeners}
      {...attributes}
    >
      <span className="lab-palette-chip-left">
        <GripVertical size={10} className="lab-palette-grip" aria-hidden="true" />
        <span className="lab-palette-chip-name">{formatNodeLabel(node.id)}</span>
      </span>
      <span className="lab-palette-chip-badges">
        {meta.perfWeight === 3 && (
          <span className="lab-perf-pill" title="Heavy GPU / Shader">
            GPU
          </span>
        )}
        {compatStatus === "synergy" && (
          <span className="badge badge-emerald rel-status-tag">SYN</span>
        )}
        {compatStatus === "clash" && (
          <span className="badge badge-crimson rel-status-tag">CLASH</span>
        )}
      </span>
    </button>
  );
}

export function LabControlRail({
  labState,
  recipe,
  selectedPresetId,
  focusedSocketTarget,
  onClearFocusedSocket,
  onAssignFocusedSocket,
  onUpdateLabState,
  onApplyHybrid,
  onRandomCompatible,
  onChaosMix,
  onClearLayers,
  onEquipItem,
}: LabControlRailProps) {
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<PaletteGroupId | "all">("all");
  const [compatibleOnly, setCompatibleOnly] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    theme: true,
    backdrop: true,
    "text-fx": true,
    "surface-fx": true,
    "border-fx": true,
  });

  const equippedSet = useMemo(() => getRecipeEquippedIds(recipe), [recipe]);

  const sectionsWithItems = useMemo(() => {
    const q = search.trim().toLowerCase();

    return PALETTE_SECTIONS.filter((sec) => {
      if (focusedSocketTarget) {
        return sec.socket === focusedSocketTarget.socket;
      }
      if (groupFilter !== "all" && sec.group !== groupFilter) return false;
      return true;
    }).map((sec) => {
      const items = vaultRelations.nodes
        .map((node) => {
          const meta = getDraggableMeta(node.id);
          if (!meta || meta.provides !== sec.socket) return null;
          if (
            focusedSocketTarget &&
            !canAcceptInSocket(
              meta,
              focusedSocketTarget.socket,
              focusedSocketTarget.allowControlSwap
            )
          ) {
            return null;
          }
          if (q) {
            const hay = `${node.id} ${node.kind} ${formatNodeLabel(node.id)} ${
              "mechanic" in node ? node.mechanic : ""
            } ${"cluster" in node ? node.cluster : ""}`.toLowerCase();
            if (!hay.includes(q)) return null;
          }

          const target = focusedSocketTarget
            ? {
                scope: "element" as const,
                elementId: focusedSocketTarget.elementId,
                socket: focusedSocketTarget.socket,
                allowControlSwap: focusedSocketTarget.allowControlSwap,
              }
            : sec.group === "globals"
              ? { scope: "global" as const, socket: sec.socket }
              : { scope: "region" as const, region: "freeform" as const };

          const evalRes = evaluateDrop(recipe, target, node.id);
          if (compatibleOnly && evalRes.status === "clash") return null;

          return {
            node,
            meta,
            equipped: equippedSet.has(node.id),
            evalRes,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .sort((a, b) => {
          const rank = (s: "synergy" | "compatible" | "clash") =>
            s === "synergy" ? 0 : s === "compatible" ? 1 : 2;
          return (
            rank(a.evalRes.status) - rank(b.evalRes.status) ||
            a.node.id.localeCompare(b.node.id)
          );
        });

      return { section: sec, items };
    }).filter(({ items }) => !q || items.length > 0);
  }, [search, groupFilter, compatibleOnly, focusedSocketTarget, recipe, equippedSet]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="lab-rail" aria-label="Draggable Sandbox Palette">
      {/* Quick Presets & Actions */}
      <div className="lab-rail-section">
        <div className="lab-rail-section-head">
          <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
            Sandbox Palette
          </span>
          <span className="fui-mono-label">Drag or Click</span>
        </div>

        <select
          className="lab-preset-select"
          value={selectedPresetId}
          onChange={(e) => onApplyHybrid(e.target.value)}
          aria-label="Load hybrid recipe preset"
        >
          <option value="">Load Hybrid Recipe...</option>
          {vaultRelations.hybrids.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name} ({h.baseStyle})
            </option>
          ))}
        </select>

        <div className="lab-preset-actions">
          <button
            type="button"
            className="btn-fui btn-fui-primary"
            style={{ flex: 1, fontSize: 10, padding: "0 8px" }}
            onClick={onRandomCompatible}
          >
            <Dices size={12} />
            <span>Random</span>
          </button>
          <button
            type="button"
            className="btn-fui lab-btn-chaos"
            style={{ fontSize: 10, padding: "0 8px" }}
            onClick={onChaosMix}
          >
            <Flame size={12} />
            <span>Chaos</span>
          </button>
          <button
            type="button"
            className="btn-fui"
            style={{ fontSize: 10, padding: "0 7px" }}
            onClick={onClearLayers}
            title="Clear all active layers, sockets, and freeform blocks"
            aria-label="Clear active layers"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Focused Click-to-Socket Banner */}
      {focusedSocketTarget && (
        <div className="lab-socket-focus-banner">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
            <span className="fui-mono-label" style={{ color: "#34d399" }}>
              <Sparkles size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
              CLICK TO EQUIP → {SOCKET_LABELS[focusedSocketTarget.socket].toUpperCase()}
            </span>
            <button
              type="button"
              className="lab-chip-remove"
              onClick={onClearFocusedSocket}
              aria-label="Cancel socket filter"
            >
              <X size={11} />
            </button>
          </div>
          <span style={{ fontSize: 10.5, color: "var(--fui-ink-muted)" }}>
            Target: <code>{focusedSocketTarget.elementId}</code>
          </span>
        </div>
      )}

      {/* Unified Search + Role Tabs + Compatible Only */}
      <div className="lab-rail-section">
        <div className="rel-pane-search-wrap" style={{ width: "100%" }}>
          <Search size={11} className="rel-pane-search-icon" />
          <input
            type="text"
            className="rel-pane-search"
            style={{ width: "100%" }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${vaultRelations.nodes.length} vault primitives...`}
            aria-label="Search sandbox palette"
          />
          {search && (
            <button
              type="button"
              className="rel-pane-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear palette search"
            >
              <X size={10} />
            </button>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
          <div className="rel-chip-strip">
            {GROUP_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="pill-btn rel-mini-pill"
                data-active={!focusedSocketTarget && groupFilter === tab.id}
                onClick={() => {
                  onClearFocusedSocket();
                  setGroupFilter(tab.id);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="pill-btn rel-mini-pill"
            data-active={compatibleOnly}
            onClick={() => setCompatibleOnly((v) => !v)}
            title="Hide items that clash with the current Sandbox recipe"
          >
            <Filter size={9} style={{ marginRight: 3, verticalAlign: "-1px" }} />
            Compatible
          </button>
        </div>

        {/* Texture Opacity slider when a texture is active */}
        {labState.textureId && (
          <label className="lab-texture-opacity-bar">
            <span className="fui-mono-label">TEX OPACITY</span>
            <input
              type="range"
              min={0.04}
              max={0.45}
              step={0.01}
              value={labState.textureOpacity}
              onChange={(e) => {
                const val = Number(e.target.value);
                onUpdateLabState((prev) => ({ ...prev, textureOpacity: val }));
              }}
              aria-label="Surface texture opacity"
            />
            <span className="fui-mono-label" style={{ minWidth: 28, textAlign: "right" }}>
              {Math.round(labState.textureOpacity * 100)}%
            </span>
          </label>
        )}
      </div>

      {/* Role-Grouped Draggable Accordion Sections */}
      <div className="lab-palette-scroll">
        {sectionsWithItems.map(({ section, items }) => {
          const isOpen =
            Boolean(focusedSocketTarget) ||
            Boolean(search.trim()) ||
            Boolean(openSections[section.id]);

          return (
            <div key={section.id} className="lab-rail-section" style={{ padding: "8px 10px" }}>
              <button
                type="button"
                className="lab-collapse-toggle"
                onClick={() => toggleSection(section.id)}
                aria-expanded={isOpen}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  <span className="fui-mono-label" style={{ color: "var(--fui-ink)" }}>
                    {section.title}
                  </span>
                </span>
                <span className="badge" style={{ fontSize: 9 }}>
                  {items.length}
                </span>
              </button>

              {isOpen && (
                <div className="lab-palette-list">
                  {items.length === 0 ? (
                    <span className="fui-mono-label" style={{ padding: "4px 6px", opacity: 0.6 }}>
                      No matching items
                    </span>
                  ) : (
                    items.map(({ node, meta, equipped, evalRes }) => (
                      <DraggablePaletteChip
                        key={node.id}
                        node={node}
                        meta={meta}
                        equipped={equipped}
                        compatStatus={evalRes.status}
                        compatReason={evalRes.reason}
                        onClick={() => {
                          if (focusedSocketTarget) {
                            onAssignFocusedSocket(node.id);
                          } else {
                            onEquipItem(node.id);
                          }
                        }}
                      />
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Global Theme Footer Summary */}
      <div className="lab-rail-footer">
        <span className="fui-mono-label">STYLE:</span>
        <span className="badge badge-cyan" style={{ fontSize: 9 }}>
          {nodeById.get(labState.styleId)?.id ?? labState.styleId}
        </span>
      </div>
    </aside>
  );
}
