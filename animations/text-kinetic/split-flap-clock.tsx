/**
 * Adapted from @8starlabs-ui (`https://ui.8starlabs.com/r/flip-clock.json`).
 * License: MIT.
 * Zero-dependency 3D perspective mid-hinged split-flap card display with reduced-motion fallback.
 */
import { useState, type CSSProperties } from "react";

const KEYFRAMES = `
@keyframes uv-split-flap-top {
  0% { transform: rotateX(0deg); }
  100% { transform: rotateX(-90deg); }
}
@keyframes uv-split-flap-bottom {
  0% { transform: rotateX(90deg); }
  100% { transform: rotateX(0deg); }
}
@media (prefers-reduced-motion: reduce) {
  .uv-split-flap-top-leaf,
  .uv-split-flap-bottom-leaf {
    animation: none !important;
    display: none !important;
  }
}
`;

const TILE_WIDTH = 54;
const TILE_HEIGHT = 68;

const HALF_BASE: CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  height: "50%",
  overflow: "hidden",
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
};

const GLYPH_BASE: CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  height: "200%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  fontSize: 34,
  fontWeight: 700,
  lineHeight: 1,
  fontVariantNumeric: "tabular-nums",
  color: "var(--fui-ink, #e8ecf2)",
  userSelect: "none",
};

export function SplitFlapClock() {
  const [count, setCount] = useState(42);
  const [prevCount, setPrevCount] = useState(42);
  const [flipKey, setFlipKey] = useState(0);

  const digits = String(count).padStart(2, "0").split("");
  const prevDigits = String(prevCount).padStart(2, "0").split("");

  const bump = () => {
    setPrevCount(count);
    setCount((c) => (c + 1) % 100);
    setFlipKey((k) => k + 1);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <style>{KEYFRAMES}</style>
      <div style={{ display: "flex", gap: 8 }}>
        {digits.map((digit, idx) => {
          const prevDigit = prevDigits[idx] ?? digit;
          const changed = flipKey > 0 && prevDigit !== digit;

          return (
            <div
              key={idx}
              data-split-flap-digit={digit}
              style={{
                position: "relative",
                width: TILE_WIDTH,
                height: TILE_HEIGHT,
                borderRadius: 6,
                background: "var(--fui-surface, #15181e)",
                border: "1px solid var(--fui-border, rgba(255,255,255,0.16))",
                perspective: 360,
                transformStyle: "preserve-3d",
                overflow: "hidden",
              }}
            >
              {/* Static Upper Half (incoming/current digit) */}
              <div
                data-flap-half="top"
                style={{
                  ...HALF_BASE,
                  top: 0,
                  background: "var(--fui-elevated, #1b2029)",
                }}
              >
                <span style={{ ...GLYPH_BASE, top: 0 }}>{digit}</span>
              </div>

              {/* Static Lower Half (current digit at rest, outgoing digit beneath unfolding leaf) */}
              <div
                data-flap-half="bottom"
                style={{
                  ...HALF_BASE,
                  bottom: 0,
                  background: "var(--fui-surface, #15181e)",
                }}
              >
                <span style={{ ...GLYPH_BASE, top: "-100%" }}>
                  {changed ? prevDigit : digit}
                </span>
              </div>

              {/* Animated 3D Hinged Leaves (only on changed digits) */}
              {changed && (
                <>
                  <div
                    key={`top-${flipKey}`}
                    aria-hidden="true"
                    className="uv-split-flap-top-leaf"
                    style={{
                      ...HALF_BASE,
                      top: 0,
                      zIndex: 3,
                      background: "var(--fui-elevated, #1b2029)",
                      transformOrigin: "50% 100%",
                      animation: "uv-split-flap-top 180ms cubic-bezier(0.37, 0, 0.63, 1) forwards",
                    }}
                  >
                    <span style={{ ...GLYPH_BASE, top: 0 }}>{prevDigit}</span>
                  </div>

                  <div
                    key={`bot-${flipKey}`}
                    aria-hidden="true"
                    className="uv-split-flap-bottom-leaf"
                    style={{
                      ...HALF_BASE,
                      bottom: 0,
                      zIndex: 4,
                      background: "var(--fui-surface, #15181e)",
                      transformOrigin: "50% 0%",
                      transform: "rotateX(90deg)",
                      animation: "uv-split-flap-bottom 180ms cubic-bezier(0.22, 1, 0.36, 1) 180ms forwards",
                    }}
                  >
                    <span style={{ ...GLYPH_BASE, top: "-100%" }}>{digit}</span>
                  </div>
                </>
              )}

              {/* Center Hinge Divider */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  height: 1.5,
                  transform: "translateY(-50%)",
                  background: "var(--fui-canvas, #090a0c)",
                  zIndex: 5,
                  pointerEvents: "none",
                }}
              />
            </div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={bump}
        style={{
          padding: "4px 10px",
          borderRadius: 3,
          border: "1px solid var(--fui-border, rgba(255,255,255,0.18))",
          background: "var(--fui-surface, #15181e)",
          color: "var(--fui-ink, #e8ecf2)",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 10,
          cursor: "pointer",
        }}
      >
        FLIP NEXT (+1)
      </button>
    </div>
  );
}
