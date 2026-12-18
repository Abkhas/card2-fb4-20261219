// Tiny WebAudio synth: card snaps, flips, pacts, storm and end chords. No audio files are loaded.
let audio = null;

function ensureAudio() {
  if (audio) return audio;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  try {
    audio = new Ctor();
  } catch {
    audio = null;
  }
  return audio;
}

export function unlockAudio() {
  const ctx = ensureAudio();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(ctx, freq, start, dur, type = 'triangle', gain = 0.06, slideTo = null) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + start + dur);
  amp.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.02);
}

export function playSound(name) {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (name === 'play') {
    tone(ctx, 440, 0, 0.09, 'triangle', 0.06, 660);
  } else if (name === 'flip') {
    tone(ctx, 620, 0, 0.06, 'square', 0.035, 880);
    tone(ctx, 880, 0.05, 0.07, 'triangle', 0.04, 660);
  } else if (name === 'pact') {
    tone(ctx, 523, 0, 0.1, 'sine', 0.05);
    tone(ctx, 784, 0.08, 0.14, 'sine', 0.05);
  } else if (name === 'end') {
    tone(ctx, 330, 0, 0.12, 'sawtooth', 0.035, 220);
    tone(ctx, 196, 0.08, 0.2, 'triangle', 0.05, 130);
  } else if (name === 'win') {
    [523, 659, 784, 1047].forEach((f, i) => tone(ctx, f, i * 0.09, 0.22, 'triangle', 0.06));
  } else if (name === 'lose') {
    [392, 330, 262, 196].forEach((f, i) => tone(ctx, f, i * 0.11, 0.28, 'sawtooth', 0.04));
  } else if (name === 'error') {
    tone(ctx, 160, 0, 0.12, 'square', 0.035);
  }
}
