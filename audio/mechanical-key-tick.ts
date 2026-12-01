export interface MechanicalKeyTickOptions {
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

export function playMechanicalKeyTick(options: MechanicalKeyTickOptions = {}): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.01, Math.min(1, options.volume ?? 0.5));
  const pitch = Math.max(0.5, Math.min(2, options.pitch ?? 1));

  // Short filtered noise burst for tactile switch click
  const bufferSize = Math.floor(ctx.sampleRate * 0.018);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2800 * pitch, now);
  filter.Q.setValueAtTime(2.4, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol * 0.65, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Crisp housing transient
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(1400 * pitch, now);
  osc.frequency.exponentialRampToValueAtTime(360 * pitch, now + 0.014);
  oscGain.gain.setValueAtTime(vol * 0.25, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.016);
}

export const mechanicalKeyTickMeta = {
  id: "mechanical-key-tick",
  label: "Mechanical Key Tick",
  durationMs: 18,
  waveformPreview: [0.95, 0.72, 0.4, 0.22, 0.12, 0.06, 0.03, 0.02, 0.01],
};
