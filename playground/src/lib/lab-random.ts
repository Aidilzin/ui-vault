/**
 * Seeded randomness for Labs. Everything that "looks random" in a Labs preview
 * (effect scatter, layout variants) derives from one `seed` stored in LabState and
 * the URL, so the same URL always reproduces the same page.
 *
 * Use `rngFor(seed, "namespace")` to get an independent stream per concern so that,
 * e.g., a scatter change never shifts the layout stream.
 */

export type Rng = () => number;

/** mulberry32: tiny, fast, good-enough PRNG. Returns floats in [0, 1). */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a 32-bit string hash. */
export function hashString(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Independent deterministic stream for (seed, namespace). */
export function rngFor(seed: number, namespace: string): Rng {
  return mulberry32(hashString(`${namespace}:${seed >>> 0}`));
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)] as T;
}

export function chance(rng: Rng, p: number): boolean {
  return rng() < p;
}

/** Float in [min, max). */
export function range(rng: Rng, min: number, max: number): number {
  return min + rng() * (max - min);
}

/** Integer in [min, max] inclusive. */
export function rangeInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function shuffleSeeded<T>(rng: Rng, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

/** Fresh random uint32 seed (not itself deterministic, by design). */
export function newSeed(): number {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    return crypto.getRandomValues(new Uint32Array(1))[0] as number;
  }
  return Math.floor(Math.random() * 4294967296) >>> 0;
}

/** Short hex form used in the URL and the Variation chip. */
export function formatSeed(seed: number): string {
  return (seed >>> 0).toString(16).padStart(8, "0");
}

export function parseSeed(raw: string | null): number | null {
  if (!raw || !/^[0-9a-f]{1,8}$/i.test(raw)) return null;
  return parseInt(raw, 16) >>> 0;
}
