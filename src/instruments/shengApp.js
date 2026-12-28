import './studioChrome.css';
import './sheng.css';
import { initStudioChrome, CHROME_I18N, getSavedLang, loadPrefs, savePrefs } from './studioChrome.js';
import { createConcertIR, midiToFreqTemperament } from './acoustics.js';
import { copyShareUrl, decodeShareHash, exportPracticeCardPng, sendMidiOutNote } from './studioShare.js';

/* ============================================================================
   WolfSheng Studio · v1.0 | 天狼虛擬笙工作室
   Zero-dependency Web Audio Free-Reed Synthesis + Phoenix-Wings SVG Stage
   ============================================================================ */

const NOTE_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const NOTE_FLAT  = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const ROOT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const FLAT_KEY_PCS = new Set([5, 10, 3, 8, 1]);

const JIANPU_SHARP = [
  { acc: '', num: '1' }, { acc: '♯', num: '1' }, { acc: '', num: '2' }, { acc: '♯', num: '2' },
  { acc: '', num: '3' }, { acc: '', num: '4' }, { acc: '♯', num: '4' }, { acc: '', num: '5' },
  { acc: '♯', num: '5' }, { acc: '', num: '6' }, { acc: '♯', num: '6' }, { acc: '', num: '7' }
];
const JIANPU_FLAT = [
  { acc: '', num: '1' }, { acc: '♭', num: '2' }, { acc: '', num: '2' }, { acc: '♭', num: '3' },
  { acc: '', num: '3' }, { acc: '', num: '4' }, { acc: '♭', num: '5' }, { acc: '', num: '5' },
  { acc: '♭', num: '6' }, { acc: '', num: '6' }, { acc: '♭', num: '7' }, { acc: '', num: '7' }
];

const SCALES = {
  all: null,
  pent: [0, 2, 4, 7, 9],
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10]
};

const HARMONY_OFFSETS = {
  solo: [],
  p5: [7],
  p4down: [-5],
  oct: [12],
  golden3: [7, 12]
};

function midiToName(midi, preferFlat = false) {
  const arr = preferFlat ? NOTE_FLAT : NOTE_SHARP;
  return `${arr[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

function midiToJianpuParts(midi, rootPc, useFlat = false) {
  const diff = midi - (60 + rootPc);
  const oct = Math.floor(diff / 12);
  const rel = ((diff % 12) + 12) % 12;
  const tbl = useFlat ? JIANPU_FLAT : JIANPU_SHARP;
  return { acc: tbl[rel].acc, num: tbl[rel].num, oct };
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
   1. THREE PLAYABLE SHENG MODELS (SCHEMATIC LAYOUTS / 示意排位)
   ============================================================================ */
const MODELS = {
  round21: {
    name: '傳統 21 簧圓笙（D調 · 示意排位）',
    // Left Wing 10 pipes + Right Wing 11 pipes = 21 pipes (A3..B5)
    // Ergonomically split so 5th/4th/8th chords fall cleanly across hands
    leftWing:  [57, 60, 62, 65, 67, 69, 72, 74, 77, 79],
    rightWing: [59, 61, 64, 66, 68, 71, 73, 76, 78, 81, 83]
  },
  keyed36: {
    name: '現代 36 簧加鍵方笙（G3–F♯6 全半音 · 示意排位）',
    // Exact 36 chromatic semitones G3 (55) to F#6 (90)
    // Left Wing 18 (lower-mid interleaved), Right Wing 18
    leftWing:  Array.from({ length: 18 }, (_, i) => 55 + i * 2),     // 55, 57, ..., 89
    rightWing: Array.from({ length: 18 }, (_, i) => 56 + i * 2)      // 56, 58, ..., 90
  },
  sho17: {
    name: '雅樂風 17 管和音笙（15 鳴管 + 2 義管）',
    // 17-pipe symmetrical arch: 2 mute pipes (null) + 15 sounding pipes
    // Sounding MIDI: 69, 71, 72, 73, 74, 76, 78, 79, 80, 81, 83, 85, 86, 88, 90
    leftWing:  [69, 72, 74, 78, 80, 83, 86, 90, null], // 8 sounding + 1 義管
    rightWing: [null, 88, 85, 81, 79, 76, 73, 71],     // 1 義管 + 7 sounding
    clusters: [
      { id: 'c_kotsu', name: '合竹・宮和', notes: [69, 74, 76, 81, 86], desc: 'A4 D5 E5 A5 D6' },
      { id: 'c_ichi',  name: '壹越・明朗', notes: [74, 76, 78, 81, 86, 88], desc: 'D5 E5 F♯5 A5 D6 E6' },
      { id: 'c_hyo',   name: '平調・清遠', notes: [71, 76, 78, 83, 88], desc: 'B4 E5 F♯5 B5 E6' },
      { id: 'c_sojo',  name: '雙調・流雲', notes: [74, 76, 79, 81, 86], desc: 'D5 E5 G5 A5 D6' },
      { id: 'c_oshiki',name: '黃鐘・金聲', notes: [69, 71, 76, 81, 83, 88], desc: 'A4 B4 E5 A5 B5 E6' },
      { id: 'c_banshi',name: '盤涉・幽古', notes: [71, 74, 78, 81, 83, 90], desc: 'B4 D5 F♯5 A5 B5 F♯6' }
    ]
  }
};

/* ============================================================================
   2. APPLICATION STATE
   ============================================================================ */
const state = {
  model: 'round21',
  airMode: 'auto',      // 'auto' | 'manual'
  breathDir: 'blow',    // 'blow' | 'draw'
  manualBlowing: false,
  latchOn: false,
  harmony: 'solo',      // 'solo' | 'p5' | 'p4down' | 'oct' | 'golden3'
  artic: 'plain',       // 'plain' | 'flutter' | 'vibrato' | 'tongue'
  tongueHz: 8,
  breathPressure: 0.84,
  volume: 0.82,
  reverb: 'room',       // 'room' | 'hall' | 'temple'
  a4: 442,
  temperament: 'auto', // 'auto' (Sho=pythag, others=12tet) | '12tet' | 'just' | 'pythag'
  labelMode: 'note',    // 'note' | 'fixed_jp' | 'movable_jp' | 'none'
  scale: 'all',
  rootPc: 2,            // D
  kbdOctave: 4,
  pipes: [],
  pipeMap: new Map(),
  // Sealed pipes by user (pipeId -> true)
  sealedPipes: new Set(),
  // Active sounding voices (midi -> { voice, primaryPipeId, isHarmony })
  soundingVoices: new Map(),
  // Active tongue interval timers
  tongueTimer: null,
  notesPlayed: 0,
  // Sho cluster active id
  activeClusterId: null,
  // Recording
  isRecording: false,
  recStartMs: 0,
  recEvents: [], // { t, type: 'on'|'off', midi, vel }
  recWavL: [],
  recWavR: [],
  recSampleRate: 44100,
  isPlayingBack: false,
  playbackTimers: [],
  // Demo
  demoPlaying: false,
  demoTimers: []
};

/* ============================================================================
   3. FREE-REED + CYLINDRICAL PIPE WEB AUDIO ENGINE (MAX 24 VOICES, ZERO-POP)
   ============================================================================ */
const audio = {
  ctx: null,
  masterGain: null,
  voiceBus: null,
  dryGain: null,
  reverbConvolver: null,
  reverbGain: null,
  analyser: null,
  recorderNode: null,
  noiseBuffer: null,
  reverbBuffers: {},
  nasalFormant: null,
  warmthShelf: null,
  smoothLP: null,
  reedWaveBlow: null,
  reedWaveDraw: null,
  voices: new Map(), // midi -> voiceObj

  MODEL_FORMANTS: {
    round21: { formantF: 1920, formantQ: 1.9, formantG: 4.0, warmF: 320, warmG: 2.8, lpF: 7200 },  // 傳統竹管溫潤
    keyed36: { formantF: 2740, formantQ: 2.1, formantG: 4.8, warmF: 240, warmG: 3.4, lpF: 9400 },  // 現代擴音金屬亮澤
    sho17:   { formantF: 3120, formantQ: 1.6, formantG: 3.8, warmF: 440, warmG: 1.8, lpF: 10800 }, // 雅樂空靈泛音
  },

  updateModelFormants(model = state.model) {
    if (!this.ctx || !this.nasalFormant) return;
    const p = this.MODEL_FORMANTS[model] || this.MODEL_FORMANTS.round21;
    const now = this.ctx.currentTime;
    this.nasalFormant.frequency.setTargetAtTime(p.formantF, now, 0.05);
    this.nasalFormant.Q.setTargetAtTime(p.formantQ, now, 0.05);
    this.nasalFormant.gain.setTargetAtTime(p.formantG, now, 0.05);
    this.warmthShelf.frequency.setTargetAtTime(p.warmF, now, 0.05);
    this.warmthShelf.gain.setTargetAtTime(p.warmG, now, 0.05);
    this.smoothLP.frequency.setTargetAtTime(p.lpF, now, 0.05);
  },

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    state.recSampleRate = this.ctx.sampleRate;

    const realBlow = new Float32Array(18);
    const imagBlow = new Float32Array(18);
    const magsBlow = [0, 1.0, 0.72, 0.56, 0.42, 0.34, 0.24, 0.17, 0.12, 0.08, 0.055, 0.038, 0.024, 0.016, 0.01, 0.006, 0.004, 0.002];
    for (let i = 1; i < 18; i++) imagBlow[i] = magsBlow[i];
    this.reedWaveBlow = this.ctx.createPeriodicWave(realBlow, imagBlow, { disableNormalization: false });

    const realDraw = new Float32Array(18);
    const imagDraw = new Float32Array(18);
    const magsDraw = [0, 0.94, 0.76, 0.62, 0.48, 0.39, 0.29, 0.21, 0.15, 0.10, 0.07, 0.048, 0.032, 0.02, 0.013, 0.008, 0.005, 0.003];
    for (let i = 1; i < 18; i++) imagDraw[i] = magsDraw[i];
    this.reedWaveDraw = this.ctx.createPeriodicWave(realDraw, imagDraw, { disableNormalization: false });

    this.voiceBus = this.ctx.createGain();
    this.voiceBus.gain.value = 0.78;

    const mp = this.MODEL_FORMANTS[state.model] || this.MODEL_FORMANTS.round21;
    this.nasalFormant = this.ctx.createBiquadFilter();
    this.nasalFormant.type = 'peaking';
    this.nasalFormant.frequency.value = mp.formantF;
    this.nasalFormant.Q.value = mp.formantQ;
    this.nasalFormant.gain.value = mp.formantG;

    this.warmthShelf = this.ctx.createBiquadFilter();
    this.warmthShelf.type = 'lowshelf';
    this.warmthShelf.frequency.value = mp.warmF;
    this.warmthShelf.gain.value = mp.warmG;

    this.smoothLP = this.ctx.createBiquadFilter();
    this.smoothLP.type = 'lowpass';
    this.smoothLP.frequency.value = mp.lpF;

    this.voiceBus.connect(this.nasalFormant);
    this.nasalFormant.connect(this.warmthShelf);
    this.warmthShelf.connect(this.smoothLP);

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.88;
    this.reverbConvolver = this.ctx.createConvolver();
    this.reverbGain = this.ctx.createGain();

    this.reverbBuffers.room = createConcertIR(this.ctx, 'room');
    this.reverbBuffers.hall = createConcertIR(this.ctx, 'hall');
    this.reverbBuffers.temple = createConcertIR(this.ctx, 'temple');
    this.updateReverb();

    this.smoothLP.connect(this.dryGain);
    this.smoothLP.connect(this.reverbConvolver);
    this.reverbConvolver.connect(this.reverbGain);

    // Gentle polyphonic compressor (prevents clipping on big chords)
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 20;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.005;
    comp.release.value = 0.18;

    this.dryGain.connect(comp);
    this.reverbGain.connect(comp);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = state.volume;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.8;

    comp.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // Lossless stereo WAV capture tap
    this.recorderNode = this.ctx.createScriptProcessor(2048, 2, 2);
    this.recorderNode.onaudioprocess = (e) => {
      if (!state.isRecording) return;
      state.recWavL.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      state.recWavR.push(new Float32Array(e.inputBuffer.getChannelData(1)));
    };
    this.masterGain.connect(this.recorderNode);
    const silent = this.ctx.createGain();
    silent.gain.value = 0;
    this.recorderNode.connect(silent);
    silent.connect(this.ctx.destination);

    // Shared breath noise buffer (2s loopable pink-ish noise)
    const len = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.18) * 1.4;
    }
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
        lp = lp * 0.5 + (Math.random() * 2 - 1) * env * 0.5;
        d[i] = lp;
      }
    }
    return buf;
  },

  updateReverb() {
    if (!this.ctx) return;
    this.reverbConvolver.buffer = this.reverbBuffers[state.reverb] || this.reverbBuffers.room;
    const wet = state.reverb === 'room' ? 0.24 : state.reverb === 'hall' ? 0.44 : 0.62;
    this.reverbGain.gain.setTargetAtTime(wet, this.ctx.currentTime, 0.04);
  },

  updateVolume() {
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(state.volume, this.ctx.currentTime, 0.02);
  },

  startVoice(midi, pan = 0, velNorm = null) {
    this.init();
    if (this.voices.has(midi)) return;
    // Enforce 24-voice polyphony cap
    if (this.voices.size >= 24) {
      const oldest = this.voices.keys().next().value;
      this.stopVoice(oldest);
    }

    const now = this.ctx.currentTime;
    const effTemp = state.temperament === 'auto'
      ? (state.model === 'sho17' ? 'pythag' : '12tet')
      : state.temperament;
    const freq = midiToFreqTemperament(midi, state.a4, effTemp, state.rootPc);
    const pressure = velNorm !== null ? velNorm : state.breathPressure;
    const isDraw = state.breathDir === 'draw';
    const isSho = state.model === 'sho17';
    const isKeyed = state.model === 'keyed36';

    // Frequency-dependent free-reed inertia: big bass reeds speak slower (~55-72ms), treble fast (~16-28ms)
    const regNorm = Math.max(0, Math.min(1, (84 - midi) / 36));
    const attackSec = isSho
      ? (0.085 + regNorm * 0.055) // Serene Gagaku swell!
      : (0.016 + regNorm * 0.048);

    // Subtle pressure-dependent reed pitch drift (real copper free reeds flex flat/sharp with air!)
    const pressureDrift = (pressure - 0.72) * (isDraw ? -9 : 7);

    const osc = this.ctx.createOscillator();
    osc.setPeriodicWave(isDraw ? this.reedWaveDraw : this.reedWaveBlow);
    osc.frequency.setValueAtTime(freq, now);
    const startDetune = isDraw ? (regNorm > 0.5 ? -8 : 6) : (regNorm > 0.5 ? -6 : 5);
    osc.detune.setValueAtTime(startDetune + pressureDrift, now);
    osc.detune.exponentialRampToValueAtTime(Math.abs(pressureDrift) < 0.05 ? 0.05 : pressureDrift, now + attackSec * 1.45);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * (isSho ? 3 : 2), now);
    osc2.detune.setValueAtTime(isSho ? 0.8 : 1.5, now);
    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = isSho ? 0.11 : isKeyed ? 0.16 : (isDraw ? 0.14 : 0.10);

    const pipeFilter = this.ctx.createBiquadFilter();
    pipeFilter.type = 'lowpass';
    const brightMult = isSho ? 8.2 : isKeyed ? 7.8 : (isDraw ? 7.0 : 6.0);
    pipeFilter.frequency.setValueAtTime(Math.min(11500, freq * brightMult * (0.58 + pressure * 0.55)), now);
    pipeFilter.Q.value = isKeyed ? 1.45 : 1.1;

    const envGain = this.ctx.createGain();
    const targetAmp = (isSho ? 0.155 : 0.18) * (0.24 + 0.76 * pressure);
    envGain.gain.setValueAtTime(0.0001, now);
    envGain.gain.linearRampToValueAtTime(targetAmp, now + attackSec);

    const modGain = this.ctx.createGain();
    modGain.gain.value = 1.0;

    const panner = this.ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.75, Math.min(0.75, pan));

    osc.connect(pipeFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(pipeFilter);
    pipeFilter.connect(envGain);
    envGain.connect(modGain);
    modGain.connect(panner);
    panner.connect(this.voiceBus);

    // Reed startup chiff + open-hole gentle breath hiss
    const chiffSrc = this.ctx.createBufferSource();
    chiffSrc.buffer = this.noiseBuffer;
    chiffSrc.loop = true;
    const chiffBP = this.ctx.createBiquadFilter();
    chiffBP.type = 'bandpass';
    chiffBP.frequency.value = Math.min(5200, Math.max(1150, freq * (isSho ? 4.2 : 3.2)));
    chiffBP.Q.value = isSho ? 3.2 : 2.3;
    const chiffGain = this.ctx.createGain();
    chiffGain.gain.setValueAtTime(0.0001, now);
    chiffGain.gain.linearRampToValueAtTime(targetAmp * (isSho ? 0.18 : isDraw ? 0.36 : 0.28), now + attackSec * 0.45);
    chiffGain.gain.exponentialRampToValueAtTime(targetAmp * (isDraw ? 0.068 : 0.044), now + attackSec + 0.06);
    chiffSrc.connect(chiffBP);
    chiffBP.connect(chiffGain);
    chiffGain.connect(modGain);

    const lfo = this.ctx.createOscillator();
    const lfoGainAmp = this.ctx.createGain();
    const lfoGainPitch = this.ctx.createGain();
    lfo.frequency.value = state.artic === 'flutter' ? 21 : 5.5;
    lfoGainAmp.gain.value = state.artic === 'flutter' ? 0.28 : state.artic === 'vibrato' ? 0.16 : 0;
    lfoGainPitch.gain.value = state.artic === 'vibrato' ? 11 : state.artic === 'flutter' ? 4 : 0;

    lfo.connect(lfoGainAmp);
    lfoGainAmp.connect(modGain.gain);
    lfo.connect(lfoGainPitch);
    lfoGainPitch.connect(osc.detune);

    osc.start(now);
    osc2.start(now);
    chiffSrc.start(now);
    lfo.start(now);
    state.notesPlayed++;
    sendMidiOutNote(window.__swShMidi, midi, Math.round(pressure * 115), true, 0);

    this.voices.set(midi, {
      osc, osc2, chiffSrc, lfo, envGain, modGain, lfoGainAmp, lfoGainPitch, pipeFilter, freq, brightMult
    });
  },

  stopVoice(midi) {
    const v = this.voices.get(midi);
    if (!v || !this.ctx) return;
    this.voices.delete(midi);
    const now = this.ctx.currentTime;
    const rel = state.model === 'sho17' ? 0.21 : 0.052;
    try {
      v.envGain.gain.cancelScheduledValues(now);
      v.envGain.gain.setValueAtTime(Math.max(v.envGain.gain.value, 0.0001), now);
      v.envGain.gain.exponentialRampToValueAtTime(0.0001, now + rel);
      const stopAt = now + rel + 0.025;
      v.osc.stop(stopAt);
      v.osc2.stop(stopAt);
      v.chiffSrc.stop(stopAt);
      v.lfo.stop(stopAt);
    } catch (_) {}
  },

  stopAll() {
    Array.from(this.voices.keys()).forEach(m => this.stopVoice(m));
  },

  updateLiveArticulation() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.voices.forEach(v => {
      v.lfo.frequency.setTargetAtTime(state.artic === 'flutter' ? 21 : 5.5, now, 0.02);
      v.lfoGainAmp.gain.setTargetAtTime(state.artic === 'flutter' ? 0.28 : state.artic === 'vibrato' ? 0.16 : 0, now, 0.02);
      v.lfoGainPitch.gain.setTargetAtTime(state.artic === 'vibrato' ? 11 : state.artic === 'flutter' ? 4 : 0, now, 0.02);
    });
  },

  updateLivePressure() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const targetAmp = (state.model === 'sho17' ? 0.155 : 0.18) * (0.24 + 0.76 * state.breathPressure);
    const isDraw = state.breathDir === 'draw';
    const drift = (state.breathPressure - 0.72) * (isDraw ? -9 : 7);
    this.voices.forEach(v => {
      v.envGain.gain.setTargetAtTime(targetAmp, now, 0.03);
      v.pipeFilter.frequency.setTargetAtTime(Math.min(11500, v.freq * (v.brightMult || 6.2) * (0.58 + state.breathPressure * 0.55)), now, 0.04);
      v.osc.detune.setTargetAtTime(drift, now, 0.05);
    });
  },

  triggerTonguePulse() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.voices.forEach(v => {
      v.modGain.gain.cancelScheduledValues(now);
      v.modGain.gain.setValueAtTime(0.18, now);
      v.modGain.gain.linearRampToValueAtTime(1.0, now + 0.022);
    });
  }
};

/* ============================================================================
   4. PHOENIX-WINGS SVG SHENG RENDERER ("鳳凰展翅")
   ============================================================================ */
const svgEl = document.getElementById('shengSvg');
const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvg(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

// Keyboard hint lookup
const KEY_MAP = {
  KeyZ: 0, KeyS: 1, KeyX: 2, KeyD: 3, KeyC: 4, KeyV: 5, KeyG: 6, KeyB: 7, KeyH: 8, KeyN: 9, KeyJ: 10, KeyM: 11,
  KeyQ: 12, Digit2: 13, KeyW: 14, Digit3: 15, KeyE: 16, KeyR: 17, Digit5: 18, KeyT: 19, Digit6: 20, KeyY: 21, Digit7: 22, KeyU: 23,
  KeyI: 24, Digit9: 25, KeyO: 26, Digit0: 27, KeyP: 28
};
const KEY_LABELS = {
  0: 'Z', 1: 'S', 2: 'X', 3: 'D', 4: 'C', 5: 'V', 6: 'G', 7: 'B', 8: 'H', 9: 'N', 10: 'J', 11: 'M',
  12: 'Q', 13: '2', 14: 'W', 15: '3', 16: 'E', 17: 'R', 18: '5', 19: 'T', 20: '6', 21: 'Y', 22: '7', 23: 'U',
  24: 'I', 25: '9', 26: 'O', 27: '0', 28: 'P'
};

function getKeyHintForMidi(midi) {
  const rel = midi - (state.kbdOctave + 1) * 12;
  return KEY_LABELS[rel] || '';
}

function buildPipesLayout(modelKey) {
  const pipes = [];
  const baseY = 432; // Top rim of 笙斗 (windchest)

  if (modelKey === 'round21') {
    const m = MODELS.round21;
    // Left Wing (10 pipes) rising gracefully toward center-left
    m.leftWing.forEach((midi, i) => {
      const x = 152 + i * 38;
      const h = 155 + ((86 - midi) / 30) * 215; // Taller for lower notes
      pipes.push({ id: `r21_L_${i}`, midi, hand: 'L', x, w: 28, topY: baseY - h, baseY, holeY: baseY - 46 - (i % 2) * 14, mute: false });
    });
    // Right Wing (11 pipes) mirrored
    m.rightWing.forEach((midi, i) => {
      const x = 620 + i * 38;
      const h = 155 + ((86 - midi) / 30) * 215;
      pipes.push({ id: `r21_R_${i}`, midi, hand: 'R', x, w: 28, topY: baseY - h, baseY, holeY: baseY - 46 - (i % 2) * 14, mute: false });
    });
  } else if (modelKey === 'keyed36') {
    const m = MODELS.keyed36;
    // Left Wing 18 pipes (2 ergonomic tiered key rows)
    m.leftWing.forEach((midi, i) => {
      const x = 92 + i * 25.5;
      const h = 140 + ((92 - midi) / 38) * 235;
      const row = i % 2;
      pipes.push({ id: `k36_L_${i}`, midi, hand: 'L', x, w: 21, topY: baseY - h, baseY, holeY: baseY - 34 - row * 38, mute: false, isKeyed: true });
    });
    // Right Wing 18 pipes
    m.rightWing.forEach((midi, i) => {
      const x = 634 + i * 25.5;
      const h = 140 + ((92 - midi) / 38) * 235;
      const row = i % 2;
      pipes.push({ id: `k36_R_${i}`, midi, hand: 'R', x, w: 21, topY: baseY - h, baseY, holeY: baseY - 34 - row * 38, mute: false, isKeyed: true });
    });
  } else {
    // 雅樂風 17 管和音笙 (15 sounding + 2 mute 義管)
    const m = MODELS.sho17;
    const all17 = [...m.leftWing, ...m.rightWing];
    all17.forEach((midi, i) => {
      const isLeft = i < 9;
      const x = isLeft ? 160 + i * 44 : 620 + (i - 9) * 44;
      const h = midi === null ? 210 : 155 + ((92 - midi) / 26) * 210;
      pipes.push({
        id: `sho_${i}`, midi, hand: isLeft ? 'L' : 'R',
        x, w: 32, topY: baseY - h, baseY,
        holeY: baseY - 48 - (i % 2) * 16,
        mute: midi === null
      });
    });
  }
  return pipes;
}

function renderSheng() {
  svgEl.innerHTML = '';
  state.pipes = buildPipesLayout(state.model);
  state.pipeMap.clear();
  state.pipes.forEach(p => state.pipeMap.set(p.id, p));

  const defs = createSvg('defs');
  defs.innerHTML = `
    <linearGradient id="bambooPipe" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6e4e26"/>
      <stop offset="22%" stop-color="#cda664"/>
      <stop offset="38%" stop-color="#fae0a8"/>
      <stop offset="68%" stop-color="#ba8d4e"/>
      <stop offset="100%" stop-color="#583c1c"/>
    </linearGradient>
    <linearGradient id="mutePipeGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#2e241c"/>
      <stop offset="40%" stop-color="#624f3c"/>
      <stop offset="100%" stop-color="#221913"/>
    </linearGradient>
    <linearGradient id="airShimmer" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="rgba(255, 232, 178, 0.96)"/>
      <stop offset="55%" stop-color="rgba(137, 223, 214, 0.62)"/>
      <stop offset="100%" stop-color="rgba(255, 240, 198, 0.06)"/>
    </linearGradient>
    <linearGradient id="windchestBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#194d48"/>
      <stop offset="26%" stop-color="#0d2a2d"/>
      <stop offset="66%" stop-color="#1b140f"/>
      <stop offset="100%" stop-color="#090706"/>
    </linearGradient>
    <radialGradient id="breathAura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(137, 223, 214, 0.56)"/>
      <stop offset="55%" stop-color="rgba(226, 192, 130, 0.18)"/>
      <stop offset="100%" stop-color="rgba(137, 223, 214, 0)"/>
    </radialGradient>
    <linearGradient id="goldBand" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#7c5925"/>
      <stop offset="26%" stop-color="#fff0c8"/>
      <stop offset="54%" stop-color="#d8a856"/>
      <stop offset="80%" stop-color="#f7deb0"/>
      <stop offset="100%" stop-color="#6c4b1e"/>
    </linearGradient>
    <linearGradient id="lacquerGloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(255,248,224,0.18)"/>
      <stop offset="45%" stop-color="rgba(137,223,214,0.04)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
    </linearGradient>
    <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3.5" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  `;
  svgEl.appendChild(defs);

  // Ceremonial Serif Wing Labels
  const mkWingText = (x, text) => {
    const t = createSvg('text', {
      x, y: 26, 'text-anchor': 'middle', fill: 'rgba(247,222,176,0.78)',
      'font-family': 'var(--font-display)', 'font-size': '14', 'font-weight': '600', 'letter-spacing': '2.4'
    });
    t.textContent = text;
    svgEl.appendChild(t);
  };
  mkWingText(310, '左翼 · LEFT WING');
  mkWingText(850, '右翼 · RIGHT WING');
  const centerTag = createSvg('text', {
    x: 580, y: 24, 'text-anchor': 'middle', fill: 'rgba(137,223,214,0.68)',
    'font-family': 'var(--font-display)', 'font-size': '13', 'letter-spacing': '2.6'
  });
  centerTag.textContent = 'II · 翡翠鳳鳴';
  svgEl.appendChild(centerTag);

  // 1. Render Pipes (笙苗)
  const pipesLayer = createSvg('g', { id: 'pipesLayer' });
  const scaleArr = SCALES[state.scale];
  const useFlat = FLAT_KEY_PCS.has(state.rootPc);

  state.pipes.forEach(p => {
    const isMute = p.mute;
    const pc = isMute ? -1 : ((p.midi % 12) + 12) % 12;
    const relPc = isMute ? -1 : ((pc - state.rootPc) % 12 + 12) % 12;
    const inScale = isMute || !scaleArr || scaleArr.includes(relPc);
    const isTonic = !isMute && scaleArr && relPc === 0;

    const g = createSvg('g', {
      class: `pipe-group${isMute ? ' mute-pipe' : ''}${!inScale ? ' scale-dim' : ''}`,
      'data-id': p.id,
      'data-midi': isMute ? '' : p.midi
    });

    const pipeH = p.baseY - p.topY;
    // Main cylindrical bamboo/brass pipe body
    g.appendChild(createSvg('rect', {
      x: p.x - p.w / 2, y: p.topY, width: p.w, height: pipeH + 14, rx: p.w / 2.6,
      fill: isMute ? 'url(#mutePipeGrad)' : 'url(#bambooPipe)',
      stroke: isTonic ? '#fff0c8' : 'rgba(247,222,176,0.38)',
      'stroke-width': isTonic ? '1.6' : '0.85'
    }));
    // Specular bamboo crown collar (銅箍)
    if (!isMute) {
      g.appendChild(createSvg('rect', {
        x: p.x - p.w / 2 - 0.8, y: p.topY + 4, width: p.w + 1.6, height: 4.5, rx: 1.5,
        fill: 'url(#goldBand)', opacity: '0.85', 'pointer-events': 'none'
      }));
    }

    // Subtle bamboo node rings (竹節)
    if (pipeH > 90) {
      [0.34, 0.66].forEach(frac => {
        const ny = p.topY + pipeH * frac;
        g.appendChild(createSvg('line', {
          x1: p.x - p.w / 2 + 1, y1: ny, x2: p.x + p.w / 2 - 1, y2: ny,
          stroke: 'rgba(58, 36, 14, 0.45)', 'stroke-width': '1.6', 'pointer-events': 'none'
        }));
      });
    }

    // Acoustic tuning window (出音窗) near top
    if (!isMute) {
      g.appendChild(createSvg('rect', {
        x: p.x - p.w * 0.24, y: p.topY + 14, width: p.w * 0.48, height: 14, rx: 3,
        fill: '#0e0906', stroke: '#b99049', 'stroke-width': '0.9'
      }));
    }

    // Golden air column shimmer inside pipe (lights up when sounding)
    g.appendChild(createSvg('rect', {
      class: 'pipe-air-col',
      x: p.x - p.w * 0.28, y: p.topY + 28, width: p.w * 0.56, height: Math.max(20, pipeH - 34), rx: 4,
      fill: 'url(#airShimmer)'
    }));

    // Glowing brass free-reed indicator inside windchest base
    if (!isMute) {
      g.appendChild(createSvg('rect', {
        class: 'reed-glow',
        x: p.x - p.w * 0.26, y: p.baseY + 8, width: p.w * 0.52, height: 12, rx: 3,
        fill: '#fbe2ab'
      }));
    }

    // Interactive Finger Hole (按音孔) or Key Plate
    if (!isMute) {
      const r = p.isKeyed ? 9.5 : 11.5;
      g.appendChild(createSvg('circle', {
        class: 'hole-plate',
        cx: p.x, cy: p.holeY, r,
        fill: isTonic ? '#4a3519' : '#162022',
        stroke: isTonic ? '#fbe2ab' : '#cfa96e',
        'stroke-width': isTonic ? '1.8' : '1.2'
      }));
      g.appendChild(createSvg('circle', {
        class: 'hole-ring',
        cx: p.x, cy: p.holeY, r: r + 3,
        fill: 'none', stroke: '#fbe2ab', 'stroke-width': '2.2'
      }));

      // Note / Jianpu label above pipe top
      if (state.labelMode === 'note') {
        const txt = createSvg('text', {
          x: p.x, y: p.topY - 6, 'text-anchor': 'middle',
          fill: isTonic ? '#fff4d4' : '#edf3f1',
          'font-size': p.isKeyed ? '9.5' : '11', 'font-weight': '700', 'font-family': 'var(--font-mono)',
          'pointer-events': 'none'
        });
        txt.textContent = midiToName(p.midi, useFlat);
        g.appendChild(txt);
      } else if (state.labelMode === 'fixed_jp' || state.labelMode === 'movable_jp') {
        const jpRoot = state.labelMode === 'fixed_jp' ? 0 : state.rootPc;
        const jpFlat = state.labelMode === 'fixed_jp' ? false : useFlat;
        const parts = midiToJianpuParts(p.midi, jpRoot, jpFlat);
        const col = isTonic ? '#fff4d4' : '#edf3f1';
        const txt = createSvg('text', {
          x: p.x, y: p.topY - 7, 'text-anchor': 'middle', fill: col,
          'font-size': p.isKeyed ? '10.5' : '12', 'font-weight': '800', 'font-family': 'var(--font-mono)',
          'pointer-events': 'none'
        });
        txt.textContent = parts.acc + parts.num;
        g.appendChild(txt);

        // Crisp SVG octave dots
        const dotX = parts.acc ? p.x + 3 : p.x;
        if (parts.oct > 0) {
          for (let d = 0; d < Math.min(parts.oct, 2); d++) {
            g.appendChild(createSvg('circle', { cx: dotX, cy: p.topY - 18.5 - d * 3.2, r: 1.4, fill: col, 'pointer-events': 'none' }));
          }
        } else if (parts.oct < 0) {
          for (let d = 0; d < Math.min(-parts.oct, 2); d++) {
            g.appendChild(createSvg('circle', { cx: dotX, cy: p.topY - 3 + d * 3.2, r: 1.4, fill: col, 'pointer-events': 'none' }));
          }
        }
      }

      // Keyboard shortcut hint inside finger hole
      const kHint = getKeyHintForMidi(p.midi);
      if (kHint) {
        const kt = createSvg('text', {
          x: p.x, y: p.holeY + 3.5, 'text-anchor': 'middle',
          fill: 'rgba(251, 226, 171, 0.85)', 'font-size': '9', 'font-weight': '700',
          'font-family': 'var(--font-mono)', 'pointer-events': 'none'
        });
        kt.textContent = kHint;
        g.appendChild(kt);
      }
    } else {
      // Decorative 義管 label
      const mt = createSvg('text', {
        x: p.x, y: p.topY - 6, 'text-anchor': 'middle', fill: '#7f7264',
        'font-size': '10', 'font-weight': '700', 'pointer-events': 'none'
      });
      mt.textContent = '義管';
      g.appendChild(mt);
    }

    pipesLayer.appendChild(g);
  });
  svgEl.appendChild(pipesLayer);

  // 2. Sculpted Brass Hoop (笙箍) embracing the bamboo bundle
  svgEl.appendChild(createSvg('rect', {
    x: 78, y: 318, width: 1004, height: 10, rx: 5,
    fill: 'url(#goldBand)', opacity: '0.88', 'pointer-events': 'none'
  }));

  // 3. Sculpted Dark-Lacquer & Burnished-Gold 笙斗 (Windchest)
  const wcGroup = createSvg('g', { id: 'windchestLayer', 'pointer-events': 'none' });
  // Mouthpiece (吹嘴) extending to the left
  wcGroup.appendChild(createSvg('path', {
    d: 'M 140 468 L 42 486 Q 32 488 32 498 Q 32 508 42 510 L 145 524 Z',
    fill: 'url(#windchestBody)', stroke: '#e5b869', 'stroke-width': '1.8'
  }));
  wcGroup.appendChild(createSvg('rect', {
    x: 34, y: 486, width: 14, height: 24, rx: 4, fill: 'url(#goldBand)'
  }));

  // Main Windchest Bowl with Gloss Highlight & Gilt Phoenix Cloud Scrolls
  wcGroup.appendChild(createSvg('path', {
    d: 'M 95 432 L 1065 432 Q 1055 554 920 562 L 240 562 Q 105 554 95 432 Z',
    fill: 'url(#windchestBody)', stroke: '#e2c082', 'stroke-width': '2.2'
  }));
  wcGroup.appendChild(createSvg('path', {
    d: 'M 110 436 L 1050 436 Q 1044 486 910 492 L 250 492 Q 116 486 110 436 Z',
    fill: 'url(#lacquerGloss)'
  }));
  // Symmetrical Gilt Phoenix Cloud Scrolls (祥雲鳳紋)
  [
    'M 176 498 C 206 468, 258 468, 290 492 C 322 516, 368 504, 388 486 C 362 478, 336 488, 326 498',
    'M 984 498 C 954 468, 902 468, 870 492 C 838 516, 792 504, 772 486 C 798 478, 824 488, 834 498',
    'M 218 524 Q 290 544 378 518',
    'M 942 524 Q 870 544 782 518',
  ].forEach((d, idx) => wcGroup.appendChild(createSvg('path', {
    d, fill: 'none',
    stroke: idx < 2 ? 'rgba(247,222,176,0.34)' : 'rgba(137,223,214,0.28)',
    'stroke-width': idx < 2 ? '1.3' : '0.9', 'stroke-linecap': 'round'
  })));
  // Swaying Jade Pendant & Crimson Silk Tassel on Mouthpiece Neck
  const tassel = createSvg('g', { class: 'tassel-sway' });
  tassel.appendChild(createSvg('line', { x1: 96, y1: 518, x2: 96, y2: 534, stroke: '#b5382a', 'stroke-width': '1.6' }));
  tassel.appendChild(createSvg('circle', { cx: 96, cy: 539, r: 5.2, fill: '#225f5a', stroke: '#89dfd6', 'stroke-width': '1.2' }));
  tassel.appendChild(createSvg('circle', { cx: 96, cy: 539, r: 1.8, fill: '#081b21' }));
  tassel.appendChild(createSvg('path', { d: 'M 94 544 L 91 564 M 96 544 L 96 568 M 98 544 L 101 564', stroke: '#d85c4e', 'stroke-width': '1.3', 'stroke-linecap': 'round' }));
  wcGroup.appendChild(tassel);

  // Rim gold inlay
  wcGroup.appendChild(createSvg('rect', {
    x: 92, y: 428, width: 976, height: 8, rx: 4, fill: 'url(#goldBand)'
  }));
  // Dark-Lacquer & Jade Center Medallion
  wcGroup.appendChild(createSvg('rect', {
    x: 410, y: 468, width: 340, height: 64, rx: 14,
    fill: 'rgba(10, 20, 26, 0.86)', stroke: 'rgba(226, 192, 130, 0.42)', 'stroke-width': '1.3'
  }));
  wcGroup.appendChild(createSvg('rect', {
    x: 416, y: 474, width: 328, height: 52, rx: 10,
    fill: 'none', stroke: 'rgba(137, 223, 214, 0.18)', 'stroke-width': '0.8'
  }));

  // Breath Direction Badge inside Windchest
  const dirText = createSvg('text', {
    id: 'svgBreathDir', x: 580, y: 492, 'text-anchor': 'middle',
    fill: '#f7deb0', 'font-family': 'var(--font-display)', 'font-size': '14', 'font-weight': '600', 'letter-spacing': '2.2'
  });
  dirText.textContent = state.breathDir === 'blow' ? '呼氣 · BLOW' : '吸氣 · DRAW';
  wcGroup.appendChild(dirText);

  // Live Airflow Meter Bar inside Windchest
  wcGroup.appendChild(createSvg('rect', {
    x: 446, y: 506, width: 268, height: 8, rx: 4,
    fill: '#060d11', stroke: 'rgba(226,192,130,0.3)', 'stroke-width': '0.9'
  }));
  wcGroup.appendChild(createSvg('rect', {
    id: 'svgAirflowBar', x: 448, y: 507.5, width: 0, height: 5, rx: 2.5,
    fill: '#89dfd6'
  }));

  svgEl.appendChild(wcGroup);

  // Constellation starlines (Sho Aitake resonance) + rising airflow mist layer
  svgEl.appendChild(createSvg('g', { id: 'shengStarLayer', 'pointer-events': 'none' }));
  svgEl.appendChild(createSvg('g', { id: 'shengAirFx', 'pointer-events': 'none' }));

  renderShoClusters();
  syncAllSoundingVoices();
}

function renderShoStarlines() {
  const star = document.getElementById('shengStarLayer');
  if (!star) return;
  star.innerHTML = '';
  if (state.model !== 'sho17' || !shouldAirFlow()) return;
  const active = Array.from(state.sealedPipes)
    .map(pid => state.pipeMap.get(pid))
    .filter(p => p && !p.mute)
    .sort((a, b) => a.x - b.x);
  if (active.length < 2) return;
  for (let i = 0; i < active.length - 1; i++) {
    const a = active[i], b = active[i + 1];
    const midX = (a.x + b.x) / 2;
    const midY = Math.min(a.topY, b.topY) - 28 - Math.min(54, Math.abs(b.x - a.x) * 0.15);
    const dPath = `M ${a.x} ${a.topY + 18} Q ${midX} ${midY} ${b.x} ${b.topY + 18}`;
    star.appendChild(createSvg('path', {
      d: dPath, fill: 'none', stroke: 'rgba(137, 223, 214, 0.55)', 'stroke-width': '4.5', class: 'star-arc-glow'
    }));
    star.appendChild(createSvg('path', {
      d: dPath, fill: 'none', stroke: 'rgba(220, 255, 251, 0.92)', 'stroke-width': '1.6',
      'stroke-dasharray': '6 5', class: 'star-arc'
    }));
  }
  active.forEach(p => {
    star.appendChild(createSvg('circle', {
      cx: p.x, cy: p.topY + 18, r: 8, fill: 'none', stroke: 'rgba(137, 223, 214, 0.45)', 'stroke-width': '1'
    }));
    star.appendChild(createSvg('circle', {
      cx: p.x, cy: p.topY + 18, r: 4, fill: '#e8fffc', opacity: '0.95', filter: 'url(#softGlow)'
    }));
  });
}

function renderShoClusters() {
  const bar = document.getElementById('shoClusterBar');
  if (state.model !== 'sho17') {
    bar.classList.remove('visible');
    bar.innerHTML = '';
    renderShoStarlines();
    return;
  }
  bar.classList.add('visible');
  bar.innerHTML = '';
  MODELS.sho17.clusters.forEach(cl => {
    const btn = document.createElement('button');
    btn.className = `cluster-pad${state.activeClusterId === cl.id ? ' active' : ''}`;
    btn.innerHTML = `<strong>${cl.name}</strong><span>${cl.desc}</span>`;
    btn.addEventListener('click', () => {
      if (state.activeClusterId === cl.id) {
        state.activeClusterId = null;
        releaseAllPipes();
      } else {
        releaseAllPipes();
        state.activeClusterId = cl.id;
        state.latchOn = true;
        document.getElementById('latchToggle').textContent = '按孔鎖定：開';
        document.getElementById('latchToggle').classList.add('jade-active');
        cl.notes.forEach(m => {
          const p = state.pipes.find(x => x.midi === m);
          if (p) state.sealedPipes.add(p.id);
        });
        syncAllSoundingVoices();
      }
      renderShoClusters();
    });
    bar.appendChild(btn);
  });
  renderShoStarlines();
}

/* ============================================================================
   5. SOUNDING STATE SYNCHRONIZATION (AUTO / MANUAL BREATH + HARMONY + TONGUE)
   ============================================================================ */
function shouldAirFlow() {
  if (state.airMode === 'auto') return state.sealedPipes.size > 0;
  return state.manualBlowing && state.sealedPipes.size > 0;
}

function syncAllSoundingVoices() {
  const flowing = shouldAirFlow();
  const desired = new Map(); // midi -> { pan, isHarmony }

  if (flowing) {
    const harmOffsets = HARMONY_OFFSETS[state.harmony] || [];
    state.sealedPipes.forEach(pid => {
      const p = state.pipeMap.get(pid);
      if (!p || p.mute) return;
      const pan = ((p.x - 580) / 500) * 0.65;
      desired.set(p.midi, { pan, isHarmony: false });
      harmOffsets.forEach(off => {
        const hm = p.midi + off;
        if (!desired.has(hm)) desired.set(hm, { pan: -pan * 0.4, isHarmony: true });
      });
    });
  }

  // Stop voices no longer desired
  Array.from(audio.voices.keys()).forEach(m => {
    if (!desired.has(m)) {
      audio.stopVoice(m);
      if (state.isRecording) state.recEvents.push({ t: performance.now() - state.recStartMs, type: 'off', midi: m, vel: 0 });
    }
  });

  // Start newly desired voices
  desired.forEach((info, m) => {
    if (!audio.voices.has(m)) {
      audio.startVoice(m, info.pan);
      if (state.isRecording) {
        state.recEvents.push({
          t: performance.now() - state.recStartMs, type: 'on', midi: m,
          vel: Math.round(state.breathPressure * 127)
        });
      }
    }
  });

  // Update SVG Pipe visual classes
  const useFlat = FLAT_KEY_PCS.has(state.rootPc);
  const activeNames = [];
  state.pipes.forEach(p => {
    const el = svgEl.querySelector(`.pipe-group[data-id="${p.id}"]`);
    if (!el || p.mute) return;
    const isSealed = state.sealedPipes.has(p.id);
    const info = desired.get(p.midi);
    el.classList.toggle('sealed', isSealed);
    el.classList.toggle('sounding', Boolean(info && !info.isHarmony));
    el.classList.toggle('harmony-sounding', Boolean(info && info.isHarmony));
    if (info && !info.isHarmony) activeNames.push(midiToName(p.midi, useFlat));
  });
  if (desired.size > 0) {
    window.__swPulseStage?.(Math.min(1, 0.35 + state.breathPressure * 0.52), state.breathDir === 'blow' ? 'gold' : 'jade');
  }
  renderShoStarlines();

  // Update readout
  const readout = document.getElementById('lastNoteDisplay');
  if (activeNames.length > 0) {
    readout.textContent = `發聲中：${activeNames.slice(0, 6).join(' · ')}${activeNames.length > 6 ? ' ...' : ''}`;
  } else if (state.sealedPipes.size > 0 && state.airMode === 'manual') {
    readout.textContent = `已封閉 ${state.sealedPipes.size} 孔 · 按住 Space 或吹氣鈕送氣`;
  } else {
    readout.textContent = `待命 · ${MODELS[state.model].name.split('（')[0]}`;
  }

  // Manage 吐音 (Tonguing) pulse timer
  if (state.artic === 'tongue' && desired.size > 0) {
    if (!state.tongueTimer) {
      state.tongueTimer = setInterval(() => audio.triggerTonguePulse(), 1000 / state.tongueHz);
    }
  } else if (state.tongueTimer) {
    clearInterval(state.tongueTimer);
    state.tongueTimer = null;
  }
}

function releaseAllPipes() {
  state.sealedPipes.clear();
  state.activeClusterId = null;
  activePointers.clear();
  syncAllSoundingVoices();
  renderShoClusters();
}

/* ============================================================================
   6. POINTER, MULTI-TOUCH & GLISSANDO (歷音) INTERACTION
   ============================================================================ */
const activePointers = new Map(); // pointerId -> pipeId

function getPipeFromPoint(clientX, clientY) {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;
  const g = el.closest('.pipe-group');
  if (!g) return null;
  const p = state.pipeMap.get(g.getAttribute('data-id'));
  return p && !p.mute ? p : null;
}

svgEl.addEventListener('pointerdown', (e) => {
  const pipe = getPipeFromPoint(e.clientX, e.clientY);
  if (!pipe) return;
  e.preventDefault();
  svgEl.setPointerCapture(e.pointerId);

  if (state.latchOn) {
    if (state.sealedPipes.has(pipe.id)) state.sealedPipes.delete(pipe.id);
    else state.sealedPipes.add(pipe.id);
    syncAllSoundingVoices();
    return;
  }

  activePointers.set(e.pointerId, pipe.id);
  state.sealedPipes.add(pipe.id);
  syncAllSoundingVoices();
});

svgEl.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId) || state.latchOn) return;
  const pipe = getPipeFromPoint(e.clientX, e.clientY);
  const prevId = activePointers.get(e.pointerId);
  if (pipe && pipe.id !== prevId) {
    state.sealedPipes.delete(prevId);
    activePointers.set(e.pointerId, pipe.id);
    state.sealedPipes.add(pipe.id);
    syncAllSoundingVoices();
  }
});

const onPtrUp = (e) => {
  const prevId = activePointers.get(e.pointerId);
  if (prevId) {
    activePointers.delete(e.pointerId);
    if (!state.latchOn) {
      state.sealedPipes.delete(prevId);
      syncAllSoundingVoices();
    }
  }
};
svgEl.addEventListener('pointerup', onPtrUp);
svgEl.addEventListener('pointercancel', onPtrUp);

/* ============================================================================
   7. KEYBOARD & WEB MIDI INPUT (SUPPORTS CC2/CC1 BREATH CONTROL)
   ============================================================================ */
const heldKeyPipes = new Map(); // code -> pipeId

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (state.airMode === 'manual' && !state.manualBlowing) {
      state.manualBlowing = true;
      document.getElementById('breathPadBtn').classList.add('blowing');
      syncAllSoundingVoices();
    }
    return;
  }
  if (e.repeat || heldKeyPipes.has(e.code)) return;
  if (KEY_MAP[e.code] !== undefined) {
    const midi = (state.kbdOctave + 1) * 12 + KEY_MAP[e.code];
    const pipe = state.pipes.find(p => !p.mute && p.midi === midi);
    if (pipe) {
      heldKeyPipes.set(e.code, pipe.id);
      if (state.latchOn) {
        if (state.sealedPipes.has(pipe.id)) state.sealedPipes.delete(pipe.id);
        else state.sealedPipes.add(pipe.id);
      } else {
        state.sealedPipes.add(pipe.id);
      }
      syncAllSoundingVoices();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    if (state.airMode === 'manual') {
      state.manualBlowing = false;
      document.getElementById('breathPadBtn').classList.remove('blowing');
      syncAllSoundingVoices();
    }
    return;
  }
  const pid = heldKeyPipes.get(e.code);
  if (pid) {
    heldKeyPipes.delete(e.code);
    if (!state.latchOn) {
      state.sealedPipes.delete(pid);
      syncAllSoundingVoices();
    }
  }
});

// Web MIDI API
if (navigator.requestMIDIAccess) {
  navigator.requestMIDIAccess().then(midiAccess => {
    window.__swShMidi = midiAccess;
    const bind = () => {
      let cnt = 0;
      midiAccess.inputs.forEach(inp => {
        cnt++;
        inp.onmidimessage = (msg) => {
          const [st, d1, d2] = msg.data;
          const cmd = st & 0xf0;
          if (cmd === 0x90 && d2 > 0) {
            state.notesPlayed++;
            const p = state.pipes.find(x => !x.mute && x.midi === d1);
            if (p) { state.sealedPipes.add(p.id); syncAllSoundingVoices(); }
            else audio.startVoice(d1, 0, d2 / 127);
            sendMidiOutNote(window.__swShMidi, d1, d2, true, 0);
          } else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) {
            const p = state.pipes.find(x => !x.mute && x.midi === d1);
            if (p) { state.sealedPipes.delete(p.id); syncAllSoundingVoices(); }
            else audio.stopVoice(d1);
            sendMidiOutNote(window.__swShMidi, d1, 0, false, 0);
          } else if (cmd === 0xb0 && (d1 === 2 || d1 === 1)) {
            state.breathPressure = Math.max(0.2, d2 / 127);
            document.getElementById('breathSlider').value = Math.round(state.breathPressure * 100);
            document.getElementById('breathVal').textContent = `${Math.round(state.breathPressure * 100)}%`;
            audio.updateLivePressure();
          } else if (cmd === 0xb0 && d1 === 64) {
            // CC64 Sustain pedal doubles as breath pedal in manual mode!
            if (state.airMode === 'manual') {
              state.manualBlowing = d2 >= 64;
              syncAllSoundingVoices();
            }
          }
        };
      });
      const badge = document.getElementById('midiBadge');
      const txt = document.getElementById('midiText');
      badge.classList.toggle('connected', cnt > 0);
      const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
      txt.textContent = cnt > 0 ? `MIDI (${cnt})` : d.midiIdle;
    };
    bind();
    midiAccess.onstatechange = bind;
  }).catch(() => {});
}

/* ============================================================================
   8. THREE BUILT-IN DEMO PERFORMANCES (示範曲)
   ============================================================================ */
const DEMOS = {
  boreale_intro: {
    model: 'sho17', harmony: 'solo', artic: 'plain', bpm: 58,
    events: [
      [0, 4.2, 69], [0, 4.2, 74], [0, 4.2, 81],
      [2.2, 2.0, 76], [4.2, 4.2, 71], [4.2, 4.2, 78], [4.2, 4.2, 83],
      [6.2, 2.2, 74], [8.4, 4.8, 69], [8.4, 4.8, 74], [8.4, 4.8, 76], [8.4, 4.8, 81], [8.4, 4.8, 86]
    ]
  },
  phoenix: {
    model: 'round21', harmony: 'golden3', artic: 'plain', bpm: 96,
    // [startBeat, durBeats, midi]
    events: [
      // Sweeping 歷音 glissando up
      [0, 0.2, 62], [0.15, 0.2, 64], [0.3, 0.2, 66], [0.45, 0.2, 69], [0.6, 0.25, 71],
      [0.8, 2.2, 74], [3.2, 1.4, 71], [4.8, 1.6, 69],
      [6.6, 1.0, 66], [7.8, 1.0, 69], [9.0, 2.5, 74]
    ]
  },
  jin: {
    model: 'round21', harmony: 'p5', artic: 'flutter', bpm: 126,
    events: [
      [0, 0.6, 69], [0.7, 0.6, 71], [1.4, 1.2, 74],
      [2.8, 0.5, 76], [3.4, 0.5, 74], [4.0, 0.8, 71], [5.0, 1.2, 69],
      [6.4, 0.5, 66], [7.0, 0.5, 69], [7.6, 0.5, 71], [8.2, 2.2, 74]
    ]
  },
  temple: {
    model: 'sho17', harmony: 'solo', artic: 'vibrato', bpm: 64,
    events: [
      [0, 3.8, 69], [0, 3.8, 74], [0, 3.8, 76], [0, 3.8, 81],
      [4.0, 3.8, 71], [4.0, 3.8, 76], [4.0, 3.8, 78], [4.0, 3.8, 83],
      [8.0, 4.2, 74], [8.0, 4.2, 76], [8.0, 4.2, 79], [8.0, 4.2, 81], [8.0, 4.2, 86]
    ]
  }
};

function stopDemo() {
  state.demoTimers.forEach(t => clearTimeout(t));
  state.demoTimers = [];
  state.demoPlaying = false;
  releaseAllPipes();
  const btn = document.getElementById('demoBtn');
  btn.textContent = (CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant']).btnDemo;
  btn.classList.remove('crimson-active');
  btn.classList.add('gold-active');
}

function playDemo() {
  if (state.demoPlaying) { stopDemo(); return; }
  const demo = DEMOS[document.getElementById('demoSelect').value];
  if (!demo) return;
  if (state.model !== demo.model) switchModel(demo.model);
  setAirMode('auto');
  state.harmony = demo.harmony;
  document.getElementById('harmonySelect').value = demo.harmony;
  setArtic(demo.artic);

  state.demoPlaying = true;
  const btn = document.getElementById('demoBtn');
  btn.textContent = '■ 停止示範';
  btn.classList.remove('gold-active');
  btn.classList.add('crimson-active');

  const beatMs = 60000 / demo.bpm;
  let maxMs = 0;
  demo.events.forEach(([startB, durB, midi]) => {
    const sMs = startB * beatMs;
    const eMs = (startB + durB) * beatMs;
    maxMs = Math.max(maxMs, eMs);
    state.demoTimers.push(setTimeout(() => {
      const p = state.pipes.find(x => !x.mute && x.midi === midi);
      if (p) { state.sealedPipes.add(p.id); syncAllSoundingVoices(); }
    }, sMs));
    state.demoTimers.push(setTimeout(() => {
      const p = state.pipes.find(x => !x.mute && x.midi === midi);
      if (p) { state.sealedPipes.delete(p.id); syncAllSoundingVoices(); }
    }, eMs));
  });
  state.demoTimers.push(setTimeout(stopDemo, maxMs + 450));
}

/* ============================================================================
   9. STUDIO RECORDING, PLAYBACK, MIDI (GM 20 REED ORGAN) & WAV EXPORT
   ============================================================================ */
function toggleRecording() {
  audio.init();
  const btn = document.getElementById('recBtn');
  if (!state.isRecording) {
    state.isRecording = true;
    state.recStartMs = performance.now();
    state.recEvents = [];
    state.recWavL = [];
    state.recWavR = [];
    btn.textContent = '■ 停止錄音';
    btn.classList.add('recording');
    showToast('開始錄音（同步擷取 MIDI 與無損 WAV）');
  } else {
    state.isRecording = false;
    btn.textContent = '● 錄音';
    btn.classList.remove('recording');
    const hasEv = state.recEvents.length > 0;
    const hasWav = state.recWavL.length > 0;
    document.getElementById('playRecBtn').disabled = !hasEv;
    document.getElementById('clearRecBtn').disabled = !(hasEv || hasWav);
    document.getElementById('exportMidBtn').disabled = !hasEv;
    document.getElementById('exportWavBtn').disabled = !hasWav;
    showToast(`錄音完成：共記錄 ${state.recEvents.length} 筆事件`);
  }
}

function playbackRecording() {
  if (state.isPlayingBack) {
    state.playbackTimers.forEach(t => clearTimeout(t));
    state.playbackTimers = [];
    state.isPlayingBack = false;
    releaseAllPipes();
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
      const p = state.pipes.find(x => !x.mute && x.midi === ev.midi);
      if (ev.type === 'on') {
        if (p) state.sealedPipes.add(p.id);
        syncAllSoundingVoices();
      } else {
        if (p) state.sealedPipes.delete(p.id);
        syncAllSoundingVoices();
      }
    }, ev.t));
  });
  state.playbackTimers.push(setTimeout(() => {
    state.isPlayingBack = false;
    releaseAllPipes();
    document.getElementById('playRecBtn').textContent = '▶ 回放';
  }, maxT + 500));
}

function encodeVarLen(val) {
  const b = [val & 0x7f];
  val >>= 7;
  while (val > 0) { b.unshift((val & 0x7f) | 0x80); val >>= 7; }
  return b;
}

function exportMidiFile() {
  if (!state.recEvents.length) return;
  const ppq = 480;
  // Tempo 120BPM + GM Program 20 (Reed Organ — closest standard GM voice for Sheng)
  const track = [0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20, 0x00, 0xc0, 20];
  let prevTick = 0;
  state.recEvents.forEach(ev => {
    const tick = Math.round((ev.t / 1000) * 2 * ppq);
    const delta = Math.max(0, tick - prevTick);
    prevTick = tick;
    const status = ev.type === 'on' ? 0x90 : 0x80;
    track.push(...encodeVarLen(delta), status, ev.midi, ev.vel);
  });
  track.push(0x00, 0xff, 0x2f, 0x00);
  const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (ppq >> 8) & 0xff, ppq & 0xff];
  const l = track.length;
  const trkHead = [0x4d, 0x54, 0x72, 0x6b, (l >>> 24) & 0xff, (l >>> 16) & 0xff, (l >>> 8) & 0xff, l & 0xff];
  downloadBlob(new Blob([new Uint8Array([...header, ...trkHead, ...track])], { type: 'audio/midi' }), 'WolfSheng-v1.0.mid');
}

function exportWavFile() {
  if (!state.recWavL.length) return;
  const totalLen = state.recWavL.reduce((a, b) => a + b.length, 0);
  const sr = state.recSampleRate, dataBytes = totalLen * 4;
  const buf = new ArrayBuffer(44 + dataBytes), view = new DataView(buf);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); view.setUint32(4, 36 + dataBytes, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, sr, true); view.setUint32(28, sr * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  ws(36, 'data'); view.setUint32(40, dataBytes, true);
  let off = 44;
  for (let b = 0; b < state.recWavL.length; b++) {
    const cL = state.recWavL[b], cR = state.recWavR[b];
    for (let i = 0; i < cL.length; i++) {
      const sL = Math.max(-1, Math.min(1, cL[i])), sR = Math.max(-1, Math.min(1, cR[i]));
      view.setInt16(off, sL < 0 ? sL * 0x8000 : sL * 0x7fff, true);
      view.setInt16(off + 2, sR < 0 ? sR * 0x8000 : sR * 0x7fff, true);
      off += 4;
    }
  }
  downloadBlob(new Blob([buf], { type: 'audio/wav' }), 'WolfSheng-v1.0.wav');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ============================================================================
   10. LIVE OSCILLOSCOPE & WINDCHEST AIRFLOW METER
   ============================================================================ */
function startMonitorLoop() {
  const canvas = document.getElementById('scopeCanvas');
  const ctx2d = canvas.getContext('2d');
  const draw = () => {
    requestAnimationFrame(draw);
    const w = canvas.width, h = canvas.height;
    ctx2d.fillStyle = '#070b0c';
    ctx2d.fillRect(0, 0, w, h);
    ctx2d.strokeStyle = 'rgba(229, 184, 105, 0.16)';
    ctx2d.lineWidth = 1;
    ctx2d.beginPath(); ctx2d.moveTo(0, h / 2); ctx2d.lineTo(w, h / 2); ctx2d.stroke();

    const airBar = document.getElementById('svgAirflowBar');
    if (!audio.analyser) return;
    const buf = new Uint8Array(audio.analyser.frequencyBinCount);
    audio.analyser.getByteTimeDomainData(buf);

    let peak = 0;
    ctx2d.strokeStyle = '#72d6b5';
    ctx2d.lineWidth = 1.8;
    ctx2d.beginPath();
    const slice = w / buf.length;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      if (Math.abs(v) > peak) peak = Math.abs(v);
      const y = h / 2 + v * (h * 0.44);
      if (i === 0) ctx2d.moveTo(0, y); else ctx2d.lineTo(i * slice, y);
    }
    ctx2d.stroke();

    if (airBar) {
      const barW = Math.min(264, Math.round(peak * 380));
      airBar.setAttribute('width', barW);
      airBar.setAttribute('fill', state.breathDir === 'blow' ? '#72d6b5' : '#fbe2ab');
    }

    // Gentle rising airflow mist particles from sounding pipe mouths
    const airFx = document.getElementById('shengAirFx');
    if (airFx && peak > 0.04 && state.sealedPipes.size > 0 && Math.random() < Math.min(0.45, peak * 1.4)) {
      if (airFx.childElementCount < 22) {
        const activeArr = Array.from(state.sealedPipes).map(id => state.pipeMap.get(id)).filter(p => p && !p.mute);
        if (activeArr.length) {
          const p = activeArr[Math.floor(Math.random() * activeArr.length)];
          const isBlow = state.breathDir === 'blow';
          const mote = createSvg('circle', {
            cx: (p.x + (Math.random() - 0.5) * 10).toFixed(1),
            cy: (p.topY + 14).toFixed(1),
            r: (1.6 + Math.random() * 2.2).toFixed(1),
            fill: isBlow ? 'rgba(137, 223, 214, 0.72)' : 'rgba(245, 216, 158, 0.72)',
            'pointer-events': 'none'
          });
          mote.style.transition = 'transform 0.9s ease-out, opacity 0.9s ease-out';
          airFx.appendChild(mote);
          requestAnimationFrame(() => {
            mote.style.transform = `translate(${((Math.random() - 0.5) * 14).toFixed(1)}px, ${isBlow ? -44 : -22}px) scale(1.8)`;
            mote.style.opacity = '0';
          });
          setTimeout(() => mote.remove(), 930);
        }
      }
    }
  };
  draw();
}

/* ============================================================================
   11. UI WIRING
   ============================================================================ */
function switchModel(mKey) {
  state.model = mKey;
  audio.updateModelFormants(mKey);
  releaseAllPipes();
  document.querySelectorAll('#modelSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.model === mKey));
  renderSheng();
}

function setAirMode(mode) {
  state.airMode = mode;
  document.querySelectorAll('#airModeGroup button').forEach(b => b.classList.toggle('active', b.dataset.air === mode));
  document.getElementById('breathPadBtn').style.display = mode === 'manual' ? 'inline-flex' : 'none';
  if (mode === 'manual') showToast('已進入擬真運氣模式：先點按音孔封閉，再按住空白鍵或吹氣鈕送氣');
  syncAllSoundingVoices();
}

function setArtic(a) {
  state.artic = a;
  document.querySelectorAll('#articGroup button').forEach(b => b.classList.toggle('active', b.dataset.artic === a));
  const isTongue = a === 'tongue';
  document.getElementById('tongueSpeed').style.display = isTongue ? 'inline-block' : 'none';
  document.getElementById('tongueVal').style.display = isTongue ? 'inline-block' : 'none';
  audio.updateLiveArticulation();
  syncAllSoundingVoices();
}

function updateEngineSubtitle() {
  const dir = state.breathDir === 'blow' ? '呼氣 BLOW' : '吸氣 DRAW';
  document.getElementById('engineStatusDisplay').textContent = `自由簧物理合成 · ${dir} · A4 = ${state.a4}Hz`;
}

function initUI() {
  document.querySelectorAll('#modelSwitcher button').forEach(b => b.addEventListener('click', () => switchModel(b.dataset.model)));
  document.querySelectorAll('#airModeGroup button').forEach(b => b.addEventListener('click', () => setAirMode(b.dataset.air)));
  document.querySelectorAll('#articGroup button').forEach(b => b.addEventListener('click', () => setArtic(b.dataset.artic)));

  document.querySelectorAll('#breathDirGroup button').forEach(b => {
    b.addEventListener('click', () => {
      state.breathDir = b.dataset.dir;
      document.querySelectorAll('#breathDirGroup button').forEach(x => x.classList.toggle('active', x === b));
      const svgTxt = document.getElementById('svgBreathDir');
      if (svgTxt) svgTxt.textContent = state.breathDir === 'blow' ? '呼氣 · BLOW' : '吸氣 · DRAW';
      updateEngineSubtitle();
    });
  });

  // Big Breath Pad (Mouse & Touch)
  const pad = document.getElementById('breathPadBtn');
  const startPad = (e) => { e.preventDefault(); state.manualBlowing = true; pad.classList.add('blowing'); syncAllSoundingVoices(); };
  const stopPad = () => { state.manualBlowing = false; pad.classList.remove('blowing'); syncAllSoundingVoices(); };
  pad.addEventListener('pointerdown', startPad);
  pad.addEventListener('pointerup', stopPad);
  pad.addEventListener('pointerleave', stopPad);
  pad.addEventListener('pointercancel', stopPad);

  document.getElementById('latchToggle').addEventListener('click', (e) => {
    state.latchOn = !state.latchOn;
    e.target.textContent = `按孔鎖定：${state.latchOn ? '開' : '關'}`;
    e.target.classList.toggle('jade-active', state.latchOn);
  });
  document.getElementById('releaseAllBtn').addEventListener('click', releaseAllPipes);

  document.getElementById('harmonySelect').addEventListener('change', (e) => {
    state.harmony = e.target.value;
    syncAllSoundingVoices();
  });

  document.getElementById('tongueSpeed').addEventListener('input', (e) => {
    state.tongueHz = +e.target.value;
    document.getElementById('tongueVal').textContent = `${state.tongueHz}/s`;
    if (state.tongueTimer) {
      clearInterval(state.tongueTimer);
      state.tongueTimer = setInterval(() => audio.triggerTonguePulse(), 1000 / state.tongueHz);
    }
  });

  document.querySelectorAll('#labelModeGroup button').forEach(b => {
    b.addEventListener('click', () => {
      state.labelMode = b.dataset.label;
      document.querySelectorAll('#labelModeGroup button').forEach(x => x.classList.toggle('active', x === b));
      renderSheng();
    });
  });

  document.getElementById('scaleSelect').addEventListener('change', (e) => { state.scale = e.target.value; renderSheng(); });
  document.getElementById('rootSelect').addEventListener('change', (e) => {
    state.rootPc = +e.target.value;
    document.getElementById('keyBadge').textContent = `1 = ${ROOT_NAMES[state.rootPc]}`;
    renderSheng();
  });

  document.getElementById('breathSlider').addEventListener('input', (e) => {
    state.breathPressure = +e.target.value / 100;
    document.getElementById('breathVal').textContent = `${e.target.value}%`;
    audio.updateLivePressure();
  });
  document.getElementById('volSlider').addEventListener('input', (e) => {
    state.volume = +e.target.value / 100;
    document.getElementById('volVal').textContent = `${e.target.value}%`;
    audio.updateVolume();
  });
  document.getElementById('reverbSelect').addEventListener('change', (e) => { state.reverb = e.target.value; audio.updateReverb(); });
  document.getElementById('pitchRefSelect').addEventListener('change', (e) => { state.a4 = +e.target.value; updateEngineSubtitle(); });
  document.getElementById('temperamentSelect')?.addEventListener('change', (e) => {
    state.temperament = e.target.value;
    showToast(`音律已切換：${e.target.options[e.target.selectedIndex].text}`);
  });
  document.getElementById('kbdOctaveSelect').addEventListener('change', (e) => { state.kbdOctave = +e.target.value; renderSheng(); });

  document.getElementById('demoBtn').addEventListener('click', playDemo);
  document.getElementById('recBtn').addEventListener('click', toggleRecording);
  document.getElementById('playRecBtn').addEventListener('click', playbackRecording);
  document.getElementById('clearRecBtn').addEventListener('click', () => {
    state.recEvents = []; state.recWavL = []; state.recWavR = [];
    ['playRecBtn', 'clearRecBtn', 'exportMidBtn', 'exportWavBtn'].forEach(id => document.getElementById(id).disabled = true);
    showToast('已清除錄音資料');
  });
  document.getElementById('exportMidBtn').addEventListener('click', exportMidiFile);
  document.getElementById('exportWavBtn').addEventListener('click', exportWavFile);

  // Info & Settings drawers managed centrally by studioChrome.js
}

const SH_PREFS_KEY = 'skywolf-sheng-prefs';

function applyShengPrefs() {
  const p = loadPrefs(SH_PREFS_KEY, {});
  if (p.a4 && [440, 442].includes(Number(p.a4))) {
    state.a4 = Number(p.a4);
    const el = document.getElementById('pitchRefSelect');
    if (el) el.value = String(state.a4);
  }
  if (p.temperament && ['auto', '12tet', 'just', 'pythag'].includes(p.temperament)) {
    state.temperament = p.temperament;
    const el = document.getElementById('temperamentSelect');
    if (el) el.value = p.temperament;
  }
  if (p.reverb && ['room', 'hall', 'temple'].includes(p.reverb)) {
    state.reverb = p.reverb;
    const el = document.getElementById('reverbSelect');
    if (el) el.value = p.reverb;
  }
  if (typeof p.volume === 'number') {
    state.volume = Math.max(0, Math.min(1, p.volume));
    const el = document.getElementById('volSlider');
    const lbl = document.getElementById('volVal');
    if (el) el.value = String(Math.round(state.volume * 100));
    if (lbl) lbl.textContent = `${Math.round(state.volume * 100)}%`;
  }
  if (typeof p.breathPressure === 'number') {
    state.breathPressure = Math.max(0.15, Math.min(1, p.breathPressure));
    const el = document.getElementById('breathSlider');
    const lbl = document.getElementById('breathVal');
    if (el) el.value = String(Math.round(state.breathPressure * 100));
    if (lbl) lbl.textContent = `${Math.round(state.breathPressure * 100)}%`;
  }
  if (p.model && ['round21', 'keyed36', 'sho17'].includes(p.model)) {
    state.model = p.model;
    document.querySelectorAll('#modelSwitcher button').forEach(b => b.classList.toggle('active', b.dataset.model === p.model));
  }
  if (p.labelMode && ['note', 'fixed_jp', 'movable_jp', 'none'].includes(p.labelMode)) {
    state.labelMode = p.labelMode;
    document.querySelectorAll('#labelModeGroup button').forEach(b => b.classList.toggle('active', b.dataset.label === p.labelMode));
  }
}

function wireShengPrefsAndDeck() {
  const persist = () => savePrefs(SH_PREFS_KEY, {
    a4: state.a4, temperament: state.temperament, reverb: state.reverb,
    volume: state.volume, breathPressure: state.breathPressure, model: state.model, labelMode: state.labelMode
  });
  ['pitchRefSelect', 'temperamentSelect', 'reverbSelect', 'volSlider', 'breathSlider'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', persist);
  });
  document.querySelectorAll('#modelSwitcher button, #labelModeGroup button').forEach(b => {
    b.addEventListener('click', () => setTimeout(persist, 20));
  });

  // Portrait Mobile Breath Deck
  const blowPad = document.getElementById('shDeckBlow');
  const flipBtn = document.getElementById('shDeckFlip');
  const latchDeck = document.getElementById('shDeckLatch');
  if (blowPad) {
    blowPad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (state.airMode !== 'manual') setAirMode('manual');
      state.manualBlowing = true;
      blowPad.classList.add('is-held');
      syncAllSoundingVoices();
    });
    const rel = () => {
      state.manualBlowing = false;
      blowPad.classList.remove('is-held');
      syncAllSoundingVoices();
    };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => blowPad.addEventListener(ev, rel));
  }
  flipBtn?.addEventListener('click', () => {
    const nextDir = state.breathDir === 'blow' ? 'draw' : 'blow';
    document.querySelector(`#breathDirGroup button[data-dir="${nextDir}"]`)?.click();
  });
  latchDeck?.addEventListener('click', () => {
    document.getElementById('latchToggle')?.click();
    latchDeck.classList.toggle('is-held', state.latchOn);
  });

  // P3: Shareable Config URL
  document.getElementById('shShareBtn')?.addEventListener('click', async () => {
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    await copyShareUrl({
      model: state.model, a4: state.a4, temp: state.temperament,
      rev: state.reverb, harm: state.harmony, lbl: state.labelMode,
    });
    showToast(d.copiedUrlToast);
  });

  // P3: 1200×680 Practice Card PNG
  document.getElementById('shCardBtn')?.addEventListener('click', () => {
    const d = CHROME_I18N[getSavedLang()] || CHROME_I18N['zh-Hant'];
    const modelName = state.model === 'sho17' ? d.shMod17 : state.model === 'keyed36' ? d.shMod36 : d.shMod21;
    const ok = exportPracticeCardPng({
      title: 'WolfSheng Studio',
      relic: d.shPlaqueTitle,
      subtitle: `${modelName} · 1 = ${ROOT_NAMES[state.rootPc]}`,
      stats: [
        ['PIPES SOUNDED', state.notesPlayed],
        ['CONCERT A4', `${state.a4} Hz`],
        ['TEMPERAMENT', state.temperament.toUpperCase()],
        ['REVERB', state.reverb.toUpperCase()],
      ],
      filename: `SkyWolf-Sheng-${state.model}.png`,
      accent: '#89dfd6',
    });
    if (ok) showToast(d.cardSavedToast);
  });
}

function applyShengShareHash() {
  const cfg = decodeShareHash();
  if (!cfg) return;
  if (cfg.model && ['round21', 'keyed36', 'sho17'].includes(cfg.model)) switchModel(cfg.model);
  if (cfg.a4 && [440, 442].includes(Number(cfg.a4))) {
    state.a4 = Number(cfg.a4);
    const el = document.getElementById('pitchRefSelect'); if (el) el.value = String(state.a4);
  }
  if (cfg.temp && ['auto', '12tet', 'just', 'pythag'].includes(cfg.temp)) {
    state.temperament = cfg.temp;
    const el = document.getElementById('temperamentSelect'); if (el) el.value = cfg.temp;
  }
  if (cfg.rev && ['room', 'hall', 'temple'].includes(cfg.rev)) {
    state.reverb = cfg.rev;
    const el = document.getElementById('reverbSelect'); if (el) el.value = cfg.rev;
  }
}

function bootSheng() {
  initUI();
  applyShengPrefs();
  applyShengShareHash();
  wireShengPrefsAndDeck();
  initStudioChrome({
    kbdHintKey: 'shKbdHint',
    onLangChange: (_lang, d) => {
      const db = document.getElementById('demoBtn');
      if (db) db.textContent = state.demoPlaying ? d.btnStopDemo : d.btnDemo;
      const lb = document.getElementById('latchToggle');
      if (lb) lb.textContent = state.latchOn ? d.shLatchOn : d.shLatchOff;
      const mt = document.getElementById('midiText');
      if (mt && !document.getElementById('midiBadge')?.classList.contains('connected')) mt.textContent = d.midiIdle;
    }
  });
  renderSheng();
  startMonitorLoop();
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAllPipes(); });
  window.addEventListener('pagehide', () => releaseAllPipes());
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootSheng);
else bootSheng();