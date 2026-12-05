import React, { useState } from "react";

export type HardStateMode = "ready" | "loading" | "empty" | "error";

export interface HardStateSurfaceProps {
  mode?: HardStateMode;
  allowSwitch?: boolean;
  onRetry?: () => void;
  /** Optional custom loading indicator (e.g. BrailleSpinner, OrbitalRingLoader, SteppedBlockLoader). */
  loadingIndicator?: React.ReactNode;
  /** Optional custom empty-state emblem (e.g. EmptyGlyphFrame). */
  emptyEmblem?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function HardStateSurface({
  mode: controlledMode,
  allowSwitch = true,
  onRetry,
  loadingIndicator,
  emptyEmblem,
  children,
  className = "",
}: HardStateSurfaceProps) {
  const [internalMode, setInternalMode] = useState<HardStateMode>("empty");
  const activeMode = controlledMode ?? internalMode;

  const modes: HardStateMode[] = ["ready", "loading", "empty", "error"];

  return (
    <div className={`pat-hard-root ${className}`.trim()} role="region" aria-live="polite">
      {allowSwitch && !controlledMode && (
        <div className="pat-hard-bar" role="tablist" aria-label="Surface state">
          {modes.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={activeMode === m}
              className="pat-hard-tab"
              data-active={activeMode === m}
              onClick={() => setInternalMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      <div className="pat-hard-body">
        {activeMode === "loading" && (
          <div className="pat-hard-skel" aria-busy="true" aria-label="Loading records">
            {loadingIndicator && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                {loadingIndicator}
              </div>
            )}
            <span className="pat-hard-line is-w60" />
            <span className="pat-hard-line is-w90" />
            <span className="pat-hard-line is-w75" />
          </div>
        )}

        {activeMode === "empty" && (
          <div className="pat-hard-center">
            {emptyEmblem ? (
              <div aria-hidden="true" style={{ display: "inline-flex", justifyContent: "center" }}>
                {emptyEmblem}
              </div>
            ) : (
              <div className="pat-hard-glyph" aria-hidden="true">◌</div>
            )}
            <div className="pat-hard-title">No deployments match filters</div>
            <p className="pat-hard-desc">Reset active facets or trigger a fresh preview build.</p>
            <button
              type="button"
              className="pat-hard-btn"
              onClick={() => setInternalMode("ready")}
            >
              Load Sample Records
            </button>
          </div>
        )}

        {activeMode === "error" && (
          <div className="pat-hard-center is-error" role="alert">
            <div className="pat-hard-glyph" aria-hidden="true">!</div>
            <div className="pat-hard-title">Upstream Telemetry Timeout</div>
            <p className="pat-hard-desc">Edge node `iad-04` did not respond within 3,000ms.</p>
            <button
              type="button"
              className="pat-hard-btn"
              onClick={() => {
                onRetry?.();
                setInternalMode("loading");
                window.setTimeout(() => setInternalMode("ready"), 650);
              }}
            >
              Retry Connection
            </button>
          </div>
        )}

        {activeMode === "ready" &&
          (children ?? (
            <div className="pat-hard-ready">
              <div className="pat-hard-row">
                <span>edge-cluster-01</span>
                <span className="pat-hard-ok">99.98% OK</span>
              </div>
              <div className="pat-hard-row">
                <span>token-compiler-v2</span>
                <span className="pat-hard-ok">14.2ms p99</span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default HardStateSurface;
