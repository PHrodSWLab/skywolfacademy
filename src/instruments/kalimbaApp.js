import './studioChrome.css';
import './kalimba.css';
import { initStudioChrome, CHROME_I18N, getSavedLang, loadPrefs, savePrefs } from './studioChrome.js';
import { createConcertIR, midiToFreqTemperament } from './acoustics.js';
import { copyShareUrl, decodeShareHash, downloadTextFile, exportPracticeCardPng, sendMidiOutNote } from './studioShare.js';

/* ============================================================================
   WolfKalimba Studio · v1.2
   12-Key Transposition + Major / Natural Minor / Harmonic Minor
   ============================================================================ */

// 12 Keys with sweet-resonance standard tonic anchor MIDI
const KEYS_12 = [
  { id: 'C',  label: 'C',  pc: 0,  letterIdx: 0, baseMidi: 60, acc: false },
  { id: 'Db', label: 'D♭', pc: 1,  letterIdx: 1, baseMidi: 61, acc: true  },
  { id: 'D',  label: 'D',  pc: 2,  letterIdx: 1, baseMidi: 62, acc: false },
  { id: 'Eb', label: 'E♭', pc: 3,  letterIdx: 2, baseMidi: 63, acc: true  },
  { id: 'E',  label: 'E',  pc: 4,  letterIdx: 2, baseMidi: 64, acc: false },
  { id: 'F',  label: 'F',  pc: 5,  letterIdx: 3, baseMidi: 65, acc: false },
  { id: 'Fs', label: 'F♯', pc: 6,  letterIdx: 3, baseMidi: 66, acc: true  },
  { id: 'G',  label: 'G',  pc: 7,  letterIdx: 4, baseMidi: 55, acc: false },
  { id: 'Ab', label: 'A♭', pc: 8,  letterIdx: 5, baseMidi: 56, acc: true  },
  { id: 'A',  label: 'A',  pc: 9,  letterIdx: 5, baseMidi: 57, acc: false },
  { id: 'Bb', label: 'B♭', pc: 10, letterIdx: 6, baseMidi: 58, acc: true  },
  { id: 'B',  label: 'B',  pc: 11, letterIdx: 6, baseMidi: 59, acc: false }
];

const MODES = {
  major:          { name: '大調',     intervals: [0, 2, 4, 5, 7, 9, 11], jpAcc: ['', '', '',  '', '', '',  ''] },
  natural_minor:  { name: '自然小調', intervals: [0, 2, 3, 5, 7, 8, 10], jpAcc: ['', '', '♭', '', '', '♭', '♭'] },
  harmonic_minor: { name: '和聲小調', intervals: [0, 2, 3, 5, 7, 8, 11], jpAcc: ['', '', '♭', '', '', '♭', ''] }
};

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NAT_PC  = [0, 2, 4, 5, 7, 9, 11];

// 21-Tine Scale Degree Structure (index 0..20 corresponds to scale steps -4..+16)
const DEGREE_SPECS = [
  { idx: 0,  step: -4, deg: 3, oct: -1, jpNum: '4', token: '4.' },
  { idx: 1,  step: -3, deg: 4, oct: -1, jpNum: '5', token: '5.' },
  { idx: 2,  step: -2, deg: 5, oct: -1, jpNum: '6', token: '6.' },
  { idx: 3,  step: -1, deg: 6, oct: -1, jpNum: '7', token: '7.' },
  { idx: 4,  step:  0, deg: 0, oct:  0, jpNum: '1', token: '1'  },
  { idx: 5,  step:  1, deg: 1, oct:  0, jpNum: '2', token: '2'  },
  { idx: 6,  step:  2, deg: 2, oct:  0, jpNum: '3', token: '3'  },
  { idx: 7,  step:  3, deg: 3, oct:  0, jpNum: '4', token: '4'  },
  { idx: 8,  step:  4, deg: 4, oct:  0, jpNum: '5', token: '5'  },
  { idx: 9,  step:  5, deg: 5, oct:  0, jpNum: '6', token: '6'  },
  { idx: 10, step:  6, deg: 6, oct:  0, jpNum: '7', token: '7'  },
  { idx: 11, step:  7, deg: 0, oct:  1, jpNum: '1', token: "1'" },
  { idx: 12, step:  8, deg: 1, oct:  1, jpNum: '2', token: "2'" },
  { idx: 13, step:  9, deg: 2, oct:  1, jpNum: '3', token: "3'" },
  { idx: 14, step: 10, deg: 3, oct:  1, jpNum: '4', token: "4'" },
  { idx: 15, step: 11, deg: 4, oct:  1, jpNum: '5', token: "5'" },
  { idx: 16, step: 12, deg: 5, oct:  1, jpNum: '6', token: "6'" },
  { idx: 17, step: 13, deg: 6, oct:  1, jpNum: '7', token: "7'" },
  { idx: 18, step: 14, deg: 0, oct:  2, jpNum: '1', token: "1''" },
  { idx: 19, step: 15, deg: 1, oct:  2, jpNum: '2', token: "2''" },
  { idx: 20, step: 16, deg: 2, oct:  2, jpNum: '3', token: "3''" }
];

// Physical slot -> scale-step index (0..20)
const LAYOUT_SLOTS = {
  // Traditional 21-key V-shape: center (10)=0(4.), 11=1(5.), 9=2(6.), 12=3(7.), ..., 20=19(2''), 0=20(3'')
  trad:  [20, 18, 16, 14, 12, 10, 8, 6, 4, 2, 0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19],
  // Piano Linear: 0(4.) far left -> 20(3'') far right
  piano: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
};
const LAYOUT_SLOTS_17 = {
  // Authentic 17-key C-tuned V-shape: center (8)=4(1), alternating up to 3'' (left) & 2'' (right)
  trad:  [20, 18, 16, 14, 12, 10, 8, 6, 4, 5, 7, 9, 11, 13, 15, 17, 19],
  piano: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
};

// 21-Key Computer Keyboard Mapping (Z-M, A-J, Q-U)
const KBD_CODES = [
  'KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM',
  'KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ',
  'KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU'
];
const KBD_LABELS = ['Z','X','C','V','B','N','M','A','S','D','F','G','H','J','Q','W','E','R','T','Y','U'];

// 5 Built-in Demo Songs (including SkyWolf Aetheria original glaze_nocturne)
const DEMOS = {
  glaze_nocturne: {
    keyId: 'F', mode: 'natural_minor', bpm: 80, mat: 'glaze', wah: false,
    score: `(1 3 5) 7 1' 5 | (6. 1 3) 5 1' 3' | (4. 1 4) 6 1' 4' | (5. 2 5) 7 2' 7 |\n1~5 1' 3' 2' 1' | (6. 3) 1' 7 6 5 | (4. 1 6) 5 4 3 | (1 5 1' 3') - - 0`
  },
  breeze: {
    keyId: 'C', mode: 'major', bpm: 96, mat: 'mahogany', wah: false,
    score: `(4. 1 3) 5 1' 5 | (5. 2 4) 7 2' 7 | (6. 1 3) 6 3' 1' | (5. 7. 2) 5 7 5 |\n4.~1' 3' 2' 1' | (5. 2) 7 1' 2' | (6. 3) 1' 7 6 | (4. 1 3 5) - - 0`
  },
  moonlight: {
    keyId: 'A', mode: 'natural_minor', bpm: 80, mat: 'acacia', wah: true,
    score: `(1 3 5) - 1' 7 | (6. 1 3) - 6 5 | (4. 6. 1) 4 5 6 | (5. 7. 2) - 5 - |\n(1 3 1') 2' 3' 2' | (6. 1 6) 7 1' 7 | (4. 1 6) 5 4 3 | (1 3 5 1') - - 0`
  },
  starbox: {
    keyId: 'G', mode: 'major', bpm: 112, mat: 'musicbox', wah: false,
    score: `1/2 3/2 5 1' | (4. 6) 5 3 1 | 2/2 4/2 6 2' | (5. 7) 5 2 0 |\n1~1' 3' 2' 1' | (4. 6 1') 7 6 5 | (5. 2 7) 1' 2' 7 | 1~3'' - - 0`
  },
  ancient: {
    keyId: 'D', mode: 'harmonic_minor', bpm: 88, mat: 'crystal', wah: false,
    score: `(1 5) 6 7 1' | (6. 1 3) - 7 6 | (4. 6. 1) 5 6 7 | (5. 7. 2) - 7 - |\n1' 7 6 5 | (4. 6) 7 1' 2' | (5. 7) 3' 2' 7 | 1~1'' - - 0`
  }
};

/* ============================================================================
   1. APPLICATION STATE & MUSIC-THEORY SCALE COMPUTATION
   ============================================================================ */
const state = {
  keyId: 'C',
  mode: 'major',        // 'major' | 'natural_minor' | 'harmonic_minor'
  octaveShift: 0,       // -1 | 0 | 1
  layout: 'trad',       // 'trad' | 'piano'
  tineCount: 21,        // 21 | 17
  labelMode: 'both',    // 'both' | 'jianpu' | 'note' | 'kbd'
  material: 'mahogany', // 'mahogany' | 'acacia' | 'crystal' | 'glaze' | 'musicbox'
  a4: 442,
  temperament: '12tet',
  sizzle: 0,
  wahOn: false,
  wahHold: false,
  wahHz: 5,
  reverbMix: 0.36,
  volume: 0.84,
  // Computed 21-tine scale table (indexed by scale-step idx 0..20)
  tines: [],
  // Sequencer / Kalimba Roll
  bpm: 96,
  fallSpeed: 135,
  loop: false,
  waitMode: false,
  muteAuto: false,
  events: [],           // { id, idx (0..20), timeSec, durSec, fired, waited }
  totalDurSec: 0,
  isPlaying: false,
  playTimeSec: 0,
  waitingForIdxs: new Set(),
  // Session / Wait-Mode Telemetry
  hits: 0,
  streak: 0,
  bestStreak: 0,
  // Recording
  isRecording: false,
  recStartMs: 0,
  recNotes: [],         // { tSec, idx }
  // Visual Particles & Ripples
  particles: [],
  ripples: [],
  auditionTimers: []
};

function showToast(msg) {
  const wrap = document.getElementById('toastWrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2200);
}

// Music-theory-exact spelling for 12 keys × 3 modes
function getSpelledNote(midi, tonicLetterIdx, tonicPc, degreeIndex, intervalSemitones) {
  const letterIdx = (tonicLetterIdx + degreeIndex) % 7;
  const targetPc = (tonicPc + intervalSemitones) % 12;
  let diff = (targetPc - NAT_PC[letterIdx] + 12) % 12;
  if (diff > 6) diff -= 12;
  const accMap = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };
  const acc = accMap[String(diff)] ?? '';
  const octNum = Math.floor((midi - diff) / 12) - 1;
  return {
    pitchClassName: `${LETTERS[letterIdx]}${acc}`,
    fullName: `${LETTERS[letterIdx]}${acc}${octNum}`
  };
}

function recomputeScaleTable() {
  const keyObj = KEYS_12.find(k => k.id === state.keyId) || KEYS_12[0];
  const modeObj = MODES[state.mode] || MODES.major;
  const tonicMidi = keyObj.baseMidi + state.octaveShift * 12;

  // Use C♯ spelling for D♭ minor so there are no awkward double-flats
  const isMinor = state.mode !== 'major';
  const effLetterIdx = (keyObj.id === 'Db' && isMinor) ? 0 : keyObj.letterIdx;
  const displayKeyLabel = (keyObj.id === 'Db' && isMinor) ? 'C♯' : keyObj.label;

  state.tines = DEGREE_SPECS.map(spec => {
    const interval = modeObj.intervals[spec.deg];
    const midi = tonicMidi + spec.oct * 12 + interval;
    const spelled = getSpelledNote(midi, effLetterIdx, keyObj.pc, spec.deg, interval);
    return {
      ...spec,
      midi,
      note: spelled.fullName,
      pcName: spelled.pitchClassName,
      jpAcc: modeObj.jpAcc[spec.deg],
      isTonic: spec.deg === 0
    };
  });

  // Update Live Scale Strip
  const lowNote = state.tines[state.tineCount === 17 ? 4 : 0].note;
  const highNote = state.tines[20].note;
  document.getElementById('scaleTitlePill').textContent = `${displayKeyLabel} ${modeObj.name} · ${lowNote}–${highNote}`;
  const sevenNotes = state.tines.slice(4, 11).map(t => t.pcName).join(' · ');
  document.getElementById('scaleNotesReadout').textContent = sevenNotes;

  renderTines();
  buildQuickPalette();
}

/* ============================================================================
   2. WEB AUDIO PHYSICAL KALIMBA ENGINE (4 MATERIALS + WAH-WAH + OFFLINE WAV)
   ============================================================================ */
const audio = {
  ctx: null,
  masterGain: null,
  wahFilter: null,
  wahLfo: null,
  wahLfoGain: null,
  dryGain: null,
  reverbConvolver: null,
  reverbGain: null,
  analyser: null,
  noiseBuffer: null,

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();

    this.wahFilter = this.ctx.createBiquadFilter();
    this.wahFilter.type = 'lowpass';
    this.wahFilter.frequency.value = 12000;
    this.wahFilter.Q.value = 1.1;

    this.wahLfo = this.ctx.createOscillator();
    this.wahLfo.frequency.value = state.wahHz;
    this.wahLfoGain = this.ctx.createGain();
    this.wahLfoGain.gain.value = 0;
    this.wahLfo.connect(this.wahLfoGain);
    this.wahLfoGain.connect(this.wahFilter.frequency);
    this.wahLfo.start();

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.9;
    this.reverbConvolver = this.ctx.createConvolver();
    this.reverbConvolver.buffer = createConcertIR(this.ctx, 'hall');
    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = state.reverbMix * 0.65;

    this.wahFilter.connect(this.dryGain);
    this.wahFilter.connect(this.reverbConvolver);
    this.reverbConvolver.connect(this.reverbGain);

    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 4;
    this.dryGain.connect(comp);
    this.reverbGain.connect(comp);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = state.volume;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.78;

    comp.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    this.updateWah();
  },

  createNoiseBuffer(ctx) {
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  },

  createImpulse(ctx, dur, decay) {
    return createConcertIR(ctx, dur > 1.4 ? 'hall' : 'room');
  },

  updateWah() {
    const active = state.wahOn || state.wahHold;
    const isHollow = state.material === 'mahogany' || state.material === 'acacia';
    const isFlatboard = state.material === 'crystal' || state.material === 'glaze';
    const wahDepth = isHollow ? 980 : isFlatboard ? 240 : 420;
    const wahQ = isHollow ? 3.8 : isFlatboard ? 1.5 : 2.2;
    const hole = document.getElementById('soundHole');
    if (hole) hole.classList.toggle('wah-pulsing', active);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.wahLfo.frequency.setTargetAtTime(state.wahHz, now, 0.03);
    if (active) {
      this.wahFilter.frequency.setTargetAtTime(isHollow ? 1580 : 2800, now, 0.04);
      this.wahFilter.Q.setTargetAtTime(wahQ, now, 0.04);
      this.wahLfoGain.gain.setTargetAtTime(wahDepth, now, 0.04);
    } else {
      this.wahFilter.frequency.setTargetAtTime(13500, now, 0.05);
      this.wahFilter.Q.setTargetAtTime(1.0, now, 0.05);
      this.wahLfoGain.gain.setTargetAtTime(0, now, 0.04);
    }
  },

  updateReverb() {
    if (this.reverbGain) this.reverbGain.gain.setTargetAtTime(state.reverbMix * 0.65, this.ctx.currentTime, 0.03);
  },

  updateVolume() {
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(state.volume, this.ctx.currentTime, 0.02);
  },

  triggerTineOnContext(ctx, dest, noiseBuf, midi, startTime, pan = 0, material = state.material) {
    const freq = midiToFreqTemperament(midi, state.a4, state.temperament, (state.tines[0]?.midi ?? 53) % 12);
    // Authentic high-tine rapid decay vs singing low center tines
    const regFactor = Math.max(0.32, Math.min(1.55, (86 - midi) / 27));
    const isOuterShort = midi >= 81;

    const cfgMap = {
      mahogany: { sustain: 2.25 * regFactor, h2: 0.24, h3: 0.09, cant: 0.14, cantDecay: 0.16, helmFreq: 215, helmG: 4.5, bodyFreq: 520, bodyG: 3.8, click: 0.26, hollow: true },
      acacia:   { sustain: 2.40 * regFactor, h2: 0.30, h3: 0.14, cant: 0.20, cantDecay: 0.22, helmFreq: 245, helmG: 3.6, bodyFreq: 780, bodyG: 3.0, click: 0.34, hollow: true },
      crystal:  { sustain: 3.10 * regFactor, h2: 0.18, h3: 0.16, cant: 0.28, cantDecay: 0.42, helmFreq: 0,   helmG: 0,   bodyFreq: 1240, bodyG: 2.2, click: 0.22, hollow: false },
      glaze:    { sustain: 3.65 * regFactor, h2: 0.14, h3: 0.22, cant: 0.24, cantDecay: 0.56, helmFreq: 0,   helmG: 0,   bodyFreq: 1680, bodyG: 3.2, click: 0.16, hollow: false },
      musicbox: { sustain: 2.65 * regFactor, h2: 0.12, h3: 0.20, cant: 0.38, cantDecay: 0.55, helmFreq: 310, helmG: 1.5, bodyFreq: 2150, bodyG: 2.6, click: 0.30, hollow: false },
    };
    const cfg = cfgMap[material] || cfgMap.mahogany;
    const effSustain = isOuterShort ? cfg.sustain * 0.68 : cfg.sustain;

    const voiceGain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.7, Math.min(0.7, pan));

    const bodyRes = ctx.createBiquadFilter();
    bodyRes.type = 'peaking';
    bodyRes.frequency.value = cfg.bodyFreq;
    bodyRes.Q.value = 1.6;
    bodyRes.gain.value = cfg.bodyG;

    let outNode = bodyRes;
    if (cfg.hollow && cfg.helmFreq > 0) {
      const helm = ctx.createBiquadFilter();
      helm.type = 'peaking';
      helm.frequency.value = cfg.helmFreq;
      helm.Q.value = 2.6;
      helm.gain.value = cfg.helmG;
      bodyRes.connect(helm);
      outNode = helm;
    }

    voiceGain.connect(bodyRes);
    outNode.connect(panner);
    panner.connect(dest);

    const addPartial = (mult, amp, decay, doubleDecay = false) => {
      const f = freq * mult;
      if (f > 16200) return;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, startTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(amp, startTime + 0.003);
      if (doubleDecay && decay > 0.25) {
        g.gain.exponentialRampToValueAtTime(amp * 0.44, startTime + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.2, decay));
      } else {
        g.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.06, decay));
      }
      osc.connect(g);
      g.connect(voiceGain);
      osc.start(startTime);
      osc.stop(startTime + Math.max(0.08, decay) + 0.03);
    };

    // Euler-Bernoulli cantilever beam 2nd bending mode shifts slightly with tine length/register (6.14–6.38x)
    const cantRatio = 6.14 + Math.max(0, Math.min(1, (midi - 53) / 36)) * 0.24;
    addPartial(1.0,       0.25, effSustain, true);
    addPartial(2.0,       0.25 * cfg.h2, effSustain * 0.56);
    addPartial(3.0,       0.25 * cfg.h3, effSustain * 0.36);
    addPartial(cantRatio, 0.25 * cfg.cant, cfg.cantDecay);
    // Subtle 3rd cantilever mode (~17.55x) on low tines for authentic steel ping
    if (midi <= 64) addPartial(17.55, 0.025, 0.09);
    // Signature Aetheria Glaze harmonic halo (crystalline fifth shimmer)
    if (material === 'glaze') {
      addPartial(3.001, 0.055, effSustain * 0.65);
      addPartial(4.0,   0.04,  effSustain * 0.42);
    }

    // Thumbnail pluck scrape transient
    if (noiseBuf) {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = material === 'crystal' || material === 'glaze' ? 4400 : 2850;
      bp.Q.value = 1.9;
      const nG = ctx.createGain();
      nG.gain.setValueAtTime(cfg.click * 0.22, startTime);
      nG.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.017);
      nSrc.connect(bp); bp.connect(nG); nG.connect(panner);
      nSrc.start(startTime); nSrc.stop(startTime + 0.026);

      // Optional traditional Mbira/Kalimba buzzing metal sizzle rings (沙音共振環)
      if (state.sizzle > 0.02) {
        const sSrc = ctx.createBufferSource();
        sSrc.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 5800 + Math.random() * 1400;
        hp.Q.value = 3.2;
        const sG = ctx.createGain();
        const sDur = Math.min(0.45, effSustain * 0.28);
        sG.gain.setValueAtTime(0.0001, startTime + 0.005);
        sG.gain.linearRampToValueAtTime(state.sizzle * 0.14, startTime + 0.014);
        sG.gain.exponentialRampToValueAtTime(0.0001, startTime + sDur);
        sSrc.connect(hp); hp.connect(sG); sG.connect(panner);
        sSrc.start(startTime); sSrc.stop(startTime + sDur + 0.02);
      }
    }
  },

  playMidi(midi, pan = 0) {
    this.init();
    this.triggerTineOnContext(this.ctx, this.wahFilter, this.noiseBuffer, midi, this.ctx.currentTime, pan);
  }
};

/* ============================================================================
   3. 21-KEY KALIMBA DOM RENDERER (V-SHAPE TRADITIONAL & LINEAR PIANO)
   ============================================================================ */
const tinesGrid = document.getElementById('tinesGrid');

function getActiveSlots() {
  return (state.tineCount === 17 ? LAYOUT_SLOTS_17 : LAYOUT_SLOTS)[state.layout];
}

function mapIdxForActiveKeys(idx) {
  return (state.tineCount === 17 && idx < 4) ? idx + 7 : idx;
}

function getSlotForIdx(idx) {
  return getActiveSlots().indexOf(mapIdxForActiveKeys(idx));
}

function getTineHeightPx(idx) {
  const minIdx = state.tineCount === 17 ? 4 : 0;
  const span = Math.max(1, 20 - minIdx);
  const norm = Math.max(0, Math.min(1, (20 - idx) / span));
  const bodyH = kalimbaBody?.clientHeight || 260;
  const avail = Math.max(140, bodyH - 36);
  const maxH = Math.min(220, Math.round(avail * 0.94));
  const minH = Math.max(66, Math.round(maxH * 0.48));
  return Math.round(minH + norm * (maxH - minH));
}

function syncTineHeights() {
  tinesGrid.querySelectorAll('.tine-key').forEach((el) => {
    const idx = Number(el.dataset.idx);
    if (!Number.isNaN(idx)) el.style.height = `${getTineHeightPx(idx)}px`;
  });
}

function getLaneColor(slot, idx) {
  const slots = getActiveSlots();
  const mid = Math.floor(slots.length / 2);
  if (state.layout === 'trad') {
    if (slot < mid) return '#e5b775';
    if (slot === mid) return '#fae0ad';
    return '#8fd7c2';
  }
  if (idx < 4) return '#f29b88';
  if (idx < 11) return '#e5b775';
  if (idx < 18) return '#8fd7c2';
  return '#a8d8f0';
}

function renderTines() {
  const slots = getActiveSlots();
  tinesGrid.style.gridTemplateColumns = `repeat(${slots.length}, minmax(0, 1fr))`;
  tinesGrid.innerHTML = '';

  slots.forEach((idx, slot) => {
    const tine = state.tines[idx];
    const col = document.createElement('div');
    col.className = 'tine-col';

    const key = document.createElement('div');
    key.className = `tine-key${tine.isTonic ? ' tonic-tine' : ''}`;
    key.style.height = `${getTineHeightPx(idx)}px`;
    key.dataset.idx = idx;
    key.dataset.slot = slot;

    // Color accent strip near bridge
    const acc = document.createElement('span');
    acc.className = 'tine-accent';
    acc.style.background = getLaneColor(slot, idx);
    key.appendChild(acc);

    // Subtle engraved gold ring for Tonic (1, 1', 1'')
    if (tine.isTonic) {
      const ring = document.createElement('span');
      ring.className = 'tonic-ring';
      key.appendChild(ring);
    }

    // Labels
    const lbl = document.createElement('div');
    lbl.className = 'tine-label';

    if (state.labelMode === 'kbd') {
      const k = document.createElement('span');
      k.className = 'kbd-only';
      k.textContent = KBD_LABELS[slot];
      lbl.appendChild(k);
    } else {
      if (state.labelMode === 'both' || state.labelMode === 'jianpu') {
        const jp = document.createElement('div');
        jp.className = 'jp-wrap';

        const topDots = document.createElement('div');
        topDots.className = 'jp-dots';
        if (tine.oct > 0) {
          for (let d = 0; d < tine.oct; d++) {
            const dot = document.createElement('span');
            dot.className = 'jp-dot';
            topDots.appendChild(dot);
          }
        }
        const num = document.createElement('span');
        num.textContent = tine.jpAcc + tine.jpNum;

        const botDots = document.createElement('div');
        botDots.className = 'jp-dots';
        if (tine.oct < 0) {
          const dot = document.createElement('span');
          dot.className = 'jp-dot';
          botDots.appendChild(dot);
        }

        jp.appendChild(topDots);
        jp.appendChild(num);
        jp.appendChild(botDots);
        lbl.appendChild(jp);
      }

      if (state.labelMode === 'both' || state.labelMode === 'note') {
        const eng = document.createElement('span');
        eng.className = 'note-eng';
        eng.textContent = tine.note;
        lbl.appendChild(eng);
      }
    }

    key.appendChild(lbl);
    col.appendChild(key);
    tinesGrid.appendChild(col);
  });
  updateWaitTargetHighlights();
}

/* ============================================================================
   4. UNIFIED PLUCK HANDLER (AUDIO + VISUAL + WAIT MODE + RECORDING)
   ============================================================================ */
function pluckIdx(idx, opts = {}) {
  const tine = state.tines[idx];
  if (!tine) return;
  const slot = getSlotForIdx(idx);
  const pan = ((slot - 10) / 10) * 0.65;

  if (!opts.silent) {
    audio.playMidi(tine.midi, pan);
    if (window.__swKaMidi) {
      sendMidiOutNote(window.__swKaMidi, tine.midi, 96, true);
      setTimeout(() => sendMidiOutNote(window.__swKaMidi, tine.midi, 0, false), 240);
    }
  }

  const el = tinesGrid.querySelector(`.tine-key[data-idx="${idx}"]`);
  if (el) {
    el.classList.remove('active');
    void el.offsetWidth;
    el.classList.add('active');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('active'), 260);
  }

  spawnHitParticles(slot, getLaneColor(slot, idx));
  document.getElementById('lastNoteReadout').textContent = `${tine.note} · ${tine.jpAcc}${tine.token}`;
  if (!opts.silent) {
    const tone = (state.material === 'glaze' || state.material === 'crystal') ? 'jade' : 'gold';
    window.__swPulseStage?.(opts.fromRoll ? 0.42 : 0.68, tone);
  }

  if (!opts.fromRoll) {
    state.hits++;
  }

  // Wait Mode satisfaction & streak telemetry
  if (state.waitMode && !opts.fromRoll && state.waitingForIdxs.size > 0) {
    if (state.waitingForIdxs.has(idx)) {
      state.waitingForIdxs.delete(idx);
      state.streak++;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      updateWaitTargetHighlights();
      if (state.waitingForIdxs.size === 0) {
        document.getElementById('waitPill').classList.remove('active');
      }
    } else {
      state.streak = 0;
    }
  }
  if (!opts.fromRoll) {
    const sp = document.getElementById('kaStatsPill');
    if (sp && state.hits > 0) {
      sp.hidden = false;
      sp.textContent = state.waitMode ? `★ ${state.streak}/${state.bestStreak} · ${state.hits}` : `♪ ${state.hits}`;
    }
  }

  // Live Recording
  if (state.isRecording && !opts.fromRoll) {
    state.recNotes.push({ tSec: (performance.now() - state.recStartMs) / 1000, idx });
  }
}

function updateWaitTargetHighlights() {
  tinesGrid.querySelectorAll('.tine-key.wait-target').forEach(k => k.classList.remove('wait-target'));
  state.waitingForIdxs.forEach(idx => {
    const k = tinesGrid.querySelector(`.tine-key[data-idx="${idx}"]`);
    if (k) k.classList.add('wait-target');
  });
}

// Pointer, Multi-touch & Drag-Glissando
const activePtrIdx = new Map();
const kalimbaBody = document.getElementById('kalimbaBody');

function getIdxFromPoint(x, y) {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const k = el.closest('.tine-key');
  return k ? parseInt(k.dataset.idx, 10) : null;
}

kalimbaBody.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#soundHole')) return; // handled by soundHole Wah-Wah
  const idx = getIdxFromPoint(e.clientX, e.clientY);
  if (idx === null) return;
  e.preventDefault();
  kalimbaBody.setPointerCapture(e.pointerId);
  activePtrIdx.set(e.pointerId, idx);
  pluckIdx(idx);
});

kalimbaBody.addEventListener('pointermove', (e) => {
  if (!activePtrIdx.has(e.pointerId)) return;
  const idx = getIdxFromPoint(e.clientX, e.clientY);
  if (idx !== null && idx !== activePtrIdx.get(e.pointerId)) {
    activePtrIdx.set(e.pointerId, idx);
    pluckIdx(idx);
  }
});

const endPtr = (e) => activePtrIdx.delete(e.pointerId);
kalimbaBody.addEventListener('pointerup', endPtr);
kalimbaBody.addEventListener('pointercancel', endPtr);

// Interactive Sound Hole Wah-Wah click/hold
const soundHole = document.getElementById('soundHole');
soundHole.addEventListener('pointerdown', (e) => { e.stopPropagation(); state.wahHold = true; audio.init(); audio.updateWah(); });
const stopHoleWah = () => { if (state.wahHold) { state.wahHold = false; audio.updateWah(); } };
soundHole.addEventListener('pointerup', stopHoleWah);
soundHole.addEventListener('pointerleave', stopHoleWah);
soundHole.addEventListener('pointercancel', stopHoleWah);

// Computer Keyboard & Spacebar Wah-Wah
const heldKbd = new Set();
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (!state.wahHold) { state.wahHold = true; audio.init(); audio.updateWah(); }
    return;
  }
  if (e.repeat || heldKbd.has(e.code)) return;
  const slot = KBD_CODES.indexOf(e.code);
  const slots = getActiveSlots();
  if (slot !== -1 && slot < slots.length) {
    heldKbd.add(e.code);
    pluckIdx(slots[slot]);
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') { state.wahHold = false; audio.updateWah(); }
  heldKbd.delete(e.code);
});

// Web MIDI Input / CC64 Wah Pedal / MIDI Out
if (navigator.requestMIDIAccess) {
  navigator.requestMIDIAccess().then(access => {
    window.__swKaMidi = access;
    const bind = () => {
      let cnt = 0;
      access.inputs.forEach(inp => {
        cnt++;
        inp.onmidimessage = (msg) => {
          const [st, d1, d2] = msg.data;
          if ((st & 0xf0) === 0x90 && d2 > 0) {
            const match = state.tines.find(t => t.midi === d1);
            if (match) pluckIdx(match.idx);
            else audio.playMidi(d1, 0);
          } else if ((st & 0xf0) === 0xb0 && d1 === 64) {
            state.wahHold = d2 >= 64;
            audio.init();
            audio.updateWah();
          }
        };
      });
      document.getElementById('midiBadge').classList.toggle('connected', cnt > 0);
      document.getElementById('midiText').textContent = cnt > 0 ? `MIDI 已連接 (${cnt})` : 'MIDI 待命';
    };
    bind();
    access.onstatechange = bind;
  }).catch(() => {});
}

/* ============================================================================
   5. JIANPU SCORE PARSER (SCALE-DEGREE BASED -> INSTANT 12-KEY TRANSPOSITION)
   ============================================================================ */
const TOKEN_TO_IDX = new Map(DEGREE_SPECS.map(s => [s.token, s.idx]));

function parseTokenToIdx(tok) {
  tok = tok.trim();
  if (!tok) return null;
  if (TOKEN_TO_IDX.has(tok)) return TOKEN_TO_IDX.get(tok);
  // Normalize backtick/comma variants
  const norm = tok.replace(/`/g, "'").replace(/,/g, '.');
  if (TOKEN_TO_IDX.has(norm)) return TOKEN_TO_IDX.get(norm);
  return null;
}

function parseScoreToEvents(text, bpm) {
  const beatSec = 60 / bpm;
  const events = [];
  const clean = text.replace(/\|/g, ' ').replace(/\n/g, ' ');
  const tokens = [];
  let i = 0;
  while (i < clean.length) {
    if (/\s/.test(clean[i])) { i++; continue; }
    if (clean[i] === '(' || clean[i] === '[') {
      const close = clean[i] === '(' ? ')' : ']';
      const end = clean.indexOf(close, i + 1);
      if (end !== -1) {
        tokens.push(clean.slice(i, end + 1));
        i = end + 1;
        continue;
      }
    }
    let j = i;
    while (j < clean.length && !/\s/.test(clean[j]) && clean[j] !== '(' && clean[j] !== '[') j++;
    tokens.push(clean.slice(i, j));
    i = j;
  }

  let cursor = 0.6;
  let evId = 1;
  const pushEv = (idx, t, dur) => {
    events.push({ id: evId++, idx, timeSec: t, durSec: dur, fired: false, waited: false });
  };

  tokens.forEach(tok => {
    if (tok === '0') { cursor += beatSec; return; }
    if (tok === '-') {
      if (events.length > 0) {
        const lastT = events[events.length - 1].timeSec;
        for (let k = events.length - 1; k >= 0 && Math.abs(events[k].timeSec - lastT) < 0.02; k--) {
          events[k].durSec += beatSec;
        }
      }
      cursor += beatSec;
      return;
    }

    // Chord: (1 3 5)
    if ((tok.startsWith('(') && tok.endsWith(')')) || (tok.startsWith('[') && tok.endsWith(']'))) {
      const inner = tok.slice(1, -1).trim().split(/\s+/);
      inner.forEach(nt => {
        const idx = parseTokenToIdx(nt);
        if (idx !== null) pushEv(idx, cursor, beatSec * 0.9);
      });
      cursor += beatSec;
      return;
    }

    // Strum / Arpeggio: 1~5 or 4.~1'
    if (tok.includes('~')) {
      const [a, b] = tok.split('~');
      const idxA = parseTokenToIdx(a);
      const idxB = parseTokenToIdx(b);
      if (idxA !== null && idxB !== null) {
        const step = idxA <= idxB ? 1 : -1;
        const list = [];
        for (let k = idxA; k !== idxB + step; k += step) list.push(k);
        const gap = Math.min(0.055, (beatSec * 0.7) / Math.max(1, list.length));
        list.forEach((idx, n) => pushEv(idx, cursor + n * gap, beatSec * 0.72));
      }
      cursor += beatSec;
      return;
    }

    // Rhythm modifier: 1/2 (eighth) or 1/4 (sixteenth)
    const rhyMatch = tok.match(/^([^/]+)\/(2|4)$/);
    if (rhyMatch) {
      const idx = parseTokenToIdx(rhyMatch[1]);
      const div = parseInt(rhyMatch[2], 10);
      const dur = beatSec / div;
      if (idx !== null) pushEv(idx, cursor, dur * 0.9);
      cursor += dur;
      return;
    }

    // Single note
    const idx = parseTokenToIdx(tok);
    if (idx !== null) {
      pushEv(idx, cursor, beatSec * 0.9);
      cursor += beatSec;
    }
  });

  state.events = events.sort((a, b) => a.timeSec - b.timeSec);
  state.totalDurSec = Math.max(cursor + 0.8, 2.0);
  document.getElementById('parseStatusReadout').textContent =
    `已載入 ${state.events.length} 音符 · 時長 ${formatTime(state.totalDurSec)}`;
  resetRollPlayback(false);
}

function transcribeRecordedNotes() {
  if (!state.recNotes.length) return;
  const beatSec = 60 / state.bpm;
  const slots = new Map();
  state.recNotes.forEach(n => {
    const sIdx = Math.round(n.tSec / (beatSec * 0.5));
    if (!slots.has(sIdx)) slots.set(sIdx, []);
    if (!slots.get(sIdx).includes(n.idx)) slots.get(sIdx).push(n.idx);
  });
  const maxSlot = Math.max(...slots.keys());
  const out = [];
  for (let s = 0; s <= maxSlot; s += 2) {
    const a = slots.get(s) || [];
    const b = slots.get(s + 1) || [];
    const fmt = (arr, isEighth) => {
      if (arr.length === 0) return '0';
      if (arr.length === 1) return DEGREE_SPECS[arr[0]].token + (isEighth ? '/2' : '');
      return `(${arr.map(i => DEGREE_SPECS[i].token).join(' ')})`;
    };
    if (b.length > 0) {
      out.push(fmt(a, true), fmt(b, true));
    } else {
      out.push(fmt(a, false));
    }
    if (((s / 2) + 1) % 4 === 0) out.push('|');
  }
  const str = out.join(' ');
  document.getElementById('scoreInput').value = str;
  parseScoreToEvents(str, state.bpm);
  showToast(`錄音已自動轉譜並載入 Roll (${state.recNotes.length} 音)`);
}

/* ============================================================================
   6. 60FPS HTML5 CANVAS KALIMBA ROLL (PIXEL-EXACT 21-LANE ALIGNMENT)
   ============================================================================ */
const rollCanvas = document.getElementById('rollCanvas');
const rollCtx = rollCanvas.getContext('2d');
const getPadX = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stage-pad-x')) || 16;

function resizeRollCanvas() {
  const rect = rollCanvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  rollCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
  rollCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
  rollCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function spawnHitParticles(slot, color) {
  const rect = rollCanvas.parentElement.getBoundingClientRect();
  const colW = (rect.width - getPadX() * 2) / getActiveSlots().length;
  const cx = getPadX() + (slot + 0.5) * colW;
  const cy = rect.height - 6;
  state.ripples.push({ x: cx, y: cy, r: 6, life: 1.0, color });
  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI * (0.15 + Math.random() * 0.7);
    const spd = 45 + Math.random() * 90;
    state.particles.push({
      x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      r: 2 + Math.random() * 2.4, life: 1.0, color
    });
  }
}

function resetRollPlayback(autoPlay = false) {
  state.playTimeSec = 0;
  state.waitingForIdxs.clear();
  updateWaitTargetHighlights();
  document.getElementById('waitPill').classList.remove('active');
  state.events.forEach(ev => { ev.fired = false; ev.waited = false; });
  state.isPlaying = autoPlay;
  document.getElementById('playBtn').textContent = state.isPlaying ? '⏸ 暫停' : '▶ 播放 Roll';
}

function seekRoll(sec) {
  state.playTimeSec = Math.max(0, Math.min(state.totalDurSec, sec));
  state.waitingForIdxs.clear();
  updateWaitTargetHighlights();
  document.getElementById('waitPill').classList.remove('active');
  state.events.forEach(ev => {
    ev.fired = ev.timeSec < state.playTimeSec;
    ev.waited = ev.timeSec < state.playTimeSec;
  });
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

let lastFrameMs = performance.now();
function renderRollLoop(nowMs) {
  requestAnimationFrame(renderRollLoop);
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;

  if (state.isPlaying && state.waitingForIdxs.size === 0) {
    state.playTimeSec += dt;
    state.events.forEach(ev => {
      if (!ev.fired && ev.timeSec <= state.playTimeSec) {
        if (state.waitMode && !ev.waited) {
          ev.waited = true;
          state.waitingForIdxs.add(ev.idx);
          document.getElementById('waitPill').classList.add('active');
          updateWaitTargetHighlights();
        }
        ev.fired = true;
        if (!state.waitMode) {
          pluckIdx(ev.idx, { fromRoll: true, silent: state.muteAuto });
        }
      }
    });
    if (state.playTimeSec >= state.totalDurSec) {
      if (state.loop) resetRollPlayback(true);
      else resetRollPlayback(false);
    }
  }

  const pct = state.totalDurSec > 0 ? Math.min(100, (state.playTimeSec / state.totalDurSec) * 100) : 0;
  document.getElementById('scrubberFill').style.width = `${pct}%`;
  document.getElementById('timeReadout').textContent = `${formatTime(state.playTimeSec)} / ${formatTime(state.totalDurSec)}`;

  const w = rollCanvas.parentElement.clientWidth;
  const h = rollCanvas.parentElement.clientHeight;
  if (w <= 0 || h <= 0) return;

  rollCtx.clearRect(0, 0, w, h);
  const slots = getActiveSlots();
  const count = slots.length;
  const colW = (w - getPadX() * 2) / count;
  const hitY = h - 6;

  // 1. Lane Guides (with golden highlight on Tonic lanes)
  for (let s = 0; s < count; s++) {
    const x = getPadX() + s * colW;
    const tine = state.tines[slots[s]];
    if (tine && tine.isTonic) {
      rollCtx.fillStyle = 'rgba(229, 183, 117, 0.065)';
      rollCtx.fillRect(x, 0, colW, h);
    }
    rollCtx.strokeStyle = 'rgba(229, 183, 117, 0.08)';
    rollCtx.lineWidth = 1;
    rollCtx.beginPath();
    rollCtx.moveTo(x, 0);
    rollCtx.lineTo(x, h);
    rollCtx.stroke();
  }

  // 2. Measure / Beat Grid Lines
  const beatSec = 60 / state.bpm;
  const firstB = Math.floor(state.playTimeSec / beatSec);
  const lastB = Math.ceil((state.playTimeSec + h / state.fallSpeed) / beatSec);
  for (let b = firstB; b <= lastB; b++) {
    const y = hitY - (0.6 + b * beatSec - state.playTimeSec) * state.fallSpeed;
    if (y < 0 || y > h) continue;
    const isBar = b % 4 === 0;
    rollCtx.strokeStyle = isBar ? 'rgba(229, 183, 117, 0.22)' : 'rgba(255, 255, 255, 0.05)';
    rollCtx.lineWidth = isBar ? 1.2 : 1;
    rollCtx.beginPath();
    rollCtx.moveTo(getPadX(), y);
    rollCtx.lineTo(w - getPadX(), y);
    rollCtx.stroke();
  }

  // 3. Luminous Glass-Drop Falling Capsules with Trailing Light Ribbons
  state.events.forEach(ev => {
    const mappedIdx = mapIdxForActiveKeys(ev.idx);
    const slot = slots.indexOf(mappedIdx);
    if (slot === -1) return;
    const yBot = hitY - (ev.timeSec - state.playTimeSec) * state.fallSpeed;
    const noteH = Math.max(22, ev.durSec * state.fallSpeed - 4);
    const yTop = yBot - noteH;
    if (yBot < -10 || yTop > h + 10) return;

    const x = getPadX() + slot * colW + 3;
    const nw = Math.max(8, colW - 6);
    const col = getLaneColor(slot, mappedIdx);
    const tine = state.tines[mappedIdx];
    const isHit = ev.fired && !state.waitingForIdxs.has(ev.idx);

    rollCtx.save();
    // Soft upward comet tail ribbon
    if (!isHit) {
      const tail = rollCtx.createLinearGradient(0, yTop - 22, 0, yTop + 4);
      tail.addColorStop(0, 'rgba(137, 223, 214, 0)');
      tail.addColorStop(1, 'rgba(247, 222, 176, 0.16)');
      rollCtx.fillStyle = tail;
      rollCtx.fillRect(x + 2, yTop - 22, Math.max(4, nw - 4), 26);
    }

    const capGrad = rollCtx.createLinearGradient(x, yTop, x, yBot);
    capGrad.addColorStop(0, 'rgba(255, 250, 236, 0.92)');
    capGrad.addColorStop(0.24, col);
    capGrad.addColorStop(1, col);
    rollCtx.fillStyle = capGrad;
    rollCtx.globalAlpha = isHit ? 0.36 : 0.94;
    roundRect(rollCtx, x, yTop, nw, noteH, Math.min(10, nw / 2));
    rollCtx.fill();

    // Crisp hairline bevel border + bottom leading meniscus glow
    rollCtx.strokeStyle = isHit ? 'rgba(255,255,255,0.2)' : 'rgba(255,248,224,0.68)';
    rollCtx.lineWidth = 1;
    rollCtx.stroke();
    if (!isHit) {
      rollCtx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      roundRect(rollCtx, x + 3, yBot - 5, Math.max(4, nw - 6), 2.6, 2);
      rollCtx.fill();
    }

    rollCtx.globalAlpha = isHit ? 0.65 : 1;
    rollCtx.fillStyle = '#07141d';
    rollCtx.font = '700 10px "JetBrains Mono", monospace';
    rollCtx.textAlign = 'center';
    rollCtx.textBaseline = 'middle';
    const txt = state.labelMode === 'note' ? tine.note : tine.token;
    rollCtx.fillText(txt, x + nw / 2, yBot - Math.min(noteH / 2, 12));
    rollCtx.restore();
  });

  // 4. Luminous Hit-Line Glow Ribbon
  const grad = rollCtx.createLinearGradient(getPadX(), 0, w - getPadX(), 0);
  grad.addColorStop(0, 'rgba(226,192,130,0.45)');
  grad.addColorStop(0.35, '#f7deb0');
  grad.addColorStop(0.5, '#e8fffc');
  grad.addColorStop(0.65, '#89dfd6');
  grad.addColorStop(1, 'rgba(226,192,130,0.45)');
  rollCtx.save();
  rollCtx.shadowColor = 'rgba(137,223,214,0.75)';
  rollCtx.shadowBlur = 10;
  rollCtx.strokeStyle = grad;
  rollCtx.lineWidth = 2.4;
  rollCtx.beginPath();
  rollCtx.moveTo(getPadX(), hitY);
  rollCtx.lineTo(w - getPadX(), hitY);
  rollCtx.stroke();
  rollCtx.restore();

  // 5. Particles & Expanding Glaze Ripples
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    const rp = state.ripples[i];
    rp.r += dt * 124;
    rp.life -= dt * 2.2;
    if (rp.life <= 0) { state.ripples.splice(i, 1); continue; }
    rollCtx.save();
    rollCtx.globalAlpha = rp.life * 0.78;
    rollCtx.strokeStyle = rp.color;
    rollCtx.lineWidth = 2.0;
    rollCtx.beginPath();
    rollCtx.arc(rp.x, rp.y, rp.r, Math.PI, Math.PI * 2);
    rollCtx.stroke();
    rollCtx.restore();
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
    p.life -= dt * 2.1;
    if (p.life <= 0) { state.particles.splice(i, 1); continue; }
    rollCtx.save();
    rollCtx.globalAlpha = p.life;
    rollCtx.fillStyle = p.color;
    rollCtx.beginPath();
    rollCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    rollCtx.fill();
    rollCtx.restore();
  }

  // 6. Live Soundhole Resonance Halo + 36-Spoke Radial Harmonic Spectrum Ring
  if (audio.analyser && soundHole) {
    const buf = new Uint8Array(audio.analyser.frequencyBinCount);
    audio.analyser.getByteTimeDomainData(buf);
    let sumSq = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.min(1, Math.sqrt(sumSq / buf.length) * 4.5);
    soundHole.style.setProperty('--hole-rms', rms.toFixed(3));

    const specCanvas = document.getElementById('holeSpecCanvas');
    if (specCanvas) {
      const sctx = specCanvas.getContext('2d');
      const freq = new Uint8Array(audio.analyser.frequencyBinCount);
      audio.analyser.getByteFrequencyData(freq);
      sctx.clearRect(0, 0, 220, 220);
      const cx = 110, cy = 110, baseR = 62;
      const spokes = 36;
      for (let i = 0; i < spokes; i++) {
        const val = freq[Math.floor((i / spokes) * (freq.length * 0.65))] / 255;
        const len = 3 + val * 28;
        const a = (i / spokes) * Math.PI * 2 - Math.PI / 2;
        sctx.strokeStyle = i % 2 === 0
          ? `rgba(137, 223, 214, ${(0.18 + val * 0.72).toFixed(2)})`
          : `rgba(247, 222, 176, ${(0.16 + val * 0.65).toFixed(2)})`;
        sctx.lineWidth = 1.6;
        sctx.beginPath();
        sctx.moveTo(cx + Math.cos(a) * baseR, cy + Math.sin(a) * baseR);
        sctx.lineTo(cx + Math.cos(a) * (baseR + len), cy + Math.sin(a) * (baseR + len));
        sctx.stroke();
      }
    }
  }
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

rollCanvas.addEventListener('pointerdown', (e) => {
  const rect = rollCanvas.getBoundingClientRect();
  const slots = getActiveSlots();
  const colW = (rect.width - getPadX() * 2) / slots.length;
  const slot = Math.floor((e.clientX - rect.left - getPadX()) / colW);
  if (slot >= 0 && slot < slots.length) pluckIdx(slots[slot]);
});

const scrubberTrack = document.getElementById('scrubberTrack');
const handleScrub = (e) => {
  const rect = scrubberTrack.getBoundingClientRect();
  seekRoll(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * state.totalDurSec);
};
let scrubbing = false;
scrubberTrack.addEventListener('pointerdown', (e) => { scrubbing = true; scrubberTrack.setPointerCapture(e.pointerId); handleScrub(e); });
scrubberTrack.addEventListener('pointermove', (e) => { if (scrubbing) handleScrub(e); });
scrubberTrack.addEventListener('pointerup', () => { scrubbing = false; });

/* ============================================================================
   7. EXPORT: EXACT TRANSPOSED .MID & OFFLINE-RENDERED .WAV
   ============================================================================ */
function encodeVarLen(val) {
  const b = [val & 0x7f];
  val >>= 7;
  while (val > 0) { b.unshift((val & 0x7f) | 0x80); val >>= 7; }
  return b;
}

function exportMidi() {
  if (!state.events.length) { showToast('目前沒有可匯出的音符'); return; }
  const ppq = 480;
  const track = [0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20, 0x00, 0xc0, 108]; // GM 108 Kalimba
  const msgs = [];
  state.events.forEach(ev => {
    const m = state.tines[ev.idx].midi;
    const t0 = Math.round(ev.timeSec * 2 * ppq);
    const t1 = Math.round((ev.timeSec + ev.durSec) * 2 * ppq);
    msgs.push({ tick: t0, bytes: [0x90, m, 102] });
    msgs.push({ tick: t1, bytes: [0x80, m, 0] });
  });
  msgs.sort((a, b) => a.tick - b.tick);
  let prev = 0;
  msgs.forEach(m => {
    track.push(...encodeVarLen(Math.max(0, m.tick - prev)), ...m.bytes);
    prev = m.tick;
  });
  track.push(0x00, 0xff, 0x2f, 0x00);
  const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (ppq >> 8) & 0xff, ppq & 0xff];
  const l = track.length;
  const trkHead = [0x4d, 0x54, 0x72, 0x6b, (l >>> 24) & 0xff, (l >>> 16) & 0xff, (l >>> 8) & 0xff, l & 0xff];
  downloadBlob(new Blob([new Uint8Array([...header, ...trkHead, ...track])], { type: 'audio/midi' }), `WolfKalimba-${state.keyId}-${state.mode}.mid`);
  showToast('已匯出標準 .mid (含目前調性移調)');
}

async function exportOfflineWav() {
  if (!state.events.length) { showToast('目前沒有可匯出的音符'); return; }
  showToast('正在離線渲染無損 .wav...');
  const sr = 44100;
  const dur = state.totalDurSec + 2.2;
  const offCtx = new OfflineAudioContext(2, Math.ceil(sr * dur), sr);
  const noiseBuf = audio.createNoiseBuffer(offCtx);

  const dry = offCtx.createGain(); dry.gain.value = 0.88;
  const conv = offCtx.createConvolver(); conv.buffer = audio.createImpulse(offCtx, 1.85, 2.5);
  const wet = offCtx.createGain(); wet.gain.value = state.reverbMix * 0.65;
  const bus = offCtx.createGain();
  bus.connect(dry); bus.connect(conv); conv.connect(wet);
  dry.connect(offCtx.destination); wet.connect(offCtx.destination);

  state.events.forEach(ev => {
    const slot = Math.max(0, getSlotForIdx(ev.idx));
    const pan = ((slot - 10) / 10) * 0.65;
    audio.triggerTineOnContext(offCtx, bus, noiseBuf, state.tines[ev.idx].midi, ev.timeSec, pan, state.material);
  });

  const rendered = await offCtx.startRendering();
  const len = rendered.length, chL = rendered.getChannelData(0), chR = rendered.getChannelData(1);
  const dataBytes = len * 4;
  const buf = new ArrayBuffer(44 + dataBytes), view = new DataView(buf);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); view.setUint32(4, 36 + dataBytes, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, sr, true); view.setUint32(28, sr * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  ws(36, 'data'); view.setUint32(40, dataBytes, true);
  let off = 44;
  for (let i = 0; i < len; i++) {
    const sL = Math.max(-1, Math.min(1, chL[i])), sR = Math.max(-1, Math.min(1, chR[i]));
    view.setInt16(off, sL < 0 ? sL * 0x8000 : sL * 0x7fff, true);
    view.setInt16(off + 2, sR < 0 ? sR * 0x8000 : sR * 0x7fff, true);
    off += 4;
  }
  downloadBlob(new Blob([buf], { type: 'audio/wav' }), `WolfKalimba-${state.keyId}-${state.mode}.wav`);
  showToast('無損 .wav 匯出完成！');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ============================================================================
   8. 12-KEY BAR, QUICK PALETTE, AUDITION SCALE & UI WIRING
   ============================================================================ */
function buildKeyBar() {
  const bar = document.getElementById('keyBar');
  bar.innerHTML = '';
  KEYS_12.forEach(k => {
    const btn = document.createElement('button');
    btn.className = `key-btn${k.acc ? ' acc-key' : ''}${k.id === state.keyId ? ' active' : ''}`;
    btn.dataset.key = k.id;
    btn.textContent = k.label;
    btn.addEventListener('click', () => {
      setKey(k.id);
    });
    bar.appendChild(btn);
  });
}

function setKey(keyId) {
  state.keyId = keyId;
  document.querySelectorAll('#keyBar .key-btn').forEach(b => b.classList.toggle('active', b.dataset.key === keyId));
  recomputeScaleTable();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('#modeSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  recomputeScaleTable();
}

function setMaterial(mat) {
  state.material = mat;
  document.querySelectorAll('#materialGroup button').forEach(b => b.classList.toggle('active', b.dataset.mat === mat));
  kalimbaBody.dataset.material = mat;
  audio.updateWah();
}

function auditionCurrentScale() {
  state.auditionTimers.forEach(t => clearTimeout(t));
  state.auditionTimers = [];
  audio.init();
  // Sweep middle octave 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 1'
  const seq = [4, 5, 6, 7, 8, 9, 10, 11];
  seq.forEach((idx, i) => {
    state.auditionTimers.push(setTimeout(() => pluckIdx(idx), i * 165));
  });
}

function buildQuickPalette() {
  const insertToken = (tok) => {
    const ta = document.getElementById('scoreInput');
    const cur = ta.value.trimEnd();
    ta.value = cur ? `${cur} ${tok}` : tok;
    ta.focus();
  };

  const fillRow = (id, list) => {
    const el = document.getElementById(id);
    el.innerHTML = '';
    list.forEach(t => {
      const btn = document.createElement('button');
      btn.className = `pal-btn${t.isTonic ? ' tonic-pal' : ''}`;
      btn.innerHTML = `<span>${t.token}</span><small>${t.note}</small>`;
      btn.addEventListener('click', () => {
        insertToken(t.token);
        pluckIdx(t.idx);
      });
      el.appendChild(btn);
    });
  };

  fillRow('palLow',  state.tines.slice(0, 4));
  fillRow('palMid',  state.tines.slice(4, 11));
  fillRow('palHigh', state.tines.slice(11, 18));
  fillRow('palTop',  state.tines.slice(18, 21));

  const symEl = document.getElementById('palSym');
  if (!symEl.children.length) {
    [
      { label: '(和弦)', tok: '(1 3 5)' },
      { label: '掃弦~', tok: '1~5' },
      { label: '八分/2', tok: '1/2' },
      { label: '延長-', tok: '-' },
      { label: '休止0', tok: '0' },
      { label: '小節|', tok: '|' }
    ].forEach(s => {
      const btn = document.createElement('button');
      btn.className = 'pal-btn sym';
      btn.textContent = s.label;
      btn.addEventListener('click', () => insertToken(s.tok));
      symEl.appendChild(btn);
    });
  }
}

function loadDemo(key) {
  const d = DEMOS[key];
  if (!d) return;
  const ds = document.getElementById('demoSelect');
  if (ds && ds.value !== key) ds.value = key;
  state.keyId = d.keyId;
  state.mode = d.mode;
  state.bpm = d.bpm;
  state.wahOn = d.wah;
  setMaterial(d.mat);
  document.getElementById('bpmSlider').value = d.bpm;
  document.getElementById('bpmVal').textContent = d.bpm;
  document.getElementById('wahToggle').textContent = `顫音孔 Wah-Wah：${state.wahOn ? '開' : '關'}`;
  document.getElementById('wahToggle').classList.toggle('mint-active', state.wahOn);
  audio.updateWah();

  document.querySelectorAll('#keyBar .key-btn').forEach(b => b.classList.toggle('active', b.dataset.key === state.keyId));
  document.querySelectorAll('#modeSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
  recomputeScaleTable();

  document.getElementById('scoreInput').value = d.score;
  parseScoreToEvents(d.score, state.bpm);
}

function initUI() {
  buildKeyBar();

  document.querySelectorAll('#modeSwitcher button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.getElementById('octaveSelect').addEventListener('change', (e) => {
    state.octaveShift = +e.target.value;
    recomputeScaleTable();
  });
  document.getElementById('auditionScaleBtn').addEventListener('click', auditionCurrentScale);

  document.querySelectorAll('#layoutSwitcher button').forEach(b => {
    b.addEventListener('click', () => {
      state.layout = b.dataset.layout;
      document.querySelectorAll('#layoutSwitcher button').forEach(x => x.classList.toggle('active', x === b));
      renderTines();
      showToast(state.layout === 'trad' ? '已切換：傳統交錯 (V型 21鍵)' : '已切換：鋼琴排列 (左低右高 21鍵)');
    });
  });

  document.querySelectorAll('#labelSwitcher button').forEach(b => {
    b.addEventListener('click', () => {
      state.labelMode = b.dataset.label;
      document.querySelectorAll('#labelSwitcher button').forEach(x => x.classList.toggle('active', x === b));
      renderTines();
    });
  });

  document.querySelectorAll('#materialGroup button').forEach(b => b.addEventListener('click', () => setMaterial(b.dataset.mat)));

  document.getElementById('wahToggle').addEventListener('click', (e) => {
    state.wahOn = !state.wahOn;
    e.target.textContent = `顫音孔 Wah-Wah：${state.wahOn ? '開' : '關'}`;
    e.target.classList.toggle('mint-active', state.wahOn);
    audio.init();
    audio.updateWah();
  });
  document.getElementById('wahSpeed').addEventListener('input', (e) => {
    state.wahHz = +e.target.value;
    document.getElementById('wahVal').textContent = `${state.wahHz}Hz`;
    audio.updateWah();
  });

  document.getElementById('reverbSlider').addEventListener('input', (e) => {
    state.reverbMix = +e.target.value / 100;
    document.getElementById('reverbVal').textContent = `${e.target.value}%`;
    audio.updateReverb();
  });
  document.getElementById('pitchRefSelect')?.addEventListener('change', (e) => {
    state.a4 = +e.target.value;
    showToast(`基準音高：A4 = ${state.a4}Hz`);
  });
  document.getElementById('temperamentSelect')?.addEventListener('change', (e) => {
    state.temperament = e.target.value;
    showToast(`音律已切換：${e.target.options[e.target.selectedIndex].text}`);
  });
  document.getElementById('sizzleSlider')?.addEventListener('input', (e) => {
    state.sizzle = +e.target.value / 100;
    document.getElementById('sizzleVal').textContent = `${e.target.value}%`;
  });
  document.getElementById('volSlider').addEventListener('input', (e) => {
    state.volume = +e.target.value / 100;
    document.getElementById('volVal').textContent = `${e.target.value}%`;
    audio.updateVolume();
  });

  document.getElementById('demoSelect').addEventListener('change', (e) => loadDemo(e.target.value));
  document.getElementById('playBtn').addEventListener('click', () => {
    audio.init();
    if (state.playTimeSec >= state.totalDurSec) resetRollPlayback(true);
    else {
      state.isPlaying = !state.isPlaying;
      document.getElementById('playBtn').textContent = state.isPlaying ? '⏸ 暫停' : '▶ 播放 Roll';
    }
  });
  document.getElementById('stopBtn').addEventListener('click', () => resetRollPlayback(false));
  document.getElementById('loopBtn').addEventListener('click', (e) => {
    state.loop = !state.loop;
    e.target.textContent = `↻ 循環：${state.loop ? '開' : '關'}`;
    e.target.classList.toggle('mint-active', state.loop);
  });
  document.getElementById('bpmSlider').addEventListener('input', (e) => {
    state.bpm = +e.target.value;
    document.getElementById('bpmVal').textContent = state.bpm;
    parseScoreToEvents(document.getElementById('scoreInput').value, state.bpm);
  });
  document.getElementById('speedSlider').addEventListener('input', (e) => {
    state.fallSpeed = +e.target.value;
    document.getElementById('speedVal').textContent = state.fallSpeed;
  });

  document.getElementById('waitModeBtn').addEventListener('click', (e) => {
    state.waitMode = !state.waitMode;
    e.target.textContent = `練習等待：${state.waitMode ? '開' : '關'}`;
    e.target.classList.toggle('coral-active', state.waitMode);
    if (!state.waitMode) {
      state.waitingForIdxs.clear();
      updateWaitTargetHighlights();
      document.getElementById('waitPill').classList.remove('active');
    }
  });
  document.getElementById('muteAutoBtn').addEventListener('click', (e) => {
    state.muteAuto = !state.muteAuto;
    e.target.textContent = `靜音自彈：${state.muteAuto ? '開' : '關'}`;
    e.target.classList.toggle('gold-active', state.muteAuto);
  });

  document.getElementById('recBtn').addEventListener('click', (e) => {
    audio.init();
    if (!state.isRecording) {
      state.isRecording = true;
      state.recStartMs = performance.now();
      state.recNotes = [];
      e.target.textContent = '■ 停止並轉譜';
      e.target.classList.add('recording');
      showToast('開始錄音！彈完後按停止即自動生成簡譜與 Roll');
    } else {
      state.isRecording = false;
      e.target.textContent = '● 錄音轉譜';
      e.target.classList.remove('recording');
      transcribeRecordedNotes();
    }
  });

  document.getElementById('exportMidBtn').addEventListener('click', exportMidi);
  document.getElementById('exportWavBtn').addEventListener('click', exportOfflineWav);

  document.getElementById('applyScoreBtn').addEventListener('click', () => {
    parseScoreToEvents(document.getElementById('scoreInput').value, state.bpm);
    showToast(`已套用至 Kalimba Roll（共 ${state.events.length} 音符）`);
  });
  document.getElementById('copyScoreBtn').addEventListener('click', async () => {
    const val = document.getElementById('scoreInput').value;
    try { await navigator.clipboard.writeText(val); } catch {
      const ta = document.getElementById('scoreInput');
      ta.select(); document.execCommand('copy'); window.getSelection?.()?.removeAllRanges();
    }
    showToast('已複製樂譜文字');
  });
  document.getElementById('clearScoreBtn').addEventListener('click', () => {
    document.getElementById('scoreInput').value = '';
    parseScoreToEvents('', state.bpm);
  });
}

const KA_PREFS_KEY = 'skywolf-kalimba-prefs';

function applyKalimbaPrefs() {
  const p = loadPrefs(KA_PREFS_KEY, {});
  if (p.tineCount === 17 || p.tineCount === 21) {
    state.tineCount = p.tineCount;
    document.querySelectorAll('#tineCountSwitcher button').forEach(b => b.classList.toggle('active', Number(b.dataset.keys) === state.tineCount));
    renderTines();
  }
  if (p.layout === 'trad' || p.layout === 'piano') {
    state.layout = p.layout;
    document.querySelectorAll('#layoutSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.layout === p.layout));
    renderTines();
  }
  if (p.material && ['mahogany', 'acacia', 'crystal', 'glaze', 'musicbox'].includes(p.material)) {
    setMaterial(p.material);
  }
  if (p.a4 && [440, 442, 432].includes(Number(p.a4))) {
    state.a4 = Number(p.a4);
    const el = document.getElementById('pitchRefSelect');
    if (el) el.value = String(state.a4);
  }
  if (p.temperament && ['12tet', 'just', 'pythag'].includes(p.temperament)) {
    state.temperament = p.temperament;
    const el = document.getElementById('temperamentSelect');
    if (el) el.value = p.temperament;
  }
  if (typeof p.sizzle === 'number') {
    state.sizzle = Math.max(0, Math.min(1, p.sizzle));
    const el = document.getElementById('sizzleSlider');
    const lbl = document.getElementById('sizzleVal');
    if (el) el.value = String(Math.round(state.sizzle * 100));
    if (lbl) lbl.textContent = `${Math.round(state.sizzle * 100)}%`;
  }
  if (typeof p.volume === 'number') {
    state.volume = Math.max(0, Math.min(1, p.volume));
    const el = document.getElementById('volSlider');
    const lbl = document.getElementById('volVal');
    if (el) el.value = String(Math.round(state.volume * 100));
    if (lbl) lbl.textContent = `${Math.round(state.volume * 100)}%`;
  }
}

function wireKalimbaPrefsAndKeys() {
  const persist = () => savePrefs(KA_PREFS_KEY, {
    tineCount: state.tineCount, layout: state.layout, material: state.material,
    a4: state.a4, temperament: state.temperament, sizzle: state.sizzle, volume: state.volume
  });
  document.querySelectorAll('#tineCountSwitcher button').forEach(b => {
    b.addEventListener('click', () => {
      state.tineCount = Number(b.dataset.keys) === 17 ? 17 : 21;
      document.querySelectorAll('#tineCountSwitcher button').forEach(x => x.classList.toggle('active', x === b));
      renderTines();
      syncTineHeights();
      persist();
      showToast(state.tineCount === 17 ? '已切換為標準 17 鍵（低音自動八度折疊）' : '已切換為完整 21 鍵');
      recomputeScaleTable();
    });
  });
  ['pitchRefSelect', 'temperamentSelect', 'sizzleSlider', 'volSlider'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', persist);
  });
  document.querySelectorAll('#materialGroup button, #layoutSwitcher button').forEach(b => {
    b.addEventListener('click', () => setTimeout(persist, 20));
  });
}

function applyKalimbaShareHash() {
  const cfg = decodeShareHash();
  if (!cfg) return;
  let dirtyScale = false;
  if (cfg.keyId && KEYS_12.some(k => k.id === cfg.keyId)) {
    state.keyId = cfg.keyId;
    document.querySelectorAll('#keyBar .key-btn').forEach(b => b.classList.toggle('active', b.dataset.key === state.keyId));
    dirtyScale = true;
  }
  if (cfg.mode && MODES[cfg.mode]) {
    state.mode = cfg.mode;
    document.querySelectorAll('#modeSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
    dirtyScale = true;
  }
  if (cfg.tineCount === 17 || cfg.tineCount === 21) {
    state.tineCount = cfg.tineCount;
    document.querySelectorAll('#tineCountSwitcher button').forEach(b => b.classList.toggle('active', Number(b.dataset.keys) === state.tineCount));
    dirtyScale = true;
  }
  if (cfg.layout === 'trad' || cfg.layout === 'piano') {
    state.layout = cfg.layout;
    document.querySelectorAll('#layoutSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.layout === state.layout));
  }
  if (cfg.mat && ['mahogany', 'acacia', 'crystal', 'glaze', 'musicbox'].includes(cfg.mat)) {
    setMaterial(cfg.mat);
  }
  if (cfg.a4 && [440, 442, 432].includes(Number(cfg.a4))) {
    state.a4 = Number(cfg.a4);
    const el = document.getElementById('pitchRefSelect');
    if (el) el.value = String(state.a4);
  }
  if (cfg.temp && ['12tet', 'just', 'pythag'].includes(cfg.temp)) {
    state.temperament = cfg.temp;
    const el = document.getElementById('temperamentSelect');
    if (el) el.value = state.temperament;
  }
  if (typeof cfg.sizzle === 'number') {
    state.sizzle = Math.max(0, Math.min(1, cfg.sizzle));
    const el = document.getElementById('sizzleSlider');
    const lbl = document.getElementById('sizzleVal');
    if (el) el.value = String(Math.round(state.sizzle * 100));
    if (lbl) lbl.textContent = `${Math.round(state.sizzle * 100)}%`;
  }
  if (typeof cfg.bpm === 'number' && cfg.bpm >= 48 && cfg.bpm <= 168) {
    state.bpm = Math.round(cfg.bpm);
    const el = document.getElementById('bpmSlider');
    const lbl = document.getElementById('bpmVal');
    if (el) el.value = String(state.bpm);
    if (lbl) lbl.textContent = String(state.bpm);
  }
  if (typeof cfg.wah === 'boolean') {
    state.wahOn = cfg.wah;
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    const wt = document.getElementById('wahToggle');
    if (wt) {
      wt.textContent = state.wahOn ? d.kaWahOn : d.kaWahOff;
      wt.classList.toggle('mint-active', state.wahOn);
    }
    audio.updateWah();
  }
  if (dirtyScale || cfg.layout) {
    renderTines();
    syncTineHeights();
    recomputeScaleTable();
  }
  if (typeof cfg.score === 'string' && cfg.score.trim().length > 0 && cfg.score.length <= 2400) {
    const ta = document.getElementById('scoreInput');
    if (ta) ta.value = cfg.score;
    parseScoreToEvents(cfg.score, state.bpm);
  }
}

function wireKalimbaShareAndTxt() {
  document.getElementById('exportTxtBtn')?.addEventListener('click', () => {
    const text = document.getElementById('scoreInput')?.value || '';
    downloadTextFile(`skywolf-kalimba-${state.keyId}-${state.mode}.txt`, text);
    showToast('已匯出簡譜 .txt');
  });

  document.getElementById('importTxtInput')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 128 * 1024) {
      showToast('檔案過大（上限 128KB）');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '').slice(0, 8000);
      const ta = document.getElementById('scoreInput');
      if (ta) ta.value = content;
      parseScoreToEvents(content, state.bpm);
      showToast(`已匯入簡譜（共 ${state.events.length} 音符）`);
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  });

  document.getElementById('kaShareBtn')?.addEventListener('click', async () => {
    const score = (document.getElementById('scoreInput')?.value || '').slice(0, 2000);
    await copyShareUrl({
      keyId: state.keyId,
      mode: state.mode,
      tineCount: state.tineCount,
      layout: state.layout,
      mat: state.material,
      a4: state.a4,
      temp: state.temperament,
      sizzle: state.sizzle,
      bpm: state.bpm,
      wah: state.wahOn,
      score,
    });
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    showToast(d.copiedUrlToast || '已複製含當前設定的分享連結！');
  });

  document.getElementById('kaCardBtn')?.addEventListener('click', () => {
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    const modeLabel = MODES[state.mode]?.name || state.mode;
    const matMap = { mahogany: '桃花心木', acacia: '相思木', crystal: '水晶', glaze: '琉璃星晶', musicbox: '八音盒' };
    exportPracticeCardPng({
      title: 'WolfKalimba Studio',
      relic: '星匣 21 · Starbox 21',
      subtitle: `${state.keyId} ${modeLabel} · ${matMap[state.material] || state.material} · ${state.tineCount}-Key`,
      stats: [
        ['KEY / MODE', `${state.keyId} ${state.mode === 'major' ? 'Maj' : state.mode === 'natural_minor' ? 'Min' : 'Harm'}`],
        ['KEYS / MAT', `${state.tineCount}K · ${state.material.toUpperCase()}`],
        ['PLUCKS / STREAK', `${state.hits} / ★${state.bestStreak}`],
        ['TUNING', `A4=${state.a4} ${state.temperament.toUpperCase()}`],
      ],
      filename: 'skywolf-kalimba-practice-card.png',
      accent: '#89dfd6',
    });
    showToast(d.cardSavedToast || '已下載 1200×680 練習報告圖卡');
  });
}

window.addEventListener('resize', () => { resizeRollCanvas(); syncTineHeights(); });
function bootKalimba() {
  initUI();
  loadDemo('breeze');
  applyKalimbaPrefs();
  applyKalimbaShareHash();
  wireKalimbaPrefsAndKeys();
  wireKalimbaShareAndTxt();
  initStudioChrome({
    kbdHintKey: 'kaKbdHint',
    onLangChange: (_lang, d) => {
      const pb = document.getElementById('playBtn');
      if (pb) pb.textContent = state.isPlaying ? d.kaPause : d.kaPlay;
      const wt = document.getElementById('wahToggle');
      if (wt) wt.textContent = state.wahOn ? d.kaWahOn : d.kaWahOff;
      const mt = document.getElementById('midiText');
      if (mt && !document.getElementById('midiBadge')?.classList.contains('connected')) mt.textContent = d.midiIdle;
    }
  });
  resizeRollCanvas();
  syncTineHeights();
  if (typeof ResizeObserver !== 'undefined') {
    if (rollCanvas.parentElement) new ResizeObserver(resizeRollCanvas).observe(rollCanvas.parentElement);
    if (kalimbaBody) new ResizeObserver(syncTineHeights).observe(kalimbaBody);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.isPlaying) {
      state.isPlaying = false;
      const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
      const pb = document.getElementById('playBtn');
      if (pb) pb.textContent = d.kaPlay;
    }
  });
  window.addEventListener('pagehide', () => { state.isPlaying = false; });
  requestAnimationFrame(renderRollLoop);
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootKalimba);
else bootKalimba();