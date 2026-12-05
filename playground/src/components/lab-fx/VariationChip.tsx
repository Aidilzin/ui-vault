import { formatSeed } from "../../lib/lab-random";

/**
 * Small "Variation" chip: short hex seed + a summary of the current random arrangement.
 * `summary` is the combined string published through ScatterProvider (layout summary from
 * Part C is prefixed there; the default is the scatter summary, e.g. "skew ×2 · spotlight ×3").
 */
export function VariationChip({
  seed,
  summary,
  onReroll,
}: {
  seed: number;
  summary?: string;
  onReroll?: () => void;
}) {
  const short = formatSeed(seed).slice(0, 6);
  return (
    <div
      className="lab-active-chip lab-variation-chip"
      data-testid="lab-variation-chip"
      title={`Variation seed ${formatSeed(seed)}. Same URL reproduces this arrangement.`}
      style={{ maxWidth: "100%" }}
    >
      <span className="lab-chip-slot-pill">VAR</span>
      <span className="lab-active-chip-name" style={{ fontVariantNumeric: "tabular-nums" }}>
        #{short}
      </span>
      {summary ? (
        <span
          className="fui-mono-label"
          style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 260 }}
        >
          {summary}
        </span>
      ) : null}
      {onReroll && (
        <button
          type="button"
          className="lab-chip-remove"
          onClick={onReroll}
          aria-label="Reroll variation"
          title="Reroll variation (R)"
        >
          🎲
        </button>
      )}
    </div>
  );
}
