// Sound: every effect is synthesized with WebAudio — no audio files, no
// network. The context is created on the first user gesture (browsers block
// audio before one), and every effect is a short oscillator/filter envelope.
let ctx = null;
let muted = false;

/** Create (or return) the audio context. Call from a user gesture. */
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    ctx = new AudioContext();
    return ctx;
  } catch {
    return null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** A short tone: frequency, duration, waveform and gain envelope. */
function tone(freq, duration, type, gainValue, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainValue, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

/** A filtered noise burst, for clicks, creaks and clunks. */
function noiseBurst(duration, cutoff, gainValue, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(t0);
}

/** Named effects the world asks for. Each name maps to one small phrase. */
export function playSound(name) {
  if (!ctx || muted) return;
  switch (name) {
    case 'click':
      tone(660, 0.07, 'triangle', 0.12);
      break;
    case 'tick':
      tone(880, 0.05, 'square', 0.06);
      tone(880, 0.05, 'square', 0.06, 0.09);
      break;
    case 'clunk':
      noiseBurst(0.12, 400, 0.25);
      tone(140, 0.16, 'sine', 0.25);
      break;
    case 'creak':
      tone(180, 0.5, 'sawtooth', 0.05, 0, 320);
      break;
    case 'pickup':
      tone(523, 0.1, 'triangle', 0.14);
      tone(784, 0.14, 'triangle', 0.14, 0.09);
      break;
    case 'oil':
      noiseBurst(0.35, 900, 0.08);
      tone(392, 0.2, 'sine', 0.08, 0.1);
      break;
    case 'wind':
      tone(440, 0.09, 'triangle', 0.14);
      tone(554, 0.09, 'triangle', 0.14, 0.08);
      tone(659, 0.12, 'triangle', 0.14, 0.16);
      break;
    case 'error':
      tone(220, 0.18, 'sawtooth', 0.07);
      tone(196, 0.22, 'sawtooth', 0.07, 0.12);
      break;
    case 'ghost':
      tone(330, 0.5, 'sine', 0.06, 0, 415);
      tone(495, 0.6, 'sine', 0.04, 0.1, 392);
      break;
    case 'chime':
      // Twelve midnight chimes, low and slow, then a bright major chord.
      for (let i = 0; i < 3; i += 1) tone(523, 0.7, 'sine', 0.16, i * 0.55);
      tone(523, 1.2, 'sine', 0.12, 1.7);
      tone(659, 1.2, 'sine', 0.1, 1.75);
      tone(784, 1.4, 'sine', 0.1, 1.8);
      break;
    default:
      tone(440, 0.06, 'triangle', 0.1);
      break;
  }
}

/** A soft clock tick every second while the clock runs (the end screen). */
export function playTick() {
  tone(1200, 0.04, 'square', 0.04);
}
