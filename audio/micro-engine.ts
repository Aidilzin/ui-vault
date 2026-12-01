export interface MicroAudioOptions {
  volume?: number;
  pitch?: number;
  respectReducedMotion?: boolean;
}

export type MicroSoundFn = (ctx: AudioContext, destination: AudioNode, options?: MicroAudioOptions) => void;

let sharedCtx: AudioContext | null = null;
let mutedState = true;
let masterVolume = 0.55;

export function getMicroAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function isMicroAudioMuted(): boolean {
  return mutedState;
}

export function setMicroAudioMuted(muted: boolean): void {
  mutedState = muted;
}

export function setMicroAudioVolume(volume: number): void {
  masterVolume = Math.max(0, Math.min(1, volume));
}

export function getMicroAudioVolume(): number {
  return masterVolume;
}

export function triggerMicroSound(
  sound: MicroSoundFn,
  options: MicroAudioOptions & { force?: boolean } = {}
): boolean {
  if (!options.force && mutedState) return false;
  if (
    options.respectReducedMotion &&
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }
  const ctx = getMicroAudioContext();
  if (!ctx) return false;

  const gainNode = ctx.createGain();
  const effectiveVol = Math.max(0, Math.min(1, (options.volume ?? 1) * masterVolume));
  gainNode.gain.setValueAtTime(effectiveVol, ctx.currentTime);
  gainNode.connect(ctx.destination);

  sound(ctx, gainNode, options);
  return true;
}

export const microEngineDescriptor = {
  id: "micro-engine",
  label: "Micro Audio Engine",
  durationMs: 0,
  waveformPreview: [0.15, 0.35, 0.65, 0.9, 0.5, 0.3, 0.75, 0.4, 0.2],
};
