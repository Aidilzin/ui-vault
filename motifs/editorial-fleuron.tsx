import React from "react";

export interface EditorialFleuronProps {
  className?: string;
}

export function EditorialFleuron({ className = "" }: EditorialFleuronProps) {
  return (
    <div
      role="separator"
      aria-label="Section break"
      className={className}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--mot-ink, currentColor)",
      }}
    >
      <svg viewBox="0 0 240 20" width="100%" height="20" style={{ maxWidth: 260 }}>
        <line x1="0" y1="10" x2="96" y2="10" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
        <line x1="144" y1="10" x2="240" y2="10" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
        <path
          d="M120 3 L127 10 L120 17 L113 10 Z"
          fill="none"
          stroke="var(--mot-accent, currentColor)"
          strokeWidth="1.2"
        />
        <circle cx="120" cy="10" r="2" fill="var(--mot-accent, currentColor)" />
        <circle cx="105" cy="10" r="1.4" fill="currentColor" fillOpacity="0.55" />
        <circle cx="135" cy="10" r="1.4" fill="currentColor" fillOpacity="0.55" />
      </svg>
    </div>
  );
}

export default EditorialFleuron;
