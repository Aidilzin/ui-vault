import React from "react";

export interface TactileKbdCapProps {
  keys?: string[];
  className?: string;
}

export function TactileKbdCap({
  keys = ["⌘", "K"],
  className = "",
}: TactileKbdCapProps) {
  return (
    <span
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
    >
      {keys.map((key, idx) => (
        <kbd
          key={`${key}-${idx}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: 24,
            height: 24,
            padding: "0 6px",
            borderRadius: 6,
            border: "1px solid color-mix(in srgb, var(--mot-ink, currentColor) 26%, transparent)",
            borderBottomWidth: 3,
            background: "color-mix(in srgb, var(--mot-ink, currentColor) 7%, transparent)",
            color: "var(--mot-ink, currentColor)",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 11,
            fontWeight: 600,
            lineHeight: 1,
            boxShadow: "inset 0 1px 0 color-mix(in srgb, #ffffff 18%, transparent)",
          }}
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}

export default TactileKbdCap;
