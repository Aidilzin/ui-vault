export interface SubtleFaultThudOptions {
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

export function playSubtleFaultThud(options: SubtleFaultThudOptions = {}): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.01, Math.min(1, options.volume ?? 0.48));
  const pitch = Math.max(0.5, Math.min(2, options.pitch ?? 1));

  const pulses = [
    { start: 0, freq: 215 * pitch, end: 150 * pitch },
    { start: 0.07, freq: 165 * pitch, end: 120 * pitch },
  ];

  for (const p of pulses) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(p.freq, now + p.start);
    osc.frequency.exponentialRampToValueAtTime(p.end, now + p.start + 0.055);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(480 * pitch, now + p.start);

    gain.gain.setValueAtTime(vol * 0.45, now + p.start);
    gain.gain.exponentialRampToValueAtTime(0.001, now + p.start + 0.062);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + p.start);
    osc.stop(now + p.start + 0.066);
  }
}

export const subtleFaultThudMeta = {
  id: "subtle-fault-thud",
  label: "Subtle Fault Thud",
  durationMs: 136,
  waveformPreview: [0.82, 0.56, 0.25, 0.14, 0.72, 0.48, 0.24, 0.1, 0.04],
};
