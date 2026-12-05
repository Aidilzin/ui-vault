import type { CSSProperties, ReactNode } from "react";

export interface ChangelogTimelineShellProps {
  header?: ReactNode;
  rail?: ReactNode;
  entries?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Container-query two-column release timeline shell pairing a sticky version/date
 * rail with structured release cards.
 * Import `@/styles/layouts/changelog-timeline-shell.css` once in your app stylesheet.
 */
export function ChangelogTimelineShell({
  header,
  rail,
  entries,
  className = "",
  style,
}: ChangelogTimelineShellProps) {
  return (
    <div
      className={`lay-changelog-timeline-shell ${className}`.trim()}
      style={style}
    >
      {header && <header className="lay-ctl-header">{header}</header>}
      <div className="lay-ctl-body">
        <aside className="lay-ctl-rail">{rail}</aside>
        <section className="lay-ctl-entries">{entries}</section>
      </div>
    </div>
  );
}

export default ChangelogTimelineShell;
