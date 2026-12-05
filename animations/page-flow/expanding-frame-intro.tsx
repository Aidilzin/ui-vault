import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface ExpandingFrameIntroProps {
  /** Increment to replay the centered clip-path expansion reveal. */
  replayKey?: number;
  /** Mount strictly inside a relative container (true) or full viewport (false). */
  contained?: boolean;
  /** Optional caption shown inside the expanding aperture. */
  caption?: string;
  /** Explicit reduced-motion override for playground simulation. */
  reducedMotion?: boolean;
  /** Optional custom media/artwork rendered inside the expanding frame. */
  children?: ReactNode;
  /** Callback fired once the aperture expands to full bleed and fades clear. */
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * Clean-room centered masked media viewport expanding via clip-path + inner de-zoom
 * into a full-bleed hero reveal.
 */
export function ExpandingFrameIntro({
  replayKey = 0,
  contained = false,
  caption = "REEL 2026 // EXPANDING FRAME",
  reducedMotion = false,
  children,
  onComplete,
  className = "",
  style,
}: ExpandingFrameIntroProps) {
  const [stage, setStage] = useState<"framed" | "expanded" | "done">("framed");
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced) {
      setStage("done");
      completeRef.current?.();
      return;
    }

    setStage("framed");
    const t1 = window.setTimeout(() => setStage("expanded"), 180);
    const t2 = window.setTimeout(() => {
      setStage("done");
      completeRef.current?.();
    }, 960);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [replayKey, reducedMotion]);

  if (stage === "done") return null;

  const isExpanded = stage === "expanded";

  return (
    <div
      className={className}
      aria-hidden="true"
      data-flow-intro="expanding-frame"
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        zIndex: 52,
        background: "var(--flow-curtain, var(--fui-canvas, #0f1115))",
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        opacity: isExpanded ? 0 : 1,
        transition: "opacity 280ms ease 460ms",
        pointerEvents: isExpanded ? "none" : "all",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: isExpanded
            ? "inset(0% 0% 0% 0% round 0px)"
            : "inset(24% 26% 24% 26% round 8px)",
          transition: "clip-path 620ms cubic-bezier(0.76, 0, 0.24, 1)",
          overflow: "hidden",
          display: "grid",
          placeItems: "center",
          background:
            "radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--flow-accent, var(--fui-accent, #38bdf8)) 38%, transparent), transparent 60%), var(--flow-surface, var(--fui-surface, #15181e))",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "grid",
            placeItems: "center",
            transform: isExpanded ? "scale(1)" : "scale(1.1)",
            transition: "transform 680ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {children ?? (
            <div
              style={{
                textAlign: "center",
                padding: 16,
                color: "var(--flow-ink, var(--fui-ink, #e8ecf2))",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, monospace)",
                  fontSize: 10.5,
                  letterSpacing: "0.16em",
                  color: "var(--flow-accent, var(--fui-accent, #38bdf8))",
                }}
              >
                {caption}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ExpandingFrameIntro;
