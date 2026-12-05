import { useLayoutEffect, useMemo, type ReactNode } from "react";
import type { TargetKind, ScatterInstance } from "../../lib/lab-scatter";
import { composeDecorators } from "./composeDecorators";
import { useScatterOptional } from "./ScatterProvider";

export interface FxApi {
  /** Ids of the decorators scattered onto this target. */
  ids: string[];
  has: (animId: string) => boolean;
  param: (animId: string, key: string, fallback: number) => number;
}

const NO_INSTANCES: ScatterInstance[] = [];

/**
 * Registers a decorate-able element with the nearest ScatterProvider and wraps it in the
 * decorators the seeded scatter assigned to it. Without a provider it renders children as-is.
 *
 * `children` may be a function receiving the FxApi, for targets whose decorators swap the
 * element itself (tactile/liquid-fill buttons, shiny labels, count-up metrics).
 */
export function FxTarget({
  id,
  kind,
  index,
  layoutKey,
  slotClassName,
  slotStyle,
  children,
}: {
  id: string;
  kind: TargetKind;
  index?: number;
  layoutKey?: string | number | boolean;
  /** When given, the composed result is wrapped in a div with this class + data-composed-stack. */
  slotClassName?: string;
  slotStyle?: React.CSSProperties;
  children: ReactNode | ((fx: FxApi) => ReactNode);
}) {
  const ctx = useScatterOptional();
  const register = ctx?.register;
  const unregister = ctx?.unregister;

  useLayoutEffect(() => {
    if (!register || !unregister) return;
    register(id, kind);
    return () => unregister(id);
  }, [register, unregister, id, kind]);

  const instances = ctx?.assignment.get(id) ?? NO_INSTANCES;
  const fx = useMemo<FxApi>(
    () => ({
      ids: instances.map((i) => i.animId),
      has: (animId) => instances.some((i) => i.animId === animId),
      param: (animId, key, fallback) =>
        instances.find((i) => i.animId === animId)?.params[key] ?? fallback,
    }),
    [instances]
  );

  const inner = typeof children === "function" ? children(fx) : children;
  let node: ReactNode = inner;
  if (ctx && instances.length > 0) {
    node = composeDecorators(inner, instances, {
      theme: ctx.theme,
      epoch: ctx.epoch,
      kind,
      reducedMotion: ctx.reducedMotion,
      index,
      layoutKey,
      targetId: id,
    });
  }

  if (slotClassName !== undefined) {
    return (
      <div className={slotClassName} style={slotStyle} data-composed-stack={fx.ids.join(",")}>
        {node}
      </div>
    );
  }
  return <>{node}</>;
}

/**
 * Wraps a vault component's rendered slot so Softboard strings (`component:<id>` -> effects)
 * can force effects onto it. Random scatter never lands here, so unlinked components render as-is.
 */
export function ComponentFx({ id, children }: { id: string; children: ReactNode }) {
  return (
    <FxTarget id={`component:${id}`} kind="component">
      {children}
    </FxTarget>
  );
}
