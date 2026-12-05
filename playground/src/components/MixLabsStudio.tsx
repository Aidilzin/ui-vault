import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  Eye,
  GitFork,
  Layers,
  Maximize2,
  Minimize2,
  Monitor,
  Pencil,
  Play,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Tablet,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  formatNodeLabel,
  nodeById,
  textureNodes,
  typographyNodes,
  vaultRelations,
  type TypographyNode,
} from "../lib/vault-data";
import { resolveStyleTheme } from "../lib/style-theme";
import { loadGoogleFonts } from "../lib/font-loader";
import {
  MAX_LAB_ANIMATIONS,
  MAX_LAB_MOTIFS,
  MAX_LAB_PATTERNS,
  MAX_LAB_TELEMETRY,
  evaluateLabMix,
  pickChaosMix,
  pickRandomCompatibleMix,
  resolveHybridToLabMix,
  savePersistedSandboxExtras,
  toSandboxRecipe,
  type LabState,
  type LabTemplateId,
  type LabViewportMode,
} from "../lib/lab-helpers";
import { triggerVaultAudioById } from "./foundations/registry";
import {
  canAcceptInSocket,
  getDraggableMeta,
  getSlotBadgeLabel,
  resolveLabSlots,
  SOCKET_LABELS,
  type PlacedElement,
  type SocketKind,
  type VaultDraggableMeta,
} from "../lib/lab-slots";
import {
  auditRecipe,
  evaluateDrop,
  type ClashDiagnostic,
} from "../lib/compatibility-engine";
import { DummySitePreview } from "./DummySitePreview";
import { VariationChip } from "./lab-fx";
import { newSeed } from "../lib/lab-random";
import { LabControlRail } from "./LabControlRail";
import { LabExportDock } from "./LabExportDock";
import { RelationMapDrawer } from "./RelationMapDrawer";
import {
  SandboxProvider,
  type ActiveDragPayload,
  type DebouncedHoverTarget,
  type FocusedSocketTarget,
} from "./SocketComposer";
import type { FreeformPreset } from "./FreeformStage";

export interface MixLabsStudioProps {
  labState: LabState;
  onUpdateLabState: (updater: (prev: LabState) => LabState) => void;
  motionEpoch: number;
  reducedMotion: boolean;
  onCopy: (text: string, label: string) => void;
  initialRelationMapOpen?: boolean;
  initialRelationFocusId?: string | null;
}

const TEMPLATE_OPTIONS: Array<{ id: LabTemplateId; label: string }> = [
  { id: "landing", label: "SaaS Landing" },
  { id: "workbench", label: "AI Workbench" },
  { id: "editorial", label: "Editorial" },
  { id: "studio", label: "Studio" },
];

function createFreeformElement(
  itemId: string,
  hostKind: NonNullable<PlacedElement["hostKind"]>,
  label: string,
  sockets: Partial<Record<SocketKind, string>> = {}
): PlacedElement {
  return {
    instanceId: `ff-${itemId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    itemId,
    label,
    hostKind,
    sockets,
  };
}

/**
 * Compatibility-first collision detection:
 * Filters droppable containers to those that accept the active dragged SocketKind
 * (including controlSwap restrictions) BEFORE prioritizing innermost element sockets
 * over region and global stage drop zones.
 */
const compatibilityFirstCollision: CollisionDetection = (args) => {
  const activeData = args.active.data.current as
    | { itemId?: string; meta?: VaultDraggableMeta }
    | undefined;
  const activeMeta = activeData?.meta ?? null;

  const compatibleContainers = activeMeta
    ? args.droppableContainers.filter((container) => {
        const d = container.data.current as
          | {
              scope?: "element" | "region" | "global";
              socket?: SocketKind;
              accepts?: SocketKind[];
              allowControlSwap?: boolean;
            }
          | undefined;
        if (!d) return false;
        if (d.scope === "element" && d.socket) {
          return canAcceptInSocket(
            activeMeta,
            d.socket,
            Boolean(d.allowControlSwap)
          );
        }
        if (Array.isArray(d.accepts)) {
          return d.accepts.includes(activeMeta.provides);
        }
        return false;
      })
    : args.droppableContainers;

  const hits = pointerWithin({
    ...args,
    droppableContainers: compatibleContainers,
  });

  if (hits.length <= 1) return hits;

  const scopeRank = (id: string | number): number => {
    const container = compatibleContainers.find((c) => c.id === id);
    const scope = container?.data.current?.scope;
    if (scope === "element") return 0;
    if (scope === "region") return 1;
    return 2;
  };

  return [...hits].sort((a, b) => scopeRank(a.id) - scopeRank(b.id));
};

export function MixLabsStudio({
  labState,
  onUpdateLabState,
  motionEpoch,
  reducedMotion,
  onCopy,
  initialRelationMapOpen = false,
  initialRelationFocusId = null,
}: MixLabsStudioProps) {
  const [telemetrySeed, setTelemetrySeed] = useState(0);
  const [labReplayEpoch, setLabReplayEpoch] = useState(0);
  const [introReplayEpoch, setIntroReplayEpoch] = useState(0);
  const [selectedPresetId, setSelectedPresetId] = useState("");
  const [inspectSlots, setInspectSlots] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [variationSummary, setVariationSummary] = useState("");

  // Sandbox Edit / Preview Mode & Relation Map Drawer
  const [editMode, setEditMode] = useState(true);
  const [relationMapOpen, setRelationMapOpen] = useState(initialRelationMapOpen);
  const [relationFocusId, setRelationFocusId] = useState<string | null>(
    initialRelationFocusId
  );

  // DnD state + debounced hover-to-preview (~120ms) + Click-to-Socket focus
  const [activeDrag, setActiveDrag] = useState<ActiveDragPayload | null>(null);
  const [debouncedHover, setDebouncedHover] =
    useState<DebouncedHoverTarget | null>(null);
  const [focusedSocketTarget, setFocusedSocketTarget] =
    useState<FocusedSocketTarget | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  // On-demand overlay controls
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [studioMenuOpen, setStudioMenuOpen] = useState(false);
  const [fireToastEpoch, setFireToastEpoch] = useState(0);
  const [triggerUndoEpoch, setTriggerUndoEpoch] = useState(0);
  const [activeSection, setActiveSection] = useState("platform");
  const [studioPath, setStudioPath] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    if (!labState.typographyId) return;
    const node = nodeById.get(labState.typographyId) as TypographyNode | undefined;
    if (node?.kind === "typography") {
      loadGoogleFonts(node.googleFontsUrl);
    }
  }, [labState.typographyId]);

  useEffect(() => {
    savePersistedSandboxExtras(
      labState.freeformElements,
      labState.templateSockets
    );
  }, [labState.freeformElements, labState.templateSockets]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const theme = useMemo(
    () => resolveStyleTheme(labState.styleId),
    [labState.styleId]
  );

  const slots = useMemo(
    () => resolveLabSlots(labState.animationIds),
    [labState.animationIds]
  );

  const recipe = useMemo(() => toSandboxRecipe(labState), [labState]);
  const audit = useMemo(() => auditRecipe(recipe), [recipe]);

  const evaluation = useMemo(
    () =>
      evaluateLabMix(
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
    [
      labState.styleId,
      labState.animationIds,
      labState.textureId,
      labState.typographyId,
      labState.layoutId,
      labState.telemetryIds,
      labState.patternIds,
      labState.motifIds,
      labState.audioId,
    ]
  );

  const handleSelectStyle = useCallback(
    (styleId: string) => {
      setSelectedPresetId("");
      onUpdateLabState((prev) => ({ ...prev, styleId }));
    },
    [onUpdateLabState]
  );

  const handleSelectLayout = useCallback(
    (layoutId: string | null) => {
      setSelectedPresetId("");
      onUpdateLabState((prev) => ({ ...prev, layoutId }));
    },
    [onUpdateLabState]
  );

  const handleSelectTexture = useCallback(
    (textureId: string | null) => {
      setSelectedPresetId("");
      const tex = textureId
        ? textureNodes.find((t) => t.id === textureId)
        : undefined;
      onUpdateLabState((prev) => ({
        ...prev,
        textureId,
        textureOpacity: tex ? tex.defaultOpacity : prev.textureOpacity,
      }));
    },
    [onUpdateLabState]
  );

  const handleSelectTypography = useCallback(
    (typographyId: string | null) => {
      setSelectedPresetId("");
      if (typographyId) {
        const typo = typographyNodes.find((t) => t.id === typographyId);
        if (typo) loadGoogleFonts(typo.googleFontsUrl);
      }
      onUpdateLabState((prev) => ({ ...prev, typographyId }));
    },
    [onUpdateLabState]
  );

  const handleToggleTelemetry = useCallback(
    (telId: string) => {
      setSelectedPresetId("");
      onUpdateLabState((prev) => {
        const exists = prev.telemetryIds.includes(telId);
        if (exists) {
          return {
            ...prev,
            telemetryIds: prev.telemetryIds.filter((id) => id !== telId),
          };
        }
        if (prev.telemetryIds.length >= MAX_LAB_TELEMETRY) return prev;
        return {
          ...prev,
          telemetryIds: [...prev.telemetryIds, telId],
        };
      });
    },
    [onUpdateLabState]
  );

  const handleTogglePattern = useCallback(
    (patId: string) => {
      setSelectedPresetId("");
      onUpdateLabState((prev) => {
        const exists = prev.patternIds.includes(patId);
        if (exists) {
          return {
            ...prev,
            patternIds: prev.patternIds.filter((id) => id !== patId),
          };
        }
        if (prev.patternIds.length >= MAX_LAB_PATTERNS) return prev;
        return { ...prev, patternIds: [...prev.patternIds, patId] };
      });
    },
    [onUpdateLabState]
  );

  const handleToggleMotif = useCallback(
    (motId: string) => {
      setSelectedPresetId("");
      onUpdateLabState((prev) => {
        const exists = prev.motifIds.includes(motId);
        if (exists) {
          return {
            ...prev,
            motifIds: prev.motifIds.filter((id) => id !== motId),
          };
        }
        if (prev.motifIds.length >= MAX_LAB_MOTIFS) return prev;
        return { ...prev, motifIds: [...prev.motifIds, motId] };
      });
    },
    [onUpdateLabState]
  );

  const handleSelectAudio = useCallback(
    (audId: string | null) => {
      setSelectedPresetId("");
      onUpdateLabState((prev) => ({
        ...prev,
        audioId: audId,
        audioMuted: audId ? false : true,
      }));
      if (audId) {
        triggerVaultAudioById(audId);
      }
    },
    [onUpdateLabState]
  );

  const handleToggleAnimation = useCallback(
    (animId: string) => {
      setSelectedPresetId("");
      onUpdateLabState((prev) => {
        const exists = prev.animationIds.includes(animId);
        if (exists) {
          return {
            ...prev,
            animationIds: prev.animationIds.filter((id) => id !== animId),
          };
        }
        if (prev.animationIds.length >= MAX_LAB_ANIMATIONS) return prev;
        return {
          ...prev,
          animationIds: [...prev.animationIds, animId],
        };
      });
    },
    [onUpdateLabState]
  );

  /** Equips or swaps any vault node into its matching Sandbox global/layer slot (or spawns a Freeform block). */
  const handleEquipNode = useCallback(
    (nodeId: string) => {
      const node = nodeById.get(nodeId);
      const meta = getDraggableMeta(nodeId);
      if (!node || !meta) return;
      setSelectedPresetId("");

      switch (node.kind) {
        case "style":
          handleSelectStyle(node.id);
          return;
        case "layout":
          handleSelectLayout(labState.layoutId === node.id ? null : node.id);
          return;
        case "texture":
          handleSelectTexture(labState.textureId === node.id ? null : node.id);
          return;
        case "typography":
          handleSelectTypography(
            labState.typographyId === node.id ? null : node.id
          );
          return;
        case "audio":
          handleSelectAudio(labState.audioId === node.id ? null : node.id);
          return;
        case "telemetry":
          if (labState.sandboxMode === "freeform") {
            onUpdateLabState((prev) => ({
              ...prev,
              freeformElements: [
                ...prev.freeformElements,
                createFreeformElement(node.id, "vault", formatNodeLabel(node.id)),
              ],
            }));
          } else {
            handleToggleTelemetry(node.id);
          }
          return;
        case "pattern":
          if (labState.sandboxMode === "freeform") {
            onUpdateLabState((prev) => ({
              ...prev,
              freeformElements: [
                ...prev.freeformElements,
                createFreeformElement(node.id, "vault", formatNodeLabel(node.id)),
              ],
            }));
          } else {
            handleTogglePattern(node.id);
          }
          return;
        case "motif":
          handleToggleMotif(node.id);
          return;
        case "animation":
          // Replace existing cursor or backdrop cleanly if dropping a global exclusive item
          if (meta.provides === "backdrop" || meta.provides === "cursor") {
            onUpdateLabState((prev) => {
              const filtered = prev.animationIds.filter(
                (id) => getDraggableMeta(id)?.provides !== meta.provides
              );
              const already = prev.animationIds.includes(node.id);
              return {
                ...prev,
                animationIds: already
                  ? filtered
                  : [...filtered, node.id].slice(-MAX_LAB_ANIMATIONS),
              };
            });
          } else if (
            labState.sandboxMode === "freeform" &&
            meta.provides === "block"
          ) {
            onUpdateLabState((prev) => ({
              ...prev,
              freeformElements: [
                ...prev.freeformElements,
                createFreeformElement(node.id, "vault", formatNodeLabel(node.id)),
              ],
            }));
          } else {
            handleToggleAnimation(node.id);
          }
          return;
      }
    },
    [
      handleSelectAudio,
      handleSelectLayout,
      handleSelectStyle,
      handleSelectTexture,
      handleSelectTypography,
      handleToggleAnimation,
      handleToggleMotif,
      handleTogglePattern,
      handleToggleTelemetry,
      labState.audioId,
      labState.layoutId,
      labState.sandboxMode,
      labState.textureId,
      labState.typographyId,
      onUpdateLabState,
    ]
  );

  /** Assigns an item into a specific element socket (either Freeform block or Template element). */
  const handleAssignElementSocket = useCallback(
    (elementId: string, socket: SocketKind, itemId: string) => {
      onUpdateLabState((prev) => {
        const isFreeformEl = prev.freeformElements.some(
          (el) => el.instanceId === elementId
        );
        if (isFreeformEl) {
          return {
            ...prev,
            freeformElements: prev.freeformElements.map((el) =>
              el.instanceId === elementId
                ? { ...el, sockets: { ...el.sockets, [socket]: itemId } }
                : el
            ),
          };
        }
        return {
          ...prev,
          templateSockets: {
            ...prev.templateSockets,
            [elementId]: {
              ...(prev.templateSockets[elementId] ?? {}),
              [socket]: itemId,
            },
          },
        };
      });
    },
    [onUpdateLabState]
  );

  const handleRemoveElementSocket = useCallback(
    (elementId: string, socket: SocketKind) => {
      onUpdateLabState((prev) => {
        const isFreeformEl = prev.freeformElements.some(
          (el) => el.instanceId === elementId
        );
        if (isFreeformEl) {
          return {
            ...prev,
            freeformElements: prev.freeformElements.map((el) => {
              if (el.instanceId !== elementId) return el;
              const next = { ...el.sockets };
              delete next[socket];
              return { ...el, sockets: next };
            }),
          };
        }
        const existing = { ...(prev.templateSockets[elementId] ?? {}) };
        delete existing[socket];
        const nextTemplateSockets = { ...prev.templateSockets };
        if (Object.keys(existing).length === 0) {
          delete nextTemplateSockets[elementId];
        } else {
          nextTemplateSockets[elementId] = existing;
        }
        return { ...prev, templateSockets: nextTemplateSockets };
      });
    },
    [onUpdateLabState]
  );

  /** Freeform Stage helpers */
  const handleAddBlankHost = useCallback(
    (hostKind: "headline" | "card" | "cta") => {
      const label =
        hostKind === "headline"
          ? "Kinetic Headline"
          : hostKind === "cta"
            ? "Launch Action"
            : "Composable Surface Card";
      onUpdateLabState((prev) => ({
        ...prev,
        freeformElements: [
          ...prev.freeformElements,
          createFreeformElement(`sandbox-${hostKind}`, hostKind, label),
        ],
      }));
    },
    [onUpdateLabState]
  );

  const handleLoadFreeformPreset = useCallback(
    (preset: FreeformPreset) => {
      onUpdateLabState((prev) => ({
        ...prev,
        sandboxMode: "freeform",
        freeformElements: preset.elements.map((el, i) => ({
          ...el,
          instanceId: `${el.instanceId}-${Date.now().toString(36)}-${i}`,
          sockets: { ...el.sockets },
        })),
      }));
    },
    [onUpdateLabState]
  );

  const handleMoveFreeformElement = useCallback(
    (instanceId: string, dir: -1 | 1) => {
      onUpdateLabState((prev) => {
        const list = [...prev.freeformElements];
        const idx = list.findIndex((e) => e.instanceId === instanceId);
        const nextIdx = idx + dir;
        if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return prev;
        [list[idx], list[nextIdx]] = [list[nextIdx], list[idx]];
        return { ...prev, freeformElements: list };
      });
    },
    [onUpdateLabState]
  );

  const handleRemoveFreeformElement = useCallback(
    (instanceId: string) => {
      onUpdateLabState((prev) => ({
        ...prev,
        freeformElements: prev.freeformElements.filter(
          (e) => e.instanceId !== instanceId
        ),
      }));
    },
    [onUpdateLabState]
  );

  const handleClearFreeformStage = useCallback(() => {
    onUpdateLabState((prev) => ({ ...prev, freeformElements: [] }));
  }, [onUpdateLabState]);

  /** One-click clash swap handler from the Bottom Compatibility Strip */
  const handleSwapClashItem = useCallback(
    (clash: ClashDiagnostic, replacementId: string) => {
      const targetId =
        clash.itemA === labState.styleId && clash.itemB
          ? clash.itemB
          : clash.itemA;

      if (clash.targetElementId && clash.targetSocket) {
        handleAssignElementSocket(
          clash.targetElementId,
          clash.targetSocket,
          replacementId
        );
        return;
      }

      onUpdateLabState((prev) => {
        const next: LabState = { ...prev };
        if (prev.styleId === targetId && nodeById.get(replacementId)?.kind === "style") {
          next.styleId = replacementId;
        } else if (prev.layoutId === targetId) {
          next.layoutId = replacementId;
        } else if (prev.textureId === targetId) {
          next.textureId = replacementId;
        } else if (prev.typographyId === targetId) {
          next.typographyId = replacementId;
        } else if (prev.audioId === targetId) {
          next.audioId = replacementId;
        } else if (prev.animationIds.includes(targetId)) {
          next.animationIds = prev.animationIds.map((id) =>
            id === targetId ? replacementId : id
          );
        } else if (prev.patternIds.includes(targetId)) {
          next.patternIds = prev.patternIds.map((id) =>
            id === targetId ? replacementId : id
          );
        } else if (prev.telemetryIds.includes(targetId)) {
          next.telemetryIds = prev.telemetryIds.map((id) =>
            id === targetId ? replacementId : id
          );
        } else if (prev.motifIds.includes(targetId)) {
          next.motifIds = prev.motifIds.map((id) =>
            id === targetId ? replacementId : id
          );
        } else {
          // Also replace inside templateSockets & freeformElements
          const nextTplSockets: Record<string, Partial<Record<SocketKind, string>>> = {};
          for (const [elId, sm] of Object.entries(prev.templateSockets)) {
            const updated: Partial<Record<SocketKind, string>> = {};
            for (const [sk, val] of Object.entries(sm)) {
              updated[sk as SocketKind] = val === targetId ? replacementId : val;
            }
            nextTplSockets[elId] = updated;
          }
          next.templateSockets = nextTplSockets;
          next.freeformElements = prev.freeformElements.map((el) => {
            const updatedSockets: Partial<Record<SocketKind, string>> = {};
            for (const [sk, val] of Object.entries(el.sockets)) {
              updatedSockets[sk as SocketKind] =
                val === targetId ? replacementId : val;
            }
            return {
              ...el,
              itemId: el.itemId === targetId ? replacementId : el.itemId,
              sockets: updatedSockets,
            };
          });
        }
        return next;
      });
    },
    [handleAssignElementSocket, labState.styleId, onUpdateLabState]
  );

  const handleApplyHybrid = (hybridId: string) => {
    setSelectedPresetId(hybridId);
    const hybrid = vaultRelations.hybrids.find((h) => h.id === hybridId);
    if (!hybrid) return;
    const mix = resolveHybridToLabMix(hybrid);
    onUpdateLabState((prev) => ({
      ...prev,
      styleId: mix.styleId,
      layoutId: mix.layoutId,
      animationIds: mix.animationIds,
      textureId: mix.textureId,
      textureOpacity: mix.textureOpacity ?? prev.textureOpacity,
      typographyId: mix.typographyId,
      telemetryIds: mix.telemetryIds,
      patternIds: mix.patternIds,
      motifIds: mix.motifIds,
      audioId: mix.audioId,
      template: mix.suggestedTemplate ?? prev.template,
      fxAssign: {},
      templateSockets: {},
    }));
  };

  const handleRandomCompatible = () => {
    setSelectedPresetId("");
    const mix = pickRandomCompatibleMix(labState.styleId);
    onUpdateLabState((prev) => ({
      ...prev,
      styleId: mix.styleId,
      layoutId: null,
      textureId: null,
      typographyId: null,
      telemetryIds: [],
      patternIds: [],
      motifIds: [],
      audioId: null,
      audioMuted: true,
      animationIds: mix.animationIds,
      fxAssign: {},
      templateSockets: {},
      freeformElements: prev.freeformElements.map((el) => {
        const cleanSockets: Partial<Record<SocketKind, string>> = {};
        for (const [sk, id] of Object.entries(el.sockets)) {
          if (!id) continue;
          const ev = evaluateDrop(
            toSandboxRecipe({
              ...prev,
              styleId: mix.styleId,
              layoutId: null,
              textureId: null,
              typographyId: null,
              telemetryIds: [],
              patternIds: [],
              motifIds: [],
              audioId: null,
              animationIds: mix.animationIds,
              freeformElements: [],
              templateSockets: {},
            }),
            { scope: "element", elementId: el.instanceId, socket: sk as SocketKind },
            id
          );
          if (ev.status !== "clash") cleanSockets[sk as SocketKind] = id;
        }
        return { ...el, sockets: cleanSockets };
      }),
    }));
  };

  const handleChaosMix = () => {
    setSelectedPresetId("");
    const mix = pickChaosMix(labState.styleId);
    onUpdateLabState((prev) => ({
      ...prev,
      styleId: mix.styleId,
      animationIds: mix.animationIds,
      fxAssign: {},
      templateSockets: {},
    }));
  };

  const handleClearLayers = () => {
    setSelectedPresetId("");
    setFocusedSocketTarget(null);
    onUpdateLabState((prev) => ({
      ...prev,
      layoutId: null,
      animationIds: [],
      textureId: null,
      typographyId: null,
      telemetryIds: [],
      patternIds: [],
      motifIds: [],
      audioId: null,
      audioMuted: true,
      fxAssign: {},
      templateSockets: {},
      freeformElements: [],
    }));
  };

  const handleReroll = () => {
    onUpdateLabState((prev) => ({ ...prev, seed: newSeed() }));
  };

  const handleStageKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "r" && e.key !== "R") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    e.preventDefault();
    handleReroll();
  };

  /* ==========================================================================
     @dnd-kit/core Drag Handlers (Debounced Hover + Element/Region/Global Drop)
     ========================================================================== */
  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as ActiveDragPayload | undefined;
    if (data?.itemId && data?.meta) {
      setActiveDrag(data);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    const over = event.over;
    const activeData = event.active.data.current as ActiveDragPayload | undefined;
    if (!over || !activeData) {
      setDebouncedHover(null);
      return;
    }
    const overData = over.data.current as
      | { scope?: string; elementId?: string; socket?: SocketKind }
      | undefined;

    if (overData?.scope === "element" && overData.elementId && overData.socket) {
      const nextTarget: DebouncedHoverTarget = {
        droppableId: String(over.id),
        itemId: activeData.itemId,
        socket: overData.socket,
        elementId: overData.elementId,
      };
      hoverTimerRef.current = window.setTimeout(() => {
        setDebouncedHover(nextTarget);
      }, 120);
    } else {
      setDebouncedHover(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setActiveDrag(null);
    setDebouncedHover(null);

    const { active, over } = event;
    if (!over) return;

    const dragData = active.data.current as ActiveDragPayload | undefined;
    if (!dragData?.itemId || !dragData?.meta) return;

    const overData = over.data.current as
      | {
          scope?: "element" | "region" | "global";
          elementId?: string;
          socket?: SocketKind;
          region?: string;
          allowControlSwap?: boolean;
        }
      | undefined;

    if (!overData?.scope) return;

    // 1. Nested Element Socket Drop
    if (overData.scope === "element" && overData.elementId && overData.socket) {
      if (
        canAcceptInSocket(
          dragData.meta,
          overData.socket,
          Boolean(overData.allowControlSwap)
        )
      ) {
        handleAssignElementSocket(
          overData.elementId,
          overData.socket,
          dragData.itemId
        );
      }
      return;
    }

    // 2. Freeform Stage Open-Canvas Drop (auto-spawn host block if element FX!)
    if (overData.scope === "region" && overData.region === "freeform") {
      const provides = dragData.meta.provides;
      if (provides === "block") {
        onUpdateLabState((prev) => ({
          ...prev,
          freeformElements: [
            ...prev.freeformElements,
            createFreeformElement(
              dragData.itemId,
              "vault",
              formatNodeLabel(dragData.itemId)
            ),
          ],
        }));
      } else if (
        provides === "text-fx" ||
        provides === "surface-fx" ||
        provides === "border-fx" ||
        provides === "micro-fx" ||
        provides === "motif"
      ) {
        const hostKind: "headline" | "card" | "cta" =
          provides === "text-fx"
            ? "headline"
            : provides === "micro-fx"
              ? "cta"
              : "card";
        const hostLabel =
          hostKind === "headline"
            ? "Kinetic Headline"
            : hostKind === "cta"
              ? "Interactive CTA"
              : "Surface Card";
        onUpdateLabState((prev) => ({
          ...prev,
          freeformElements: [
            ...prev.freeformElements,
            createFreeformElement(`sandbox-${hostKind}`, hostKind, hostLabel, {
              [provides]: dragData.itemId,
            }),
          ],
        }));
      }
      return;
    }

    // 3. Stage Global Drop (theme, layout, backdrop, texture, typography, cursor, audio)
    if (overData.scope === "global") {
      handleEquipNode(dragData.itemId);
    }
  };

  const handleDragCancel = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setActiveDrag(null);
    setDebouncedHover(null);
  };

  const combinedEpoch = motionEpoch + labReplayEpoch;
  const totalShadcnItems =
    1 +
    (labState.layoutId ? 1 : 0) +
    (labState.textureId ? 1 : 0) +
    (labState.typographyId ? 1 : 0) +
    labState.telemetryIds.length +
    labState.patternIds.length +
    labState.motifIds.length +
    (labState.audioId ? 1 : 0) +
    labState.animationIds.length;

  const sandboxCtxValue = useMemo(
    () => ({
      editMode,
      activeDrag,
      debouncedHover,
      recipe,
      theme,
      epoch: combinedEpoch,
      reducedMotion,
      audioMuted: labState.audioMuted,
      focusedSocketTarget,
      onAssignElementSocket: handleAssignElementSocket,
      onRemoveElementSocket: handleRemoveElementSocket,
      onFocusSocketFilter: setFocusedSocketTarget,
    }),
    [
      editMode,
      activeDrag,
      debouncedHover,
      recipe,
      theme,
      combinedEpoch,
      reducedMotion,
      labState.audioMuted,
      focusedSocketTarget,
      handleAssignElementSocket,
      handleRemoveElementSocket,
    ]
  );

  // Live compatibility status for the floating DragOverlay chip
  const dragOverlayEval = useMemo(() => {
    if (!activeDrag) return null;
    return evaluateDrop(
      recipe,
      { scope: "global", socket: activeDrag.meta.provides },
      activeDrag.itemId
    );
  }, [activeDrag, recipe]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={compatibilityFirstCollision}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SandboxProvider value={sandboxCtxValue}>
        <section className="lab-studio" aria-label="Labs Drag and Drop Sandbox">
          <div className="lab-workspace" data-expanded={expanded}>
            {!expanded && (
              <LabControlRail
                labState={labState}
                recipe={recipe}
                selectedPresetId={selectedPresetId}
                focusedSocketTarget={focusedSocketTarget}
                onClearFocusedSocket={() => setFocusedSocketTarget(null)}
                onAssignFocusedSocket={(itemId) => {
                  if (!focusedSocketTarget) return;
                  handleAssignElementSocket(
                    focusedSocketTarget.elementId,
                    focusedSocketTarget.socket,
                    itemId
                  );
                  setFocusedSocketTarget(null);
                }}
                onUpdateLabState={onUpdateLabState}
                onApplyHybrid={handleApplyHybrid}
                onRandomCompatible={handleRandomCompatible}
                onChaosMix={handleChaosMix}
                onClearLayers={handleClearLayers}
                onEquipItem={handleEquipNode}
              />
            )}

            {/* RIGHT LIVE MOCK BROWSER PREVIEW */}
            <div
              className="lab-stage-col"
              tabIndex={-1}
              onKeyDown={handleStageKeyDown}
              style={{ outline: "none" }}
            >
              <div className="dummy-browser-chrome">
                <div className="dummy-browser-left">
                  <div className="dummy-traffic-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div
                    className="dummy-browser-url"
                    data-testid="dummy-browser-url"
                    title="Live preview address"
                  >
                    https://preview.ui-vault.dev/{labState.styleId}/
                    {labState.sandboxMode === "freeform"
                      ? "freeform-stage"
                      : studioPath
                        ? studioPath
                        : `${labState.layoutId ?? labState.template}${!labState.layoutId && activeSection ? `#${activeSection}` : ""}`}
                  </div>
                </div>

                <div className="dummy-browser-controls">
                  {labState.layoutId && labState.sandboxMode === "template" && (
                    <button
                      type="button"
                      data-testid="layout-override-pill"
                      className="pill-btn rel-mini-pill"
                      data-active="true"
                      title="A Layout shell is overriding the template grid. Click to clear back to the native template."
                      onClick={() => handleSelectLayout(null)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        borderColor: "var(--fui-signal-active, #38bdf8)",
                      }}
                    >
                      <span>Layout: {labState.layoutId}</span>
                      <X size={11} />
                    </button>
                  )}

                  {/* Template vs Freeform Stage Tabs */}
                  <div className="lab-vp-group" role="tablist" aria-label="Sandbox stage mode">
                    {TEMPLATE_OPTIONS.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        role="tab"
                        aria-selected={
                          labState.sandboxMode === "template" &&
                          labState.template === tpl.id
                        }
                        className="pill-btn rel-mini-pill"
                        data-active={
                          labState.sandboxMode === "template" &&
                          labState.template === tpl.id
                        }
                        onClick={() =>
                          onUpdateLabState((prev) => ({
                            ...prev,
                            sandboxMode: "template",
                            template: tpl.id,
                          }))
                        }
                      >
                        {tpl.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      role="tab"
                      aria-selected={labState.sandboxMode === "freeform"}
                      className="pill-btn rel-mini-pill"
                      data-active={labState.sandboxMode === "freeform"}
                      onClick={() =>
                        onUpdateLabState((prev) => ({
                          ...prev,
                          sandboxMode: "freeform",
                        }))
                      }
                    >
                      <Layers size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                      Freeform
                    </button>
                  </div>

                  {/* Edit vs Preview Mode Toggle */}
                  <div className="lab-vp-group" role="group" aria-label="Canvas interaction mode">
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      data-active={editMode}
                      onClick={() => setEditMode(true)}
                      title="Show element socket pills and enable drag-and-drop"
                    >
                      <Pencil size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      data-active={!editMode}
                      onClick={() => {
                        setEditMode(false);
                        setFocusedSocketTarget(null);
                      }}
                      title="Hide all drop chrome for unobstructed interaction testing"
                    >
                      <Play size={10} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                      Preview
                    </button>
                  </div>

                  {/* Viewport Size */}
                  <div className="lab-vp-group" role="group" aria-label="Browser viewport size">
                    {(
                      [
                        { id: "desktop", label: "Desktop", icon: Monitor },
                        { id: "tablet", label: "768px", icon: Tablet },
                        { id: "mobile", label: "390px", icon: Smartphone },
                      ] as Array<{ id: LabViewportMode; label: string; icon: typeof Monitor }>
                    ).map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        className="pill-btn rel-mini-pill"
                        data-active={labState.viewport === id}
                        onClick={() =>
                          onUpdateLabState((prev) => ({ ...prev, viewport: id }))
                        }
                      >
                        <Icon size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                        {label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="pill-btn rel-mini-pill"
                    data-active={Boolean(labState.audioId && !labState.audioMuted)}
                    title={
                      labState.audioId
                        ? labState.audioMuted
                          ? "Unmute Micro-Audio feedback"
                          : "Mute Micro-Audio feedback"
                        : "Enable default Ceramic Soft Tap audio"
                    }
                    onClick={() => {
                      if (!labState.audioId) {
                        handleSelectAudio("ceramic-soft-tap");
                      } else {
                        const nextMuted = !labState.audioMuted;
                        onUpdateLabState((prev) => ({ ...prev, audioMuted: nextMuted }));
                        if (!nextMuted) triggerVaultAudioById(labState.audioId);
                      }
                    }}
                  >
                    {labState.audioId && !labState.audioMuted ? (
                      <Volume2 size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                    ) : (
                      <VolumeX size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} />
                    )}
                    {labState.audioId && !labState.audioMuted ? "Audio" : "Muted"}
                  </button>

                  <button
                    type="button"
                    className="pill-btn rel-mini-pill"
                    data-active={relationMapOpen}
                    onClick={() => {
                      setRelationFocusId(labState.styleId);
                      setRelationMapOpen((v) => !v);
                    }}
                    title="Open recipe-scoped Relation Map & Proven Hybrids"
                  >
                    <GitFork size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                    Relation Map
                  </button>

                  <button
                    type="button"
                    className="pill-btn rel-mini-pill"
                    data-active={inspectSlots}
                    onClick={() => setInspectSlots((v) => !v)}
                  >
                    <Eye size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                    Slots
                  </button>

                  <button
                    type="button"
                    className="btn-fui"
                    style={{ height: 24, fontSize: 10, padding: "0 7px" }}
                    onClick={() => setLabReplayEpoch((n) => n + 1)}
                  >
                    <RotateCcw size={11} />
                    <span>Replay</span>
                  </button>

                  <button
                    type="button"
                    className="btn-fui"
                    data-testid="lab-reroll-btn"
                    style={{ height: 24, fontSize: 10, padding: "0 7px" }}
                    onClick={handleReroll}
                    title="Reroll the random arrangement (same mix, new seed) - press R"
                  >
                    <span aria-hidden="true">🎲</span>
                    <span>Reroll</span>
                  </button>

                  <button
                    type="button"
                    className="btn-fui"
                    style={{ height: 24, fontSize: 10, padding: "0 7px" }}
                    onClick={() => setExpanded((v) => !v)}
                    aria-label={expanded ? "Collapse preview" : "Expand preview"}
                  >
                    {expanded ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                    <span>{expanded ? "Rail" : "Expand"}</span>
                  </button>
                </div>
              </div>

              {/* Active Layer Chips */}
              <div className="lab-toolbar" style={{ padding: "5px 10px" }}>
                <div className="lab-active-chips">
                  <VariationChip
                    seed={labState.seed}
                    summary={variationSummary}
                    onReroll={handleReroll}
                  />

                  {labState.layoutId && (
                    <div className="lab-active-chip" data-backdrop="true">
                      <span className="lab-chip-slot-pill">LAY</span>
                      <span className="lab-active-chip-name">{labState.layoutId}</span>
                      <button
                        type="button"
                        className="lab-chip-remove"
                        onClick={() => handleSelectLayout(null)}
                        aria-label={`Remove layout ${labState.layoutId}`}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  )}

                  {labState.textureId && (
                    <div className="lab-active-chip" data-backdrop="true">
                      <span className="lab-chip-slot-pill">TEX</span>
                      <span className="lab-active-chip-name">
                        {labState.textureId} ({Math.round(labState.textureOpacity * 100)}%)
                      </span>
                      <button
                        type="button"
                        className="lab-chip-remove"
                        onClick={() => handleSelectTexture(null)}
                        aria-label={`Remove texture ${labState.textureId}`}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  )}

                  {labState.typographyId && (
                    <div className="lab-active-chip" data-backdrop="true">
                      <span className="lab-chip-slot-pill">TYPE</span>
                      <span className="lab-active-chip-name">{labState.typographyId}</span>
                      <button
                        type="button"
                        className="lab-chip-remove"
                        onClick={() => handleSelectTypography(null)}
                        aria-label={`Remove typography ${labState.typographyId}`}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  )}

                  {labState.telemetryIds.map((telId) => (
                    <div key={telId} className="lab-active-chip" data-backdrop="true">
                      <span className="lab-chip-slot-pill">TEL</span>
                      <span className="lab-active-chip-name">{telId}</span>
                      <button
                        type="button"
                        className="lab-chip-remove"
                        onClick={() => handleToggleTelemetry(telId)}
                        aria-label={`Remove telemetry ${telId}`}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}

                  {labState.telemetryIds.length > 0 && (
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      onClick={() => setTelemetrySeed((n) => n + 1)}
                      title="Simulate live telemetry data"
                    >
                      <RefreshCw size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                      Simulate
                    </button>
                  )}

                  {labState.animationIds.map((animId) => (
                    <div key={animId} className="lab-active-chip">
                      <span className="lab-active-chip-name">{animId}</span>
                      <span className="lab-chip-slot-pill">
                        {getSlotBadgeLabel(animId)}
                      </span>
                      <button
                        type="button"
                        className="lab-chip-remove"
                        onClick={() => handleToggleAnimation(animId)}
                        aria-label={`Remove ${animId}`}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}

                  {slots.overlay.includes("velocity-dismiss-drawer") && (
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      data-active={drawerOpen}
                      onClick={() => setDrawerOpen((v) => !v)}
                    >
                      {drawerOpen ? "Close Sheet" : "Open Drawer"}
                    </button>
                  )}

                  {slots.overlay.includes("stacked-toast-deck") && (
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      onClick={() => setFireToastEpoch((n) => n + 1)}
                    >
                      Fire Toast
                    </button>
                  )}

                  {labState.patternIds.includes("command-palette") && (
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      data-active={commandOpen}
                      onClick={() => setCommandOpen((v) => !v)}
                    >
                      ⌘K Command
                    </button>
                  )}

                  {labState.patternIds.includes("shortcut-cheat-sheet") && (
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      data-active={shortcutsOpen}
                      onClick={() => setShortcutsOpen((v) => !v)}
                    >
                      ? Shortcuts
                    </button>
                  )}

                  {labState.patternIds.includes("inline-undo-bar") && (
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      onClick={() => setTriggerUndoEpoch((n) => n + 1)}
                    >
                      Trigger Undo
                    </button>
                  )}

                  {labState.patternIds.includes("fullscreen-editorial-menu") && (
                    <button
                      type="button"
                      className="pill-btn rel-mini-pill"
                      data-active={studioMenuOpen}
                      onClick={() => setStudioMenuOpen((v) => !v)}
                    >
                      {studioMenuOpen ? "Close Menu" : "Open Menu"}
                    </button>
                  )}

                  {slots.introPreloader.length > 0 && (
                    <button
                      type="button"
                      data-testid="replay-intro-btn"
                      className="pill-btn rel-mini-pill"
                      onClick={() => setIntroReplayEpoch((n) => n + 1)}
                    >
                      <RotateCcw size={10} style={{ marginRight: 4, verticalAlign: "-1px" }} />
                      Replay Intro
                    </button>
                  )}

                  {slots.heroBgPrimary && (
                    <label className="lab-opacity-control">
                      <span className="fui-mono-label">HERO BG</span>
                      <input
                        type="range"
                        min={15}
                        max={95}
                        step={5}
                        value={Math.round(labState.backdropOpacity * 100)}
                        onChange={(e) => {
                          const val = Number(e.target.value) / 100;
                          onUpdateLabState((prev) => ({ ...prev, backdropOpacity: val }));
                        }}
                        aria-label="Hero backdrop opacity"
                      />
                      <span className="fui-mono-label" style={{ width: 28 }}>
                        {Math.round(labState.backdropOpacity * 100)}%
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {/* Mock Browser Canvas Frame */}
              <div className="dummy-browser-canvas">
                <div className="dummy-browser-frame" data-viewport={labState.viewport}>
                  <DummySitePreview
                    theme={theme}
                    layoutId={labState.layoutId}
                    textureId={labState.textureId}
                    textureOpacity={labState.textureOpacity}
                    typographyId={labState.typographyId}
                    telemetryIds={labState.telemetryIds}
                    patternIds={labState.patternIds}
                    motifIds={labState.motifIds}
                    audioId={labState.audioId}
                    audioMuted={labState.audioMuted}
                    telemetrySeed={telemetrySeed}
                    onSimulateTelemetry={() => setTelemetrySeed((n) => n + 1)}
                    template={labState.template}
                    viewport={labState.viewport}
                    slots={slots}
                    animationIds={labState.animationIds}
                    seed={labState.seed}
                    fxAssign={labState.fxAssign}
                    onVariationSummary={setVariationSummary}
                    backdropOpacity={labState.backdropOpacity}
                    inspectSlots={inspectSlots}
                    epoch={combinedEpoch}
                    reducedMotion={reducedMotion}
                    onReplay={() => setLabReplayEpoch((n) => n + 1)}
                    drawerOpen={drawerOpen}
                    onDrawerOpenChange={setDrawerOpen}
                    commandOpen={commandOpen}
                    onCommandOpenChange={setCommandOpen}
                    shortcutsOpen={shortcutsOpen}
                    onShortcutsOpenChange={setShortcutsOpen}
                    studioMenuOpen={studioMenuOpen}
                    onStudioMenuOpenChange={setStudioMenuOpen}
                    introReplayEpoch={introReplayEpoch}
                    fireToastEpoch={fireToastEpoch}
                    triggerUndoEpoch={triggerUndoEpoch}
                    onActiveSectionChange={setActiveSection}
                    onStudioPathChange={setStudioPath}
                    sandboxMode={labState.sandboxMode}
                    freeformElements={labState.freeformElements}
                    onAddBlankHost={handleAddBlankHost}
                    onLoadFreeformPreset={handleLoadFreeformPreset}
                    onMoveFreeformElement={handleMoveFreeformElement}
                    onRemoveFreeformElement={handleRemoveFreeformElement}
                    onClearFreeformStage={handleClearFreeformStage}
                  />
                </div>
              </div>
            </div>
          </div>

          <LabExportDock
            labState={labState}
            recipe={recipe}
            theme={theme}
            evaluation={evaluation}
            audit={audit}
            totalShadcnItems={totalShadcnItems}
            onCopy={onCopy}
            onSwapClashItem={handleSwapClashItem}
          />

          <RelationMapDrawer
            open={relationMapOpen}
            onClose={() => setRelationMapOpen(false)}
            recipe={recipe}
            focusNodeId={relationFocusId}
            onEquipNode={handleEquipNode}
            onApplyHybrid={handleApplyHybrid}
          />
        </section>
      </SandboxProvider>

      {/* Portal DragOverlay outside any scrolling overflow container so chips never clip */}
      {typeof document !== "undefined" &&
        createPortal(
          <DragOverlay dropAnimation={null} zIndex={250}>
            {activeDrag ? (
              <div
                className="lab-drag-overlay-chip"
                data-compat={dragOverlayEval?.status ?? "compatible"}
              >
                <span className="lab-drag-overlay-name">
                  {formatNodeLabel(activeDrag.itemId)}
                </span>
                <span className="badge" style={{ fontSize: 9 }}>
                  {SOCKET_LABELS[activeDrag.meta.provides]}
                </span>
                {dragOverlayEval?.status === "synergy" && (
                  <span className="badge badge-emerald" style={{ fontSize: 9 }}>
                    SYNERGY
                  </span>
                )}
                {dragOverlayEval?.status === "clash" && (
                  <span className="badge badge-crimson" style={{ fontSize: 9 }}>
                    CLASH
                  </span>
                )}
              </div>
            ) : null}
          </DragOverlay>,
          document.body
        )}
    </DndContext>
  );
}
