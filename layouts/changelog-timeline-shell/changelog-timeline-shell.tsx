import React from "react";

export interface ChangelogTimelineShellProps {
  header?: React.ReactNode;
  rail?: React.ReactNode;
  entries?: React.ReactNode;
  className?: string;
}

export function ChangelogTimelineShell({
  header,
  rail,
  entries,
  className = "",
}: ChangelogTimelineShellProps) {
  return (
    <div className={`lay-changelog-timeline-shell ${className}`.trim()}>
      {header && <header className="lay-ctl-header">{header}</header>}
      <div className="lay-ctl-body">
        <aside className="lay-ctl-rail">{rail}</aside>
        <section className="lay-ctl-entries">{entries}</section>
      </div>
    </div>
  );
}

export default ChangelogTimelineShell;
