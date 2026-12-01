export interface RetroArcadeBlipOptions {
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

export function playRetroArcadeBlip(options: RetroArcadeBlipOptions = {}): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.01, Math.min(1, options.volume ?? 0.32));
  const pitch = Math.max(0.5, Math.min(2, options.pitch ?? 1));

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(440 * pitch, now);
  osc.frequency.setValueAtTime(660 * pitch, now + 0.032);
  osc.frequency.setValueAtTime(880 * pitch, now + 0.064);

  gain.gain.setValueAtTime(vol * 0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export const retroArcadeBlipMeta = {
  id: "retro-arcade-blip",
  label: "Retro Arcade Blip",
  durationMs: 120,
  waveformPreview: [0.65, 0.65, 0.85, 0.85, 1.0, 0.75, 0.45, 0.22, 0.08],
};
