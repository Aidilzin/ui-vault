import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { ResolvedStyleTheme } from "../../lib/style-theme";
import { rngFor, type Rng } from "../../lib/lab-random";
import {
  assignScatter,
  isScatterId,
  type ForcedFx,
  type ScatterAssignment,
  type ScatterTargetDef,
  type TargetKind,
} from "../../lib/lab-scatter";

export interface ScatterContextValue {
  seed: number;
  /** Selected decorator ids that participate in scatter (stable, sorted). */
  selectedIds: string[];
  theme: ResolvedStyleTheme;
  reducedMotion: boolean;
  epoch: number;
  scrollRef: RefObject<HTMLElement | null> | null;
  assignment: ScatterAssignment;
  register: (id: string, kind: TargetKind) => void;
  unregister: (id: string) => void;
  /** Part C hook: layout generators publish their summary ("Hero offset · Cards bento") here. */
  setLayoutSummary: (summary: string | null) => void;
}

const ScatterContext = createContext<ScatterContextValue | null>(null);

export function useScatterOptional(): ScatterContextValue | null {
  return useContext(ScatterContext);
}

export function useScatter(): ScatterContextValue {
  const ctx = useContext(ScatterContext);
  if (!ctx) throw new Error("useScatter must be used inside <ScatterProvider>");
  return ctx;
}

/**
 * Independent seeded stream for a namespace, e.g. `useSeededRng("layout")` for Part C.
 * Returns a factory so each call site starts the stream fresh (deterministic per render).
 */
export function useSeededRng(namespace: string): () => Rng {
  const ctx = useContext(ScatterContext);
  const seed = ctx?.seed ?? 0;
  return useCallback(() => rngFor(seed, namespace), [seed, namespace]);
}

export function ScatterProvider({
  seed,
  animationIds,
  theme,
  reducedMotion,
  epoch,
  scrollRef,
  fxAssign,
  onSummaryChange,
  children,
}: {
  seed: number;
  animationIds: readonly string[];
  theme: ResolvedStyleTheme;
  reducedMotion: boolean;
  epoch: number;
  scrollRef: RefObject<HTMLElement | null> | null;
  /** Softboard links: effects forced onto every target of a kind / a named component slot. */
  fxAssign?: ForcedFx;
  /** Receives the combined variation summary (layout summary + scatter summary). */
  onSummaryChange?: (summary: string) => void;
  children: ReactNode;
}) {
  // Target registry lives in a ref; a version counter batches all registrations of one
  // commit into a single re-render (layout effects run before paint, so nothing flashes).
  const registry = useRef(new Map<string, TargetKind>());
  const [version, setVersion] = useState(0);
  const [layoutSummary, setLayoutSummary] = useState<string | null>(null);

  const register = useCallback((id: string, kind: TargetKind) => {
    if (registry.current.get(id) === kind) return;
    registry.current.set(id, kind);
    setVersion((v) => v + 1);
  }, []);

  const unregister = useCallback((id: string) => {
    if (!registry.current.delete(id)) return;
    setVersion((v) => v + 1);
  }, []);

  const selectedIds = useMemo(
    () => Array.from(new Set(animationIds.filter(isScatterId))).sort(),
    [animationIds]
  );
  const selectedKey = selectedIds.join(",");

  const fxKey = fxAssign
    ? Object.entries(fxAssign)
        .map(([k, ids]) => `${k}:${ids.join("+")}`)
        .join(",")
    : "";

  const result = useMemo(() => {
    const targets: ScatterTargetDef[] = Array.from(registry.current, ([id, kind]) => ({
      id,
      kind,
    }));
    return assignScatter(selectedIds, targets, seed, fxAssign ?? {});
    // fxKey stands in for fxAssign identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, selectedKey, seed, fxKey]);

  const value = useMemo<ScatterContextValue>(
    () => ({
      seed,
      selectedIds,
      theme,
      reducedMotion,
      epoch,
      scrollRef,
      assignment: result.assignment,
      register,
      unregister,
      setLayoutSummary,
    }),
    // selectedKey stands in for selectedIds identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed, selectedKey, theme, reducedMotion, epoch, scrollRef, result, register, unregister]
  );

  const combinedSummary = [layoutSummary, result.pinnedSummary, result.summary]
    .filter(Boolean)
    .join(" · ");
  useEffect(() => {
    onSummaryChange?.(combinedSummary);
  }, [combinedSummary, onSummaryChange]);

  return <ScatterContext.Provider value={value}>{children}</ScatterContext.Provider>;
}
