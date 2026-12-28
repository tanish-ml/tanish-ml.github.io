// Zero-asset procedural Web Audio API synthesizer.
// Muted by default until the user explicitly toggles SFX on.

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
 * Plays an ultra-subtle airy glass tick on hover when SFX is enabled.
 */
export function playHover() {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1920, now);
    osc.frequency.exponentialRampToValueAtTime(2480, now + 0.02);

    filter.type = "highpass";
    filter.frequency.setValueAtTime(1200, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.011, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}

/**
 * Plays a refined soft tactile glass click with a subtle airy chime.
 */
export function playClick() {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;

    // Soft tactile glass transient
    const body = audioCtx.createOscillator();
    const bodyFilter = audioCtx.createBiquadFilter();
    const bodyGain = audioCtx.createGain();

    body.type = "triangle";
    body.frequency.setValueAtTime(520, now);
    body.frequency.exponentialRampToValueAtTime(340, now + 0.036);

    bodyFilter.type = "lowpass";
    bodyFilter.frequency.setValueAtTime(1600, now);
    bodyFilter.frequency.exponentialRampToValueAtTime(620, now + 0.04);

    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.032, now + 0.0035);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    body.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(audioCtx.destination);

    // Subtle airy crystalline chime (soft fifth harmonic)
    const chime = audioCtx.createOscillator();
    const chimeGain = audioCtx.createGain();

    chime.type = "sine";
    chime.frequency.setValueAtTime(1180, now);
    chime.frequency.exponentialRampToValueAtTime(1320, now + 0.09);

    chimeGain.gain.setValueAtTime(0.0001, now);
    chimeGain.gain.linearRampToValueAtTime(0.014, now + 0.008);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);

    chime.connect(chimeGain);
    chimeGain.connect(audioCtx.destination);

    body.start(now);
    chime.start(now);
    body.stop(now + 0.055);
    chime.stop(now + 0.155);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}

/**
 * Plays a restrained, velvety air sweep during warp transitions.
 * @param {number} [intensity=1]
 */
export function playWarp(intensity = 1) {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const clamped = Math.max(0.2, Math.min(2, Number(intensity) || 1));
    const now = audioCtx.currentTime;
    const duration = 0.58 + clamped * 0.16;

    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(
      1150 * clamped,
      now + duration * 0.36,
    );
    filter.frequency.exponentialRampToValueAtTime(200, now + duration);

    const gain = audioCtx.createGain();
    const peak = Math.min(0.042, 0.02 * clamped);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + duration * 0.24);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const subOsc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(110, now);
    subOsc.frequency.exponentialRampToValueAtTime(
      195 + clamped * 32,
      now + duration * 0.38,
    );
    subOsc.frequency.exponentialRampToValueAtTime(72, now + duration);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(peak * 0.45, now + duration * 0.22);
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
