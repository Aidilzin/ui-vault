import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { TopCommandBar, type ActiveTab } from "./components/TopCommandBar";
import { CodeDrawer } from "./components/CodeDrawer";
import type { FoundationsSubView } from "./components/foundations/FoundationsView";

const AnimationsLab = lazy(() =>
  import("./components/AnimationsLab").then((m) => ({ default: m.AnimationsLab }))
);
const StylesGallery = lazy(() =>
  import("./components/StylesGallery").then((m) => ({ default: m.StylesGallery }))
);
const PatternsGallery = lazy(() =>
  import("./components/PatternsGallery").then((m) => ({ default: m.PatternsGallery }))
);
const FoundationsView = lazy(() =>
  import("./components/foundations/FoundationsView").then((m) => ({
    default: m.FoundationsView,
  }))
);
const RelationsExplorer = lazy(() =>
  import("./components/RelationsExplorer").then((m) => ({ default: m.RelationsExplorer }))
);
const MixLabsStudio = lazy(() =>
  import("./components/MixLabsStudio").then((m) => ({ default: m.MixLabsStudio }))
);
const ReferencesView = lazy(() =>
  import("./components/ReferencesView").then((m) => ({ default: m.ReferencesView }))
);

function TabLoadingSkeleton() {
  return (
    <div className="tab-suspense-skeleton" role="status" aria-label="Loading view">
      <div className="tab-skel-bar" />
      <div className="tab-skel-grid">
        <div className="tab-skel-card" />
        <div className="tab-skel-card" />
        <div className="tab-skel-card" />
      </div>
    </div>
  );
}
import {
  getSystemReducedMotion,
  initReducedMotionSimulator,
  setSimulatedReducedMotion,
} from "./lib/reduced-motion";
import {
  animationNodes,
  getRelationStatus,
  nodeById,
  styleNodes,
  type AnimationNode,
  type HybridRecipe,
} from "./lib/vault-data";
import {
  inferLabTemplateFromMix,
  readUrlState,
  resolveBestStyleForMix,
  resolveHybridToLabMix,
  syncUrlState,
  type CustomLabMix,
  type LabState,
} from "./lib/lab-helpers";

interface ToastState {
  label: string;
  preview: string;
}

export function App() {
  const initialUrl = useRef(readUrlState());

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    () => initialUrl.current.tab ?? "animations"
  );
  const [foundationsSubView, setFoundationsSubView] =
    useState<FoundationsSubView>("textures");
  const [labState, setLabState] = useState<LabState>(
    () => initialUrl.current.lab
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    getSystemReducedMotion()
  );
  const [motionEpoch, setMotionEpoch] = useState(0);

  const [codeDrawerAnim, setCodeDrawerAnim] = useState<AnimationNode | null>(null);
  const [activeStyleId, setActiveStyleId] = useState<string | null>(null);
  const [focusedAnimationId, setFocusedAnimationId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    initReducedMotionSimulator();
  }, []);

  useEffect(() => {
    syncUrlState(activeTab, labState);
  }, [activeTab, labState]);

  const handleToggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => {
      const next = !prev;
      setSimulatedReducedMotion(next);
      setMotionEpoch((e) => e + 1);
      return next;
    });
  }, []);

  const handleCopy = useCallback((text: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    const singleLine = text.replace(/\s+/g, " ").trim();
    setToast({ label, preview: singleLine });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const handleJumpToNode = useCallback((nodeId: string) => {
    const node = nodeById.get(nodeId);
    if (!node) return;
    setSearchQuery("");
    if (node.kind === "style") {
      setActiveTab("styles");
      setActiveStyleId(node.id);
    } else if (node.kind === "animation") {
      setActiveStyleId(null);
      setActiveTab("animations");
      setFocusedAnimationId(node.id);
    } else if (node.kind === "texture") {
      setActiveStyleId(null);
      setFoundationsSubView("textures");
      setActiveTab("foundations");
    } else if (node.kind === "typography") {
      setActiveStyleId(null);
      setFoundationsSubView("typography");
      setActiveTab("foundations");
    } else if (node.kind === "layout") {
      setActiveStyleId(null);
      setFoundationsSubView("layouts");
      setActiveTab("foundations");
    } else if (node.kind === "telemetry") {
      setActiveStyleId(null);
      setFoundationsSubView("telemetry");
      setActiveTab("foundations");
    } else if (node.kind === "pattern") {
      setActiveStyleId(null);
      setActiveTab("patterns");
    } else if (node.kind === "motif") {
      setActiveStyleId(null);
      setFoundationsSubView("motifs");
      setActiveTab("foundations");
    } else if (node.kind === "audio") {
      setActiveStyleId(null);
      setFoundationsSubView("audio");
      setActiveTab("foundations");
    }
  }, []);

  const handleOpenNodeInLab = useCallback((nodeId: string) => {
    const node = nodeById.get(nodeId);
    if (!node) return;

    if (node.kind === "style") {
      const pairedAnims = animationNodes
        .filter((a) => getRelationStatus(node.id, a.id) === "pairs")
        .slice(0, 3)
        .map((a) => a.id);

      setLabState((prev) => ({
        ...prev,
        styleId: node.id,
        animationIds: pairedAnims.length > 0 ? pairedAnims : prev.animationIds,
        template:
          node.cluster === "06-editorial-warm" ? "editorial" : prev.template,
      }));
    } else if (node.kind === "animation") {
      const pairedStyle = styleNodes.find(
        (s) => getRelationStatus(node.id, s.id) === "pairs"
      );
      setLabState((prev) => ({
        ...prev,
        styleId: pairedStyle ? pairedStyle.id : prev.styleId,
        animationIds: [node.id],
        template:
          node.mechanic === "page-flow"
            ? "studio"
            : node.mechanic === "ai-agentic"
              ? "workbench"
              : prev.template,
      }));
    } else if (node.kind === "texture") {
      const firstPairedStyle = node.pairsWith.find(
        (id) => nodeById.get(id)?.kind === "style"
      );
      const pairedStyleNode = firstPairedStyle
        ? styleNodes.find((s) => s.id === firstPairedStyle)
        : styleNodes.find((s) => getRelationStatus(node.id, s.id) === "pairs");

      setLabState((prev) => ({
        ...prev,
        styleId: pairedStyleNode ? pairedStyleNode.id : prev.styleId,
        textureId: node.id,
        textureOpacity: node.defaultOpacity,
        template:
          pairedStyleNode?.cluster === "06-editorial-warm"
            ? "editorial"
            : prev.template,
      }));
    } else if (node.kind === "typography") {
      const firstPairedStyle = node.pairsWith.find(
        (id) => nodeById.get(id)?.kind === "style"
      );
      const pairedStyleNode = firstPairedStyle
        ? styleNodes.find((s) => s.id === firstPairedStyle)
        : styleNodes.find((s) => getRelationStatus(node.id, s.id) === "pairs");

      setLabState((prev) => ({
        ...prev,
        styleId: pairedStyleNode ? pairedStyleNode.id : prev.styleId,
        typographyId: node.id,
        template:
          pairedStyleNode?.cluster === "06-editorial-warm"
            ? "editorial"
            : prev.template,
      }));
    } else if (node.kind === "layout") {
      const firstPairedStyle = node.pairsWith.find(
        (id) => nodeById.get(id)?.kind === "style"
      );
      const pairedStyleNode = firstPairedStyle
        ? styleNodes.find((s) => s.id === firstPairedStyle)
        : styleNodes.find((s) => getRelationStatus(node.id, s.id) === "pairs");

      setLabState((prev) => ({
        ...prev,
        styleId: pairedStyleNode ? pairedStyleNode.id : prev.styleId,
        layoutId: node.id,
        template:
          node.id === "studio-showcase-curtain" ||
          node.id === "horizontal-exhibition-rail"
            ? "studio"
            : node.id === "split-ai-ide"
              ? "workbench"
              : pairedStyleNode?.cluster === "06-editorial-warm"
                ? "editorial"
                : prev.template,
      }));
    } else if (node.kind === "telemetry") {
      const firstPairedStyle = node.pairsWith.find(
        (id) => nodeById.get(id)?.kind === "style"
      );
      const pairedStyleNode = firstPairedStyle
        ? styleNodes.find((s) => s.id === firstPairedStyle)
        : styleNodes.find((s) => getRelationStatus(node.id, s.id) === "pairs");

      setLabState((prev) => ({
        ...prev,
        styleId: pairedStyleNode ? pairedStyleNode.id : prev.styleId,
        telemetryIds: prev.telemetryIds.includes(node.id)
          ? prev.telemetryIds
          : [...prev.telemetryIds, node.id].slice(-3),
      }));
    } else if (node.kind === "pattern") {
      const firstPairedStyle = node.pairsWith.find(
        (id) => nodeById.get(id)?.kind === "style"
      );
      const pairedStyleNode = firstPairedStyle
        ? styleNodes.find((s) => s.id === firstPairedStyle)
        : styleNodes.find((s) => getRelationStatus(node.id, s.id) === "pairs");

      setLabState((prev) => ({
        ...prev,
        styleId: pairedStyleNode ? pairedStyleNode.id : prev.styleId,
        patternIds: prev.patternIds.includes(node.id)
          ? prev.patternIds
          : [...prev.patternIds, node.id].slice(-2),
        template:
          node.id === "fullscreen-editorial-menu" ? "studio" : prev.template,
      }));
    } else if (node.kind === "motif") {
      const firstPairedStyle = node.pairsWith.find(
        (id) => nodeById.get(id)?.kind === "style"
      );
      const pairedStyleNode = firstPairedStyle
        ? styleNodes.find((s) => s.id === firstPairedStyle)
        : styleNodes.find((s) => getRelationStatus(node.id, s.id) === "pairs");

      setLabState((prev) => ({
        ...prev,
        styleId: pairedStyleNode ? pairedStyleNode.id : prev.styleId,
        motifIds: prev.motifIds.includes(node.id)
          ? prev.motifIds
          : [...prev.motifIds, node.id].slice(-2),
      }));
    } else if (node.kind === "audio") {
      setLabState((prev) => ({
        ...prev,
        audioId: node.id,
        audioMuted: false,
      }));
    }

    setActiveTab("labs");
  }, []);

  const handleOpenHybridInLab = useCallback((hybrid: HybridRecipe) => {
    const mix = resolveHybridToLabMix(hybrid);
    setLabState((prev) => ({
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
    }));
    setActiveTab("labs");
  }, []);

  const handleOpenMixInLab = useCallback((mix: CustomLabMix) => {
    setLabState((prev) => {
      const styleId = resolveBestStyleForMix(mix, prev.styleId);
      const texNode = mix.textureId ? nodeById.get(mix.textureId) : undefined;
      const textureOpacity =
        texNode && texNode.kind === "texture"
          ? texNode.defaultOpacity
          : prev.textureOpacity;

      return {
        ...prev,
        styleId,
        layoutId: mix.layoutId,
        animationIds: mix.animationIds,
        textureId: mix.textureId,
        textureOpacity,
        typographyId: mix.typographyId,
        telemetryIds: mix.telemetryIds,
        patternIds: mix.patternIds,
        motifIds: mix.motifIds,
        audioId: mix.audioId,
        audioMuted: mix.audioId ? false : prev.audioMuted,
        template: inferLabTemplateFromMix(mix),
      };
    });
    setActiveTab("labs");
  }, []);

  const isViewportLocked = activeTab === "relations" || activeTab === "labs";

  return (
    <>
      <TopCommandBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== "animations") setFocusedAnimationId(null);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={handleToggleReducedMotion}
        labAnimCount={labState.animationIds.length}
      />

      <main className="vault-main" data-locked={isViewportLocked}>
        <Suspense fallback={<TabLoadingSkeleton />}>
          {activeTab === "animations" && (
            <AnimationsLab
              searchQuery={searchQuery}
              motionEpoch={motionEpoch}
              reducedMotion={reducedMotion}
              focusedAnimationId={focusedAnimationId}
              onClearFocus={() => setFocusedAnimationId(null)}
              onCopy={handleCopy}
              onInspectCode={setCodeDrawerAnim}
              onJumpToNode={handleJumpToNode}
            />
          )}

          {activeTab === "styles" && (
            <StylesGallery
              searchQuery={searchQuery}
              activeStyleId={activeStyleId}
              onSelectStyle={setActiveStyleId}
              onCopy={handleCopy}
              onJumpToNode={handleJumpToNode}
            />
          )}

          {activeTab === "patterns" && (
            <PatternsGallery
              searchQuery={searchQuery}
              onCopy={handleCopy}
              onJumpToNode={handleJumpToNode}
              onOpenNodeInLab={handleOpenNodeInLab}
            />
          )}

          {activeTab === "foundations" && (
            <FoundationsView
              subView={foundationsSubView}
              onSubViewChange={setFoundationsSubView}
              searchQuery={searchQuery}
              reducedMotion={reducedMotion}
              onCopy={handleCopy}
              onJumpToNode={handleJumpToNode}
              onOpenNodeInLab={handleOpenNodeInLab}
            />
          )}

          {activeTab === "relations" && (
            <RelationsExplorer
              searchQuery={searchQuery}
              activeLabStyleId={labState.styleId}
              reducedMotion={reducedMotion}
              onClearGlobalSearch={() => setSearchQuery("")}
              onCopy={handleCopy}
              onJumpToNode={handleJumpToNode}
              onOpenNodeInLab={handleOpenNodeInLab}
              onOpenHybridInLab={handleOpenHybridInLab}
              onOpenMixInLab={handleOpenMixInLab}
            />
          )}

          {activeTab === "labs" && (
            <MixLabsStudio
              labState={labState}
              onUpdateLabState={setLabState}
              motionEpoch={motionEpoch}
              reducedMotion={reducedMotion}
              onCopy={handleCopy}
            />
          )}

          {activeTab === "references" && (
            <ReferencesView searchQuery={searchQuery} onCopy={handleCopy} />
          )}
        </Suspense>
      </main>

      <CodeDrawer
        animation={codeDrawerAnim}
        onClose={() => setCodeDrawerAnim(null)}
        onCopy={handleCopy}
      />

      {toast && (
        <div className="toast-container" role="status" aria-live="polite">
          <CheckCircle2 size={15} color="#34d399" style={{ flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--fui-signal-ok)",
              }}
            >
              {toast.label}
            </div>
            <div className="toast-cmd">{toast.preview}</div>
          </div>
        </div>
      )}
    </>
  );
}
