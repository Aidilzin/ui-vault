import type { CSSProperties, ReactNode } from "react";

import { BorderSpotlight } from "@vault/animations/cursor-reactive/border-spotlight";
import { StarBorder } from "@vault/animations/cursor-reactive/star-border";
import { CrosshairReticle } from "@vault/animations/cursor-reactive/crosshair-reticle";
import { BorderBeam } from "@vault/animations/cursor-reactive/border-beam";
import { FlipCard } from "@vault/animations/layout-morph/flip-card";
import { BlurFade } from "@vault/animations/layout-morph/blur-fade";
import { PixelCard } from "@vault/animations/shader-canvas/pixel-card";
import { LiquidGlassSurface } from "@vault/animations/physics-optics/liquid-glass-filter";
import { SpringTiltCard } from "@vault/animations/physics-optics/spring-tilt-card";
import { GlareHover } from "@vault/animations/physics-optics/glare-hover";
import { SvgTurbulenceHover } from "@vault/animations/physics-optics/svg-turbulence-hover";
import { HolographicFoilCard } from "@vault/animations/physics-optics/holographic-foil-card";
import { FlutedGlassPanel } from "@vault/animations/physics-optics/fluted-glass-panel";
import { ClickSpark } from "@vault/animations/micro-feedback/click-spark";

import type { ResolvedStyleTheme } from "../../lib/style-theme";
import {
  INLINE_FX,
  scatterRole,
  type ScatterInstance,
  type TargetKind,
} from "../../lib/lab-scatter";
import { ScatterMagnet, ScatterScale, ScatterSkew } from "./ScatterMotion";

export interface ComposeCtx {
  theme: ResolvedStyleTheme;
  epoch: number;
  kind: TargetKind;
  reducedMotion: boolean;
  /** Stable index of the target within its group (used for staggered entrances). */
  index?: number;
  /** Layout key for flip-card (FLIP re-measures when it changes). */
  layoutKey?: string | number | boolean;
  /** Stable id for React keys. */
  targetId: string;
}

const ROLE_ORDER = ["surface-optic", "transform", "entrance", "click-fx"] as const;

const FILL_KINDS = new Set<TargetKind>(["card", "media", "panel", "heading", "component"]);

function wrapOne(node: ReactNode, inst: ScatterInstance, ctx: ComposeCtx): ReactNode {
  const { theme, epoch, targetId } = ctx;
  const fill = FILL_KINDS.has(ctx.kind);
  const box: CSSProperties = fill ? { height: "100%" } : { display: "inline-block" };
  const p = inst.params;
  const key = `${inst.animId}-${targetId}-${epoch}`;

  switch (inst.animId) {
    // surface-optic (innermost)
    case "svg-turbulence-hover":
      return <SvgTurbulenceHover key={key} maxScale={16}>{node}</SvgTurbulenceHover>;
    case "crosshair-reticle":
      return (
        <CrosshairReticle key={key} color={theme.accent} style={box}>
          {node}
        </CrosshairReticle>
      );
    case "pixel-card":
      return (
        <PixelCard
          key={key}
          colors={[theme.accent, theme.accentAlt, theme.surfaceMuted]}
          style={box}
        >
          {node}
        </PixelCard>
      );
    case "glare-hover":
      return (
        <GlareHover
          key={key}
          width="100%"
          height="100%"
          background={theme.surface}
          borderColor={theme.border}
          borderRadius={theme.radius}
          glareColor={theme.accent}
          glareOpacity={0.4}
          rimGlint
        >
          {node}
        </GlareHover>
      );
    case "star-border":
      return (
        <StarBorder key={key} color={theme.accent} speedSec={p.speed ?? 4.5} style={box}>
          {node}
        </StarBorder>
      );
    case "border-beam":
      return (
        <BorderBeam
          key={key}
          colorFrom={theme.accent}
          colorTo={theme.accentAlt}
          durationSec={p.speed ?? 4.5}
          style={box}
        >
          {node}
        </BorderBeam>
      );
    case "border-spotlight":
      return (
        <BorderSpotlight
          key={key}
          spotlightColor={theme.accent}
          radius={p.radius ?? 190}
          style={{ ...box, borderRadius: theme.radius }}
        >
          {node}
        </BorderSpotlight>
      );
    case "fluted-glass-panel":
      return <FlutedGlassPanel key={key}>{node}</FlutedGlassPanel>;
    case "liquid-glass-filter":
      return (
        <LiquidGlassSurface
          key={key}
          blurPx={14}
          displacementScale={10}
          style={{ ...box, borderRadius: theme.radius }}
        >
          {node}
        </LiquidGlassSurface>
      );
    case "holographic-foil-card":
      return (
        <HolographicFoilCard key={key} style={{ ...box, padding: 0 }}>
          {node}
        </HolographicFoilCard>
      );
    case "flip-card":
      return (
        <FlipCard
          key={`flip-${targetId}`}
          layoutKey={ctx.layoutKey ?? "grid"}
          durationMs={260}
          style={box}
        >
          {node}
        </FlipCard>
      );

    // transform
    case "spring-tilt-card":
      return (
        <SpringTiltCard
          key={key}
          maxTiltDeg={p.tilt ?? 9}
          perspectivePx={760}
          style={box}
        >
          {node}
        </SpringTiltCard>
      );
    case "velocity-skew":
      return (
        <ScatterSkew key={`skew-${targetId}`} amp={p.amp ?? 4} style={box}>
          {node}
        </ScatterSkew>
      );
    case "scroll-sticky-scale":
      return (
        <ScatterScale key={`sss-${targetId}`} from={p.from ?? 0.94} style={box}>
          {node}
        </ScatterScale>
      );
    case "magnetic-button":
      return (
        <ScatterMagnet
          key={`mag-${targetId}`}
          strength={p.strength ?? 0.3}
          reducedMotion={ctx.reducedMotion}
        >
          {node}
        </ScatterMagnet>
      );

    // entrance
    case "blur-fade":
      return (
        <BlurFade
          key={key}
          delayMs={(p.delay ?? 0) + (ctx.index ?? 0) * 40}
          durationMs={420}
          style={box}
        >
          {node}
        </BlurFade>
      );

    // click-fx (outermost)
    case "click-spark":
      return (
        <ClickSpark
          key={`spark-${targetId}`}
          sparkColor={theme.accent}
          sparkCount={p.count ?? 10}
          style={{ display: "inline-block" }}
        >
          {node}
        </ClickSpark>
      );
    default:
      return node;
  }
}

/**
 * Wrap `node` in the scattered decorators assigned to one target.
 * Order outer -> inner: click-fx -> entrance -> transform -> surface-optic -> node.
 * Inline decorators (tactile/liquid-fill/shiny/count-up/odometer) are rendered by the
 * target's own children function and are skipped here.
 */
export function composeDecorators(
  node: ReactNode,
  instances: readonly ScatterInstance[],
  ctx: ComposeCtx
): ReactNode {
  let out = node;
  for (const role of ROLE_ORDER) {
    for (const inst of instances) {
      if (INLINE_FX.has(inst.animId)) continue;
      const r = scatterRole(inst.animId);
      if (r !== role) continue;
      out = wrapOne(out, inst, ctx);
    }
  }
  return out;
}
