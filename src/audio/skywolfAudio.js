/**
 * Shared SkyWolf Academy Web Audio Engine.
 * Features warm crystalline 3-partial Glass Harmonics synthesis,
 * DynamicsCompressorNode protection against clipping, tracked voice cleanup,
 * resonant metronome pulse, and click-free dual-sine beat frequency lab.
 */

let audioCtx = null;
let masterGain = null;
let compressor = null;
let shimmerFilter = null;
let activeVoices = [];
let activeTimers = [];
let labOscs = [];
let labSecondOsc = null;
let labTimer = null;
let labActive = false;
let cleanupBound = false;

function ensureAudio() {
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.005, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.18, audioCtx.currentTime);

    shimmerFilter = audioCtx.createBiquadFilter();
    shimmerFilter.type = 'lowpass';
    shimmerFilter.frequency.setValueAtTime(4600, audioCtx.currentTime);
    shimmerFilter.Q.setValueAtTime(0.65, audioCtx.currentTime);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.42, audioCtx.currentTime);

    shimmerFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!cleanupBound) {
    cleanupBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAll();
    });
    window.addEventListener('pagehide', stopAll);
  }
  return audioCtx;
}

export function getAudioContext() {
  return ensureAudio();
}

export function midiToFreq(midi, a4 = 440) {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

export function noteNameToMidi(note) {
  const m = /^([A-G])([#b♯♭]?)(-?\d)$/.exec(String(note).trim());
  if (!m) return 60;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  const acc = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0;
  const oct = parseInt(m[3], 10);
  return 12 * (oct + 1) + base + acc;
}

export function scheduleTimer(fn, delayMs) {
  const id = window.setTimeout(() => {
    activeTimers = activeTimers.filter((t) => t !== id);
    fn();
  }, Math.max(0, delayMs));
  activeTimers.push(id);
  return id;
}

function trackOsc(osc, gainNode) {
  activeVoices.push({ osc, gainNode });
  osc.onended = () => {
    activeVoices = activeVoices.filter((v) => v.osc !== osc);
    try { osc.disconnect(); } catch {}
    try { gainNode.disconnect(); } catch {}
  };
}

/**
 * Plays a single warm crystalline Glass Harmonics note (3 partials: 1x, 2x, 3x).
 */
export function playGlassNote(freq, startTime, duration = 1.65, peak = 0.22) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = startTime ?? ctx.currentTime;
  const partials = [
    { ratio: 1, gain: 1.0, type: 'sine', decay: 1.0 },
    { ratio: 2, gain: 0.28, type: 'sine', decay: 0.68 },
    { ratio: 3, gain: 0.11, type: 'triangle', decay: 0.45 },
  ];

  partials.forEach((p) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = p.type;
    osc.frequency.setValueAtTime(freq * p.ratio, t0);
    const amp = peak * p.gain;
    const endT = t0 + duration * p.decay;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(amp, t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, endT);
    osc.connect(g);
    g.connect(shimmerFilter);
    osc.start(t0);
    osc.stop(endT + 0.03);
    trackOsc(osc, g);
  });
}

/**
 * Plays a list of MIDI notes either simultaneously (step=0) or arpeggiated.
 */
export function playGlassChord(midiList, arpeggioStepSec = 0, onNoteHit = null, opts = {}) {
  const ctx = ensureAudio();
  if (!ctx || !Array.isArray(midiList) || !midiList.length) return;
  const a4 = opts.a4 ?? 440;
  const dur = opts.duration ?? 1.65;
  const perNotePeak = opts.peak ?? Math.min(0.24, 0.48 / Math.sqrt(midiList.length + 0.6));
  const now = ctx.currentTime + 0.015;

  midiList.forEach((m, i) => {
    const freq = midiToFreq(m, a4);
    const at = now + i * arpeggioStepSec;
    playGlassNote(freq, at, dur, perNotePeak);
    if (onNoteHit) {
      scheduleTimer(() => onNoteHit(m, i, freq), i * arpeggioStepSec * 1000);
    }
  });
}

/**
 * Crisp glass-chime flourish for the rotating Aetheria crystal core.
 */
export function playCrystalChime() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime + 0.01;
  // Aetheria shimmer: D5 - A5 - E6 - F#6
  [74, 81, 88, 90].forEach((m, i) => {
    playGlassNote(midiToFreq(m, 442), now + i * 0.075, 1.45, 0.11);
  });
}

/**
 * Resonant celestial wood/bell metronome click.
 * accentLevel: 2 = downbeat, 1 = secondary (e.g. beat 4 in 6/8), 0 = regular
 */
export function playMetronomeClick(accentLevel, atTime) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = atTime ?? ctx.currentTime;
  const freq = accentLevel === 2 ? 1320 : accentLevel === 1 ? 990 : 660;
  const amp = accentLevel === 2 ? 0.34 : accentLevel === 1 ? 0.22 : 0.15;

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = accentLevel === 2 ? 'triangle' : 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t0 + 0.055);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(amp, t0 + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.072);
  osc.connect(g);
  g.connect(compressor);
  osc.start(t0);
  osc.stop(t0 + 0.085);
  trackOsc(osc, g);
}

/**
 * Acoustics Lab 01: pure dual-sine beat frequency audition (440 Hz + slider).
 */
export function startBeatLab(twoTones, secondHz, onEnded) {
  stopAll();
  const ctx = ensureAudio();
  if (!ctx) return;
  labActive = true;
  const now = ctx.currentTime;
  const freqs = twoTones ? [440, secondHz] : [440];

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.20, now + 0.045);
    g.gain.setValueAtTime(0.20, now + 5.82);
    g.gain.linearRampToValueAtTime(0.0001, now + 6.0);
    osc.connect(g);
    g.connect(compressor);
    osc.start(now);
    osc.stop(now + 6.04);
    labOscs.push({ osc, g });
    if (idx === 1) labSecondOsc = osc;
    osc.onended = () => {
      try { osc.disconnect(); } catch {}
      try { g.disconnect(); } catch {}
    };
  });

  labTimer = window.setTimeout(() => {
    stopBeatLab();
    if (onEnded) onEnded();
  }, 6060);
}

export function updateBeatHz(hz) {
  if (audioCtx && labSecondOsc && labActive) {
    labSecondOsc.frequency.setTargetAtTime(hz, audioCtx.currentTime, 0.02);
  }
}

export function stopBeatLab() {
  if (labTimer) {
    clearTimeout(labTimer);
    labTimer = null;
  }
  const now = audioCtx ? audioCtx.currentTime : 0;
  labOscs.forEach(({ osc, g }) => {
    try {
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(0.0001, now, 0.015);
      osc.stop(now + 0.06);
    } catch {}
  });
  labOscs = [];
  labSecondOsc = null;
  labActive = false;
}

export function isBeatLabActive() {
  return labActive;
}

export function stopAll() {
  stopBeatLab();
  activeTimers.forEach((id) => clearTimeout(id));
  activeTimers = [];
  const now = audioCtx ? audioCtx.currentTime : 0;
  activeVoices.forEach(({ osc, gainNode }) => {
    try {
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setTargetAtTime(0.0001, now, 0.012);
      osc.stop(now + 0.05);
    } catch {}
  });
  activeVoices = [];
}
