import { useEffect, useRef, type RefObject } from "react";

/**
 * Shared per-scroller scroll store.
 *
 * - ONE passive scroll listener per scroller, shared by every subscriber.
 * - rAF runs only while the smoothed velocity is non-zero, then stops (idle = zero work).
 * - Subscribers receive samples via callback and write styles directly: no React state.
 */
export interface ScrollSample {
  /** Smoothed, clamped scroll velocity in "skew degrees at amp 5" (-5..5). */
  velocity: number;
  /** scrollTop / (scrollHeight - clientHeight), 0..1. */
  progress: number;
}

type Listener = (sample: ScrollSample) => void;

const VELOCITY_CLAMP = 5;
const SENSITIVITY = 0.08;
const EPSILON = 0.01;

class ScrollStore {
  private listeners = new Set<Listener>();
  private lastTop: number;
  private current = 0;
  private target = 0;
  private raf = 0;

  constructor(private scroller: HTMLElement) {
    this.lastTop = scroller.scrollTop;
    scroller.addEventListener("scroll", this.onScroll, { passive: true });
  }

  private sample(): ScrollSample {
    const s = this.scroller;
    const max = Math.max(1, s.scrollHeight - s.clientHeight);
    return { velocity: this.current, progress: Math.max(0, Math.min(1, s.scrollTop / max)) };
  }

  private emit() {
    const sample = this.sample();
    for (const l of this.listeners) l(sample);
  }

  private onScroll = () => {
    const top = this.scroller.scrollTop;
    const delta = top - this.lastTop;
    this.lastTop = top;
    this.target = Math.max(-VELOCITY_CLAMP, Math.min(VELOCITY_CLAMP, delta * SENSITIVITY));
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  };

  private tick = () => {
    this.current += (this.target - this.current) * 0.14;
    this.target *= 0.84;
    const settled = Math.abs(this.current) < EPSILON && Math.abs(this.target) < EPSILON;
    if (settled) {
      this.current = 0;
      this.target = 0;
    }
    this.emit();
    this.raf = settled ? 0 : requestAnimationFrame(this.tick);
  };

  subscribe(l: Listener): () => void {
    this.listeners.add(l);
    l(this.sample());
    return () => {
      this.listeners.delete(l);
      if (this.listeners.size === 0) this.dispose();
    };
  }

  get size() {
    return this.listeners.size;
  }

  private dispose() {
    this.scroller.removeEventListener("scroll", this.onScroll);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    stores.delete(this.scroller);
  }
}

const stores = new WeakMap<HTMLElement, ScrollStore>();

export function subscribeScroll(scroller: HTMLElement, listener: Listener): () => void {
  let store = stores.get(scroller);
  if (!store) {
    store = new ScrollStore(scroller);
    stores.set(scroller, store);
  }
  return store.subscribe(listener);
}

/**
 * Subscribe to the shared scroll store for `scrollRef`. The callback is invoked from the
 * store's rAF (only while scrolling/settling). Never triggers React renders by itself.
 */
export function useScrollVelocity(
  scrollRef: RefObject<HTMLElement | null>,
  onSample: (sample: ScrollSample) => void,
  enabled = true
): void {
  const cbRef = useRef(onSample);
  cbRef.current = onSample;

  useEffect(() => {
    if (!enabled) return;
    const scroller = scrollRef.current;
    if (!scroller) return;
    return subscribeScroll(scroller, (s) => cbRef.current(s));
  }, [scrollRef, enabled]);
}
