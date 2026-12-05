import type { CSSProperties, ReactNode } from "react";

export interface StudioShowcaseCurtainProps {
  cornerHeader?: ReactNode;
  heroStage: ReactNode;
  projectIndex?: ReactNode;
  showcaseGrid?: ReactNode;
  curtainFooter?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Media-first creative studio shell with corner-pinned header, monumental hero stage,
 * editorial project index + showcase grid, and curtain-reveal footer slot.
 * Import `@/styles/layouts/studio-showcase-curtain.css` once in your app stylesheet.
 */
export function StudioShowcaseCurtain({
  cornerHeader,
  heroStage,
  projectIndex,
  showcaseGrid,
  curtainFooter,
  className = "",
  style,
}: StudioShowcaseCurtainProps) {
  return (
    <div
      className={`lay-studio-curtain ${className}`.trim()}
      style={style}
    >
      <div className="lay-ssc-surface">
        {cornerHeader && <header className="lay-ssc-header">{cornerHeader}</header>}
        <section className="lay-ssc-hero">{heroStage}</section>
        {(projectIndex || showcaseGrid) && (
          <div className="lay-ssc-split">
            {projectIndex && <aside className="lay-ssc-index">{projectIndex}</aside>}
            {showcaseGrid && <section className="lay-ssc-grid">{showcaseGrid}</section>}
          </div>
        )}
      </div>
      {curtainFooter && <footer className="lay-ssc-footer">{curtainFooter}</footer>}
    </div>
  );
}

export default StudioShowcaseCurtain;
