import { useEffect, useRef } from "react";
import type { HTMLAttributes, MouseEvent } from "react";

interface SpringTiltCardProps extends HTMLAttributes<HTMLDivElement> {
    maxTiltDeg?: number;
    perspectivePx?: number;
}

export function SpringTiltCard({
    children,
    maxTiltDeg = 9,
    perspectivePx = 800,
    style,
    onMouseMove,
    onMouseLeave,
    ...props
}: SpringTiltCardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const target = useRef({ rx: 0, ry: 0 });
    const current = useRef({ rx: 0, ry: 0 });

    const rafRef = useRef(0);
    const reducedRef = useRef(false);

    useEffect(() => {
        reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = 0;
        };
    }, [perspectivePx]);

    const tick = () => {
        const c = current.current;
        const t = target.current;
        c.rx += (t.rx - c.rx) * 0.14;
        c.ry += (t.ry - c.ry) * 0.14;
        const settled = Math.abs(t.rx - c.rx) < 0.01 && Math.abs(t.ry - c.ry) < 0.01;
        if (settled) {
            c.rx = t.rx;
            c.ry = t.ry;
        }
        if (ref.current) {
            ref.current.style.transform = `perspective(${perspectivePx}px) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
        }
        // Stop the loop once settled; pointer movement restarts it.
        rafRef.current = settled ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
        if (reducedRef.current || rafRef.current) return;
        rafRef.current = requestAnimationFrame(tick);
    };

    const handleMove = (e: MouseEvent<HTMLDivElement>) => {
        onMouseMove?.(e);
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        target.current = { rx: -py * maxTiltDeg * 2, ry: px * maxTiltDeg * 2 };
        wake();
    };

    const handleLeave = (e: MouseEvent<HTMLDivElement>) => {
        onMouseLeave?.(e);
        target.current = { rx: 0, ry: 0 };
        wake();
    };

    return (
        <div
            ref={ref}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            style={{ transformStyle: "preserve-3d", ...style }}
            {...props}
        >
            {children}
        </div>
    );
}