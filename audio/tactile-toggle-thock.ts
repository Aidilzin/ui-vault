export interface TactileToggleThockOptions {
  active?: boolean;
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

export function playTactileToggleThock(options: TactileToggleThockOptions = {}): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.01, Math.min(1, options.volume ?? 0.55));
  const pitch = Math.max(0.5, Math.min(2, options.pitch ?? 1));
  const active = options.active ?? true;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime((active ? 260 : 190) * pitch, now);
  osc.frequency.exponentialRampToValueAtTime((active ? 140 : 105) * pitch, now + 0.045);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900 * pitch, now);

  gain.gain.setValueAtTime(vol * 0.55, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

export const tactileToggleThockMeta = {
  id: "tactile-toggle-thock",
  label: "Tactile Toggle Thock",
  durationMs: 52,
  waveformPreview: [0.88, 0.96, 0.7, 0.52, 0.34, 0.22, 0.12, 0.06, 0.02],
};
