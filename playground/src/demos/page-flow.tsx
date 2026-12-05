import { useRef, useState } from "react";
import { CurtainWipeTransition } from "@vault/animations/page-flow/curtain-wipe-transition";
import { StairShutterTransition } from "@vault/animations/page-flow/stair-shutter-transition";
import { SharedElementMorph } from "@vault/animations/page-flow/shared-element-morph";
import { CounterCurtainIntro } from "@vault/animations/page-flow/counter-curtain-intro";
import { ExpandingFrameIntro } from "@vault/animations/page-flow/expanding-frame-intro";
import { ContextMorphCursor } from "@vault/animations/page-flow/context-morph-cursor";
import { CursorMediaList } from "@vault/animations/page-flow/cursor-media-list";
import { HorizontalScrollTrack } from "@vault/animations/page-flow/horizontal-scroll-track";
import { CurtainStackSections } from "@vault/animations/page-flow/curtain-stack-sections";
import { ClipRevealMedia } from "@vault/animations/page-flow/clip-reveal-media";
import { StickyCurtainFooter } from "@vault/animations/page-flow/sticky-curtain-footer";
import type { DemoMap, DemoProps } from "./types";

function CurtainWipeDemo({ motionEpoch }: DemoProps) {
  const [route, setRoute] = useState<"INDEX" | "CASE 01">("INDEX");
  const [wiping, setWiping] = useState(false);

  return (
    <div
      key={motionEpoch}
      style={{
        position: "relative",
        width: "100%",
        height: 150,
        borderRadius: 6,
        overflow: "hidden",
        border: "1px solid var(--fui-border)",
        background: "var(--fui-surface)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
      }}
    >
      <span className="fui-mono-label" style={{ color: "var(--fui-signal-active)" }}>
        ACTIVE ROUTE // {route}
      </span>
      <button
        type="button"
        className="btn-fui btn-fui-primary"
        onClick={() => !wiping && setWiping(true)}
      >
        <span>Wipe to {route === "INDEX" ? "CASE 01" : "INDEX"}</span>
      </button>
      <CurtainWipeTransition
        active={wiping}
        contained
        label={route === "INDEX" ? "CASE 01" : "INDEX"}
        onMidpoint={() => setRoute((r) => (r === "INDEX" ? "CASE 01" : "INDEX"))}
        onComplete={() => setWiping(false)}
      />
    </div>
  );
}

function StairShutterDemo({ motionEpoch }: DemoProps) {
  const [view, setView] = useState<"GALLERY" | "ARCHIVE">("GALLERY");
  const [active, setActive] = useState(false);

  return (
    <div
      key={motionEpoch}
      style={{
        position: "relative",
        width: "100%",
        height: 150,
        borderRadius: 6,
        overflow: "hidden",
        border: "1px solid var(--fui-border)",
        background: "var(--fui-surface)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
      }}
    >
      <span className="fui-mono-label" style={{ color: "var(--fui-signal-active)" }}>
        VIEW // {view}
      </span>
      <button
        type="button"
        className="btn-fui btn-fui-primary"
        onClick={() => !active && setActive(true)}
      >
        <span>Shutter Sweep</span>
      </button>
      <StairShutterTransition
        active={active}
        contained
        columns={5}
        onMidpoint={() => setView((v) => (v === "GALLERY" ? "ARCHIVE" : "GALLERY"))}
        onComplete={() => setActive(false)}
      />
    </div>
  );
}

function SharedElementMorphDemo({ motionEpoch }: DemoProps) {
  return (
    <div key={motionEpoch} style={{ width: "100%" }}>
      <SharedElementMorph contained />
    </div>
  );
}

function CounterCurtainDemo({ motionEpoch }: DemoProps) {
  const [replay, setReplay] = useState(0);
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 150,
        borderRadius: 6,
        overflow: "hidden",
        border: "1px solid var(--fui-border)",
        background: "var(--fui-surface)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }}
    >
      <span className="fui-mono-label">HERO REVEALED</span>
      <button
        type="button"
        className="btn-fui"
        onClick={() => setReplay((n) => n + 1)}
      >
        <span>Replay 00 → 100%</span>
      </button>
      <CounterCurtainIntro
        replayKey={replay + motionEpoch}
        contained
        brandLabel="UI VAULT"
      />
    </div>
  );
}

function ExpandingFrameDemo({ motionEpoch }: DemoProps) {
  const [replay, setReplay] = useState(0);
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 150,
        borderRadius: 6,
        overflow: "hidden",
        border: "1px solid var(--fui-border)",
        background: "var(--fui-surface)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }}
    >
      <span className="fui-mono-label">FULL-BLEED STAGE</span>
      <button
        type="button"
        className="btn-fui"
        onClick={() => setReplay((n) => n + 1)}
      >
        <span>Replay Aperture</span>
      </button>
      <ExpandingFrameIntro replayKey={replay + motionEpoch} contained />
    </div>
  );
}

function ContextMorphCursorDemo({ motionEpoch }: DemoProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  return (
    <div
      key={motionEpoch}
      ref={boxRef}
      style={{
        position: "relative",
        width: "100%",
        height: 146,
        borderRadius: 6,
        overflow: "hidden",
        border: "1px solid var(--fui-border)",
        background: "var(--fui-surface)",
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: 8,
        padding: 10,
      }}
    >
      {(["view", "drag", "play", "invert"] as const).map((mode) => (
        <div
          key={mode}
          data-cursor={mode}
          style={{
            borderRadius: 4,
            border: "1px dashed var(--fui-border-strong)",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          data-cursor=&quot;{mode}&quot;
        </div>
      ))}
      <ContextMorphCursor containerRef={boxRef} />
    </div>
  );
}

function CursorMediaListDemo({ motionEpoch }: DemoProps) {
  return (
    <div key={motionEpoch} style={{ width: "100%" }}>
      <CursorMediaList />
    </div>
  );
}

function HorizontalScrollTrackDemo({ motionEpoch }: DemoProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  return (
    <div
      key={motionEpoch}
      ref={scrollerRef}
      style={{
        width: "100%",
        height: 165,
        overflowY: "auto",
        borderRadius: 6,
        border: "1px solid var(--fui-border)",
        padding: 10,
      }}
    >
      <HorizontalScrollTrack
        scrollContainerRef={scrollerRef}
        style={{ minHeight: 340 }}
      />
    </div>
  );
}

function CurtainStackSectionsDemo({ motionEpoch }: DemoProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  return (
    <div
      key={motionEpoch}
      ref={scrollerRef}
      style={{
        width: "100%",
        height: 170,
        overflowY: "auto",
        borderRadius: 6,
        border: "1px solid var(--fui-border)",
        padding: 10,
      }}
    >
      <CurtainStackSections scrollContainerRef={scrollerRef} />
    </div>
  );
}

function ClipRevealMediaDemo({ motionEpoch }: DemoProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  return (
    <div
      key={motionEpoch}
      ref={scrollerRef}
      style={{
        width: "100%",
        height: 165,
        overflowY: "auto",
        borderRadius: 6,
        border: "1px solid var(--fui-border)",
        padding: 10,
      }}
    >
      <div style={{ height: 40, fontSize: 10, fontFamily: "var(--font-mono)", opacity: 0.7 }}>
        ↓ SCROLL TO SCRUB CLIP-PATH
      </div>
      <ClipRevealMedia scrollContainerRef={scrollerRef} aspectRatio="16 / 8" />
      <div style={{ height: 48 }} />
    </div>
  );
}

function StickyCurtainFooterDemo({ motionEpoch }: DemoProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  return (
    <div
      key={motionEpoch}
      ref={scrollerRef}
      style={{
        width: "100%",
        height: 165,
        overflowY: "auto",
        borderRadius: 6,
        border: "1px solid var(--fui-border)",
      }}
    >
      <StickyCurtainFooter
        scrollContainerRef={scrollerRef}
        content={
          <div style={{ padding: 14, minHeight: 155 }}>
            <div className="fui-mono-label" style={{ color: "var(--fui-signal-active)" }}>
              SURFACE CONTENT (Z-INDEX 2)
            </div>
            <p style={{ fontSize: 12, margin: "8px 0 0", opacity: 0.8 }}>
              Scroll down inside this frame to unveil the tucked curtain footer beneath.
            </p>
          </div>
        }
      />
    </div>
  );
}

export const pageFlowDemos: DemoMap = {
  "curtain-wipe-transition": CurtainWipeDemo,
  "stair-shutter-transition": StairShutterDemo,
  "shared-element-morph": SharedElementMorphDemo,
  "counter-curtain-intro": CounterCurtainDemo,
  "expanding-frame-intro": ExpandingFrameDemo,
  "context-morph-cursor": ContextMorphCursorDemo,
  "cursor-media-list": CursorMediaListDemo,
  "horizontal-scroll-track": HorizontalScrollTrackDemo,
  "curtain-stack-sections": CurtainStackSectionsDemo,
  "clip-reveal-media": ClipRevealMediaDemo,
  "sticky-curtain-footer": StickyCurtainFooterDemo,
};
