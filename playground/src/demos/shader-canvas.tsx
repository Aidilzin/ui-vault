import { useState } from "react";
import { BayerDither } from "@vault/animations/shader-canvas/bayer-dither";
import { AsciiFilter } from "@vault/animations/shader-canvas/ascii-filter";
import {
  OrbitalCanvas,
  type OrbitHub,
} from "@vault/animations/shader-canvas/orbital-canvas";
import { PixelCard } from "@vault/animations/shader-canvas/pixel-card";
import { PixelHoverGrid } from "@vault/animations/shader-canvas/pixel-hover-grid";
import { CrtGrainOverlay } from "@vault/animations/shader-canvas/crt-grain-overlay";
import { AuroraMeshBg } from "@vault/animations/shader-canvas/aurora-mesh-bg";
import { SvgRipplePulse } from "@vault/animations/shader-canvas/svg-ripple-pulse";
import { MeteorShower } from "@vault/animations/shader-canvas/meteor-shower";
import { EclipseOrb } from "@vault/animations/shader-canvas/eclipse-orb";
import { FlickeringTelemetryGrid } from "@vault/animations/shader-canvas/flickering-telemetry-grid";
import { CausticsShaderBg } from "@vault/animations/shader-canvas/caustics-shader-bg";
import type { DemoMap, DemoProps } from "./types";

const SAMPLE_ORBIT_HUBS: OrbitHub[] = [
  {
    id: "precision",
    label: "Precision",
    ring: 0,
    satellites: [
      { id: "s1", color: "#38bdf8" },
      { id: "s2", color: "#cbd5e1" },
      { id: "s3", color: "#34d399" },
      { id: "s4", color: "#38bdf8" },
    ],
  },
  {
    id: "retro",
    label: "Retro",
    ring: 1,
    satellites: [
      { id: "r1", color: "#f59e0b" },
      { id: "r2", color: "#cbd5e1" },
      { id: "r3", color: "#38bdf8" },
      { id: "r4", color: "#cbd5e1" },
      { id: "r5", color: "#f59e0b" },
    ],
  },
  {
    id: "rebel",
    label: "Rebel",
    ring: 1,
    satellites: [
      { id: "k1", color: "#f43f5e" },
      { id: "k2", color: "#cbd5e1" },
      { id: "k3", color: "#f43f5e" },
    ],
  },
  {
    id: "spatial",
    label: "Spatial",
    ring: 2,
    satellites: [
      { id: "p1", color: "#38bdf8" },
      { id: "p2", color: "#34d399" },
      { id: "p3", color: "#cbd5e1" },
      { id: "p4", color: "#34d399" },
      { id: "p5", color: "#f59e0b" },
      { id: "p6", color: "#cbd5e1" },
    ],
  },
];

function BayerDitherDemo({ motionEpoch }: DemoProps) {
  const [ditherAnimate, setDitherAnimate] = useState(true);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ border: "1px solid var(--fui-border-strong)", lineHeight: 0 }}>
        <BayerDither
          key={motionEpoch}
          width={320}
          height={136}
          pixelSize={4}
          darkColor="#0b0c0a"
          lightColor="#f2f0e6"
          animate={ditherAnimate}
        />
      </div>
      <button
        type="button"
        className="btn-fui"
        onClick={() => setDitherAnimate((v) => !v)}
      >
        <span>{ditherAnimate ? "Pause Shader" : "Resume Shader"}</span>
      </button>
    </div>
  );
}

function AsciiFilterDemo({ motionEpoch }: DemoProps) {
  const [asciiAnimate, setAsciiAnimate] = useState(true);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: "100%" }}>
      <div
        style={{
          background: "#050608",
          border: "1px solid var(--fui-border)",
          borderRadius: 3,
          padding: "8px 10px",
          color: "#34d399",
          fontSize: 9,
          overflow: "hidden",
          maxWidth: "100%",
        }}
      >
        <AsciiFilter key={motionEpoch} cols={44} rows={11} animate={asciiAnimate} />
      </div>
      <button
        type="button"
        className="btn-fui"
        onClick={() => setAsciiAnimate((v) => !v)}
      >
        <span>{asciiAnimate ? "Freeze Frame" : "Resume Wave"}</span>
      </button>
    </div>
  );
}

function OrbitalCanvasDemo({ motionEpoch }: DemoProps) {
  const [orbitLightBg, setOrbitLightBg] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "100%" }}>
      <div
        style={{
          background: orbitLightBg
            ? "radial-gradient(ellipse at 50% 50%, #2b364d 0%, #1a2233 65%, #121826 100%)"
            : "radial-gradient(ellipse at 50% 50%, #192236 0%, #0e1422 65%, #090d16 100%)",
          border: "1px solid var(--fui-border-strong)",
          borderRadius: 4,
          overflow: "hidden",
          maxWidth: "100%",
        }}
      >
        <OrbitalCanvas
          key={motionEpoch}
          hubs={SAMPLE_ORBIT_HUBS}
          width={380}
          height={210}
          orbitSpeedMultiplier={0.75}
          clusterSpreadC={8.5}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <span className="fui-mono-label">Hover canvas to freeze orbit</span>
        <button
          type="button"
          className="btn-fui"
          onClick={() => setOrbitLightBg((v) => !v)}
        >
          <span>Backdrop: {orbitLightBg ? "Bright Slate" : "Deep Navy"}</span>
        </button>
      </div>
    </div>
  );
}

function PixelCardDemo({ motionEpoch }: DemoProps) {
  return (
    <PixelCard
      key={motionEpoch}
      style={{ width: "100%", maxWidth: 300, padding: "26px 20px", textAlign: "center" }}
    >
      <div className="fui-mono-label" style={{ color: "var(--fui-signal-active)" }}>
        CANVAS PIXEL BLOOM
      </div>
      <div style={{ marginTop: 6, fontSize: 13 }}>Hover card to ignite pixel shimmer</div>
    </PixelCard>
  );
}

function PixelHoverGridDemo({ motionEpoch }: DemoProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <PixelHoverGrid key={motionEpoch} width={310} height={136} cellSize={16} />
      <span className="fui-mono-label">Hover grid cells for proximity decay trail</span>
    </div>
  );
}

function CrtGrainOverlayDemo({ motionEpoch }: DemoProps) {
  return (
    <CrtGrainOverlay
      key={motionEpoch}
      opacity={0.22}
      style={{ width: "100%", maxWidth: 310, padding: "24px 20px", textAlign: "center" }}
    >
      <div className="fui-mono-label" style={{ color: "#34d399" }}>
        CRT // PHOSPHOR SCANLINES
      </div>
      <div style={{ marginTop: 6, fontSize: 15, fontWeight: 600 }}>
        Stepped Procedural Grain
      </div>
    </CrtGrainOverlay>
  );
}

function AuroraMeshBgDemo() {
  return (
    <AuroraMeshBg style={{ width: "100%", maxWidth: 320, padding: "28px 20px", textAlign: "center" }}>
      <div className="fui-mono-label" style={{ color: "#fcfdff" }}>
        AMBIENT AURORA MESH
      </div>
      <div style={{ marginTop: 4, fontSize: 13, color: "#cbd5e1" }}>
        Slow drifting multi-stop dark horizon
      </div>
    </AuroraMeshBg>
  );
}

function SvgRipplePulseDemo() {
  return <SvgRipplePulse color="#38bdf8" label="RADAR" />;
}

function MeteorShowerDemo() {
  return (
    <MeteorShower style={{ width: "100%", maxWidth: 320, padding: "28px 20px", textAlign: "center" }}>
      <div className="fui-mono-label" style={{ color: "#38bdf8" }}>CSS METEOR STREAKS</div>
      <div style={{ marginTop: 4, fontSize: 14, fontWeight: 600 }}>Nocturnal Trajectory Field</div>
    </MeteorShower>
  );
}

export const shaderCanvasDemos: DemoMap = {
  "bayer-dither": BayerDitherDemo,
  "ascii-filter": AsciiFilterDemo,
  "orbital-canvas": OrbitalCanvasDemo,
  "pixel-card": PixelCardDemo,
  "pixel-hover-grid": PixelHoverGridDemo,
  "crt-grain-overlay": CrtGrainOverlayDemo,
  "aurora-mesh-bg": AuroraMeshBgDemo,
  "svg-ripple-pulse": SvgRipplePulseDemo,
  "meteor-shower": MeteorShowerDemo,
  "eclipse-orb": () => <EclipseOrb />,
  "flickering-telemetry-grid": ({ motionEpoch }) => (
    <div style={{ width: "100%", maxWidth: 330, height: 144, border: "1px solid var(--fui-border-strong)", borderRadius: 4, overflow: "hidden", background: "#090a0c" }}>
      <FlickeringTelemetryGrid key={motionEpoch} squareSize={4} gridGap={6} color="#38bdf8" />
    </div>
  ),
  "caustics-shader-bg": ({ motionEpoch }) => (
    <div style={{ width: "100%", maxWidth: 330, height: 144, border: "1px solid var(--fui-border-strong)", borderRadius: 6, overflow: "hidden", background: "#07101d" }}>
      <CausticsShaderBg key={motionEpoch} accent="#38bdf8" />
    </div>
  ),
};
