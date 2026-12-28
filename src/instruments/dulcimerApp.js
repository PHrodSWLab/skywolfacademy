import './studioChrome.css';
import './dulcimer.css';
import { initStudioChrome, CHROME_I18N, getSavedLang, loadPrefs, savePrefs } from './studioChrome.js';
import { createConcertIR, midiToFreqTemperament } from './acoustics.js';
import { copyShareUrl, decodeShareHash, exportPracticeCardPng, sendMidiOutNote } from './studioShare.js';

/* ============================================================================
   WolfDulcimer Studio · v1.5 Master
   Zero-dependency Vanilla HTML/CSS/JS — 402 Yangqin Master Edition
   ============================================================================ */

const NOTE_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const NOTE_FLAT  = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const ROOT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const FLAT_KEY_PCS = new Set([5, 10, 3, 8, 1]); // F, Bb, Eb, Ab, Db

const JIANPU_SHARP = [
  { acc: '',  num: '1' }, { acc: '♯', num: '1' }, { acc: '',  num: '2' }, { acc: '♯', num: '2' },
  { acc: '',  num: '3' }, { acc: '',  num: '4' }, { acc: '♯', num: '4' }, { acc: '',  num: '5' },
  { acc: '♯', num: '5' }, { acc: '',  num: '6' }, { acc: '♯', num: '6' }, { acc: '',  num: '7' }
];
const JIANPU_FLAT = [
  { acc: '',  num: '1' }, { acc: '♭', num: '2' }, { acc: '',  num: '2' }, { acc: '♭', num: '3' },
  { acc: '',  num: '3' }, { acc: '',  num: '4' }, { acc: '♭', num: '5' }, { acc: '',  num: '5' },
  { acc: '♭', num: '6' }, { acc: '',  num: '6' }, { acc: '♭', num: '7' }, { acc: '',  num: '7' }
];

const SCALES = {
  all: null,
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  pent_gong: [0, 2, 4, 7, 9],
  pent_yu: [0, 3, 5, 7, 10]
};

function midiToName(midi, preferFlat = false) {
  const arr = preferFlat ? NOTE_FLAT : NOTE_SHARP;
  const n = arr[((midi % 12) + 12) % 12];
  const oct = Math.floor(midi / 12) - 1;
  return `${n}${oct}`;
}

function midiToJianpuParts(midi, rootPc, useFlat = false) {
  const baseDo = 60 + rootPc; // C4=60, D4=62, etc.
  const diff = midi - baseDo;
  const oct = Math.floor(diff / 12);
  const rel = ((diff % 12) + 12) % 12;
  const tbl = useFlat ? JIANPU_FLAT : JIANPU_SHARP;
  return { acc: tbl[rel].acc, num: tbl[rel].num, oct };
}

function jianpuPartsToText(p) {
  let s = p.acc + p.num;
  if (p.oct > 0) s += '˙'.repeat(Math.min(p.oct, 2));
  if (p.oct < 0) s += ','.repeat(Math.min(-p.oct, 2));
  return s;
}

function midiToFreq(midi, a4 = 442) {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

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
  }, 2400);
}

/* ============================================================================
   1. EXACT PRESERVED LAYOUTS & 402 ROLLER-BEAD PRESETS
   ============================================================================ */
const LAYOUT_DATA = {
  yq: {
    name: '揚琴 · 402',
    auxH: [89, 87, 85],
    trebleL: [90, 88, 86, 84, 83, 81, 79, 78, 76, 74, 72, 70, 68],
    trebleR: [93, 91, 82, 80, 77, 75, 73, 71, 69, 67, 65, 63, 61],
    alto: [78, 76, 74, 72, 70, 68, 66, 64, 62, 60, 58, 56],
    tenor: [67, 65, 63, 61, 59, 57, 55, 53, 51, 49],
    bass: [60, 58, 56, 54, 52, 50, 48, 47, 45, 43],
    auxB: [41]
  },
  hd: {
    name: '西洋擊弦琴 · 16/15',
    trebleRight: [56, 57, 59, 61, 62, 64, 66, 67, 69, 71, 72, 74, 76, 77, 79, 80].slice().reverse(),
    bass: [50, 52, 54, 55, 57, 59, 60, 62, 64, 65, 67, 69, 70, 72, 75].slice().reverse(),
    markers: new Set([2, 5, 8, 11, 14])
  },
  exp: {
    name: '5/2 實驗琴',
    bases: [40, 47, 54, 61, 68, 75, 82]
  }
};

// 402 Common Key Roller-Bead Presets
const YQ_PRESETS = {
  orig: { label: '原位 402', rootPc: 2, scale: 'all', shifts: [], summary: '原位定弦 (無偏移)' },
  D: {
    label: 'D 調 (1=D)', rootPc: 2, scale: 'major',
    shifts: [{ id: 'yq_auxB_0', off: 1 }],
    summary: '已推滾珠：低音小碼 F2→F♯2 (+1)'
  },
  G: {
    label: 'G 調 (1=G)', rootPc: 7, scale: 'major',
    shifts: [{ id: 'yq_auxB_0', off: 1 }],
    summary: '已推滾珠：低音小碼 F2→F♯2 (+1)'
  },
  C: {
    label: 'C 調 (1=C)', rootPc: 0, scale: 'major',
    shifts: [],
    summary: '標準 402 定弦 (C 調低音齊全)'
  },
  F: {
    label: 'F 調 (1=F)', rootPc: 5, scale: 'major',
    shifts: [{ id: 'yq_bass_7', off: -1 }],
    summary: '已推滾珠：低音碼 B2→B♭2 (-1)'
  },
  Bb: {
    label: 'B♭ 調 (1=B♭)', rootPc: 10, scale: 'major',
    shifts: [{ id: 'yq_bass_7', off: -1 }, { id: 'yq_bass_4', off: -1 }],
    summary: '已推滾珠：B2→B♭2 (-1), E3→E♭3 (-1)'
  },
  Eb: {
    label: 'E♭ 調 (1=E♭)', rootPc: 3, scale: 'major',
    shifts: [{ id: 'yq_bass_9', off: 1 }, { id: 'yq_bass_7', off: -1 }],
    summary: '已推滾珠：G2→A♭2 (+1), B2→B♭2 (-1)'
  },
  A: {
    label: 'A 調 (1=A)', rootPc: 9, scale: 'major',
    shifts: [{ id: 'yq_auxB_0', off: 1 }, { id: 'yq_bass_9', off: 1 }],
    summary: '已推滾珠：F2→F♯2 (+1), G2→G♯2 (+1)'
  }
};

/* ============================================================================
   2. APPLICATION STATE
   ============================================================================ */
const state = {
  inst: 'yq',
  engine: 'synth', // 'synth' | 'gm' | 'local'
  mallet: 'bamboo', // 'bamboo' | 'backbamboo' | 'pluck' | 'muted' | 'soft' | 'hard'
  velocity: 104,
  volume: 0.82,
  reverb: 'room',
  reverbMix: 0.32,
  sympathetic: 0.44,
  rollOn: false,
  rollHz: 14,
  chanshuOn: false,
  qizhuOn: false,
  slideMode: false,
  damperMode: 'instant', // 'instant' | 'pedal'
  pedalHeld: false,
  shiftHeld: false,
  showMallets: true,
  handColorMode: false,
  notesPlayed: 0,
  tuneMode: false,
  activePreset: 'orig',
  a4: 442,
  temperament: '12tet',
  scale: 'all',
  rootPc: 2, // Default D (1=D)
  labelMode: 'note', // 'note' | 'fixed_jp' | 'movable_jp' | 'none'
  kbdOctave: 4,
  tuningOffsets: new Map(),
  courses: [],
  courseMap: new Map(),
  nextHand: 'R',
  // Recording
  isRecording: false,
  recStartMs: 0,
  recEvents: [],
  recWavBuffersL: [],
  recWavBuffersR: [],
  recSampleRate: 44100,
  isPlayingBack: false,
  playbackTimers: [],
  // Demo
  demoPlaying: false,
  demoTimers: [],
  // Samples
  localSamples: { yq: new Map(), hd: new Map(), exp: new Map() },
  gmCache: new Map(),
  gmLoading: false,
  gmLoaded: false
};

/* ============================================================================
   3. ULTRA PHYSICAL RESONANCE ENGINE (WITH LIVE PITCH-BEND & PLUCK/MUTED)
   ============================================================================ */
const audio = {
  ctx: null,
  masterGain: null,
  voiceBus: null,
  dryGain: null,
  reverbConvolver: null,
  reverbGain: null,
  bodyFilters: [],
  analyser: null,
  recorderNode: null,
  activeVoices: new Set(),
  noiseBuffer: null,
  reverbBuffers: {},

  BODY_PROFILES: {
    yq: [
      { f: 172, q: 2.3, g: 4.8 },  // 泡桐雙音窗低胸腔
      { f: 418, q: 2.9, g: 3.6 },  // 中低共鳴
      { f: 930, q: 3.1, g: 2.8 },  // 竹韻清朗區
      { f: 2180, q: 2.4, g: 2.1 }, // 鋼弦亮點
    ],
    hd: [
      { f: 138, q: 2.0, g: 5.2 },  // 西洋雲杉箱體低頻暖度
      { f: 312, q: 2.4, g: 3.8 },  // 寬厚木質中低
      { f: 785, q: 2.6, g: 2.2 },  // 溫潤木箱
      { f: 1960, q: 2.0, g: 1.5 }, // 較柔高頻
    ],
    exp: [
      { f: 212, q: 2.5, g: 4.0 },  // 現代實驗箱體緊實低頻
      { f: 525, q: 2.8, g: 3.4 },
      { f: 1180, q: 2.9, g: 3.0 },
      { f: 2820, q: 2.2, g: 2.4 },
    ],
  },

  updateBodyFormants(inst = state.inst) {
    if (!this.ctx || !this.bodyFilters.length) return;
    const prof = this.BODY_PROFILES[inst] || this.BODY_PROFILES.yq;
    const now = this.ctx.currentTime;
    this.bodyFilters.forEach((bp, i) => {
      const fm = prof[i];
      if (!fm) return;
      bp.frequency.setTargetAtTime(fm.f, now, 0.04);
      bp.Q.setTargetAtTime(fm.q, now, 0.04);
      bp.gain.setTargetAtTime(fm.g, now, 0.04);
    });
  },

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    state.recSampleRate = this.ctx.sampleRate;

    this.voiceBus = this.ctx.createGain();
    this.voiceBus.gain.value = 0.85;

    // 4-band split soundboard body resonance filter bank (YQ Paulownia / HD Spruce / Exp)
    const bodyMix = this.ctx.createGain();
    bodyMix.gain.value = 0.36;
    const initProf = this.BODY_PROFILES[state.inst] || this.BODY_PROFILES.yq;
    this.bodyFilters = initProf.map(fm => {
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'peaking';
      bp.frequency.value = fm.f;
      bp.Q.value = fm.q;
      bp.gain.value = fm.g;
      this.voiceBus.connect(bp);
      bp.connect(bodyMix);
      return bp;
    });

    const preMaster = this.ctx.createGain();
    this.voiceBus.connect(preMaster);
    bodyMix.connect(preMaster);

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.9;
    this.reverbConvolver = this.ctx.createConvolver();
    this.reverbGain = this.ctx.createGain();
    this.reverbBuffers.room = createConcertIR(this.ctx, 'room');
    this.reverbBuffers.hall = createConcertIR(this.ctx, 'hall');
    this.updateReverb();

    preMaster.connect(this.dryGain);
    preMaster.connect(this.reverbConvolver);
    this.reverbConvolver.connect(this.reverbGain);

    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.16;

    this.dryGain.connect(comp);
    this.reverbGain.connect(comp);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = state.volume;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.78;

    comp.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // Lightweight PCM16 stereo capture tap (only stores data while recording)
    this.recorderNode = this.ctx.createScriptProcessor(2048, 2, 2);
    this.recorderNode.onaudioprocess = (e) => {
      if (!state.isRecording) return;
      state.recWavBuffersL.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      state.recWavBuffersR.push(new Float32Array(e.inputBuffer.getChannelData(1)));
    };
    this.masterGain.connect(this.recorderNode);
    const silent = this.ctx.createGain();
    silent.gain.value = 0;
    this.recorderNode.connect(silent);
    silent.connect(this.ctx.destination);

    // Shared noise buffer
    const len = Math.floor(this.ctx.sampleRate * 0.12);
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  },

  createImpulse(duration, decay) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        lp = lp * 0.45 + (Math.random() * 2 - 1) * env * 0.55;
        d[i] = lp;
      }
    }
    return buf;
  },

  updateReverb() {
    if (!this.ctx) return;
    if (state.reverb === 'dry') {
      this.reverbGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    } else {
      this.reverbConvolver.buffer = state.reverb === 'room' ? this.reverbBuffers.room : this.reverbBuffers.hall;
      const scale = state.reverb === 'room' ? 0.85 : 1.35;
      this.reverbGain.gain.setTargetAtTime(state.reverbMix * scale, this.ctx.currentTime, 0.03);
    }
  },

  updateVolume() {
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(state.volume, this.ctx.currentTime, 0.02);
  },

  dampVoice(voice, fadeSec = 0.055) {
    if (!voice || !this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(Math.max(voice.gain.gain.value, 0.0001), now);
      voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      voice.stopNodes.forEach(n => { try { n.stop(now + fadeSec + 0.015); } catch (_) {} });
    } catch (_) {}
    this.activeVoices.delete(voice);
  },

  dampAll() {
    if (!this.ctx) return;
    Array.from(this.activeVoices).forEach(v => this.dampVoice(v, 0.055));
  },

  playNote(midi, opts = {}) {
    this.init();
    const vel = Math.max(10, Math.min(127, opts.velocity ?? state.velocity));
    const pan = Math.max(-0.8, Math.min(0.8, opts.pan ?? 0));
    const mallet = opts.mallet ?? state.mallet;
    const isMuted = mallet === 'muted' || (state.damperMode === 'pedal' && state.pedalHeld);
    const brightOffset = opts.brightOffset ?? 1.0;
    const bridgeSide = opts.bridgeSide ?? 'C';

    if (state.engine === 'local') {
      const v = this.playSampleFromMap(state.localSamples[state.inst], midi, vel, pan, isMuted, 12);
      if (v) return v;
    }
    if (state.engine === 'gm') {
      const v = this.playSampleFromMap(state.gmCache, midi, vel, pan, isMuted, 12);
      if (v) return v;
    }
    return this.playPhysicalSynth(midi, vel, pan, mallet, isMuted, brightOffset, bridgeSide);
  },

  playSampleFromMap(sampleMap, midi, vel, pan, isMuted, maxShift) {
    if (!sampleMap || sampleMap.size === 0) return null;
    let bestMidi = null, bestDist = Infinity;
    for (const k of sampleMap.keys()) {
      const d = Math.abs(k - midi);
      if (d < bestDist) { bestDist = d; bestMidi = k; }
    }
    if (bestMidi === null || bestDist > maxShift) return null;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = sampleMap.get(bestMidi);
    src.playbackRate.value = Math.pow(2, (midi - bestMidi) / 12) * (state.a4 / 440);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime((vel / 127) * 0.9, now);
    if (isMuted) gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);

    const panner = this.ctx.createStereoPanner();
    panner.pan.value = pan;
    src.connect(gain); gain.connect(panner); panner.connect(this.voiceBus);

    const voice = {
      gain,
      stopNodes: [src],
      setPitchBend: (cents) => {
        try { src.detune.setTargetAtTime(cents, this.ctx.currentTime, 0.015); } catch (_) {}
      }
    };
    this.activeVoices.add(voice);
    src.onended = () => this.activeVoices.delete(voice);
    src.start(now);
    if (isMuted) src.stop(now + 0.15);
    return voice;
  },

  playPhysicalSynth(midi, vel, pan, mallet, isMuted, brightOffset, bridgeSide = 'C') {
    const now = this.ctx.currentTime;
    const freq = midiToFreqTemperament(midi, state.a4, state.temperament, state.rootPc);
    const vNorm = vel / 127;
    const isYangqin = state.inst === 'yq';
    const isBass = midi <= 55;
    const isTreble = midi >= 72;
    const isPluck = mallet === 'pluck';

    // Subtle strike-position timbre difference across bridges (same pitch on different bridges!)
    const sideBright = bridgeSide === 'R' ? 1.08 : bridgeSide === 'L' ? 0.93 : 1.0;
    const sideNotch = bridgeSide === 'R' ? 6 : bridgeSide === 'L' ? 7 : 8;

    const voiceGain = this.ctx.createGain();
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = pan;

    const regFactor = Math.max(0.26, Math.min(1.58, (88 - midi) / 36));
    let sustain = (isYangqin ? 2.3 : 2.7) * regFactor;
    if (mallet === 'backbamboo') sustain *= 0.62;
    if (mallet === 'soft') sustain *= 1.25;
    if (isPluck) sustain *= 1.18;
    if (isMuted) sustain = 0.12;

    const toneFilter = this.ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    let mult = 8.8;
    if (mallet === 'soft') mult = 4.1;
    else if (mallet === 'backbamboo') mult = 11.4;
    else if (isPluck) mult = 7.2;
    let baseCutoff = Math.min(15200, freq * mult * (0.55 + vNorm * 0.65) * brightOffset * sideBright);
    if (isMuted) baseCutoff = Math.min(baseCutoff, 1100);
    toneFilter.frequency.setValueAtTime(baseCutoff, now);
    toneFilter.frequency.exponentialRampToValueAtTime(Math.max(240, freq * (isPluck ? 1.75 : 2.05)), now + sustain * 0.72);
    toneFilter.Q.value = mallet === 'backbamboo' ? 2.0 : isPluck ? 1.4 : 0.95;

    voiceGain.connect(toneFilter);
    toneFilter.connect(panner);
    panner.connect(this.voiceBus);

    const stopNodes = [];
    const bendTargets = [];

    // Continuous string inharmonicity B(midi): wound bass ~0.00014 -> high steel ~0.00068
    const B = 0.00014 + Math.pow(Math.max(0, (midi - 36) / 60), 1.6) * 0.00054;
    // Progressive multi-string course chorus (2 wound bass -> 3 tenor -> 4 bright steel treble on 402!)
    const courseDetunes = isYangqin
      ? (isBass ? [-1.6, 1.8] : isTreble ? [-3.4, -1.0, 1.1, 3.6] : [-2.6, 0.0, 2.7])
      : [-2.1, 2.2];

    const partialWeights = isPluck
      ? [1.0, 0.56, 0.34, 0.21, 0.14, 0.08, 0.04, 0.025]
      : isBass
        ? [1.0, 0.82, 0.60, 0.45, 0.32, 0.20, 0.13, 0.075]
        : [1.0, 0.64, 0.44, 0.29, 0.19, 0.12, 0.065, 0.032];

    const ampBase = 0.22 * (0.28 + 0.72 * Math.pow(vNorm, 1.32));

    partialWeights.forEach((rawW, idx) => {
      const n = idx + 1;
      const pFreq = freq * n * Math.sqrt(1 + B * n * n);
      if (pFreq > 15800) return;

      // Strike-position comb attenuation subtle factor
      const comb = Math.max(0.45, Math.abs(Math.sin((Math.PI * n) / sideNotch)));
      const w = rawW * (0.72 + 0.28 * comb);
      const detunes = n <= 2 ? courseDetunes : n <= 4 ? courseDetunes.slice(0, 2) : [0];
      const pDecay = sustain / Math.pow(n, isMuted ? 1.58 : isPluck ? 0.90 : 0.76);
      const atk = mallet === 'soft' ? 0.012 : isPluck ? 0.004 : 0.002;

      detunes.forEach(cents => {
        const osc = this.ctx.createOscillator();
        osc.type = (n === 1 && isBass) ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(pFreq, now);
        const baseDetune = cents + (Math.random() - 0.5) * 0.7;
        osc.detune.setValueAtTime(baseDetune, now);
        bendTargets.push({ osc, baseDetune });

        // Double-decay envelope (fast bright vertical prompt + singing horizontal aftersound)
        const pGain = this.ctx.createGain();
        const peak = (ampBase * w) / detunes.length;
        const promptDur = Math.max(0.06, Math.min(0.28, pDecay * 0.24));
        const afterLevel = Math.max(0.0002, peak * (isMuted ? 0.14 : isPluck ? 0.34 : 0.42));

        pGain.gain.setValueAtTime(0.0001, now);
        pGain.gain.linearRampToValueAtTime(peak, now + atk);
        pGain.gain.exponentialRampToValueAtTime(afterLevel, now + atk + promptDur);
        pGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(promptDur + 0.05, pDecay));

        osc.connect(pGain);
        pGain.connect(voiceGain);
        osc.start(now);
        osc.stop(now + Math.max(0.11, pDecay) + 0.04);
        stopNodes.push(osc);
      });
    });

    // Articulation Transients
    if (this.noiseBuffer && mallet !== 'soft') {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      if (isPluck) {
        bp.frequency.value = 5600;
        bp.Q.value = 2.6;
      } else if (mallet === 'backbamboo') {
        bp.frequency.value = 4600;
        bp.Q.value = 2.5;
      } else if (isMuted) {
        bp.frequency.value = 1550;
        bp.Q.value = 1.4;
      } else {
        bp.frequency.value = mallet === 'bamboo' ? 3550 : 2750;
        bp.Q.value = 1.65;
      }

      const nGain = this.ctx.createGain();
      const nPeak = ampBase * (mallet === 'backbamboo' ? 0.96 : isPluck ? 0.56 : isMuted ? 0.72 : 0.62);
      nGain.gain.setValueAtTime(nPeak, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + (isPluck ? 0.011 : 0.02));

      nSrc.connect(bp); bp.connect(nGain); nGain.connect(panner);
      nSrc.start(now); nSrc.stop(now + 0.028);
      stopNodes.push(nSrc);

      if (!isPluck) {
        const knockOsc = this.ctx.createOscillator();
        knockOsc.type = 'triangle';
        knockOsc.frequency.setValueAtTime(mallet === 'backbamboo' ? 1620 : 1080, now);
        knockOsc.frequency.exponentialRampToValueAtTime(300, now + 0.018);
        const kGain = this.ctx.createGain();
        kGain.gain.setValueAtTime(ampBase * (mallet === 'backbamboo' ? 0.56 : 0.34), now);
        kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
        knockOsc.connect(kGain); kGain.connect(panner);
        knockOsc.start(now); knockOsc.stop(now + 0.026);
        stopNodes.push(knockOsc);
      }
    }

    // Sympathetic Bridge Coupling (excites neighboring octave + fifth + lower octave glow)
    if (!isMuted && state.sympathetic > 0.02 && freq < 1950) {
      const sympGain = this.ctx.createGain();
      const sLevel = ampBase * state.sympathetic * 0.13;
      sympGain.gain.setValueAtTime(0.0001, now);
      sympGain.gain.linearRampToValueAtTime(sLevel, now + 0.19);
      sympGain.gain.exponentialRampToValueAtTime(0.0001, now + sustain * 1.32);

      [0.5, 1.5, 2, 3].forEach((mult, idx) => {
        const sf = freq * mult;
        if (sf < 90 || sf > 7800) return;
        const sOsc = this.ctx.createOscillator();
        sOsc.type = 'sine';
        sOsc.frequency.value = sf;
        sOsc.detune.value = (Math.random() - 0.5) * 4.2;
        const sg = this.ctx.createGain();
        sg.gain.value = idx === 0 ? 0.32 : idx === 1 ? 0.25 : idx === 2 ? 0.45 : 0.30;
        sOsc.connect(sg);
        sg.connect(sympGain);
        sOsc.start(now);
        sOsc.stop(now + sustain * 1.36);
        stopNodes.push(sOsc);
      });
      sympGain.connect(this.reverbConvolver);
    }

    const voice = {
      gain: voiceGain,
      stopNodes,
      setPitchBend: (cents) => {
        const t = this.ctx.currentTime;
        bendTargets.forEach(item => {
          try { item.osc.detune.setTargetAtTime(item.baseDetune + cents, t, 0.015); } catch (_) {}
        });
      }
    };
    this.activeVoices.add(voice);
    setTimeout(() => this.activeVoices.delete(voice), (sustain + 0.22) * 1000);
    return voice;
  }
};

/* ============================================================================
   4. MUSEUM-GRADE SVG STAGE (viewBox="0 0 1120 600") + JIANPU DOTS + MALLETS
   ============================================================================ */
const svgEl = document.getElementById('instrumentSvg');
const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvg(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

const mallets = {
  L: { el: null, timer: null },
  R: { el: null, timer: null }
};

function buildCoursesData(inst) {
  const courses = [];
  if (inst === 'yq') {
    const d = LAYOUT_DATA.yq;
    const addCol = (arr, colId, x, yTop, yBot, side, label) => {
      const n = arr.length;
      arr.forEach((midi, i) => {
        const t = n === 1 ? 0.5 : i / (n - 1);
        const y = yTop + t * (yBot - yTop);
        courses.push({ id: `yq_${colId}_${i}`, baseMidi: midi, colId, side, bridgeLabel: label, x, y, marker: false });
      });
    };
    addCol(d.auxH, 'auxH', 184, 128, 212, 'R', '高音小碼');
    addCol(d.trebleL, 'trebleL', 324, 102, 506, 'L', '高音碼左');
    addCol(d.trebleR, 'trebleR', 418, 102, 506, 'R', '高音碼右');
    addCol(d.alto, 'alto', 566, 110, 498, 'L', '中音碼');
    addCol(d.tenor, 'tenor', 714, 128, 480, 'L', '次中音碼');
    addCol(d.bass, 'bass', 856, 136, 472, 'L', '低音碼');
    addCol(d.auxB, 'auxB', 962, 418, 418, 'L', '低音小碼');
  } else if (inst === 'hd') {
    const d = LAYOUT_DATA.hd;
    const nT = d.trebleRight.length;
    d.trebleRight.forEach((mR, i) => {
      const y = 88 + (i / (nT - 1)) * 436;
      const isMark = d.markers.has(i);
      courses.push({ id: `hd_tL_${i}`, baseMidi: mR + 7, colId: 'trebleL', side: 'L', bridgeLabel: '高音碼左', x: 332, y, marker: isMark });
      courses.push({ id: `hd_tR_${i}`, baseMidi: mR, colId: 'trebleR', side: 'R', bridgeLabel: '高音碼右', x: 438, y, marker: isMark });
    });
    const nB = d.bass.length;
    d.bass.forEach((mB, i) => {
      const y = 100 + (i / (nB - 1)) * 414;
      courses.push({ id: `hd_b_${i}`, baseMidi: mB, colId: 'bass', side: 'L', bridgeLabel: '低音碼', x: 756, y, marker: d.markers.has(i) });
    });
  } else {
    LAYOUT_DATA.exp.bases.forEach((b, j) => {
      const x = 172 + j * 129;
      for (let row = 0; row < 8; row++) {
        const midi = b + 2 * (7 - row);
        if (midi > 95) continue;
        const y = 104 + row * 57;
        courses.push({ id: `exp_${j}_${row}`, baseMidi: midi, colId: `bank_${j}`, side: 'C', bridgeLabel: `第${j + 1}組`, x, y, marker: row === 3 });
      }
    });
  }
  return courses;
}

function getEffectiveMidi(course) {
  return course.baseMidi + (state.tuningOffsets.get(course.id) || 0);
}

function renderBoard() {
  svgEl.innerHTML = '';
  state.courses = buildCoursesData(state.inst);
  state.courseMap.clear();
  state.courses.forEach(c => state.courseMap.set(c.id, c));

  const defs = createSvg('defs');
  defs.innerHTML = `
    <linearGradient id="rosewoodFrame" x1="0" y1="0" x2="0.15" y2="1">
      <stop offset="0%" stop-color="#5d2d1d"/>
      <stop offset="45%" stop-color="#35160d"/>
      <stop offset="100%" stop-color="#170905"/>
    </linearGradient>
    <linearGradient id="paulowniaBoard" x1="0" y1="0" x2="1" y2="0.22">
      <stop offset="0%" stop-color="#5a361a"/>
      <stop offset="28%" stop-color="#7c4e28"/>
      <stop offset="52%" stop-color="#966235"/>
      <stop offset="78%" stop-color="#744824"/>
      <stop offset="100%" stop-color="#4e2e16"/>
    </linearGradient>
    <linearGradient id="lacquerSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="rgba(255,244,214,0.13)"/>
      <stop offset="32%" stop-color="rgba(255,244,214,0.02)"/>
      <stop offset="58%" stop-color="rgba(137,223,214,0.045)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.22)"/>
    </linearGradient>
    <linearGradient id="bridgeWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#200d07"/>
      <stop offset="50%" stop-color="#61301b"/>
      <stop offset="100%" stop-color="#1d0b06"/>
    </linearGradient>
    <linearGradient id="bambooGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff0c8"/>
      <stop offset="50%" stop-color="#d8aa5f"/>
      <stop offset="100%" stop-color="#7e5520"/>
    </linearGradient>
    <linearGradient id="jewelDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(28,50,60,0.92)"/>
      <stop offset="100%" stop-color="rgba(8,20,27,0.94)"/>
    </linearGradient>
    <linearGradient id="jewelCopper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(72,44,32,0.92)"/>
      <stop offset="100%" stop-color="rgba(28,15,11,0.94)"/>
    </linearGradient>
    <linearGradient id="jewelTonic" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(116,84,38,0.95)"/>
      <stop offset="100%" stop-color="rgba(48,32,14,0.96)"/>
    </linearGradient>
    <radialGradient id="lotusGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(137,223,214,0.28)"/>
      <stop offset="65%" stop-color="rgba(10,32,36,0.68)"/>
      <stop offset="100%" stop-color="#050d10"/>
    </radialGradient>
    <filter id="dropShadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity="0.62"/>
    </filter>
    <filter id="malletShadow" x="-25%" y="-25%" width="160%" height="160%">
      <feDropShadow dx="4" dy="10" stdDeviation="5" flood-color="#000" flood-opacity="0.58"/>
    </filter>
  `;
  svgEl.appendChild(defs);

  // Ceremonial Serif Top Guide inside SVG
  const keyText = state.labelMode === 'fixed_jp'
    ? 'I · 固定調簡譜 · 1 = C'
    : state.labelMode === 'movable_jp'
      ? `I · 首調簡譜 · 1 = ${ROOT_NAMES[state.rootPc]}`
      : `I · ${LAYOUT_DATA[state.inst].name}`;
  const topGuide = createSvg('text', {
    x: 560, y: 24, 'text-anchor': 'middle', fill: '#f7deb0',
    'font-family': 'var(--font-display)', 'font-size': '15.5', 'font-weight': '600', 'letter-spacing': '2.4'
  });
  topGuide.textContent = keyText;
  svgEl.appendChild(topGuide);

  // 1. Trapezoidal Rosewood Frame, Double Mother-of-Pearl Purfling & Lacquered Soundboard
  svgEl.appendChild(createSvg('polygon', {
    points: '120,38 1000,38 1094,566 26,566',
    fill: 'url(#rosewoodFrame)', stroke: '#e2c082', 'stroke-width': '2.2', 'stroke-linejoin': 'round'
  }));
  svgEl.appendChild(createSvg('polygon', {
    points: '132,48 988,48 1076,556 44,556',
    fill: 'none', stroke: 'rgba(137,223,214,0.28)', 'stroke-width': '0.9', 'stroke-linejoin': 'round'
  }));
  svgEl.appendChild(createSvg('polygon', {
    points: '144,58 976,58 1058,546 62,546',
    fill: 'url(#paulowniaBoard)', stroke: 'rgba(247,222,176,0.52)', 'stroke-width': '1.3'
  }));

  // Paulownia wood grain
  const grain = createSvg('g', { opacity: '0.16', 'pointer-events': 'none' });
  for (let y = 74; y < 542; y += 14) {
    const t = (y - 58) / (546 - 58);
    const xL = 144 - t * 82 + 4;
    const xR = 976 + t * 82 - 4;
    grain.appendChild(createSvg('line', {
      x1: xL, y1: y, x2: xR, y2: y,
      stroke: y % 28 === 0 ? '#231006' : '#f5d2a4', 'stroke-width': y % 42 === 0 ? '1.2' : '0.75'
    }));
  }
  svgEl.appendChild(grain);
  // Glossy diagonal lacquer specular sweep
  svgEl.appendChild(createSvg('polygon', {
    points: '144,58 976,58 1058,546 62,546',
    fill: 'url(#lacquerSheen)', 'pointer-events': 'none'
  }));

  // 2. Twin Carved Jade-Celadon & Brass Lotus Soundhole Rosettes (青玉雙蓮音窗)
  const drawSoundhole = (cx, cy, r) => {
    const g = createSvg('g', { 'pointer-events': 'none', opacity: '0.96' });
    g.appendChild(createSvg('circle', { cx, cy, r: r + 4, fill: 'none', stroke: 'rgba(226,192,130,0.34)', 'stroke-width': '0.9', 'stroke-dasharray': '2 4' }));
    g.appendChild(createSvg('circle', { cx, cy, r, fill: 'url(#lotusGlow)', stroke: '#e2c082', 'stroke-width': '2.2' }));
    g.appendChild(createSvg('circle', { cx, cy, r: r * 0.86, fill: 'none', stroke: 'rgba(137, 223, 214, 0.62)', 'stroke-width': '1.1' }));
    for (let a = 0; a < 12; a++) {
      const rad = (a * Math.PI) / 6;
      const x1 = cx + Math.cos(rad) * (r * 0.22);
      const y1 = cy + Math.sin(rad) * (r * 0.22);
      const x2 = cx + Math.cos(rad) * (r * 0.78);
      const y2 = cy + Math.sin(rad) * (r * 0.78);
      const px = cx + Math.cos(rad + 0.26) * (r * 0.56);
      const py = cy + Math.sin(rad + 0.26) * (r * 0.56);
      const qx = cx + Math.cos(rad - 0.26) * (r * 0.56);
      const qy = cy + Math.sin(rad - 0.26) * (r * 0.56);
      g.appendChild(createSvg('path', {
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${px.toFixed(1)} ${py.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`,
        fill: a % 2 === 0 ? 'rgba(137,223,214,0.14)' : 'rgba(226,192,130,0.12)',
        stroke: a % 2 === 0 ? '#89dfd6' : '#e2c082', 'stroke-width': '0.9'
      }));
    }
    g.appendChild(createSvg('circle', { cx, cy, r: r * 0.22, fill: '#061216', stroke: '#f7deb0', 'stroke-width': '1.3' }));
    g.appendChild(createSvg('circle', { cx, cy, r: r * 0.08, fill: '#89dfd6' }));
    svgEl.appendChild(g);
  };
  drawSoundhole(256, 316, 40);
  drawSoundhole(864, 316, 40);

  // Carved Antique Brass Corner Gusset Plates with Rivets
  const guards = createSvg('g', { 'pointer-events': 'none', opacity: '0.88' });
  [
    { d: 'M 120 74 L 120 38 L 158 38 L 146 50 L 132 50 L 129 66 Z', rx: 132, ry: 49 },
    { d: 'M 962 38 L 1000 38 L 1000 74 L 991 66 L 988 50 L 974 50 Z', rx: 988, ry: 49 },
    { d: 'M 26 530 L 26 566 L 68 566 L 60 554 L 40 554 L 38 538 Z', rx: 38, ry: 554 },
    { d: 'M 1052 566 L 1094 566 L 1094 530 L 1082 538 L 1080 554 L 1060 554 Z', rx: 1082, ry: 554 },
  ].forEach(c => {
    guards.appendChild(createSvg('path', { d: c.d, fill: 'rgba(226,192,130,0.22)', stroke: '#f5d89e', 'stroke-width': '1.4' }));
    guards.appendChild(createSvg('circle', { cx: c.rx, cy: c.ry, r: 2.3, fill: '#fff0c8', stroke: '#6c491e', 'stroke-width': '0.7' }));
  });
  svgEl.appendChild(guards);

  // 3. Full-Span Strings + Hitch Pins + Tuning Pegs
  const stringsGroup = createSvg('g', { 'pointer-events': 'none' });
  const uniqueYs = new Map();
  state.courses.forEach(c => {
    const k = Math.round(c.y);
    if (!uniqueYs.has(k) || c.baseMidi < uniqueYs.get(k)) uniqueYs.set(k, c.baseMidi);
  });
  uniqueYs.forEach((lowestMidi, y) => {
    const t = Math.max(0, Math.min(1, (y - 58) / (546 - 58)));
    const xL = 144 - t * 82 + 13;
    const xR = 976 + t * 82 - 13;
    const isCopper = lowestMidi <= 55;
    stringsGroup.appendChild(createSvg('circle', { cx: xL, cy: y, r: 2.3, fill: '#d8b074' }));
    stringsGroup.appendChild(createSvg('circle', { cx: xR, cy: y, r: 2.8, fill: '#b8c4c7', stroke: '#444', 'stroke-width': '0.7' }));
    stringsGroup.appendChild(createSvg('line', {
      x1: xL, y1: y - 0.9, x2: xR, y2: y - 0.9,
      stroke: isCopper ? 'rgba(220, 148, 96, 0.58)' : 'rgba(232, 238, 240, 0.42)',
      'stroke-width': isCopper ? 1.5 : 0.95
    }));
    stringsGroup.appendChild(createSvg('line', {
      x1: xL, y1: y + 0.9, x2: xR, y2: y + 0.9,
      stroke: isCopper ? 'rgba(182, 112, 66, 0.45)' : 'rgba(205, 218, 224, 0.3)',
      'stroke-width': isCopper ? 1.2 : 0.8
    }));
  });
  svgEl.appendChild(stringsGroup);

  // 4. Wooden Bridges with Bone/Ivory Caps
  const bridgesGroup = createSvg('g', { 'pointer-events': 'none', filter: 'url(#dropShadow)' });
  const drawBridge = (x, y1, y2, title) => {
    bridgesGroup.appendChild(createSvg('rect', {
      x: x - 6, y: y1 - 12, width: 12, height: (y2 - y1) + 24, rx: 5,
      fill: 'url(#bridgeWood)', stroke: '#b88b52', 'stroke-width': '1'
    }));
    bridgesGroup.appendChild(createSvg('line', {
      x1: x, y1: y1 - 8, x2: x, y2: y2 + 8,
      stroke: '#f3e7cf', 'stroke-width': '2.2', 'stroke-linecap': 'round'
    }));
    const txt = createSvg('text', {
      x, y: y1 - 18, 'text-anchor': 'middle', fill: '#f7deb0',
      'font-family': 'var(--font-display)', 'font-size': '13', 'font-weight': '600', 'letter-spacing': '1.2'
    });
    txt.textContent = title;
    bridgesGroup.appendChild(txt);
  };

  if (state.inst === 'yq') {
    drawBridge(148, 124, 214, '高音小碼');
    drawBridge(371, 98, 510, '高音碼');
    drawBridge(604, 106, 502, '中音碼');
    drawBridge(752, 124, 484, '次中音碼');
    drawBridge(894, 132, 476, '低音碼');
    drawBridge(998, 402, 434, '低音小碼');
  } else if (state.inst === 'hd') {
    drawBridge(385, 84, 528, '高音碼 (Treble)');
    drawBridge(802, 96, 518, '低音碼 (Bass)');
  } else {
    LAYOUT_DATA.exp.bases.forEach((_, j) => {
      drawBridge(172 + j * 129 + 39, 98, 510, `第 ${j + 1} 組`);
    });
  }
  svgEl.appendChild(bridgesGroup);

  // 5. Duplicate Pitch Arcs & FX & Slide Halo Layers
  svgEl.appendChild(createSvg('g', { id: 'dupArcsLayer', 'pointer-events': 'none' }));
  svgEl.appendChild(createSvg('g', { id: 'fxLayer', 'pointer-events': 'none' }));
  svgEl.appendChild(createSvg('g', { id: 'slideHaloLayer', 'pointer-events': 'none' }));

  // 6. Interactive Jewel Course Medallions + Crisp SVG Jianpu Octave Dots
  const coursesLayer = createSvg('g', { id: 'coursesLayer' });
  const scaleArr = SCALES[state.scale];
  const useFlat = FLAT_KEY_PCS.has(state.rootPc);

  state.courses.forEach(c => {
    const effMidi = getEffectiveMidi(c);
    const tuneOff = state.tuningOffsets.get(c.id) || 0;
    const pc = ((effMidi % 12) + 12) % 12;
    const relPc = ((pc - state.rootPc) % 12 + 12) % 12;
    const inScale = !scaleArr || scaleArr.includes(relPc);
    const isTonic = scaleArr && relPc === 0;

    const g = createSvg('g', {
      class: `course-group ${c.x < 560 ? 'hand-L' : 'hand-R'}${!inScale ? ' scale-dim' : ''}${isTonic ? ' scale-tonic' : ''}${state.tuneMode ? ' tune-target' : ''}${state.slideMode ? ' slide-cursor' : ''}`,
      'data-id': c.id,
      'data-midi': effMidi
    });

    const pillW = state.inst === 'exp' ? 54 : 50;
    const pillH = state.inst === 'hd' ? 22 : 24;
    const isCopper = effMidi <= 55;
    const fillBase = state.labelMode === 'none'
      ? 'rgba(12, 22, 28, 0.22)'
      : isTonic
        ? 'url(#jewelTonic)'
        : isCopper
          ? 'url(#jewelCopper)'
          : 'url(#jewelDark)';
    const strokeBase = tuneOff !== 0
      ? '#89dfd6'
      : isTonic
        ? '#f7deb0'
        : c.marker
          ? '#e2c082'
          : state.labelMode === 'none'
            ? 'rgba(226, 192, 130, 0.16)'
            : 'rgba(226, 192, 130, 0.34)';

    g.appendChild(createSvg('rect', {
      class: 'course-pill course-hit',
      x: c.x - pillW / 2, y: c.y - pillH / 2, width: pillW, height: pillH, rx: pillH / 2,
      fill: fillBase, stroke: strokeBase, 'stroke-width': c.marker ? '1.6' : '1.05'
    }));
    if (state.labelMode !== 'none') {
      g.appendChild(createSvg('line', {
        x1: c.x - pillW / 2 + 8, y1: c.y - pillH / 2 + 2.2,
        x2: c.x + pillW / 2 - 8, y2: c.y - pillH / 2 + 2.2,
        stroke: isTonic ? 'rgba(255,248,220,0.52)' : 'rgba(247,222,176,0.22)',
        'stroke-width': '0.9', 'stroke-linecap': 'round', 'pointer-events': 'none'
      }));
    }

    // Label Rendering
    if (state.labelMode === 'note') {
      const txt = createSvg('text', {
        x: c.x, y: c.y + 4, 'text-anchor': 'middle',
        fill: isTonic ? '#fff4d4' : '#eef3f1',
        'font-size': '10.8', 'font-weight': '600', 'font-family': 'var(--font-mono)',
        'letter-spacing': '0.3', 'pointer-events': 'none'
      });
      txt.textContent = midiToName(effMidi, useFlat);
      g.appendChild(txt);
    } else if (state.labelMode === 'fixed_jp' || state.labelMode === 'movable_jp') {
      const jpRoot = state.labelMode === 'fixed_jp' ? 0 : state.rootPc;
      const jpFlat = state.labelMode === 'fixed_jp' ? false : useFlat;
      const parts = midiToJianpuParts(effMidi, jpRoot, jpFlat);
      const fillCol = isTonic ? '#fff4d4' : '#eef3f1';

      // Main numeral (and accidental)
      const txt = createSvg('text', {
        x: c.x, y: c.y + 4.5, 'text-anchor': 'middle', fill: fillCol,
        'font-size': '12.5', 'font-weight': '800', 'font-family': 'var(--font-mono)',
        'pointer-events': 'none'
      });
      txt.textContent = parts.acc + parts.num;
      g.appendChild(txt);

      // Crisp SVG <circle> octave dots above / below
      const dotX = parts.acc ? c.x + 3.5 : c.x;
      if (parts.oct > 0) {
        const cnt = Math.min(parts.oct, 2);
        for (let d = 0; d < cnt; d++) {
          g.appendChild(createSvg('circle', {
            cx: dotX, cy: c.y - 7.5 - d * 3.2, r: 1.45,
            fill: fillCol, 'pointer-events': 'none'
          }));
        }
      } else if (parts.oct < 0) {
        const cnt = Math.min(-parts.oct, 2);
        for (let d = 0; d < cnt; d++) {
          g.appendChild(createSvg('circle', {
            cx: dotX, cy: c.y + 7.8 + d * 3.2, r: 1.45,
            fill: fillCol, 'pointer-events': 'none'
          }));
        }
      }
    }

    // Glowing Roller-Bead indicator (▲+1 / ▼-1)
    if (tuneOff !== 0) {
      const badge = createSvg('text', {
        x: c.x + pillW / 2 - 2, y: c.y - pillH / 2 + 8,
        'text-anchor': 'end', fill: '#8fd7c2',
        'font-size': '8', 'font-weight': '800', 'pointer-events': 'none'
      });
      badge.textContent = tuneOff > 0 ? '▲+1' : '▼-1';
      g.appendChild(badge);
    }

    coursesLayer.appendChild(g);
  });
  svgEl.appendChild(coursesLayer);

  // 7. Articulated Curved Virtual Dual Bamboo Mallets (彈性彎竹 + 紅金絲柄)
  const malletLayer = createSvg('g', {
    id: 'malletLayer', 'pointer-events': 'none', filter: 'url(#malletShadow)',
    opacity: state.showMallets ? '0.96' : '0'
  });

  const buildMallet = (side, initX, initY) => {
    const g = createSvg('g', {
      transform: `translate(${initX}, ${initY}) rotate(${side === 'L' ? 22 : -22})`,
      style: 'transition: transform 0.095s cubic-bezier(0.22, 1, 0.36, 1);'
    });
    const dx = side === 'L' ? -132 : 132;
    const ctrlX = side === 'L' ? -44 : 44;
    // Elastic curved bamboo shaft
    g.appendChild(createSvg('path', {
      d: `M 0 0 Q ${ctrlX} 92 ${dx} 188`,
      fill: 'none', stroke: 'url(#bambooGrad)', 'stroke-width': '5.2', 'stroke-linecap': 'round'
    }));
    // Crimson lacquer & gold silk wrapped handle grip
    g.appendChild(createSvg('path', {
      d: `M ${(dx * 0.56).toFixed(1)} 104 L ${(dx * 0.90).toFixed(1)} 170`,
      fill: 'none', stroke: '#9e2e24', 'stroke-width': '7.2', 'stroke-linecap': 'round'
    }));
    g.appendChild(createSvg('path', {
      d: `M ${(dx * 0.59).toFixed(1)} 110 L ${(dx * 0.86).toFixed(1)} 162`,
      fill: 'none', stroke: '#f5d89e', 'stroke-width': '1.6', 'stroke-dasharray': '4 6'
    }));
    // Carved curved bamboo hammer head with soft felt edge
    g.appendChild(createSvg('path', {
      d: 'M -12 2 Q 0 -10 12 2 Q 0 8 -12 2 Z',
      fill: '#fff0c8', stroke: '#7a4d1e', 'stroke-width': '1.3'
    }));
    g.appendChild(createSvg('ellipse', {
      cx: 0, cy: -1, rx: 5.5, ry: 2.2, fill: '#ffffff', opacity: '0.62'
    }));
    malletLayer.appendChild(g);
    return g;
  };

  mallets.L.el = buildMallet('L', 420, 558);
  mallets.R.el = buildMallet('R', 700, 558);
  svgEl.appendChild(malletLayer);

  if (state.inst === 'yq') renderPitchMap();
}

/* ============================================================================
   5. VISUAL EFFECTS, MALLET ANIMATION & SLIDE HALO
   ============================================================================ */
function triggerCourseVisuals(course, hand = null, vel = 100, isBounce = false) {
  const effMidi = getEffectiveMidi(course);
  const fxLayer = document.getElementById('fxLayer');
  const g = svgEl.querySelector(`.course-group[data-id="${course.id}"]`);

  // Pulse celestial 7-ring armillary halo scaled by strike velocity
  const tone = state.mallet === 'backbamboo' ? 'jade' : isBounce ? 'coral' : 'gold';
  window.__swPulseStage?.(Math.min(1, 0.25 + (vel / 127) * 0.7), tone);

  if (g) {
    g.classList.add('active');
    clearTimeout(g._actTimer);
    g._actTimer = setTimeout(() => g.classList.remove('active'), 230);
  }
  highlightDuplicates(effMidi);

  if (fxLayer) {
    const t = Math.max(0, Math.min(1, (course.y - 58) / (546 - 58)));
    const xL = 144 - t * 82 + 14;
    const xR = 976 + t * 82 - 14;
    const span = xR - xL;
    const amp = (effMidi <= 55 ? 5.6 : 3.4) * (0.55 + (vel / 127) * 0.68);
    const wavePts = [];
    for (let s = 0; s <= 20; s++) {
      const u = s / 20;
      const env = Math.sin(Math.PI * u);
      const wy = course.y + Math.sin(u * Math.PI * 5) * amp * env;
      wavePts.push(`${(xL + u * span).toFixed(1)},${wy.toFixed(1)}`);
    }
    const artColor = isBounce
      ? '#ef7b6c'
      : state.mallet === 'backbamboo'
        ? '#89dfd6'
        : state.mallet === 'pluck'
          ? '#f5b076'
          : state.mallet === 'muted'
            ? '#9eb7bf'
            : effMidi <= 55 ? '#f5b076' : '#fae0ad';

    const vib = createSvg('polyline', {
      class: 'vib-glow',
      points: wavePts.join(' '),
      fill: 'none',
      stroke: artColor,
      'stroke-linecap': 'round'
    });
    fxLayer.appendChild(vib);
    setTimeout(() => vib.remove(), 700);

    // Sympathetic whisper ripple on duplicate pitches
    state.courses.forEach(dup => {
      if (dup.id !== course.id && getEffectiveMidi(dup) === effMidi && Math.abs(dup.y - course.y) > 8) {
        const dt = Math.max(0, Math.min(1, (dup.y - 58) / (546 - 58)));
        const dxL = 144 - dt * 82 + 14;
        const dxR = 976 + dt * 82 - 14;
        const symLine = createSvg('line', {
          x1: dxL, y1: dup.y, x2: dxR, y2: dup.y,
          stroke: 'rgba(137,223,214,0.42)', 'stroke-width': '1.4',
          class: 'vib-glow'
        });
        fxLayer.appendChild(symLine);
        setTimeout(() => symLine.remove(), 620);
      }
    });

    const spark = createSvg('circle', {
      class: 'spark-ring', cx: course.x, cy: course.y, r: 4,
      stroke: artColor
    });
    fxLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 580);

    // Delicate glaze ember burst
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 16 + Math.random() * 20;
      const dot = createSvg('circle', {
        cx: course.x, cy: course.y, r: 1.6 + Math.random() * 1.1, fill: k % 2 === 0 ? '#89dfd6' : artColor, opacity: '0.9', 'pointer-events': 'none'
      });
      dot.style.transition = 'transform 0.48s cubic-bezier(0.22,1,0.36,1), opacity 0.48s ease-out';
      fxLayer.appendChild(dot);
      requestAnimationFrame(() => {
        dot.style.transform = `translate(${(Math.cos(ang) * dist).toFixed(1)}px, ${(Math.sin(ang) * dist).toFixed(1)}px)`;
        dot.style.opacity = '0';
      });
      setTimeout(() => dot.remove(), 500);
    }
  }

  if (state.showMallets) {
    const chosen = hand || state.nextHand;
    state.nextHand = chosen === 'L' ? 'R' : 'L';
    const m = mallets[chosen];
    if (m && m.el) {
      const tilt = chosen === 'L' ? 12 : -12;
      const bounceLift = isBounce ? -4 : 0;
      m.el.setAttribute('transform', `translate(${course.x}, ${course.y + bounceLift}) rotate(${tilt}) scale(0.94)`);
      clearTimeout(m.timer);
      m.timer = setTimeout(() => {
        m.el.setAttribute('transform', `translate(${course.x}, ${course.y + 18}) rotate(${chosen === 'L' ? 21 : -21}) scale(1)`);
      }, isBounce ? 52 : 105);
    }
  }
}

function updateSlideHalo(course, semitones) {
  const layer = document.getElementById('slideHaloLayer');
  if (!layer) return;
  layer.innerHTML = '';
  if (!course) return;
  const g = createSvg('g');
  g.appendChild(createSvg('circle', {
    cx: course.x, cy: course.y, r: 19,
    fill: 'rgba(143, 215, 194, 0.16)', stroke: '#8fd7c2', 'stroke-width': '2'
  }));
  const txt = createSvg('text', {
    x: course.x, y: course.y - 24, 'text-anchor': 'middle',
    fill: '#d8fff2', 'font-size': '11.5', 'font-weight': '800', 'font-family': 'var(--font-mono)'
  });
  const sign = semitones >= 0 ? '+' : '';
  txt.textContent = `${sign}${semitones.toFixed(1)} 半音`;
  g.appendChild(txt);
  layer.appendChild(g);
}

let dupClearTimer = null;
function highlightDuplicates(midi) {
  const arcsLayer = document.getElementById('dupArcsLayer');
  svgEl.querySelectorAll('.course-group.dup-hl').forEach(el => el.classList.remove('dup-hl'));
  if (arcsLayer) arcsLayer.innerHTML = '';

  const matches = state.courses.filter(c => getEffectiveMidi(c) === midi);
  if (matches.length > 1) {
    matches.forEach(c => {
      const el = svgEl.querySelector(`.course-group[data-id="${c.id}"]`);
      if (el) el.classList.add('dup-hl');
    });
    if (arcsLayer) {
      for (let i = 0; i < matches.length - 1; i++) {
        const a = matches[i], b = matches[i + 1];
        const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 34;
        arcsLayer.appendChild(createSvg('path', {
          d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`,
          fill: 'none', stroke: 'rgba(143, 215, 194, 0.68)', 'stroke-width': '1.6', 'stroke-dasharray': '5 4'
        }));
      }
    }
  }
  clearTimeout(dupClearTimer);
  dupClearTimer = setTimeout(() => {
    svgEl.querySelectorAll('.course-group.dup-hl').forEach(el => el.classList.remove('dup-hl'));
    if (arcsLayer) arcsLayer.innerHTML = '';
  }, 1100);
}

/* ============================================================================
   6. UNIFIED STRIKE (SINGLE, 顫竹, 齊竹, RECORDING)
   ============================================================================ */
function updateNoteReadout(midi, bridgeLabel, vel) {
  const useFlat = FLAT_KEY_PCS.has(state.rootPc);
  const engName = midiToName(midi, useFlat);
  let display = engName;
  if (state.labelMode === 'fixed_jp' || state.labelMode === 'movable_jp') {
    const jpRoot = state.labelMode === 'fixed_jp' ? 0 : state.rootPc;
    const jpTxt = jianpuPartsToText(midiToJianpuParts(midi, jpRoot, state.labelMode === 'movable_jp' && useFlat));
    display = `${engName} · ${jpTxt}`;
  }
  document.getElementById('lastNoteDisplay').textContent = `${display} · ${bridgeLabel} · 力度 ${Math.round(vel)}`;
}

function strikeCourse(course, opts = {}) {
  if (!course) return null;
  const effMidi = getEffectiveMidi(course);
  const vel = opts.velocity ?? state.velocity;
  const pan = ((course.x - 560) / 520) * 0.72;
  const mallet = opts.mallet ?? state.mallet;
  const hand = opts.hand || (course.x < 560 ? 'L' : 'R');

  const voice = audio.playNote(effMidi, {
    velocity: vel, pan, mallet, brightOffset: opts.brightOffset ?? 1.0, bridgeSide: course.side
  });
  state.notesPlayed++;
  sendMidiOutNote(window.__swYqMidi, effMidi, vel, true, 0);
  setTimeout(() => sendMidiOutNote(window.__swYqMidi, effMidi, 0, false, 0), 220);
  triggerCourseVisuals(course, hand, vel, opts.isBounce);
  updateNoteReadout(effMidi, course.bridgeLabel, vel);

  // 顫竹 (Elastic Rebound 3–4 rapid hits)
  if ((state.chanshuOn || opts.forceChanshu) && !opts.isBounce && !opts.fromQizhu) {
    const bounces = [
      { ms: 56, v: 0.58, br: 0.92 },
      { ms: 102, v: 0.34, br: 0.85 },
      { ms: 142, v: 0.18, br: 0.78 }
    ];
    bounces.forEach(b => {
      setTimeout(() => {
        audio.playNote(effMidi, { velocity: Math.round(vel * b.v), pan, mallet, brightOffset: b.br });
        triggerCourseVisuals(course, hand, vel * b.v, true);
      }, b.ms);
    });
  }

  // 齊竹 (Octave Double Stop with Both Mallets in Unison)
  if ((state.qizhuOn || opts.forceQizhu) && !opts.fromQizhu && !opts.isBounce) {
    const octMidi = effMidi - 12 >= 41 ? effMidi - 12 : effMidi + 12;
    const partner = state.courses.find(c => getEffectiveMidi(c) === octMidi);
    const otherHand = hand === 'L' ? 'R' : 'L';
    setTimeout(() => {
      audio.playNote(octMidi, { velocity: Math.round(vel * 0.88), pan: -pan * 0.55, mallet, brightOffset: 0.96 });
      if (partner) triggerCourseVisuals(partner, otherHand, vel * 0.88, false);
    }, 6 + Math.random() * 5);
  }

  if (state.isRecording && !opts.isPlayback) {
    state.recEvents.push({
      t: performance.now() - state.recStartMs,
      midi: effMidi, courseId: course.id, velocity: Math.round(vel), mallet
    });
  }
  return voice;
}

/* ============================================================================
   7. POINTER, GLISSANDO, SLIDE/VIBRATO (滑音揉弦) & DUAL-HAND ROLL
   ============================================================================ */
const activePointers = new Map();

function getCourseFromPoint(clientX, clientY) {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;
  const g = el.closest('.course-group');
  return g ? state.courseMap.get(g.getAttribute('data-id')) || null : null;
}

function startRollForPointer(ptrInfo) {
  stopRollForPointer(ptrInfo);
  if (!state.rollOn) return;
  let handToggle = ptrInfo.hand === 'L' ? 'R' : 'L';
  const scheduleNext = () => {
    const baseMs = 1000 / state.rollHz;
    const jitter = (Math.random() - 0.5) * 8; // ±4ms humanization
    ptrInfo.rollTimer = setTimeout(() => {
      if (!activePointers.has(ptrInfo.id)) return;
      const curCourse = state.courseMap.get(ptrInfo.courseId);
      if (curCourse) {
        const isR = handToggle === 'R';
        const vFactor = isR ? 1.0 : 0.88; // ±12% L/R hand micro-variation
        strikeCourse(curCourse, {
          velocity: Math.round(state.velocity * vFactor),
          hand: handToggle,
          brightOffset: isR ? 1.03 : 0.95
        });
        handToggle = isR ? 'L' : 'R';
      }
      scheduleNext();
    }, Math.max(36, baseMs + jitter));
  };
  scheduleNext();
}

function stopRollForPointer(ptrInfo) {
  if (ptrInfo && ptrInfo.rollTimer) {
    clearTimeout(ptrInfo.rollTimer);
    ptrInfo.rollTimer = null;
  }
}

svgEl.addEventListener('pointerdown', (e) => {
  const course = getCourseFromPoint(e.clientX, e.clientY);
  if (!course) return;
  e.preventDefault();
  svgEl.setPointerCapture(e.pointerId);

  // Manual Roller-Bead Tuning Mode (0 -> +1 -> -1 -> 0)
  if (state.tuneMode) {
    const cur = state.tuningOffsets.get(course.id) || 0;
    const next = cur === 0 ? 1 : cur === 1 ? -1 : 0;
    if (next === 0) state.tuningOffsets.delete(course.id);
    else state.tuningOffsets.set(course.id, next);
    renderBoard();
    updateManualBeadSummary();
    const updated = state.courseMap.get(course.id);
    strikeCourse(updated, { velocity: 92 });
    return;
  }

  const isSlide = state.slideMode || state.shiftHeld;
  const hand = course.x < 560 ? 'L' : 'R';
  const voice = strikeCourse(course, { hand });
  const info = {
    id: e.pointerId, courseId: course.id, rollTimer: null, hand,
    isSlide, startY: e.clientY, voice, course
  };
  activePointers.set(e.pointerId, info);
  if (isSlide) updateSlideHalo(course, 0);
  else if (state.rollOn) startRollForPointer(info);
});

svgEl.addEventListener('pointermove', (e) => {
  const info = activePointers.get(e.pointerId);
  if (!info || state.tuneMode) return;

  // Slide / Vibrato Mode: vertical drag bends pitch ±2.5 semitones
  if (info.isSlide && info.voice) {
    const dy = info.startY - e.clientY; // drag up = pitch up
    const semitones = Math.max(-2.5, Math.min(2.5, dy / 34));
    info.voice.setPitchBend(semitones * 100);
    updateSlideHalo(info.course, semitones);
    return;
  }

  // Standard Multi-string Glissando (滑奏)
  const course = getCourseFromPoint(e.clientX, e.clientY);
  if (course && course.id !== info.courseId) {
    info.courseId = course.id;
    info.course = course;
    info.hand = course.x < 560 ? 'L' : 'R';
    strikeCourse(course, { hand: info.hand });
    if (state.rollOn) startRollForPointer(info);
  }
});

const releasePointer = (e) => {
  const info = activePointers.get(e.pointerId);
  if (info) {
    stopRollForPointer(info);
    if (info.isSlide) updateSlideHalo(null, 0);
    activePointers.delete(e.pointerId);
  }
};
svgEl.addEventListener('pointerup', releasePointer);
svgEl.addEventListener('pointercancel', releasePointer);

/* ============================================================================
   8. KEYBOARD, SPACEBAR DAMPER PEDAL & WEB MIDI
   ============================================================================ */
const KEY_MAP = {
  KeyZ: 0, KeyS: 1, KeyX: 2, KeyD: 3, KeyC: 4, KeyV: 5, KeyG: 6, KeyB: 7, KeyH: 8, KeyN: 9, KeyJ: 10, KeyM: 11,
  KeyQ: 12, Digit2: 13, KeyW: 14, Digit3: 15, KeyE: 16, KeyR: 17, Digit5: 18, KeyT: 19, Digit6: 20, KeyY: 21, Digit7: 22, KeyU: 23,
  KeyI: 24, Digit9: 25, KeyO: 26, Digit0: 27, KeyP: 28
};
const heldKeys = new Set();

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.key === 'Shift') { state.shiftHeld = true; return; }
  if (e.code === 'Space') {
    e.preventDefault();
    if (state.damperMode === 'instant') {
      audio.dampAll();
    } else if (!state.pedalHeld) {
      state.pedalHeld = true;
      audio.dampAll();
    }
    return;
  }
  if (e.repeat || heldKeys.has(e.code)) return;
  if (KEY_MAP[e.code] !== undefined) {
    heldKeys.add(e.code);
    playMidiOnBoard((state.kbdOctave + 1) * 12 + KEY_MAP[e.code], state.velocity);
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'Shift') state.shiftHeld = false;
  if (e.code === 'Space') state.pedalHeld = false;
  heldKeys.delete(e.code);
});

function playMidiOnBoard(midi, vel = 100, extra = {}) {
  const match = state.courses.find(c => getEffectiveMidi(c) === midi);
  if (match) return strikeCourse(match, { velocity: vel, ...extra });
  const v = audio.playNote(midi, { velocity: vel, ...extra });
  updateNoteReadout(midi, '延伸音域', vel);
  return v;
}

if (navigator.requestMIDIAccess) {
  navigator.requestMIDIAccess().then(midiAccess => {
    window.__swYqMidi = midiAccess;
    const bindInputs = () => {
      let count = 0;
      midiAccess.inputs.forEach(input => {
        count++;
        input.onmidimessage = (msg) => {
          const [status, d1, d2] = msg.data;
          const cmd = status & 0xf0;
          if (cmd === 0x90 && d2 > 0) playMidiOnBoard(d1, d2);
          else if (cmd === 0xb0 && d1 === 64) {
            state.pedalHeld = d2 >= 64;
            if (state.damperMode === 'instant' && d2 >= 64) audio.dampAll();
          }
        };
      });
      const badge = document.getElementById('midiBadge');
      const txt = document.getElementById('midiText');
      badge.classList.toggle('connected', count > 0);
      const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
      txt.textContent = count > 0 ? `MIDI (${count})` : d.midiIdle;
    };
    bindInputs();
    midiAccess.onstatechange = bindInputs;
  }).catch(() => {});
}

/* ============================================================================
   9. 402 ROLLER-BEAD PRESETS & PITCH MAP (F2 – A6)
   ============================================================================ */
function applyPreset(presetKey) {
  const p = YQ_PRESETS[presetKey];
  if (!p) return;
  state.activePreset = presetKey;
  state.tuningOffsets.clear();
  p.shifts.forEach(s => state.tuningOffsets.set(s.id, s.off));
  state.rootPc = p.rootPc;
  state.scale = p.scale;

  document.getElementById('rootSelect').value = String(p.rootPc);
  document.getElementById('scaleSelect').value = p.scale;
  document.getElementById('beadSummaryPill').textContent = p.summary;
  document.getElementById('keyIndicatorPill').textContent = `1 = ${ROOT_NAMES[state.rootPc]}`;
  document.querySelectorAll('#presetGroup button').forEach(b => {
    b.classList.toggle('active', b.dataset.preset === presetKey);
  });
  renderBoard();
}

function updateManualBeadSummary() {
  const n = state.tuningOffsets.size;
  document.getElementById('beadSummaryPill').textContent =
    n === 0 ? '原位定弦 (無偏移)' : `手動滾珠：已微調 ${n} 條弦`;
}

function renderPitchMap() {
  const grid = document.getElementById('pitchMapGrid');
  grid.innerHTML = '';
  const counts = new Map();
  const yqCourses = state.inst === 'yq' ? state.courses : buildCoursesData('yq');
  yqCourses.forEach(c => {
    const m = state.inst === 'yq' ? getEffectiveMidi(c) : c.baseMidi;
    counts.set(m, (counts.get(m) || 0) + 1);
  });
  const useFlat = FLAT_KEY_PCS.has(state.rootPc);
  for (let m = 41; m <= 93; m++) {
    const cnt = counts.get(m) || 0;
    const chip = document.createElement('button');
    chip.className = `pitch-chip${cnt > 1 ? ' dup' : cnt === 0 ? ' missing' : ''}`;
    chip.innerHTML = `${midiToName(m, useFlat)}<span class="chip-cnt">${cnt === 0 ? '缺音' : `×${cnt}`}</span>`;
    chip.addEventListener('click', () => {
      if (state.inst !== 'yq') switchInstrument('yq');
      playMidiOnBoard(m, state.velocity);
      highlightDuplicates(m);
    });
    grid.appendChild(chip);
  }
}

/* ============================================================================
   10. BUILT-IN DEMOS (4 PIECES SHOWCASING MASTER TECHNIQUES)
   ============================================================================ */
const DEMOS = {
  aetheria_bell: {
    inst: 'yq', preset: 'D', mallet: 'soft', bpm: 84,
    notes: [
      [0, 50, 96], [0, 62, 92], [0.75, 69, 98], [1.5, 74, 108, { roll: 6 }],
      [3.5, 71, 88], [4, 69, 96], [4.75, 66, 90], [5.5, 62, 104, { forceChanshu: true }],
      [7, 50, 94], [7.5, 57, 90], [8, 69, 96], [8.5, 74, 102], [9, 78, 108],
      [9.5, 81, 114, { roll: 7 }], [12, 78, 96], [12.5, 74, 98], [13, 69, 92],
      [13.5, 62, 102], [14, 50, 104], [14, 62, 108, { forceChanshu: true }], [14, 74, 98]
    ]
  },
  caiyun: {
    inst: 'yq', preset: 'D', mallet: 'bamboo', bpm: 108,
    // [beat, midi, vel, opts]
    notes: [
      [0, 62, 92], [0.5, 64, 88], [1, 67, 98], [1.5, 69, 95],
      [2, 74, 108, { forceChanshu: true }], [3.5, 71, 90], [4, 69, 96], [4.5, 67, 90],
      [5, 64, 92], [5.5, 62, 86], [6, 67, 104, { forceChanshu: true }], [7.5, 69, 94],
      [8, 74, 104], [8.5, 76, 98], [9, 79, 112, { roll: 5 }], [11, 76, 94],
      [11.5, 74, 98], [12, 71, 92], [12.5, 69, 96], [13, 67, 100],
      [13.5, 64, 90], [14, 62, 108, { forceChanshu: true }], [14, 50, 96]
    ]
  },
  jiangjun: {
    inst: 'yq', preset: 'G', mallet: 'backbamboo', bpm: 138,
    notes: [
      [0, 67, 118, { forceQizhu: true }], [0.5, 67, 98], [1, 74, 116], [1.5, 71, 100],
      [2, 74, 118], [2.25, 76, 102], [2.5, 79, 118], [2.75, 76, 98],
      [3, 74, 114], [3.5, 71, 104], [4, 69, 112], [4.5, 67, 100],
      [5, 74, 120, { roll: 5 }], [6.5, 79, 114], [7, 81, 118], [7.5, 79, 106],
      [8, 83, 122, { forceQizhu: true }], [8.5, 79, 108], [9, 76, 116], [9.5, 74, 104],
      [10, 71, 118], [10.5, 69, 106], [11, 67, 124, { roll: 6, forceQizhu: true }]
    ]
  },
  jiangnan: {
    inst: 'yq', preset: 'G', mallet: 'pluck', bpm: 92,
    notes: [
      [0, 67, 88], [0.5, 69, 86], [1, 71, 94, { slide: 200 }], [2, 74, 98],
      [2.5, 76, 90], [3, 74, 94], [3.5, 71, 88], [4, 69, 96, { slide: -150 }],
      [5, 67, 92], [5.5, 64, 86], [6, 62, 94], [7, 67, 100, { slide: 200 }],
      [8, 71, 96], [8.5, 74, 94], [9, 79, 104], [10, 76, 92],
      [10.5, 74, 90], [11, 71, 94], [11.5, 69, 88], [12, 67, 102]
    ]
  },
  celtic: {
    inst: 'hd', preset: null, mallet: 'hard', bpm: 132,
    notes: [
      [0, 62, 96], [0.5, 66, 92], [1, 69, 104], [1.5, 74, 108],
      [2, 71, 98], [2.5, 69, 94], [3, 66, 92], [3.5, 64, 88],
      [4, 62, 100], [4.5, 64, 92], [5, 66, 98], [5.5, 69, 102],
      [6, 71, 106], [6.5, 69, 94], [7, 67, 96], [7.5, 64, 90],
      [8, 74, 112], [8.5, 76, 102], [9, 78, 108], [9.5, 74, 98],
      [10, 71, 104], [10.5, 69, 96], [11, 66, 98], [11.5, 69, 100],
      [12, 74, 114], [12, 62, 104]
    ]
  }
};

function stopDemo() {
  state.demoTimers.forEach(t => clearTimeout(t));
  state.demoTimers = [];
  state.demoPlaying = false;
  const btn = document.getElementById('demoBtn');
  btn.textContent = (CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant']).btnDemo;
  btn.classList.remove('vermilion-active');
  btn.classList.add('gold-active');
  updateSlideHalo(null, 0);
}

function playDemo() {
  if (state.demoPlaying) { stopDemo(); return; }
  const demo = DEMOS[document.getElementById('demoSelect').value];
  if (!demo) return;
  if (state.inst !== demo.inst) switchInstrument(demo.inst);
  if (demo.preset && state.inst === 'yq') applyPreset(demo.preset);
  setMallet(demo.mallet);

  state.demoPlaying = true;
  const btn = document.getElementById('demoBtn');
  btn.textContent = '■ 停止示範';
  btn.classList.remove('gold-active');
  btn.classList.add('vermilion-active');

  const beatMs = 60000 / demo.bpm;
  let maxMs = 0;

  demo.notes.forEach(([beat, midi, vel, opts = {}]) => {
    const startMs = beat * beatMs;
    if (opts.roll) {
      for (let r = 0; r < opts.roll; r++) {
        const ms = startMs + r * 72;
        maxMs = Math.max(maxMs, ms);
        state.demoTimers.push(setTimeout(() => {
          playMidiOnBoard(midi, r % 2 === 0 ? vel : Math.round(vel * 0.87), {
            mallet: demo.mallet, forceQizhu: r === 0 && opts.forceQizhu
          });
        }, ms));
      }
    } else {
      maxMs = Math.max(maxMs, startMs);
      state.demoTimers.push(setTimeout(() => {
        const v = playMidiOnBoard(midi, vel, {
          mallet: demo.mallet, forceChanshu: opts.forceChanshu, forceQizhu: opts.forceQizhu
        });
        if (opts.slide && v) {
          const c = state.courses.find(x => getEffectiveMidi(x) === midi);
          setTimeout(() => {
            v.setPitchBend(opts.slide);
            if (c) updateSlideHalo(c, opts.slide / 100);
          }, 120);
          setTimeout(() => {
            v.setPitchBend(0);
            updateSlideHalo(null, 0);
          }, 420);
        }
      }, startMs));
    }
  });
  state.demoTimers.push(setTimeout(stopDemo, maxMs + 950));
}

/* ============================================================================
   11. RECORDING, PLAYBACK, MIDI & LOSSLESS WAV EXPORT
   ============================================================================ */
function toggleRecording() {
  audio.init();
  const recBtn = document.getElementById('recBtn');
  if (!state.isRecording) {
    state.isRecording = true;
    state.recStartMs = performance.now();
    state.recEvents = [];
    state.recWavBuffersL = [];
    state.recWavBuffersR = [];
    recBtn.textContent = '■ 停止錄音';
    recBtn.classList.add('recording');
    showToast('開始錄音（同步擷取 MIDI 與無損 WAV）');
  } else {
    state.isRecording = false;
    recBtn.textContent = '● 錄音';
    recBtn.classList.remove('recording');
    const hasEv = state.recEvents.length > 0;
    const hasWav = state.recWavBuffersL.length > 0;
    document.getElementById('playRecBtn').disabled = !hasEv;
    document.getElementById('clearRecBtn').disabled = !(hasEv || hasWav);
    document.getElementById('exportMidBtn').disabled = !hasEv;
    document.getElementById('exportWavBtn').disabled = !hasWav;
    showToast(`錄音完成：共 ${state.recEvents.length} 個音符`);
  }
}

function playbackRecording() {
  if (state.isPlayingBack) {
    state.playbackTimers.forEach(t => clearTimeout(t));
    state.playbackTimers = [];
    state.isPlayingBack = false;
    document.getElementById('playRecBtn').textContent = '▶ 回放';
    return;
  }
  if (!state.recEvents.length) return;
  state.isPlayingBack = true;
  document.getElementById('playRecBtn').textContent = '■ 停止';
  let maxT = 0;
  state.recEvents.forEach(ev => {
    maxT = Math.max(maxT, ev.t);
    state.playbackTimers.push(setTimeout(() => {
      const c = state.courseMap.get(ev.courseId);
      if (c) strikeCourse(c, { velocity: ev.velocity, mallet: ev.mallet, isPlayback: true });
      else playMidiOnBoard(ev.midi, ev.velocity, { mallet: ev.mallet, isPlayback: true });
    }, ev.t));
  });
  state.playbackTimers.push(setTimeout(() => {
    state.isPlayingBack = false;
    document.getElementById('playRecBtn').textContent = '▶ 回放';
  }, maxT + 600));
}

function clearRecording() {
  state.recEvents = [];
  state.recWavBuffersL = [];
  state.recWavBuffersR = [];
  ['playRecBtn', 'clearRecBtn', 'exportMidBtn', 'exportWavBtn'].forEach(id => {
    document.getElementById(id).disabled = true;
  });
  showToast('已清除錄音資料');
}

function encodeVarLen(val) {
  const bytes = [val & 0x7f];
  val >>= 7;
  while (val > 0) { bytes.unshift((val & 0x7f) | 0x80); val >>= 7; }
  return bytes;
}

function exportMidiFile() {
  if (!state.recEvents.length) return;
  const ppq = 480;
  const track = [0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20, 0x00, 0xc0, 15];
  const msgs = [];
  state.recEvents.forEach(ev => {
    const t = Math.round((ev.t / 1000) * 2 * ppq);
    msgs.push({ tick: t, bytes: [0x90, ev.midi, ev.velocity] });
    msgs.push({ tick: t + 240, bytes: [0x80, ev.midi, 0] });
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
  downloadBlob(new Blob([new Uint8Array([...header, ...trkHead, ...track])], { type: 'audio/midi' }), 'WolfDulcimer-v1.5.mid');
}

function exportWavFile() {
  if (!state.recWavBuffersL.length) return;
  const totalLen = state.recWavBuffersL.reduce((a, b) => a + b.length, 0);
  const sr = state.recSampleRate, dataBytes = totalLen * 4;
  const buf = new ArrayBuffer(44 + dataBytes), view = new DataView(buf);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); view.setUint32(4, 36 + dataBytes, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, sr, true); view.setUint32(28, sr * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  ws(36, 'data'); view.setUint32(40, dataBytes, true);
  let off = 44;
  for (let b = 0; b < state.recWavBuffersL.length; b++) {
    const cL = state.recWavBuffersL[b], cR = state.recWavBuffersR[b];
    for (let i = 0; i < cL.length; i++) {
      const sL = Math.max(-1, Math.min(1, cL[i])), sR = Math.max(-1, Math.min(1, cR[i]));
      view.setInt16(off, sL < 0 ? sL * 0x8000 : sL * 0x7fff, true);
      view.setInt16(off + 2, sR < 0 ? sR * 0x8000 : sR * 0x7fff, true);
      off += 4;
    }
  }
  downloadBlob(new Blob([buf], { type: 'audio/wav' }), 'WolfDulcimer-v1.5.wav');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ============================================================================
   12. FLUIDR3 GM LOADER & LOCAL SAMPLES
   ============================================================================ */
function parseNoteNameToMidi(str) {
  const m = str.match(/([A-Ga-g])([#b]?)(-?\d)/);
  if (!m) return null;
  let pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()];
  if (m[2] === '#') pc += 1;
  if (m[2] === 'b') pc -= 1;
  return (parseInt(m[3], 10) + 1) * 12 + pc;
}

async function loadFluidR3GM() {
  if (state.gmLoaded || state.gmLoading) return;
  audio.init();
  state.gmLoading = true;
  const st = document.getElementById('gmStatusText');
  st.textContent = '正在載入 FluidR3 GM 線上揚琴音色...';
  try {
    const res = await fetch('https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/dulcimer-mp3.js');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const match = (await res.text()).match(/MIDI\.Soundfont\.dulcimer\s*=\s*(\{[\s\S]*?\})\s*;?/);
    if (!match) throw new Error('格式解析失敗');
    const obj = JSON.parse(match[1]);
    let cnt = 0;
    for (const [k, uri] of Object.entries(obj)) {
      const m = parseNoteNameToMidi(k);
      if (m === null) continue;
      const bin = atob(uri.split(',')[1]);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      state.gmCache.set(m, await audio.ctx.decodeAudioData(arr.buffer));
      cnt++;
    }
    state.gmLoaded = true;
    st.textContent = `FluidR3 GM 載入完成（共 ${cnt} 音高）`;
    showToast('FluidR3 GM 線上音色載入完成');
  } catch (err) {
    st.textContent = `線上音色載入失敗（${err.message}），已自動使用離線物理共振引擎。`;
  } finally { state.gmLoading = false; }
}

async function handleLocalSampleImport(files) {
  audio.init();
  const bank = state.localSamples[state.inst];
  let added = 0;
  for (const f of files) {
    const m = parseNoteNameToMidi(f.name);
    if (m === null) continue;
    try { bank.set(m, await audio.ctx.decodeAudioData(await f.arrayBuffer())); added++; } catch (_) {}
  }
  updateLocalSampleStatus();
  if (added > 0) { setEngine('local'); showToast(`已匯入 ${added} 個本機實錄取樣`); }
}

function updateLocalSampleStatus() {
  const bank = state.localSamples[state.inst];
  document.getElementById('localSampleStatus').textContent = bank.size === 0
    ? `目前樂器尚未匯入本機取樣`
    : `已載入 ${bank.size} 個取樣：${Array.from(bank.keys()).sort((a, b) => a - b).map(m => midiToName(m)).join(', ')}`;
}

/* ============================================================================
   13. LIVE OSCILLOSCOPE & UI WIRING
   ============================================================================ */
function startScopeLoop() {
  const canvas = document.getElementById('scopeCanvas');
  const ctx2d = canvas.getContext('2d');
  const draw = () => {
    requestAnimationFrame(draw);
    const w = canvas.width, h = canvas.height;
    ctx2d.fillStyle = '#070b0d';
    ctx2d.fillRect(0, 0, w, h);
    ctx2d.strokeStyle = 'rgba(229, 183, 117, 0.16)';
    ctx2d.lineWidth = 1;
    ctx2d.beginPath(); ctx2d.moveTo(0, h / 2); ctx2d.lineTo(w, h / 2); ctx2d.stroke();
    if (!audio.analyser) return;
    const buf = new Uint8Array(audio.analyser.frequencyBinCount);
    audio.analyser.getByteTimeDomainData(buf);
    ctx2d.strokeStyle = '#8fd7c2';
    ctx2d.lineWidth = 1.8;
    ctx2d.beginPath();
    const slice = w / buf.length;
    for (let i = 0; i < buf.length; i++) {
      const y = h / 2 + ((buf[i] - 128) / 128) * (h * 0.44);
      if (i === 0) ctx2d.moveTo(0, y); else ctx2d.lineTo(i * slice, y);
    }
    ctx2d.stroke();
  };
  draw();
}

function switchInstrument(inst) {
  state.inst = inst;
  audio.updateBodyFormants(inst);
  document.querySelectorAll('#instSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.inst === inst));
  document.getElementById('presetBar').style.display = inst === 'yq' ? 'flex' : 'none';
  document.getElementById('lastNoteDisplay').textContent = `已切換 · ${LAYOUT_DATA[inst].name}`;
  renderBoard();
  updateLocalSampleStatus();
}

function setMallet(m) {
  state.mallet = m;
  document.querySelectorAll('#malletGroup button').forEach(b => b.classList.toggle('active', b.dataset.mallet === m));
}

function setEngine(eng) {
  state.engine = eng;
  document.querySelectorAll('#engineSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.engine === eng));
  const lbl = eng === 'synth' ? 'Ultra 物理共振 (離線)' : eng === 'gm' ? 'FluidR3 GM (線上)' : '本機實錄取樣';
  document.getElementById('engineStatusDisplay').textContent = `${lbl} · A4 = ${state.a4}Hz`;
  if (eng === 'gm') loadFluidR3GM();
}

function initUI() {
  document.querySelectorAll('#instSwitcher button').forEach(b => b.addEventListener('click', () => switchInstrument(b.dataset.inst)));
  document.querySelectorAll('#malletGroup button').forEach(b => b.addEventListener('click', () => setMallet(b.dataset.mallet)));
  document.querySelectorAll('#engineSwitcher button').forEach(b => b.addEventListener('click', () => setEngine(b.dataset.engine)));
  document.querySelectorAll('#presetGroup button').forEach(b => b.addEventListener('click', () => applyPreset(b.dataset.preset)));

  document.querySelectorAll('#labelModeGroup button').forEach(b => {
    b.addEventListener('click', () => {
      state.labelMode = b.dataset.label;
      document.querySelectorAll('#labelModeGroup button').forEach(x => x.classList.toggle('active', x === b));
      renderBoard();
    });
  });

  document.querySelectorAll('#damperModeGroup button').forEach(b => {
    b.addEventListener('click', () => {
      state.damperMode = b.dataset.damper;
      document.querySelectorAll('#damperModeGroup button').forEach(x => x.classList.toggle('active', x === b));
      showToast(state.damperMode === 'instant' ? '空白鍵：瞬間止音模式' : '空白鍵：踏板悶音模式（按住悶音、放開延音）');
    });
  });

  document.getElementById('rollToggle').addEventListener('click', (e) => {
    state.rollOn = !state.rollOn;
    e.target.textContent = `輪音：${state.rollOn ? '開' : '關'}`;
    e.target.classList.toggle('jade-active', state.rollOn);
  });
  document.getElementById('rollSpeed').addEventListener('input', (e) => {
    state.rollHz = +e.target.value;
    document.getElementById('rollVal').textContent = `${state.rollHz}/s`;
  });
  document.getElementById('chanshuToggle').addEventListener('click', (e) => {
    state.chanshuOn = !state.chanshuOn;
    e.target.textContent = `顫竹：${state.chanshuOn ? '開' : '關'}`;
    e.target.classList.toggle('vermilion-active', state.chanshuOn);
  });
  document.getElementById('qizhuToggle').addEventListener('click', (e) => {
    state.qizhuOn = !state.qizhuOn;
    e.target.textContent = `齊竹：${state.qizhuOn ? '開' : '關'}`;
    e.target.classList.toggle('gold-active', state.qizhuOn);
  });
  document.getElementById('slideToggle').addEventListener('click', (e) => {
    state.slideMode = !state.slideMode;
    e.target.textContent = `滑音/揉弦：${state.slideMode ? '開' : '關'}`;
    e.target.classList.toggle('jade-active', state.slideMode);
    renderBoard();
    if (state.slideMode) showToast('滑音指套已開啟：按住弦位上下拖曳即可即時彎音 ±2.5 半音');
  });
  document.getElementById('dampBtn').addEventListener('click', () => audio.dampAll());

  document.getElementById('tuneModeBtn').addEventListener('click', (e) => {
    state.tuneMode = !state.tuneMode;
    e.target.textContent = `手動滾珠：${state.tuneMode ? '開' : '關'}`;
    e.target.classList.toggle('gold-active', state.tuneMode);
    document.getElementById('resetTuneBtn').style.display = state.tuneMode ? 'inline-flex' : 'none';
    renderBoard();
  });
  document.getElementById('resetTuneBtn').addEventListener('click', () => applyPreset('orig'));

  document.getElementById('malletVisBtn').addEventListener('click', (e) => {
    state.showMallets = !state.showMallets;
    e.target.textContent = `雙琴竹動畫：${state.showMallets ? '開' : '關'}`;
    e.target.classList.toggle('jade-active', state.showMallets);
    const l = document.getElementById('malletLayer');
    if (l) l.setAttribute('opacity', state.showMallets ? '0.9' : '0');
  });

  document.getElementById('scaleSelect').addEventListener('change', (e) => { state.scale = e.target.value; renderBoard(); });
  document.getElementById('rootSelect').addEventListener('change', (e) => {
    state.rootPc = +e.target.value;
    document.getElementById('keyIndicatorPill').textContent = `1 = ${ROOT_NAMES[state.rootPc]}`;
    renderBoard();
  });

  document.getElementById('velSlider').addEventListener('input', (e) => {
    state.velocity = +e.target.value;
    document.getElementById('velVal').textContent = state.velocity;
  });
  document.getElementById('volSlider').addEventListener('input', (e) => {
    state.volume = +e.target.value / 100;
    document.getElementById('volVal').textContent = `${e.target.value}%`;
    audio.updateVolume();
  });
  document.getElementById('sympSlider').addEventListener('input', (e) => {
    state.sympathetic = +e.target.value / 100;
    document.getElementById('sympVal').textContent = `${e.target.value}%`;
  });
  document.getElementById('reverbSelect').addEventListener('change', (e) => { state.reverb = e.target.value; audio.updateReverb(); });
  document.getElementById('reverbMixSlider').addEventListener('input', (e) => { state.reverbMix = +e.target.value / 100; audio.updateReverb(); });
  document.getElementById('concertPitchSelect').addEventListener('change', (e) => {
    state.a4 = +e.target.value;
    setEngine(state.engine);
  });
  document.getElementById('temperamentSelect')?.addEventListener('change', (e) => {
    state.temperament = e.target.value;
    showToast(`音律已切換：${e.target.options[e.target.selectedIndex].text}`);
  });
  document.getElementById('kbdOctaveSelect').addEventListener('change', (e) => { state.kbdOctave = +e.target.value; });

  document.getElementById('demoBtn').addEventListener('click', playDemo);
  document.getElementById('recBtn').addEventListener('click', toggleRecording);
  document.getElementById('playRecBtn').addEventListener('click', playbackRecording);
  document.getElementById('clearRecBtn').addEventListener('click', clearRecording);
  document.getElementById('exportMidBtn').addEventListener('click', exportMidiFile);
  document.getElementById('exportWavBtn').addEventListener('click', exportWavFile);

  document.getElementById('sampleFileInput').addEventListener('change', (e) => {
    if (e.target.files.length) handleLocalSampleImport(e.target.files);
    e.target.value = '';
  });
  document.getElementById('clearSamplesBtn').addEventListener('click', () => {
    state.localSamples[state.inst].clear();
    updateLocalSampleStatus();
    showToast('已清除本樂器取樣');
  });

  // Drawers managed centrally by studioChrome.js
}

const YQ_PREFS_KEY = 'skywolf-dulcimer-prefs';

function applyDulcimerPrefs() {
  const p = loadPrefs(YQ_PREFS_KEY, {});
  if (p.a4 && [440, 442, 432].includes(Number(p.a4))) {
    state.a4 = Number(p.a4);
    const el = document.getElementById('concertPitchSelect');
    if (el) el.value = String(state.a4);
  }
  if (p.temperament && ['12tet', 'just', 'pythag'].includes(p.temperament)) {
    state.temperament = p.temperament;
    const el = document.getElementById('temperamentSelect');
    if (el) el.value = p.temperament;
  }
  if (typeof p.volume === 'number') {
    state.volume = Math.max(0, Math.min(1, p.volume));
    const el = document.getElementById('volSlider');
    const lbl = document.getElementById('volVal');
    if (el) el.value = String(Math.round(state.volume * 100));
    if (lbl) lbl.textContent = `${Math.round(state.volume * 100)}%`;
  }
  if (typeof p.sympathetic === 'number') {
    state.sympathetic = Math.max(0, Math.min(1, p.sympathetic));
    const el = document.getElementById('sympSlider');
    const lbl = document.getElementById('sympVal');
    if (el) el.value = String(Math.round(state.sympathetic * 100));
    if (lbl) lbl.textContent = `${Math.round(state.sympathetic * 100)}%`;
  }
  if (p.reverb && ['dry', 'room', 'hall'].includes(p.reverb)) {
    state.reverb = p.reverb;
    const el = document.getElementById('reverbSelect');
    if (el) el.value = p.reverb;
  }
  if (p.labelMode && ['note', 'fixed_jp', 'movable_jp', 'none'].includes(p.labelMode)) {
    state.labelMode = p.labelMode;
    document.querySelectorAll('#labelModeGroup button').forEach(b => b.classList.toggle('active', b.dataset.label === p.labelMode));
  }
  if (p.inst && ['yq', 'hd', 'exp'].includes(p.inst)) {
    state.inst = p.inst;
    document.querySelectorAll('#instSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.inst === p.inst));
    document.getElementById('presetBar').style.display = p.inst === 'yq' ? 'flex' : 'none';
  }
}

function wireDulcimerPrefsAndDeck() {
  const persist = () => savePrefs(YQ_PREFS_KEY, {
    a4: state.a4, temperament: state.temperament, volume: state.volume,
    sympathetic: state.sympathetic, reverb: state.reverb, labelMode: state.labelMode, inst: state.inst
  });
  ['concertPitchSelect', 'temperamentSelect', 'reverbSelect', 'volSlider', 'sympSlider'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', persist);
  });
  document.querySelectorAll('#instSwitcher button, #labelModeGroup button').forEach(b => {
    b.addEventListener('click', () => setTimeout(persist, 20));
  });

  // Portrait Mobile Touch Performance Deck
  const dampPad = document.getElementById('yqDeckDamp');
  const rollPad = document.getElementById('yqDeckRoll');
  const csPad = document.getElementById('yqDeckChanshu');
  dampPad?.addEventListener('pointerdown', (e) => {
    e.preventDefault(); dampPad.classList.add('is-held'); audio.dampAll();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => {
    dampPad?.addEventListener(ev, () => dampPad.classList.remove('is-held'));
  });
  const bindHoldFlag = (el, key, syncId) => {
    if (!el) return;
    let prev = false;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); prev = state[key]; state[key] = true; el.classList.add('is-held');
      document.getElementById(syncId)?.classList.add('gold-active');
    });
    const rel = () => {
      if (!el.classList.contains('is-held')) return;
      el.classList.remove('is-held'); state[key] = prev;
      document.getElementById(syncId)?.classList.toggle('gold-active', prev);
    };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, rel));
  };
  bindHoldFlag(rollPad, 'rollOn', 'rollToggle');
  bindHoldFlag(csPad, 'chanshuOn', 'chanshuToggle');

  // P3: Left/Right Bamboo Hand Color Guide
  const hcBtn = document.getElementById('handColorBtn');
  hcBtn?.addEventListener('click', () => {
    state.handColorMode = !state.handColorMode;
    svgEl.classList.toggle('hand-color-mode', state.handColorMode);
    hcBtn.classList.toggle('jade-active', state.handColorMode);
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    hcBtn.textContent = state.handColorMode ? d.handColorOn : d.handColorOff;
  });

  // P3: Shareable Config URL
  document.getElementById('yqShareBtn')?.addEventListener('click', async () => {
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    await copyShareUrl({
      inst: state.inst, preset: state.activePreset, a4: state.a4,
      temp: state.temperament, root: state.rootPc, scale: state.scale,
      lbl: state.labelMode, symp: Math.round(state.sympathetic * 100)
    });
    showToast(d.copiedUrlToast);
  });

  // P3: 1200×680 Conservatory Practice Card PNG
  document.getElementById('yqCardBtn')?.addEventListener('click', () => {
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    const ok = exportPracticeCardPng({
      title: 'WolfDulcimer 402 Studio',
      relic: d.yqPlaqueTitle,
      subtitle: `${LAYOUT_DATA[state.inst].name} · 1 = ${ROOT_NAMES[state.rootPc]}`,
      stats: [
        ['NOTES', state.notesPlayed],
        ['CONCERT A4', `${state.a4} Hz`],
        ['TEMPERAMENT', state.temperament.toUpperCase()],
        ['SYMPATHETIC', `${Math.round(state.sympathetic * 100)}%`],
      ],
      filename: `SkyWolf-Yangqin-${state.inst}.png`,
      accent: '#89dfd6',
    });
    if (ok) showToast(d.cardSavedToast);
  });
}

function applyDulcimerShareHash() {
  const cfg = decodeShareHash();
  if (!cfg) return;
  if (cfg.inst && ['yq', 'hd', 'exp'].includes(cfg.inst)) switchInstrument(cfg.inst);
  if (cfg.preset && YQ_PRESETS[cfg.preset]) applyPreset(cfg.preset);
  if (cfg.a4 && [440, 442, 432].includes(Number(cfg.a4))) {
    state.a4 = Number(cfg.a4);
    const el = document.getElementById('concertPitchSelect'); if (el) el.value = String(state.a4);
  }
  if (cfg.temp && ['12tet', 'just', 'pythag'].includes(cfg.temp)) {
    state.temperament = cfg.temp;
    const el = document.getElementById('temperamentSelect'); if (el) el.value = cfg.temp;
  }
}

function bootDulcimer() {
  initUI();
  applyDulcimerPrefs();
  applyDulcimerShareHash();
  wireDulcimerPrefsAndDeck();
  initStudioChrome({
    kbdHintKey: 'yqKbdHint',
    onLangChange: (_lang, d) => {
      const db = document.getElementById('demoBtn');
      if (db) db.textContent = state.demoPlaying ? d.btnStopDemo : d.btnDemo;
      const hb = document.getElementById('handColorBtn');
      if (hb) hb.textContent = state.handColorMode ? d.handColorOn : d.handColorOff;
      const mt = document.getElementById('midiText');
      if (mt && !document.getElementById('midiBadge')?.classList.contains('connected')) mt.textContent = d.midiIdle;
    }
  });
  renderBoard();
  renderPitchMap();
  startScopeLoop();
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.dampAll(); });
  window.addEventListener('pagehide', () => audio.dampAll());
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootDulcimer);
else bootDulcimer();