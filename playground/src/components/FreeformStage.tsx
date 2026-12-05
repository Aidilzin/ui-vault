import { type ReactNode } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ResolvedStyleTheme } from "../lib/style-theme";
import {
  getDraggableMeta,
  SOCKET_LABELS,
  type PlacedElement,
  type SocketKind,
} from "../lib/lab-slots";
import { formatNodeLabel, nodeById } from "../lib/vault-data";
import {
  renderPatternSandbox,
  renderTelemetryWidget,
} from "./foundations/registry";
import { LabBackdropLayer } from "./LabBackdropLayer";
import { renderKineticText, renderWorkspaceWidget } from "./DummySiteSlots";
import {
  renderCtaControlSwap,
  SocketComposer,
  useSandboxContext,
} from "./SocketComposer";

export interface FreeformPreset {
  id: string;
  label: string;
  description: string;
  elements: PlacedElement[];
}

export const FREEFORM_STARTER_PRESETS: FreeformPreset[] = [
  {
    id: "hero-kinetic",
    label: "Hero Card + Kinetic Headline",
    description: "Headline with scramble text + spotlight card",
    elements: [
      {
        instanceId: "ff-headline-1",
        itemId: "sandbox-headline",
        label: "Kinetic Headline",
        hostKind: "headline",
        sockets: { "text-fx": "scramble-text" },
      },
      {
        instanceId: "ff-card-1",
        itemId: "sandbox-card",
        label: "Feature Card",
        hostKind: "card",
        sockets: { "border-fx": "border-spotlight", motif: "hud-corner-brackets" },
      },
    ],
  },
  {
    id: "cta-stack",
    label: "Interactive CTA Stack",
    description: "Magnetic CTA + tactile confirm control + audio",
    elements: [
      {
        instanceId: "ff-cta-1",
        itemId: "sandbox-cta",
        label: "Primary CTA",
        hostKind: "cta",
        sockets: {
          "surface-fx": "magnetic-button",
          "micro-fx": "click-spark",
          audio: "ceramic-soft-tap",
        },
      },
      {
        instanceId: "ff-cta-2",
        itemId: "sandbox-cta",
        label: "Confirm Control",
        hostKind: "cta",
        sockets: {
          "micro-fx": "hold-to-confirm",
          audio: "harmonic-confirm-chime",
        },
      },
    ],
  },
  {
    id: "ai-panel",
    label: "AI Agent Panel",
    description: "Reasoning trace + streaming tokens + inline sparkline",
    elements: [
      {
        instanceId: "ff-ai-1",
        itemId: "reasoning-trace",
        label: "Reasoning Trace",
        hostKind: "vault",
        sockets: { "border-fx": "border-beam" },
      },
      {
        instanceId: "ff-tel-1",
        itemId: "inline-sparkline",
        label: "Inline Sparkline",
        hostKind: "vault",
        sockets: { motif: "status-beacon-pill" },
      },
    ],
  },
];

export interface FreeformStageProps {
  theme: ResolvedStyleTheme;
  elements: PlacedElement[];
  backdropId: string | null;
  backdropOpacity: number;
  telemetrySeed: number;
  epoch: number;
  reducedMotion: boolean;
  onAddBlankHost: (hostKind: "headline" | "card" | "cta") => void;
  onLoadPreset: (preset: FreeformPreset) => void;
  onMoveElement: (instanceId: string, dir: -1 | 1) => void;
  onRemoveElement: (instanceId: string) => void;
  onClearStage: () => void;
}

const FREEFORM_ACCEPTS: SocketKind[] = [
  "block",
  "text-fx",
  "surface-fx",
  "border-fx",
  "micro-fx",
  "motif",
];

export function FreeformStage({
  theme,
  elements,
  backdropId,
  backdropOpacity,
  telemetrySeed,
  epoch,
  reducedMotion,
  onAddBlankHost,
  onLoadPreset,
  onMoveElement,
  onRemoveElement,
  onClearStage,
}: FreeformStageProps) {
  const sandbox = useSandboxContext();
  const editMode = sandbox?.editMode ?? true;

  const { setNodeRef, isOver } = useDroppable({
    id: "region:freeform",
    disabled: !editMode,
    data: {
      scope: "region",
      region: "freeform",
      accepts: FREEFORM_ACCEPTS,
    },
  });

  const renderElementCore = (
    el: PlacedElement,
    textFxId: string | null,
    controlSwapId: string | null
  ): ReactNode => {
    if (el.hostKind === "headline") {
      const text = el.label ?? "Composable Kinetic Headline";
      return (
        <div
          style={{
            padding: "18px 20px",
            borderRadius: theme.radius,
            border: `${theme.borderWidth} solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          <div
            style={{
              fontFamily: theme.fontMono,
              fontSize: 9.5,
              color: theme.accentTextSurface,
              letterSpacing: "0.08em",
              marginBottom: 6,
            }}
          >
            HEADLINE HOST // {theme.styleId.toUpperCase()}
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: theme.fontHeading,
              fontSize: 28,
              lineHeight: 1.15,
              color: theme.ink,
            }}
          >
            {renderKineticText(textFxId, text, theme, epoch)}
          </h2>
        </div>
      );
    }

    if (el.hostKind === "cta") {
      const swapped = controlSwapId
        ? renderCtaControlSwap(controlSwapId, theme, el.label ?? "Launch Action")
        : null;
      return (
        <div
          style={{
            padding: "16px 20px",
            borderRadius: theme.radius,
            border: `${theme.borderWidth} solid ${theme.border}`,
            background: theme.surface,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: theme.fontMono,
                fontSize: 9.5,
                color: theme.accentTextSurface,
                letterSpacing: "0.08em",
              }}
            >
              CTA CONTROL HOST
            </div>
            <div style={{ fontSize: 12, color: theme.surfaceMuted, marginTop: 2 }}>
              Drop micro-feedback, magnetic pull, or audio sockets onto this button.
            </div>
          </div>
          {swapped ?? (
            <button
              type="button"
              style={{
                appearance: "none",
                cursor: "pointer",
                padding: "9px 16px",
                borderRadius: theme.radius,
                border: `${theme.borderWidth} solid ${theme.borderStrong}`,
                background: theme.accent,
                color: theme.accentInk,
                fontFamily: theme.fontMono,
                fontSize: 12,
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>{el.label ?? "Launch Action"}</span>
              <ArrowRight size={13} />
            </button>
          )}
        </div>
      );
    }

    if (el.hostKind === "card") {
      return (
        <article
          style={{
            padding: "18px 20px",
            borderRadius: theme.radius,
            border: `${theme.borderWidth} solid ${theme.borderStrong}`,
            background: theme.surface,
            color: theme.surfaceInk,
            boxShadow: theme.profile === "swiss" ? "none" : theme.shadow,
            backdropFilter: theme.blur ? `blur(${theme.blur})` : undefined,
          }}
        >
          <div
            style={{
              fontFamily: theme.fontMono,
              fontSize: 10,
              color: theme.accentTextSurface,
              letterSpacing: "0.08em",
              marginBottom: 6,
            }}
          >
            CARD HOST // {theme.profile.toUpperCase()}
          </div>
          <h3
            style={{
              margin: "0 0 6px",
              fontFamily: theme.fontHeading,
              fontSize: 18,
              color: theme.surfaceInk,
            }}
          >
            {renderKineticText(textFxId, el.label ?? "Composable Surface Card", theme, epoch)}
          </h3>
          <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: theme.surfaceMuted }}>
            Attach surface optics, border beams, click sparks, motifs, or micro-audio to test
            isolated multi-layer combinations without full-page clutter.
          </p>
        </article>
      );
    }

    // Real Vault item (pattern, telemetry, or animation block)
    const node = nodeById.get(el.itemId);
    if (node?.kind === "pattern") {
      return (
        <div
          style={{
            padding: 14,
            borderRadius: theme.radius,
            border: `${theme.borderWidth} solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          {renderPatternSandbox(node.id)}
        </div>
      );
    }
    if (node?.kind === "telemetry") {
      return (
        <div
          style={{
            padding: 14,
            borderRadius: theme.radius,
            border: `${theme.borderWidth} solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          {renderTelemetryWidget(node.id, { seed: telemetrySeed, reducedMotion })}
        </div>
      );
    }

    return (
      <div
        style={{
          padding: 14,
          borderRadius: theme.radius,
          border: `${theme.borderWidth} solid ${theme.border}`,
          background: theme.surface,
        }}
      >
        {renderWorkspaceWidget(el.itemId, theme, epoch)}
      </div>
    );
  };

  return (
    <div className="freeform-stage-root" ref={setNodeRef} data-over={isOver}>
      {/* Active Shader Backdrop behind Freeform Stage */}
      {backdropId && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          <LabBackdropLayer
            animationId={backdropId}
            theme={theme}
            opacity={backdropOpacity}
            motionEpoch={epoch}
            reducedMotion={reducedMotion}
          />
        </div>
      )}

      <div className="freeform-stage-inner">
        {/* Freeform Stage Action Bar (only shown in Edit Mode or when empty) */}
        {(editMode || elements.length === 0) && (
          <div className="freeform-toolbar">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <span
                style={{
                  fontFamily: theme.fontMono,
                  fontSize: 10,
                  fontWeight: 700,
                  color: theme.accentTextSurface,
                  letterSpacing: "0.08em",
                }}
              >
                FREEFORM STAGE
              </span>
              <button
                type="button"
                className="pill-btn rel-mini-pill"
                onClick={() => onAddBlankHost("headline")}
              >
                <Plus size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                Headline
              </button>
              <button
                type="button"
                className="pill-btn rel-mini-pill"
                onClick={() => onAddBlankHost("card")}
              >
                <Plus size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                Card
              </button>
              <button
                type="button"
                className="pill-btn rel-mini-pill"
                onClick={() => onAddBlankHost("cta")}
              >
                <Plus size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                CTA
              </button>
            </div>

            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              {FREEFORM_STARTER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="pill-btn rel-mini-pill"
                  onClick={() => onLoadPreset(preset)}
                  title={preset.description}
                >
                  <Sparkles size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                  {preset.label}
                </button>
              ))}
              {elements.length > 0 && (
                <button
                  type="button"
                  className="pill-btn rel-mini-pill"
                  onClick={onClearStage}
                  title="Clear all blocks from Freeform Stage"
                >
                  <Trash2 size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                  Clear Stage
                </button>
              )}
            </div>
          </div>
        )}

        {/* Placed Blocks */}
        {elements.length === 0 ? (
          <div
            className="freeform-empty-dropzone"
            data-over={isOver}
            style={{
              borderColor: isOver ? theme.accent : theme.borderStrong,
              background: theme.surface,
              color: theme.surfaceInk,
              borderRadius: theme.radius,
            }}
          >
            <Layers size={24} color={theme.accentTextSurface} />
            <div style={{ fontFamily: theme.fontHeading, fontSize: 16, fontWeight: 700 }}>
              Drop any Block, Pattern, or Element FX here
            </div>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: theme.surfaceMuted,
                maxWidth: 420,
                textAlign: "center",
              }}
            >
              Dropping a Text FX, Surface FX, Border FX, or Micro-FX directly onto the canvas
              automatically spawns a matching Headline, Card, or CTA host with that effect socketed.
            </p>
          </div>
        ) : (
          <div className="freeform-blocks-grid">
            {elements.map((el, idx) => {
              const accepts: SocketKind[] =
                el.hostKind === "headline"
                  ? ["text-fx", "surface-fx", "audio", "motif"]
                  : el.hostKind === "cta"
                    ? ["micro-fx", "surface-fx", "border-fx", "audio", "motif"]
                    : ["text-fx", "surface-fx", "border-fx", "micro-fx", "audio", "motif"];

              const meta = getDraggableMeta(el.itemId);
              const displayLabel =
                el.label ??
                (nodeById.has(el.itemId) ? formatNodeLabel(el.itemId) : el.itemId);

              return (
                <div key={el.instanceId} className="freeform-block-item">
                  {editMode && (
                    <div className="freeform-block-controls">
                      <span className="fui-mono-label" style={{ fontSize: 9.5 }}>
                        {displayLabel}
                        {meta ? ` · ${SOCKET_LABELS[meta.provides]}` : ""}
                      </span>
                      <div style={{ display: "inline-flex", gap: 3 }}>
                        <button
                          type="button"
                          className="lab-chip-remove"
                          disabled={idx === 0}
                          onClick={() => onMoveElement(el.instanceId, -1)}
                          aria-label={`Move ${displayLabel} up`}
                          title="Move up"
                        >
                          <ArrowUp size={10} />
                        </button>
                        <button
                          type="button"
                          className="lab-chip-remove"
                          disabled={idx === elements.length - 1}
                          onClick={() => onMoveElement(el.instanceId, 1)}
                          aria-label={`Move ${displayLabel} down`}
                          title="Move down"
                        >
                          <ArrowDown size={10} />
                        </button>
                        <button
                          type="button"
                          className="lab-chip-remove"
                          onClick={() => onRemoveElement(el.instanceId)}
                          aria-label={`Remove ${displayLabel}`}
                          title="Remove block"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    </div>
                  )}

                  <SocketComposer
                    elementId={el.instanceId}
                    label={displayLabel}
                    hostItemId={nodeById.has(el.itemId) ? el.itemId : undefined}
                    accepts={accepts}
                    allowControlSwap={el.hostKind === "cta"}
                    sockets={el.sockets}
                  >
                    {({ textFxId, controlSwapId }) =>
                      renderElementCore(el, textFxId, controlSwapId)
                    }
                  </SocketComposer>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
