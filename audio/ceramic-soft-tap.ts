export interface CeramicSoftTapOptions {
  volume?: number;
  pitch?: number;
}

let cachedCtx: AudioContext | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!cachedCtx) cachedCtx = new Ctor();
  if (cachedCtx.state === "suspended") cachedCtx.resume().catch(() => {});
  return cachedCtx;
}

export function playCeramicSoftTap(options: CeramicSoftTapOptions = {}): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.01, Math.min(1, options.volume ?? 0.45));
  const pitch = Math.max(0.5, Math.min(2, options.pitch ?? 1));

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(920 * pitch, now);
  osc.frequency.exponentialRampToValueAtTime(480 * pitch, now + 0.028);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(vol * 0.42, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.034);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.036);
}

export const ceramicSoftTapMeta = {
  id: "ceramic-soft-tap",
  label: "Ceramic Soft Tap",
  durationMs: 34,
  waveformPreview: [0.35, 0.85, 0.68, 0.46, 0.28, 0.16, 0.09, 0.04, 0.02],
};
