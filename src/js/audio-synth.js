// Zero-asset procedural Web Audio API synthesizer.
// MUTED by default until the user explicitly toggles SFX on.

let ctx = null;
let sfxEnabled = false;
let noiseBuffer = null;

function ensureContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!ctx) {
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }

  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  return ctx;
}

function getNoiseBuffer(audioCtx) {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = audioCtx.sampleRate;
  const length = Math.floor(sampleRate * 0.9);
  const buffer = audioCtx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/**
 * Returns whether procedural SFX are currently enabled.
 * @returns {boolean}
 */
export function isSFXEnabled() {
  return sfxEnabled;
}

/**
 * Toggles procedural SFX on/off and returns the new state.
 * @returns {boolean}
 */
export function toggleSFX() {
  sfxEnabled = !sfxEnabled;
  if (sfxEnabled) {
    ensureContext();
    playClick();
  }
  return sfxEnabled;
}

/**
 * Plays an ultra-subtle sci-fi tick on hover when SFX is enabled.
 */
export function playHover() {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(2400, now + 0.022);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}

/**
 * Plays a crisp cyberpunk confirmation chime on click when SFX is enabled.
 */
export function playClick() {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;

    const oscA = audioCtx.createOscillator();
    const oscB = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscA.type = "triangle";
    oscB.type = "sine";

    oscA.frequency.setValueAtTime(640, now);
    oscA.frequency.exponentialRampToValueAtTime(880, now + 0.055);

    oscB.frequency.setValueAtTime(960, now);
    oscB.frequency.exponentialRampToValueAtTime(1320, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    oscA.connect(gain);
    oscB.connect(gain);
    gain.connect(audioCtx.destination);

    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + 0.12);
    oscB.stop(now + 0.12);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}

/**
 * Plays a subtle filtered hyperspace sweep when SFX is enabled.
 * @param {number} [intensity=1]
 */
export function playWarp(intensity = 1) {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const clamped = Math.max(0.2, Math.min(2, Number(intensity) || 1));
    const now = audioCtx.currentTime;
    const duration = 0.55 + clamped * 0.18;

    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(3.2, now);
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(
      1400 * clamped,
      now + duration * 0.38,
    );
    filter.frequency.exponentialRampToValueAtTime(220, now + duration);

    const gain = audioCtx.createGain();
    const peak = Math.min(0.065, 0.028 * clamped);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + duration * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const subOsc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(90, now);
    subOsc.frequency.exponentialRampToValueAtTime(
      180 + clamped * 45,
      now + duration * 0.4,
    );
    subOsc.frequency.exponentialRampToValueAtTime(55, now + duration);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(peak * 0.6, now + duration * 0.2);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    subOsc.connect(subGain);
    subGain.connect(audioCtx.destination);

    src.start(now);
    src.stop(now + duration + 0.02);
    subOsc.start(now);
    subOsc.stop(now + duration + 0.02);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}
