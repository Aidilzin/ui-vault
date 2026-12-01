import React, { useMemo, useState } from "react";

export interface FacetField {
  key: string;
  label: string;
  options: string[];
}

export interface ActiveFacet {
  id: string;
  field: string;
  operator: "is" | "is not";
  value: string;
}

export interface FacetedFilterBarProps {
  fields?: FacetField[];
  initialFacets?: ActiveFacet[];
  onChange?: (facets: ActiveFacet[]) => void;
  className?: string;
}

const DEFAULT_FIELDS: FacetField[] = [
  { key: "status", label: "Status", options: ["healthy", "degraded", "queued"] },
  { key: "region", label: "Region", options: ["us-east", "eu-west", "ap-sg"] },
  { key: "tier", label: "Tier", options: ["production", "viral", "experimental"] },
];

const DEFAULT_ACTIVE: ActiveFacet[] = [
  { id: "f-1", field: "status", operator: "is", value: "healthy" },
  { id: "f-2", field: "region", operator: "is", value: "us-east" },
];

export function FacetedFilterBar({
  fields = DEFAULT_FIELDS,
  initialFacets = DEFAULT_ACTIVE,
  onChange,
  className = "",
}: FacetedFilterBarProps) {
  const [facets, setFacets] = useState<ActiveFacet[]>(initialFacets);
  const [addingField, setAddingField] = useState<string>(fields[0]?.key ?? "status");
  const [addingValue, setAddingValue] = useState<string>(fields[0]?.options[0] ?? "");
  const [menuOpen, setMenuOpen] = useState(false);

  const selectedFieldMeta = useMemo(
    () => fields.find((f) => f.key === addingField) ?? fields[0],
    [fields, addingField]
  );

  const update = (next: ActiveFacet[]) => {
    setFacets(next);
    onChange?.(next);
  };

  const toggleOperator = (id: string) => {
    update(
      facets.map((f) =>
        f.id === id ? { ...f, operator: f.operator === "is" ? "is not" : "is" } : f
      )
    );
  };

  const cycleValue = (id: string) => {
    update(
      facets.map((f) => {
        if (f.id !== id) return f;
        const meta = fields.find((item) => item.key === f.field);
        if (!meta || meta.options.length === 0) return f;
        const idx = meta.options.indexOf(f.value);
        return { ...f, value: meta.options[(idx + 1) % meta.options.length] };
      })
    );
  };

  const removeFacet = (id: string) => {
    update(facets.filter((f) => f.id !== id));
  };

  const addFacet = () => {
    if (!selectedFieldMeta || !addingValue) return;
    const next: ActiveFacet = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      field: selectedFieldMeta.key,
      operator: "is",
      value: addingValue,
    };
    update([...facets, next]);
    setMenuOpen(false);
  };

  return (
    <div className={`pat-facet-root ${className}`.trim()} role="region" aria-label="Faceted filters">
      <div className="pat-facet-row">
        {facets.map((facet) => {
          const fieldLabel = fields.find((f) => f.key === facet.field)?.label ?? facet.field;
          return (
            <div key={facet.id} className="pat-facet-chip" role="group" aria-label={`${fieldLabel} filter`}>
              <span className="pat-facet-field">{fieldLabel}</span>
              <button
                type="button"
                className="pat-facet-op"
                onClick={() => toggleOperator(facet.id)}
                title="Toggle operator"
              >
                {facet.operator}
              </button>
              <button
                type="button"
                className="pat-facet-val"
                onClick={() => cycleValue(facet.id)}
                title="Cycle value"
              >
                {facet.value}
              </button>
              <button
                type="button"
                className="pat-facet-remove"
                onClick={() => removeFacet(facet.id)}
                aria-label={`Remove ${fieldLabel} filter`}
              >
                ×
              </button>
            </div>
          );
        })}

        <button
          type="button"
          className="pat-facet-add-btn"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          + Filter
        </button>

        {facets.length > 0 && (
          <button
            type="button"
            className="pat-facet-clear"
            onClick={() => update([])}
          >
            Clear ({facets.length})
          </button>
        )}
      </div>

      {menuOpen && selectedFieldMeta && (
        <div className="pat-facet-builder" role="group" aria-label="Add filter rule">
          <select
            className="pat-facet-select"
            aria-label="Filter attribute"
            value={addingField}
            onChange={(e) => {
              const nextKey = e.target.value;
              setAddingField(nextKey);
              const meta = fields.find((f) => f.key === nextKey);
              setAddingValue(meta?.options[0] ?? "");
            }}
          >
            {fields.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
          <span className="pat-facet-op-static">is</span>
          <select
            className="pat-facet-select"
            aria-label="Filter value"
            value={addingValue}
            onChange={(e) => setAddingValue(e.target.value)}
          >
            {selectedFieldMeta.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <button type="button" className="pat-facet-apply" onClick={addFacet}>
            Add
          </button>
        </div>
      )}
    </div>
  );
}

export default FacetedFilterBar;
