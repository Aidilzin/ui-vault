import { useEffect, useMemo } from "react";
import {
  defaultLayoutPlan,
  generateLayoutPlan,
  type LayoutCtx,
  type LayoutPlan,
  type LayoutTemplateId,
} from "../../lib/lab-layout-gen";
import { useScatterOptional } from "./ScatterProvider";

/**
 * Deterministic layout plan for a template, derived from the Labs seed. Publishes the plan
 * summary to the Variation chip and clears it on unmount. Without a ScatterProvider the
 * original (hard-coded) arrangement is returned.
 */
export function useLayoutPlan(template: LayoutTemplateId, ctx: LayoutCtx): LayoutPlan {
  const scatter = useScatterOptional();
  const seed = scatter?.seed ?? null;
  const setLayoutSummary = scatter?.setLayoutSummary;
  const ctxKey = JSON.stringify([ctx.active ?? {}, !!ctx.hasSplitPane]);

  const plan = useMemo(
    () => (seed === null ? defaultLayoutPlan(template, ctx) : generateLayoutPlan(template, seed, ctx)),
    // ctx is represented by ctxKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [template, seed, ctxKey]
  );

  const summary = plan.summary;
  useEffect(() => {
    if (!setLayoutSummary || !summary) return;
    setLayoutSummary(summary);
    return () => setLayoutSummary(null);
  }, [setLayoutSummary, summary]);

  return plan;
}
