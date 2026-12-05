import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

function normalizeWheelDeltaY(e: WheelEvent, fallbackHeight: number): number {
  if (e.deltaMode === 1) return e.deltaY * 18;
  if (e.deltaMode === 2) return e.deltaY * Math.max(120, fallbackHeight);
  return e.deltaY;
}

function findScrollableTarget(
  container: HTMLElement,
  eventTarget: EventTarget | null
): HTMLElement | null {
  const isScrollableY = (el: HTMLElement) => {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    return (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      el.scrollHeight > el.clientHeight + 1
    );
  };

  if (eventTarget instanceof HTMLElement) {
    let cursor: HTMLElement | null = eventTarget;
    while (cursor && container.contains(cursor)) {
      if (isScrollableY(cursor)) return cursor;
      if (cursor === container) break;
      cursor = cursor.parentElement;
    }
  }

  if (isScrollableY(container)) return container;

  const explicit = container.querySelector<HTMLElement>("[data-scroll-trap-target]");
  if (explicit && isScrollableY(explicit)) return explicit;

  const descendants = container.querySelectorAll<HTMLElement>("*");
  for (const el of descendants) {
    if (isScrollableY(el)) return el;
  }

  return null;
}

/**
 * Locks mouse wheel scrolling strictly inside a preview stage container so wheel
 * gestures never bleed out to window.scrollY, even at top/bottom scroll boundaries.
 */
export function useWheelScrollTrap(
  containerRef: RefObject<HTMLElement | null>,
  explicitTargetRef?: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      // If a child component (e.g. InertiaScrollFrame or ChapterThemeMorph) already
      // handled this wheel event and called preventDefault(), do not double-scroll.
      if (e.defaultPrevented) return;

      const explicit = explicitTargetRef?.current ?? null;
      const target =
        explicit && explicit.scrollHeight > explicit.clientHeight + 1
          ? explicit
          : findScrollableTarget(container, e.target);

      e.preventDefault();
      if (!target) return;

      const deltaY = normalizeWheelDeltaY(e, target.clientHeight);
      const maxScroll = Math.max(0, target.scrollHeight - target.clientHeight);
      const nextTop = Math.max(0, Math.min(maxScroll, target.scrollTop + deltaY));
      target.scrollTop = nextTop;
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", onWheel);
    };
  }, [containerRef, explicitTargetRef]);
}

export interface ScrollTrapStageProps {
  children: ReactNode;
  scrollTargetRef?: RefObject<HTMLElement | null>;
  className?: string;
  style?: CSSProperties;
}

/**
 * Tightly bound wrapper around an inner scrollable interactive preview stage.
 * Combines `overscroll-behavior: contain` with a non-passive wheel listener to
 * completely prevent main-page scroll bleed.
 */
export function ScrollTrapStage({
  children,
  scrollTargetRef,
  className = "",
  style,
}: ScrollTrapStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  useWheelScrollTrap(wrapRef, scrollTargetRef);

  return (
    <div
      ref={wrapRef}
      data-scroll-trap="true"
      className={className}
      style={{
        overscrollBehavior: "contain",
        width: "100%",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
