export interface HarmonicConfirmChimeOptions {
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

export function playHarmonicConfirmChime(options: HarmonicConfirmChimeOptions = {}): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.01, Math.min(1, options.volume ?? 0.42));
  const pitch = Math.max(0.5, Math.min(2, options.pitch ?? 1));

  const notes = [
    { freq: 523.25 * pitch, offset: 0, dur: 0.14 },
    { freq: 783.99 * pitch, offset: 0.055, dur: 0.2 },
  ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(n.freq, now + n.offset);

    gain.gain.setValueAtTime(0.001, now + n.offset);
    gain.gain.linearRampToValueAtTime(vol * 0.36, now + n.offset + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + n.offset + n.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + n.offset);
    osc.stop(now + n.offset + n.dur + 0.01);
  }
}

export const harmonicConfirmChimeMeta = {
  id: "harmonic-confirm-chime",
  label: "Harmonic Confirm Chime",
  durationMs: 255,
  waveformPreview: [0.25, 0.72, 0.55, 0.92, 0.74, 0.52, 0.34, 0.18, 0.08],
};
