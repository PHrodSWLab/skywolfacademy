/**
 * SkyWolf Conservatory Shared Acoustics & Temperament Engine (P1)
 * - Early-reflection + frequency-damped stereo convolution IRs
 * - Unified temperament pitch calculation (12-TET, Just Intonation, Pythagorean / Gagaku)
 * - Subtle articulation palette constants aligned to Aetheria glaze theme
 */

// Just Intonation ratios relative to tonic (5-limit pure consonances)
const JUST_RATIOS = [
  1,       // 1  unison
  16 / 15, // b2
  9 / 8,   // 2
  6 / 5,   // b3
  5 / 4,   // 3
  4 / 3,   // 4
  45 / 32, // #4
  3 / 2,   // 5
  8 / 5,   // b6
  5 / 3,   // 6
  9 / 5,   // b7
  15 / 8,  // 7
];

// Pythagorean / Sanfen Sunyi (三分損益 / Gagaku) ratios
const PYTHAG_RATIOS = [
  1,           // 1
  256 / 243,   // b2
  9 / 8,       // 2
  32 / 27,     // b3
  81 / 64,     // 3
  4 / 3,       // 4
  729 / 512,   // #4
  3 / 2,       // 5
  128 / 81,    // b6
  27 / 16,     // 6
  16 / 9,      // b7
  243 / 128,   // 7
];

/**
 * Computes frequency for a MIDI note using selected temperament relative to rootPc.
 * Preserves exact A4 reference frequency across all three temperaments.
 */
export function midiToFreqTemperament(midi, a4 = 442, temperament = '12tet', rootPc = 0) {
  if (temperament === '12tet' || !temperament) {
    return a4 * Math.pow(2, (midi - 69) / 12);
  }
  const ratios = temperament === 'pythag' ? PYTHAG_RATIOS : JUST_RATIOS;
  const rPc = ((rootPc % 12) + 12) % 12;
  const aRel = ((9 - rPc) + 12) % 12;
  // Anchor tonic reference near A4 so A4 stays at exact concert pitch
  const aOctOffset = Math.floor((69 - (60 + rPc)) / 12);
  const tonicRefFreq = (a4 / ratios[aRel]) * Math.pow(2, -aOctOffset);

  const semisFromTonic = midi - (60 + rPc);
  const oct = Math.floor(semisFromTonic / 12);
  const deg = ((semisFromTonic % 12) + 12) % 12;
  return tonicRefFreq * Math.pow(2, oct) * ratios[deg];
}

/**
 * Builds a stereo acoustic impulse response with discrete Haas-spread early
 * reflections and frequency-dependent high-frequency damping (warm tail, no hiss).
 */
export function createConcertIR(ctx, space = 'room') {
  const presets = {
    room: {
      dur: 1.05,
      lowDecay: 2.9,
      hfDamp: 0.72,
      early: [
        [0.008, 0.42, -0.55], [0.013, 0.36, 0.62], [0.019, 0.28, -0.25],
        [0.026, 0.24, 0.45],  [0.034, 0.18, -0.70], [0.044, 0.13, 0.32],
      ],
    },
    hall: {
      dur: 2.45,
      lowDecay: 2.15,
      hfDamp: 0.80,
      early: [
        [0.014, 0.40, -0.68], [0.021, 0.35, 0.72], [0.029, 0.29, -0.40],
        [0.041, 0.24, 0.50],  [0.054, 0.20, -0.78], [0.068, 0.16, 0.38],
        [0.082, 0.12, -0.22],
      ],
    },
    temple: {
      dur: 3.75,
      lowDecay: 1.72,
      hfDamp: 0.86,
      early: [
        [0.022, 0.42, -0.75], [0.035, 0.38, 0.78], [0.051, 0.30, -0.48],
        [0.072, 0.24, 0.60],  [0.098, 0.20, -0.82], [0.128, 0.15, 0.46],
        [0.165, 0.11, -0.35],
      ],
    },
  };
  const cfg = presets[space] || presets.room;
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * cfg.dur);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // Discrete early reflections with slight warmth rolloff
  cfg.early.forEach(([sec, gain, pan]) => {
    const idx = Math.floor(sec * sr);
    if (idx >= len) return;
    const gL = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const gR = gain * Math.sin(((pan + 1) * Math.PI) / 4);
    L[idx] += gL;
    R[idx] += gR;
    if (idx + 1 < len) { L[idx + 1] += gL * 0.42; R[idx + 1] += gR * 0.42; }
    if (idx + 2 < len) { L[idx + 2] -= gL * 0.18; R[idx + 2] -= gR * 0.18; }
  });

  // Late diffuse stereo tail with progressive HF damping
  const onset = Math.floor(0.018 * sr);
  let lpL = 0;
  let lpR = 0;
  for (let i = onset; i < len; i++) {
    const t = (i - onset) / Math.max(1, len - onset);
    const env = Math.pow(1 - t, cfg.lowDecay) * Math.min(1, t * 26);
    const damp = Math.min(0.92, 0.28 + t * cfg.hfDamp);
    const nL = (Math.random() * 2 - 1) * env * 0.44;
    const nR = (Math.random() * 2 - 1) * env * 0.44;
    lpL = lpL * damp + nL * (1 - damp);
    lpR = lpR * damp + nR * (1 - damp);
    L[i] += lpL;
    R[i] += lpR;
  }
  return buf;
}

/**
 * Deterministic lightweight seeded RNG for reproducible wood/stone details.
 */
export function seededRand(seed = 7) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
