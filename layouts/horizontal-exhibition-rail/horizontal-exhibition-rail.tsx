import type { CSSProperties, ReactNode } from "react";

export interface HorizontalExhibitionRailProps {
  indexHeader?: ReactNode;
  exhibitionRail?: ReactNode;
  runway: ReactNode;
  detailOverlay?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Gallery exhibition shell pairing a sticky index header & metadata rail
 * with a horizontal artwork runway and container-scoped detail overlay slot.
 * Import `@/styles/layouts/horizontal-exhibition-rail.css` once in your app stylesheet.
 */
export function HorizontalExhibitionRail({
  indexHeader,
  exhibitionRail,
  runway,
  detailOverlay,
  className = "",
  style,
}: HorizontalExhibitionRailProps) {
  return (
    <div
      className={`lay-exhibition-rail ${className}`.trim()}
      style={style}
    >
      {indexHeader && <header className="lay-her-header">{indexHeader}</header>}
      <div className="lay-her-body">
        {exhibitionRail && <aside className="lay-her-rail">{exhibitionRail}</aside>}
        <section className="lay-her-runway">{runway}</section>
      </div>
      {detailOverlay && <div className="lay-her-overlay">{detailOverlay}</div>}
    </div>
  );
}

export default HorizontalExhibitionRail;
