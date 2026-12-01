import React, { useState } from "react";

export interface CascaderOption {
  value: string;
  label: string;
  children?: CascaderOption[];
}

export interface CascaderSelectProps {
  options?: CascaderOption[];
  onChange?: (path: string[]) => void;
  className?: string;
}

const DEFAULT_OPTIONS: CascaderOption[] = [
  {
    value: "compute",
    label: "Compute",
    children: [
      {
        value: "edge",
        label: "Edge Workers",
        children: [
          { value: "iad", label: "us-east (IAD)" },
          { value: "fra", label: "eu-central (FRA)" },
          { value: "sin", label: "ap-south (SIN)" },
        ],
      },
      {
        value: "gpu",
        label: "GPU Clusters",
        children: [
          { value: "h100", label: "H100 Pool" },
          { value: "b200", label: "B200 Pool" },
        ],
      },
    ],
  },
  {
    value: "storage",
    label: "Storage",
    children: [
      {
        value: "kv",
        label: "Global KV",
        children: [
          { value: "read-opt", label: "Read-Optimized" },
          { value: "strong", label: "Strong Consistency" },
        ],
      },
    ],
  },
];

export function CascaderSelect({
  options = DEFAULT_OPTIONS,
  onChange,
  className = "",
}: CascaderSelectProps) {
  const [path, setPath] = useState<string[]>(["compute", "edge", "iad"]);

  const columns: CascaderOption[][] = [options];
  let current = options;
  for (const val of path) {
    const found = current.find((o) => o.value === val);
    if (found?.children && found.children.length > 0) {
      columns.push(found.children);
      current = found.children;
    } else {
      break;
    }
  }

  const selectAtDepth = (depth: number, opt: CascaderOption) => {
    const next = [...path.slice(0, depth), opt.value];
    setPath(next);
    onChange?.(next);
  };

  const labels = (() => {
    const out: string[] = [];
    let list = options;
    for (const val of path) {
      const hit = list.find((o) => o.value === val);
      if (!hit) break;
      out.push(hit.label);
      list = hit.children ?? [];
    }
    return out;
  })();

  return (
    <div className={`pat-casc-root ${className}`.trim()} role="region" aria-label="Cascader selector">
      <div className="pat-casc-crumb" aria-live="polite">
        {labels.length > 0 ? labels.join(" / ") : "Select hierarchy..."}
      </div>
      <div className="pat-casc-cols">
        {columns.map((col, depth) => (
          <div key={depth} className="pat-casc-col" role="listbox" aria-label={`Level ${depth + 1}`}>
            {col.map((opt) => {
              const selected = path[depth] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className="pat-casc-item"
                  data-selected={selected}
                  onClick={() => selectAtDepth(depth, opt)}
                >
                  <span>{opt.label}</span>
                  {opt.children && opt.children.length > 0 && (
                    <span className="pat-casc-arrow" aria-hidden="true">›</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default CascaderSelect;
