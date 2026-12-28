// Zero-asset procedural Web Audio API synthesizer.
// Tuned for crisp mechanical switch clicks + subtle analog relay chimes.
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
 * Plays a crisp, ultra-short mechanical detent tick on hover when SFX is enabled.
 */
export function playHover() {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;

    // Micro mechanical detent noise burst
    const snap = audioCtx.createBufferSource();
    snap.buffer = getNoiseBuffer(audioCtx);

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(3400, now);
    filter.Q.setValueAtTime(3.2, now);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.018, now + 0.0012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    snap.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    snap.start(now, Math.random() * 0.4, 0.018);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}

/**
 * Plays a crisp mechanical switch click paired with a subtle analog relay chime.
 */
export function playClick() {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;

    // 1. Crisp tactile switch snap (filtered noise impulse)
    const snap = audioCtx.createBufferSource();
    snap.buffer = getNoiseBuffer(audioCtx);

    const snapFilter = audioCtx.createBiquadFilter();
    snapFilter.type = "bandpass";
    snapFilter.frequency.setValueAtTime(2600, now);
    snapFilter.Q.setValueAtTime(2.0, now);

    const snapGain = audioCtx.createGain();
    snapGain.gain.setValueAtTime(0.0001, now);
    snapGain.gain.linearRampToValueAtTime(0.045, now + 0.001);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(audioCtx.destination);

    // 2. Damped mechanical keycap thock
    const body = audioCtx.createOscillator();
    const bodyFilter = audioCtx.createBiquadFilter();
    const bodyGain = audioCtx.createGain();

    body.type = "triangle";
    body.frequency.setValueAtTime(320, now);
    body.frequency.exponentialRampToValueAtTime(145, now + 0.026);

    bodyFilter.type = "lowpass";
    bodyFilter.frequency.setValueAtTime(980, now);
    bodyFilter.frequency.exponentialRampToValueAtTime(360, now + 0.032);

    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.036, now + 0.0018);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    body.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(audioCtx.destination);

    // 3. Subtle analog relay chime (warm damped sine ping)
    const chime = audioCtx.createOscillator();
    const chimeGain = audioCtx.createGain();

    chime.type = "sine";
    chime.frequency.setValueAtTime(960, now + 0.003);
    chime.frequency.exponentialRampToValueAtTime(940, now + 0.085);

    chimeGain.gain.setValueAtTime(0.0001, now + 0.003);
    chimeGain.gain.linearRampToValueAtTime(0.009, now + 0.007);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    chime.connect(chimeGain);
    chimeGain.connect(audioCtx.destination);

    snap.start(now, 0.05, 0.022);
    body.start(now);
    chime.start(now + 0.003);
    body.stop(now + 0.042);
    chime.stop(now + 0.105);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}

/**
 * Plays a restrained analog relay & tape-transport sweep during warp transitions.
 * @param {number} [intensity=1]
 */
export function playWarp(intensity = 1) {
  if (!sfxEnabled) return;
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  try {
    const clamped = Math.max(0.2, Math.min(2, Number(intensity) || 1));
    const now = audioCtx.currentTime;
    const duration = 0.52 + clamped * 0.14;

    // Analog relay engagement click
    const relay = audioCtx.createOscillator();
    const relayGain = audioCtx.createGain();
    relay.type = "square";
    relay.frequency.setValueAtTime(180, now);
    relay.frequency.exponentialRampToValueAtTime(95, now + 0.022);
    relayGain.gain.setValueAtTime(0.0001, now);
    relayGain.gain.linearRampToValueAtTime(0.012, now + 0.002);
    relayGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    relay.connect(relayGain);
    relayGain.connect(audioCtx.destination);

    // Filtered analog tape air sweep
    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(2.4, now);
    filter.frequency.setValueAtTime(210, now);
    filter.frequency.exponentialRampToValueAtTime(
      980 * clamped,
      now + duration * 0.34,
    );
    filter.frequency.exponentialRampToValueAtTime(180, now + duration);

    const gain = audioCtx.createGain();
    const peak = Math.min(0.04, 0.019 * clamped);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + duration * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    // Warm low motor hum
    const subOsc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(92, now);
    subOsc.frequency.exponentialRampToValueAtTime(
      165 + clamped * 26,
      now + duration * 0.36,
    );
    subOsc.frequency.exponentialRampToValueAtTime(64, now + duration);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(peak * 0.42, now + duration * 0.2);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    subOsc.connect(subGain);
    subGain.connect(audioCtx.destination);

    relay.start(now);
    relay.stop(now + 0.03);
    src.start(now);
    src.stop(now + duration + 0.02);
    subOsc.start(now);
    subOsc.stop(now + duration + 0.02);
  } catch {
    // Fail silently if audio scheduling is unavailable
  }
}
