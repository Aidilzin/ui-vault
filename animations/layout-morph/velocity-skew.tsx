import { useEffect, useRef } from "react";
import type { HTMLAttributes, RefObject } from "react";

interface VelocitySkewProps extends HTMLAttributes<HTMLDivElement> {
    maxSkewDeg?: number;
    sensitivity?: number;
    /** Optional scroll container. Falls back to `window` when omitted or not yet mounted. */
    scrollContainerRef?: RefObject<HTMLElement | null>;
}

export function VelocitySkew({
    children,
    maxSkewDeg = 6,
    sensitivity = 0.08,
    scrollContainerRef,
    style,
    ...props
}: VelocitySkewProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const scroller = scrollContainerRef?.current ?? null;
        const target: HTMLElement | Window = scroller ?? window;
        const readY = () => (scroller ? scroller.scrollTop : window.scrollY);

        let lastY = readY();
        let currentSkew = 0;
        let targetSkew = 0;
        let rafId = 0;

        const tick = () => {
            currentSkew += (targetSkew - currentSkew) * 0.14;
            targetSkew *= 0.85;
            const settled = Math.abs(currentSkew) < 0.01 && Math.abs(targetSkew) < 0.01;
            if (settled) {
                currentSkew = 0;
                targetSkew = 0;
            }
            const el = ref.current;
            if (el) {
                el.style.transform = settled ? "" : `skewY(${currentSkew.toFixed(3)}deg)`;
                el.style.willChange = settled ? "" : "transform";
            }
            // Idle-stop: no rAF while the page is at rest.
            rafId = settled ? 0 : requestAnimationFrame(tick);
        };

        const onScroll = () => {
            const y = readY();
            const delta = y - lastY;
            lastY = y;
            targetSkew = Math.max(-maxSkewDeg, Math.min(maxSkewDeg, delta * sensitivity));
            if (!rafId) rafId = requestAnimationFrame(tick);
        };

        target.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            target.removeEventListener("scroll", onScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [maxSkewDeg, sensitivity, scrollContainerRef]);

    return (
        <div ref={ref} style={style} {...props}>
            {children}
        </div>
    );
}
