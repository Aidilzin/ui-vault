import { useRef } from "react";
import { ScrollProgressBar } from "@vault/animations/scroll-driven/scroll-progress-bar";
import { ElasticColumnScroll } from "@vault/animations/scroll-driven/elastic-column-scroll";
import { ProgressiveBlurEdge } from "@vault/animations/scroll-driven/progressive-blur-edge";
import { InfiniteMarquee } from "@vault/animations/scroll-driven/infinite-marquee";
import { ScrollStickyScale } from "@vault/animations/scroll-driven/scroll-sticky-scale";
import { TracingScrollBeam } from "@vault/animations/scroll-driven/tracing-scroll-beam";
import { ScrollTrapStage } from "../components/ScrollTrapStage";
import type { DemoMap, DemoProps } from "./types";

function ScrollProgressBarDemo() {
  const scrollBoxRef = useRef<HTMLDivElement>(null);

  return (
    <div style={{ width: "100%", maxWidth: 320, display: "flex", flexDirection: "column", gap: 8 }}>
      <ScrollProgressBar containerRef={scrollBoxRef} color="#38bdf8" height={3} />
      <ScrollTrapStage scrollTargetRef={scrollBoxRef}>
        <div
          ref={scrollBoxRef}
          data-scroll-trap-target="true"
          style={{
            height: 112,
            overflowY: "auto",
            overscrollBehavior: "contain",
            padding: 10,
            background: "#0f1115",
            border: "1px solid var(--fui-border)",
            borderRadius: 3,
            fontSize: 11,
            color: "var(--fui-ink-muted)",
          }}
        >
          {Array.from({ length: 8 }, (_, idx) => (
            <div key={idx} style={{ padding: "5px 0", borderBottom: "1px solid var(--fui-border)" }}>
              FRAME TELEMETRY RECORD 0{idx + 1} — SCROLL TO ADVANCE RIBBON
            </div>
          ))}
        </div>
      </ScrollTrapStage>
    </div>
  );
}

function ElasticColumnScrollDemo({ motionEpoch }: DemoProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: "100%" }}>
      <ScrollTrapStage style={{ display: "flex", justifyContent: "center" }}>
        <ElasticColumnScroll key={motionEpoch} />
      </ScrollTrapStage>
      <span className="fui-mono-label">Scroll inside box for staggered column lag</span>
    </div>
  );
}

function ProgressiveBlurEdgeDemo() {
  return (
    <ScrollTrapStage style={{ maxWidth: 320 }}>
      <ProgressiveBlurEdge
        style={{
          width: "100%",
          border: "1px solid var(--fui-border)",
          borderRadius: 4,
          background: "#0f1115",
        }}
      >
        <div style={{ height: 132, overflowY: "auto", overscrollBehavior: "contain", padding: "10px 12px 44px", fontSize: 11, color: "var(--fui-ink-muted)" }}>
          {Array.from({ length: 8 }, (_, idx) => (
            <div key={idx} style={{ padding: "5px 0", borderBottom: "1px solid var(--fui-border)" }}>
              EVENT LOG #0{idx + 1} — PROGRESSIVE MASK BLUR EDGE
            </div>
          ))}
        </div>
      </ProgressiveBlurEdge>
    </ScrollTrapStage>
  );
}

function InfiniteMarqueeDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "100%" }}>
      <InfiniteMarquee
        items={["PRECISION", "MODERN CRAFT", "SPATIAL", "EDITORIAL", "RETRO", "KINETIC"]}
        durationSec={12}
      />
      <span className="fui-mono-label">Hover strip to pause seamless loop</span>
    </div>
  );
}

function ScrollStickyScaleDemo({ motionEpoch }: DemoProps) {
  return (
    <ScrollTrapStage style={{ display: "flex", justifyContent: "center" }}>
      <ScrollStickyScale key={motionEpoch} />
    </ScrollTrapStage>
  );
}

export const scrollDrivenDemos: DemoMap = {
  "scroll-progress-bar": ScrollProgressBarDemo,
  "elastic-column-scroll": ElasticColumnScrollDemo,
  "progressive-blur-edge": ProgressiveBlurEdgeDemo,
  "infinite-marquee": InfiniteMarqueeDemo,
  "scroll-sticky-scale": ScrollStickyScaleDemo,
  "tracing-scroll-beam": () => (
    <ScrollTrapStage style={{ display: "flex", justifyContent: "center" }}>
      <TracingScrollBeam />
    </ScrollTrapStage>
  ),
};
