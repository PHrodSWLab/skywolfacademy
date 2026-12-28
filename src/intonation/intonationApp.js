import '../styles/intonation.css';
import { INTONATION_I18N, SUPPORTED_LANGS } from './intonationI18n.js';

(function () {
  'use strict';

  const LS_PREFS = 'misol_speculum_prefs_v1';
  const LS_LANG = 'skywolf-lang';

  /* ========== 1. 樂理、24調等音異名拼字與雙音核心常數 ========== */
  const TONIC_LABELS_MAJOR = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const TONIC_LABELS_MINOR = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];

  const SPELLING_MAJOR = [
    ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'E♯', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
  ];

  const SPELLING_MINOR = [
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['B♯', 'C♯', 'D', 'D♯', 'E', 'E♯', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
    ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'C♭'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'E♯', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'E♯', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
    ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
  ];

  const DEGREE_MAJOR = ['1̂', '♭2̂', '2̂', '♭3̂', '3̂', '4̂', '♯4̂', '5̂', '♭6̂', '6̂', '♭7̂', '7̂'];
  const DEGREE_MINOR = ['1̂', '♭2̂', '2̂', '3̂', '♮3̂', '4̂', '♯4̂', '5̂', '6̂', '♮6̂', '♭7̂', '7̂'];

  const JI_RATIOS_PQ = [
    [1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3],
    [45, 32], [3, 2], [8, 5], [5, 3], [16, 9], [15, 8],
  ];

  const DOUBLE_STOP_INTERVALS = [
    { id: 'none', label: '1:1', semi: 0, p: 1, q: 1 },
    { id: 'm3', label: '+m3', semi: 3, p: 6, q: 5 },
    { id: 'M3', label: '+M3', semi: 4, p: 5, q: 4 },
    { id: 'P4', label: '+P4', semi: 5, p: 4, q: 3 },
    { id: 'P5', label: '+P5', semi: 7, p: 3, q: 2 },
    { id: 'm6', label: '+m6', semi: 8, p: 8, q: 5 },
    { id: 'M6', label: '+M6', semi: 9, p: 5, q: 3 },
    { id: 'P8', label: '+P8', semi: 12, p: 2, q: 1 },
  ];

  const OPEN_STRING_PRESETS = [
    { label: 'A4 Ref', pc: 9, oct: 4, ds: 'none', mode: 'major' },
    { label: 'Vln G+D', pc: 7, oct: 3, ds: 'P5', mode: 'major' },
    { label: 'Vln D+A', pc: 2, oct: 4, ds: 'P5', mode: 'major' },
    { label: 'Vln A+E', pc: 9, oct: 4, ds: 'P5', mode: 'major' },
    { label: 'Vla/Vc C+G', pc: 0, oct: 3, ds: 'P5', mode: 'major' },
    { label: 'Vc C2+G2', pc: 0, oct: 2, ds: 'P5', mode: 'major' },
    { label: 'Cb E1+A1', pc: 4, oct: 1, ds: 'P4', mode: 'major' },
    { label: 'Cb A1+D2', pc: 9, oct: 1, ds: 'P4', mode: 'major' },
  ];

  const TEMPERAMENTS = {
    ji: {
      name: '5-Limit JI',
      short: 'JI',
      offsets: [0, 11.73, 3.91, 15.64, -13.69, -1.96, -9.78, 1.96, 13.69, -15.64, -3.91, -11.73],
      ratios: ['1:1', '16:15', '9:8', '6:5', '5:4', '4:3', '45:32', '3:2', '8:5', '5:3', '16:9', '15:8'],
    },
    pyth: {
      name: 'Pythagorean',
      short: 'Pyth',
      offsets: [0, -9.78, 3.91, -5.87, 7.82, -1.96, 11.73, 1.96, -7.82, 5.87, -3.91, 9.78],
      ratios: ['1:1', '256:243', '9:8', '32:27', '81:64', '4:3', '729:512', '3:2', '128:81', '27:16', '16:9', '243:128'],
    },
    et: {
      name: '12-TET',
      short: '12-TET',
      offsets: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      ratios: ['0¢', '0¢', '0¢', '0¢', '0¢', '0¢', '0¢', '0¢', '0¢', '0¢', '0¢', '0¢'],
    },
  };

  /* ========== 2. 狀態管理與偏好持久化 ========== */
  let currentLang = 'zh-Hant';
  try {
    const savedLang = localStorage.getItem(LS_LANG);
    if (savedLang && SUPPORTED_LANGS.includes(savedLang)) currentLang = savedLang;
  } catch {}
  const tr = () => INTONATION_I18N[currentLang] || INTONATION_I18N['zh-Hant'];

  const state = {
    theme: 'dark',
    standMode: false,
    mode: 'blind',
    phase: 'idle',
    tonicPc: 2,
    tonicOct: 3,
    scaleMode: 'major',
    a4Hz: 442.0,
    temperament: 'ji',
    silenceDelayMs: 1200,
    toleranceCents: 8,
    droneOn: false,
    droneVoice: 'glass',
    droneVol: 0.32,
    micSens: 'stand',
    dsInterval: 'P5',
    dsUseJI: true,
    micActive: false,
    simRunning: false,
    currentFrames: [],
    liveRing: [],
    phraseStartMs: 0,
    lastSoundMs: 0,
    liveRms: 0,
    hasCapturedSound: false,
    revealStartMs: 0,
    revealProgress: 1,
    shockwaves: [],
    particles: [],
    activeTake: null,
    history: [],
    hoverX: null,
  };

  const MIC_RMS_THRESHOLDS = { near: 0.020, stand: 0.011, high: 0.0055 };

  let audioCtx = null;
  let masterLimiter = null;
  let droneNodes = null;
  let micStream = null;
  let micSource = null;
  let analyser = null;
  let timeBuf = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let rafId = null;
  let simTimers = [];
  let simOscs = [];
  let idealTimers = [];
  let idealOscs = [];
  let analysisCache = { key: '', result: null };
  let headphoneTipShown = false;
  let simPresetIndex = 0;
  let wakeLock = null;
  let lastCanvasTapMs = 0;

  const $ = (id) => document.getElementById(id);

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_PREFS) || 'null');
      if (!raw || typeof raw !== 'object') return;
      if (raw.theme === 'light' || raw.theme === 'dark') state.theme = raw.theme;
      if (typeof raw.standMode === 'boolean') state.standMode = raw.standMode;
      if (typeof raw.a4Hz === 'number' && raw.a4Hz >= 410 && raw.a4Hz <= 448) state.a4Hz = raw.a4Hz;
      if (['ji', 'pyth', 'et'].includes(raw.temperament)) state.temperament = raw.temperament;
      if (['glass', 'pure', 'warm', 'cello'].includes(raw.droneVoice)) state.droneVoice = raw.droneVoice;
      if (typeof raw.droneVol === 'number' && raw.droneVol >= 0.05 && raw.droneVol <= 0.8) state.droneVol = raw.droneVol;
      if (['near', 'stand', 'high'].includes(raw.micSens)) state.micSens = raw.micSens;
      if ([5, 8, 14].includes(raw.toleranceCents)) state.toleranceCents = raw.toleranceCents;
      if ([0, 800, 1200, 1800].includes(raw.silenceDelayMs)) state.silenceDelayMs = raw.silenceDelayMs;
    } catch {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        LS_PREFS,
        JSON.stringify({
          theme: state.theme,
          standMode: state.standMode,
          a4Hz: state.a4Hz,
          temperament: state.temperament,
          droneVoice: state.droneVoice,
          droneVol: state.droneVol,
          micSens: state.micSens,
          toleranceCents: state.toleranceCents,
          silenceDelayMs: state.silenceDelayMs,
        })
      );
    } catch {}
  }

  /* ========== 3. Screen Wake Lock (譜架防休眠) ========== */
  async function syncWakeLock() {
    const needLock = state.droneOn || state.micActive || state.simRunning;
    if (!('wakeLock' in navigator)) return;
    try {
      if (needLock && !wakeLock && document.visibilityState === 'visible') {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!needLock && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch {}
  }

  /* ========== 4. 通用工具與聲學數學 ========== */
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.classList.remove('is-show'); }, 2400);
  }

  function ensureAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('Web Audio API unavailable');
    if (!audioCtx) {
      audioCtx = new AC();
      masterLimiter = audioCtx.createDynamicsCompressor();
      masterLimiter.threshold.setValueAtTime(-12, audioCtx.currentTime);
      masterLimiter.knee.setValueAtTime(14, audioCtx.currentTime);
      masterLimiter.ratio.setValueAtTime(4, audioCtx.currentTime);
      masterLimiter.attack.setValueAtTime(0.005, audioCtx.currentTime);
      masterLimiter.release.setValueAtTime(0.12, audioCtx.currentTime);
      masterLimiter.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  const hzToMidi = (hz, a4 = state.a4Hz) => 69 + 12 * Math.log2(hz / a4);
  const midiToHz = (midi, a4 = state.a4Hz) => a4 * Math.pow(2, (midi - 69) / 12);

  function getTonicName(pc = state.tonicPc, mode = state.scaleMode) {
    return (mode === 'minor' ? TONIC_LABELS_MINOR : TONIC_LABELS_MAJOR)[((pc % 12) + 12) % 12];
  }

  function getKeyLabel(pc = state.tonicPc, mode = state.scaleMode) {
    const d = tr();
    return `${getTonicName(pc, mode)} ${mode === 'minor' ? d.scaleMinor : d.scaleMajor}`;
  }

  function getTempShort(tempId = state.temperament) {
    const d = tr();
    if (tempId === 'ji') return d.tempJI.split(' ')[0];
    if (tempId === 'pyth') return d.tempPyth.split(' ')[0];
    return '12-TET';
  }

  function getTempName(tempId = state.temperament) {
    const d = tr();
    if (tempId === 'ji') return d.tempJI;
    if (tempId === 'pyth') return d.tempPyth;
    return d.tempET;
  }

  function midiToName(midiInt, tonicPc = state.tonicPc, scaleMode = state.scaleMode) {
    const pc = ((midiInt % 12) + 12) % 12;
    const table = (scaleMode === 'minor' ? SPELLING_MINOR : SPELLING_MAJOR)[tonicPc] || SPELLING_MAJOR[0];
    const letter = table[pc];
    let oct = Math.floor(midiInt / 12) - 1;
    if (pc === 0 && letter === 'B♯') oct -= 1;
    if (pc === 11 && letter === 'C♭') oct += 1;
    return `${letter}${oct}`;
  }

  function getScaleDegree(midiInt, tonicPc = state.tonicPc, scaleMode = state.scaleMode) {
    const semi = (((midiInt % 12) + 12) % 12 - tonicPc + 12) % 12;
    return (scaleMode === 'minor' ? DEGREE_MINOR : DEGREE_MAJOR)[semi];
  }

  function getTargetOffsetCents(midiInt, tonicPc = state.tonicPc, tempId = state.temperament) {
    const semi = (((midiInt % 12) + 12) % 12 - tonicPc + 12) % 12;
    return TEMPERAMENTS[tempId].offsets[semi];
  }

  function getTargetRatio(midiInt, tonicPc = state.tonicPc, tempId = state.temperament) {
    const semi = (((midiInt % 12) + 12) % 12 - tonicPc + 12) % 12;
    return TEMPERAMENTS[tempId].ratios[semi];
  }

  function evalPitch(midiFloat, tonicPc = state.tonicPc, tempId = state.temperament) {
    const nearest = Math.round(midiFloat);
    const etCents = (midiFloat - nearest) * 100;
    const targetOffset = getTargetOffsetCents(nearest, tonicPc, tempId);
    const targetCents = etCents - targetOffset;
    return { nearest, etCents, targetOffset, targetCents };
  }

  function calcHarmonicBeatHz(noteHz, midiInt, tonicPc = state.tonicPc, a4 = state.a4Hz) {
    const semi = (((midiInt % 12) + 12) % 12 - tonicPc + 12) % 12;
    const [p, q] = JI_RATIOS_PQ[semi];
    const tonicMidiNear = midiInt - semi;
    const tonicHz = midiToHz(tonicMidiNear, a4);
    return Math.abs(q * noteHz - p * tonicHz);
  }

  const fmtCents = (c) => `${c >= 0 ? '+' : ''}${c.toFixed(1)}¢`;

  function getPalette() {
    const light = state.theme === 'light';
    return light
      ? {
          bgCenter: '#f8f4ea',
          bgMid: '#f0e9da',
          bgEdge: '#e4dac5',
          ringGold: 'rgba(125, 84, 39, 0.30)',
          ringJade: 'rgba(31, 122, 104, 0.28)',
          waveIdle: 'rgba(125, 84, 39, 0.48)',
          waveActive: 'rgba(31, 122, 104, 0.90)',
          textPrimary: '#172d33',
          textMuted: '#586c70',
          snow: 'rgba(125, 84, 39, 0.26)',
          band: 'rgba(31, 122, 104, 0.10)',
          etLine: 'rgba(88, 108, 112, 0.34)',
          targetLine: 'rgba(125, 84, 39, 0.72)',
          scan: '#1f7a68',
          ok: '#158059',
          warn: '#a6690b',
          off: '#be2b4b',
          badgeBg: 'rgba(248, 244, 236, 0.92)',
          badgeBorder: 'rgba(125, 84, 39, 0.42)',
        }
      : {
          bgCenter: '#0d222c',
          bgMid: '#07151e',
          bgEdge: '#030b11',
          ringGold: 'rgba(222, 193, 142, 0.32)',
          ringJade: 'rgba(155, 245, 244, 0.26)',
          waveIdle: 'rgba(222, 193, 142, 0.46)',
          waveActive: 'rgba(155, 245, 244, 0.90)',
          textPrimary: '#f3eee3',
          textMuted: '#93a3a8',
          snow: 'rgba(235, 242, 244, 0.56)',
          band: 'rgba(155, 245, 244, 0.08)',
          etLine: 'rgba(147, 163, 168, 0.28)',
          targetLine: 'rgba(222, 193, 142, 0.78)',
          scan: '#9bf5f4',
          ok: '#34d399',
          warn: '#f5b942',
          off: '#fb7185',
          badgeBg: 'rgba(7, 21, 30, 0.88)',
          badgeBorder: 'rgba(222, 193, 142, 0.45)',
        };
  }

  function pitchColor(absTargetCents) {
    const pal = getPalette();
    if (absTargetCents <= state.toleranceCents) return pal.ok;
    if (absTargetCents <= state.toleranceCents * 2.2) return pal.warn;
    return pal.off;
  }

  /* ========== 5. YIN 音高偵測演算法 ========== */
  function detectPitchYIN(buf, sampleRate) {
    const n = buf.length;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    const rmsFloor = MIC_RMS_THRESHOLDS[state.micSens] || 0.011;
    if (rms < rmsFloor) return { hz: null, rms, prob: 0 };

    const half = Math.floor(n / 2);
    const minTau = Math.max(16, Math.floor(sampleRate / 1800));
    const maxTau = Math.min(half - 1, Math.floor(sampleRate / 62));

    const diff = new Float32Array(maxTau + 1);
    for (let tau = 1; tau <= maxTau; tau++) {
      let sum = 0;
      for (let i = 0; i < half; i++) {
        const d = buf[i] - buf[i + tau];
        sum += d * d;
      }
      diff[tau] = sum;
    }

    const cmnd = new Float32Array(maxTau + 1);
    cmnd[0] = 1;
    let running = 0;
    for (let tau = 1; tau <= maxTau; tau++) {
      running += diff[tau];
      cmnd[tau] = running > 0 ? (diff[tau] * tau) / running : 1;
    }

    const threshold = 0.14;
    let tauEstimate = -1;
    for (let tau = minTau; tau < maxTau; tau++) {
      if (cmnd[tau] < threshold) {
        while (tau + 1 < maxTau && cmnd[tau + 1] < cmnd[tau]) tau++;
        tauEstimate = tau;
        break;
      }
    }
    if (tauEstimate === -1) return { hz: null, rms, prob: 0 };

    const x0 = tauEstimate > 1 ? tauEstimate - 1 : tauEstimate;
    const x2 = tauEstimate + 1 <= maxTau ? tauEstimate + 1 : tauEstimate;
    let betterTau = tauEstimate;
    if (x0 !== tauEstimate && x2 !== tauEstimate) {
      const s0 = cmnd[x0], s1 = cmnd[tauEstimate], s2 = cmnd[x2];
      const denom = 2 * (2 * s1 - s2 - s0);
      if (Math.abs(denom) > 1e-6) betterTau = tauEstimate + (s2 - s0) / denom;
    }

    const prob = 1 - cmnd[tauEstimate];
    if (prob < 0.80) return { hz: null, rms, prob };
    return { hz: sampleRate / betterTau, rms, prob };
  }

  /* ========== 6. 自由 Hz 長音 × 雙音共鳴合成器（含琉璃泛音與壓縮器） ========== */
  function getTonicDroneMidi() {
    return (state.tonicOct + 1) * 12 + state.tonicPc;
  }

  function getTonicDroneFreq() {
    return midiToHz(getTonicDroneMidi(), state.a4Hz);
  }

  function getDoubleStopInfo() {
    const iv = DOUBLE_STOP_INTERVALS.find((x) => x.id === state.dsInterval) || DOUBLE_STOP_INTERVALS[0];
    const f1 = getTonicDroneFreq();
    if (iv.id === 'none') return { iv, f1, f2: null, beatHz: 0, tartiniHz: null, upperName: '' };
    const f2 = state.dsUseJI ? f1 * (iv.p / iv.q) : f1 * Math.pow(2, iv.semi / 12);
    const beatHz = Math.abs(iv.q * f2 - iv.p * f1);
    const tartiniHz = Math.abs(f2 - f1);
    const upperMidi = getTonicDroneMidi() + iv.semi;
    const upperName = midiToName(upperMidi, state.tonicPc, state.scaleMode);
    const tartiniName = tartiniHz >= 27 ? midiToName(Math.round(hzToMidi(tartiniHz, state.a4Hz)), state.tonicPc, state.scaleMode) : '--';
    return { iv, f1, f2, beatHz, tartiniHz, upperName, tartiniName };
  }

  function buildDroneOscillators(ctx, masterGain) {
    const info = getDoubleStopInfo();
    const f1 = info.f1;
    const f2 = info.f2;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const cutoff = state.droneVoice === 'cello' ? 840 : state.droneVoice === 'warm' ? 1150 : state.droneVoice === 'glass' ? 2400 : 1850;
    filter.frequency.setValueAtTime(cutoff, ctx.currentTime);
    filter.Q.setValueAtTime(state.droneVoice === 'glass' ? 1.1 : 0.7, ctx.currentTime);
    filter.connect(masterGain);

    const specs = [];
    if (state.droneVoice === 'glass') {
      // Crystalline 3-partial Glass Harp harmonics (exact integer multiples for beat-pure resonance)
      specs.push({ base: 'f1', mult: 1, g: 0.34, t: 'sine' });
      specs.push({ base: 'f1', mult: 2, g: 0.11, t: 'sine' });
      specs.push({ base: 'f1', mult: 3, g: 0.045, t: 'sine' });
      if (f2) {
        specs.push({ base: 'f2', mult: 1, g: 0.32, t: 'sine' });
        specs.push({ base: 'f2', mult: 2, g: 0.09, t: 'sine' });
        specs.push({ base: 'f2', mult: 3, g: 0.035, t: 'sine' });
      }
    } else {
      const waveType = state.droneVoice === 'cello' ? 'sawtooth' : state.droneVoice === 'warm' ? 'triangle' : 'sine';
      specs.push({ base: 'f1', mult: 1, g: 0.36, t: waveType });
      specs.push({ base: 'f1', mult: 2, g: state.droneVoice === 'pure' ? 0.05 : 0.14, t: 'triangle' });
      if (state.droneVoice === 'cello') specs.push({ base: 'f1', mult: 0.5, g: 0.18, t: 'triangle' });
      if (f2) {
        specs.push({ base: 'f2', mult: 1, g: 0.34, t: waveType });
        if (state.droneVoice !== 'pure') specs.push({ base: 'f2', mult: 2, g: 0.12, t: 'triangle' });
      }
    }

    const oscs = specs.map((s) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = s.t;
      const freq = (s.base === 'f2' ? f2 : f1) * s.mult;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(s.g, ctx.currentTime);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return { osc, base: s.base, mult: s.mult };
    });

    return { oscs, filter };
  }

  function startDrone() {
    try {
      const ctx = ensureAudioCtx();
      stopDrone(true);
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(state.droneVol * 0.48, ctx.currentTime + 0.16);
      master.connect(masterLimiter || ctx.destination);
      const { oscs, filter } = buildDroneOscillators(ctx, master);
      droneNodes = { master, oscs, filter };
      state.droneOn = true;
      syncWakeLock();
      syncControlsUI();
      if (state.micActive && !headphoneTipShown) {
        headphoneTipShown = true;
        showToast(tr().headphoneTip);
      }
    } catch (err) {
      showToast(err.message);
    }
  }

  function stopDrone(silent) {
    if (droneNodes && audioCtx) {
      const now = audioCtx.currentTime;
      const nodes = droneNodes;
      droneNodes = null;
      try {
        nodes.master.gain.cancelScheduledValues(now);
        nodes.master.gain.setValueAtTime(Math.max(0.0001, nodes.master.gain.value), now);
        nodes.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
        setTimeout(() => {
          nodes.oscs.forEach((o) => { try { o.osc.stop(); o.osc.disconnect(); } catch {} });
          try { nodes.filter.disconnect(); nodes.master.disconnect(); } catch {}
        }, 190);
      } catch {}
    }
    if (!silent) {
      state.droneOn = false;
      syncWakeLock();
      syncControlsUI();
    }
  }

  function updateDronePitchSmooth() {
    if (!state.droneOn || !droneNodes || !audioCtx) return;
    const info = getDoubleStopInfo();
    const hasF2Osc = droneNodes.oscs.some((o) => o.base === 'f2');
    if (Boolean(info.f2) !== hasF2Osc) {
      startDrone();
      return;
    }
    const now = audioCtx.currentTime;
    droneNodes.oscs.forEach((item) => {
      const target = (item.base === 'f2' ? info.f2 : info.f1) * item.mult;
      item.osc.frequency.setTargetAtTime(target, now, 0.025);
    });
  }

  function stopIdealPlayback() {
    idealTimers.forEach((t) => clearTimeout(t));
    idealTimers = [];
    idealOscs.forEach((o) => {
      try { o.stop(); o.disconnect(); } catch {}
    });
    idealOscs = [];
  }

  function playSinglePureNote(midiInt, durSec = 1.0, tonicPc = state.tonicPc, tempId = state.temperament, a4 = state.a4Hz) {
    try {
      const ctx = ensureAudioCtx();
      const off = getTargetOffsetCents(midiInt, tonicPc, tempId);
      const freq = midiToHz(midiInt + off / 100, a4);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const g2 = ctx.createGain();

      osc.type = 'sine';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(2600, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + durSec);
      g2.gain.setValueAtTime(0.09, now);

      osc.connect(flt);
      osc2.connect(g2);
      g2.connect(flt);
      flt.connect(gain);
      gain.connect(masterLimiter || ctx.destination);
      idealOscs.push(osc, osc2);
      osc.onended = () => {
        [osc, osc2, flt, g2, gain].forEach((n) => { try { n.disconnect(); } catch {} });
        idealOscs = idealOscs.filter((x) => x !== osc && x !== osc2);
      };
      osc.start(now);
      osc2.start(now);
      osc.stop(now + durSec + 0.04);
      osc2.stop(now + durSec + 0.04);
    } catch {}
  }

  /* ========== 7. 樂句微距分段與診斷引擎 ========== */
  function getCachedAnalysis(tk) {
    if (!tk) return { smoothed: [], segments: [], stats: null };
    const key = `${tk.id}|${state.tonicPc}|${state.scaleMode}|${state.temperament}|${state.toleranceCents}`;
    if (analysisCache.key === key && analysisCache.result) return analysisCache.result;
    const res = analyzePhrase(tk.frames, state.tonicPc, state.scaleMode, state.temperament, tk.a4Hz);
    analysisCache = { key, result: res };
    return res;
  }

  function analyzePhrase(frames, tonicPc, scaleMode, tempId, a4Hz) {
    if (!frames.length) return { smoothed: [], segments: [], stats: null };

    const smoothed = frames.map((f, i) => {
      if (i === 0 || i === frames.length - 1) return f;
      const a = frames[i - 1], b = frames[i], c = frames[i + 1];
      if (b.t - a.t > 120 || c.t - b.t > 120) return b;
      const sorted = [a.midi, b.midi, c.midi].sort((x, y) => x - y);
      return { ...b, midi: sorted[1], hz: midiToHz(sorted[1], a4Hz) };
    });

    const rawSegs = [];
    let cur = null;
    for (const f of smoothed) {
      const near = Math.round(f.midi);
      if (!cur || cur.midiInt !== near || f.t - cur.endT > 160) {
        if (cur) rawSegs.push(cur);
        cur = { midiInt: near, startT: f.t, endT: f.t, frames: [f] };
      } else {
        cur.endT = f.t;
        cur.frames.push(f);
      }
    }
    if (cur) rawSegs.push(cur);

    const segments = rawSegs
      .filter((s) => s.frames.length >= 4 && s.endT - s.startT >= 120)
      .map((s) => {
        const trim = Math.floor(s.frames.length * 0.15);
        const core = s.frames.length > 8 ? s.frames.slice(trim, s.frames.length - trim) : s.frames;
        const head = s.frames.slice(0, Math.max(2, Math.floor(s.frames.length * 0.18)));
        const mids = core.map((x) => x.midi);
        const meanMidi = mids.reduce((a, b) => a + b, 0) / mids.length;
        const headMidi = head.reduce((a, x) => a + x.midi, 0) / head.length;
        const scoopCents = (headMidi - meanMidi) * 100;
        const ev = evalPitch(meanMidi, tonicPc, tempId);
        const actualHz = midiToHz(meanMidi, a4Hz);
        const targetHz = midiToHz(s.midiInt + ev.targetOffset / 100, a4Hz);
        const beatHz = calcHarmonicBeatHz(actualHz, s.midiInt, tonicPc, a4Hz);
        const vibWidth = (Math.max(...mids) - Math.min(...mids)) * 100;

        return {
          midiInt: s.midiInt,
          name: midiToName(s.midiInt, tonicPc, scaleMode),
          degree: getScaleDegree(s.midiInt, tonicPc, scaleMode),
          startT: s.startT,
          endT: s.endT,
          durMs: s.endT - s.startT,
          meanMidi,
          actualHz,
          targetHz,
          beatHz,
          scoopCents,
          etCents: ev.etCents,
          targetCents: ev.targetCents,
          targetOffset: ev.targetOffset,
          ratio: getTargetRatio(s.midiInt, tonicPc, tempId),
          vibWidth,
        };
      });

    let inTol = 0;
    let sumTargetCents = 0;
    smoothed.forEach((f) => {
      const ev = evalPitch(f.midi, tonicPc, tempId);
      if (Math.abs(ev.targetCents) <= state.toleranceCents) inTol++;
      sumTargetCents += ev.targetCents;
    });

    const accuracy = Math.round((inTol / smoothed.length) * 100);
    const avgBias = sumTargetCents / smoothed.length;
    const durationSec = Math.max(0.1, (smoothed[smoothed.length - 1].t - smoothed[0].t) / 1000);
    const vibSegs = segments.filter((s) => s.durMs >= 380);
    const avgVib = vibSegs.length ? vibSegs.reduce((a, s) => a + s.vibWidth, 0) / vibSegs.length : 0;

    return {
      smoothed,
      segments,
      stats: { accuracy, avgBias, durationSec, noteCount: segments.length, avgVib },
    };
  }

  function triggerCinematicReveal() {
    state.revealStartMs = performance.now();
    state.revealProgress = 0;
    const pal = getPalette();
    state.shockwaves.push({
      x: cssW * 0.5,
      y: cssH * 0.5,
      r: 24,
      maxR: Math.max(cssW, cssH) * 0.68,
      alpha: 0.72,
      col: pal.scan,
    });
  }

  function finalizeTake(labelPrefix, audioBlobUrl) {
    const frames = state.currentFrames.slice();
    if (frames.length < 5) {
      state.currentFrames = [];
      state.hasCapturedSound = false;
      if (!state.micActive) state.phase = 'idle';
      return;
    }

    const t0 = frames[0].t;
    const normFrames = frames.map((f) => ({ ...f, t: f.t - t0 }));
    const { smoothed, segments, stats } = analyzePhrase(normFrames, state.tonicPc, state.scaleMode, state.temperament, state.a4Hz);

    const take = {
      id: `take-${Date.now()}`,
      label: `${labelPrefix} #${state.history.length + 1}`,
      tonicPc: state.tonicPc,
      scaleMode: state.scaleMode,
      temperament: state.temperament,
      a4Hz: state.a4Hz,
      frames: smoothed,
      segments,
      stats,
      timestamp: new Date().toLocaleString(currentLang === 'zh-Hant' ? 'zh-TW' : undefined, { hour12: false }),
      audioUrl: audioBlobUrl || null,
    };

    state.activeTake = take;
    state.history.unshift(take);
    if (state.history.length > 8) {
      const dropped = state.history.pop();
      if (dropped && dropped.audioUrl) { try { URL.revokeObjectURL(dropped.audioUrl); } catch {} }
    }

    state.currentFrames = [];
    state.hasCapturedSound = false;
    state.phase = 'revealed';
    state.hoverX = null;
    triggerCinematicReveal();

    renderAnalysisBar();
    renderHistoryList();
    syncControlsUI();
    showToast(`${tr().statAcc}: ${stats.accuracy}%`);
  }

  /* ========== 8. 麥克風盲測與即焚記憶體錄音 ========== */
  function startEphemeralRecorder() {
    if (!micStream || typeof MediaRecorder === 'undefined') return;
    try {
      recordedChunks = [];
      mediaRecorder = new MediaRecorder(micStream);
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recordedChunks.push(e.data); };
      mediaRecorder.start();
    } catch { mediaRecorder = null; }
  }

  function finishTakeWithAudio(prefix) {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      const mr = mediaRecorder;
      mediaRecorder = null;
      mr.onstop = () => {
        const url = recordedChunks.length ? URL.createObjectURL(new Blob(recordedChunks, { type: mr.mimeType || 'audio/webm' })) : null;
        recordedChunks = [];
        finalizeTake(prefix, url);
        if (state.micActive && state.mode === 'blind') startEphemeralRecorder();
      };
      try { mr.stop(); } catch { finalizeTake(prefix, null); }
    } else {
      finalizeTake(prefix, null);
    }
  }

  async function startMic() {
    stopSimulation();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast(tr().btnSim);
      return;
    }
    try {
      const ctx = ensureAudioCtx();
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      micSource = ctx.createMediaStreamSource(micStream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.0;
      micSource.connect(analyser);
      timeBuf = new Float32Array(analyser.fftSize);

      state.micActive = true;
      state.phase = 'listening';
      state.currentFrames = [];
      state.liveRing = [];
      state.hasCapturedSound = false;
      state.phraseStartMs = performance.now();
      state.lastSoundMs = 0;

      if (state.mode === 'blind') startEphemeralRecorder();
      syncWakeLock();
      syncControlsUI();
      if (state.droneOn && !headphoneTipShown) {
        headphoneTipShown = true;
        showToast(tr().headphoneTip);
      } else {
        showToast(state.mode === 'blind' ? tr().statusListeningRec : tr().statusLive);
      }
    } catch {
      showToast('Mic permission unavailable — try Demo Phrase');
    }
  }

  function stopMic() {
    if (state.hasCapturedSound && state.currentFrames.length >= 5) finishTakeWithAudio(tr().liveLabel);
    state.micActive = false;
    if (mediaRecorder && mediaRecorder.state === 'recording') { try { mediaRecorder.stop(); } catch {} }
    mediaRecorder = null;
    if (micSource) { try { micSource.disconnect(); } catch {} micSource = null; }
    if (analyser) { try { analyser.disconnect(); } catch {} analyser = null; }
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    state.liveRms = 0;
    const fill = $('mic-meter-fill');
    if (fill) fill.style.width = '0%';
    if (state.phase === 'listening') state.phase = state.activeTake ? 'revealed' : 'idle';
    syncWakeLock();
    syncControlsUI();
  }

  function pollMicrophone(nowMs) {
    if (!state.micActive || !analyser || !timeBuf) return;
    analyser.getFloatTimeDomainData(timeBuf);
    const { hz, rms } = detectPitchYIN(timeBuf, audioCtx.sampleRate);
    state.liveRms = state.liveRms * 0.7 + rms * 0.3;
    const fill = $('mic-meter-fill');
    if (fill) {
      const pct = Math.min(100, Math.round(state.liveRms * 520));
      fill.style.width = `${pct}%`;
    }

    if (hz) {
      const midi = hzToMidi(hz, state.a4Hz);
      if (midi >= 36 && midi <= 96) {
        if (!state.hasCapturedSound) {
          state.hasCapturedSound = true;
          state.phraseStartMs = nowMs;
          state.currentFrames = [];
          state.phase = 'listening';
          syncControlsUI();
        }
        state.lastSoundMs = nowMs;
        const frame = { t: nowMs, midi, hz, rms };
        state.currentFrames.push(frame);
        state.liveRing.push(frame);
        if (state.liveRing.length > 360) state.liveRing.shift();
        if (nowMs - state.phraseStartMs > 14000 && state.mode === 'blind') finishTakeWithAudio(tr().liveLabel);
      }
    } else if (state.mode === 'blind' && state.hasCapturedSound && state.silenceDelayMs > 0) {
      if (nowMs - state.lastSoundMs >= state.silenceDelayMs) finishTakeWithAudio(tr().liveLabel);
    }
  }

  /* ========== 9. 模擬小提琴試拉示範 ========== */
  const SIM_PHRASES = [
    {
      tonicPc: 2, scaleMode: 'major',
      notes: [
        { midi: 62, dur: 820, bias: -1.2, endBias: -1.2, vib: 6, scoop: -7 },
        { midi: 66, dur: 980, bias: +2.8, endBias: +2.8, vib: 10, scoop: -5 },
        { midi: 69, dur: 880, bias: +2.0, endBias: +2.0, vib: 14, scoop: 0 },
        { midi: 74, dur: 1020, bias: -9.0, endBias: -8.0, vib: 16, scoop: -18 },
      ],
    },
    {
      tonicPc: 6, scaleMode: 'minor',
      notes: [
        { midi: 66, dur: 800, bias: +0.6, endBias: +0.6, vib: 8, scoop: 0 },
        { midi: 69, dur: 920, bias: +14.8, endBias: +15.2, vib: 12, scoop: -8 },
        { midi: 73, dur: 860, bias: +1.8, endBias: +1.8, vib: 14, scoop: 4 },
        { midi: 65, dur: 980, bias: -10.8, endBias: -11.5, vib: 10, scoop: -5 },
      ],
    },
    {
      tonicPc: 2, scaleMode: 'major',
      notes: [
        { midi: 66, dur: 1550, bias: +1.5, endBias: -13.6, vib: 4, scoop: 0 },
        { midi: 69, dur: 1120, bias: +1.9, endBias: +2.0, vib: 8, scoop: -4 },
      ],
    },
  ];

  function stopSimulation() {
    simTimers.forEach((t) => clearTimeout(t));
    simTimers = [];
    simOscs.forEach((o) => {
      try { o.stop(); o.disconnect(); } catch {}
    });
    simOscs = [];
    state.simRunning = false;
    state.liveRms = 0;
    syncWakeLock();
    syncControlsUI();
  }

  function runViolinSimulation() {
    if (state.micActive) stopMic();
    stopIdealPlayback();
    stopSimulation();

    try {
      const ctx = ensureAudioCtx();
      const preset = SIM_PHRASES[simPresetIndex % SIM_PHRASES.length];
      simPresetIndex++;

      state.tonicPc = preset.tonicPc;
      state.scaleMode = preset.scaleMode;
      if (state.droneOn) updateDronePitchSmooth();

      state.simRunning = true;
      state.phase = 'listening';
      state.currentFrames = [];
      state.liveRing = [];
      state.hasCapturedSound = true;
      state.phraseStartMs = performance.now();
      state.lastSoundMs = state.phraseStartMs;
      syncWakeLock();
      syncControlsUI();
      showToast(tr().statusSim);

      let offsetMs = 0;
      const stepMs = 28;

      preset.notes.forEach((note) => {
        const startAudio = ctx.currentTime + offsetMs / 1000;
        const durSec = note.dur / 1000;
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();

        osc.type = 'sawtooth';
        const startFreq = midiToHz(note.midi + (note.bias + note.scoop) / 100, state.a4Hz);
        const midFreq = midiToHz(note.midi + note.bias / 100, state.a4Hz);
        const endFreq = midiToHz(note.midi + note.endBias / 100, state.a4Hz);
        osc.frequency.setValueAtTime(startFreq, startAudio);
        osc.frequency.exponentialRampToValueAtTime(midFreq, startAudio + 0.16);
        osc.frequency.exponentialRampToValueAtTime(endFreq, startAudio + durSec * 0.78);

        lfo.frequency.setValueAtTime(5.6, startAudio);
        lfoG.gain.setValueAtTime(note.vib * 0.5, startAudio);
        lfo.connect(lfoG);
        lfoG.connect(osc.detune);

        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(1750, startAudio);
        g.gain.setValueAtTime(0.0001, startAudio);
        g.gain.linearRampToValueAtTime(0.16, startAudio + 0.08);
        g.gain.setValueAtTime(0.15, startAudio + durSec - 0.12);
        g.gain.exponentialRampToValueAtTime(0.0008, startAudio + durSec);

        osc.connect(flt);
        flt.connect(g);
        g.connect(masterLimiter || ctx.destination);
        simOscs.push(osc, lfo);
        osc.onended = () => {
          [osc, lfo, lfoG, flt, g].forEach((n) => { try { n.disconnect(); } catch {} });
          simOscs = simOscs.filter((x) => x !== osc && x !== lfo);
        };
        osc.start(startAudio);
        lfo.start(startAudio);
        osc.stop(startAudio + durSec + 0.03);
        lfo.stop(startAudio + durSec + 0.03);

        for (let t = 0; t < note.dur; t += stepMs) {
          const curOff = offsetMs + t;
          const prog = t / note.dur;
          simTimers.push(setTimeout(() => {
            if (!state.simRunning) return;
            const now = performance.now();
            const interpBias = note.bias + (note.endBias - note.bias) * Math.min(1, prog / 0.78);
            const scoopDecay = Math.max(0, 1 - t / 170) * note.scoop;
            const vibWave = prog > 0.2 ? Math.sin((t / 1000) * Math.PI * 2 * 5.6) * (note.vib * 0.5) : 0;
            const jitter = (Math.random() - 0.5) * 1.2;
            const midi = note.midi + (interpBias + scoopDecay + vibWave + jitter) / 100;
            const hz = midiToHz(midi, state.a4Hz);
            const rms = 0.09 + Math.sin(prog * Math.PI) * 0.085;
            state.liveRms = rms;
            state.lastSoundMs = now;
            const f = { t: now, midi, hz, rms };
            state.currentFrames.push(f);
            state.liveRing.push(f);
            if (state.liveRing.length > 360) state.liveRing.shift();
          }, curOff));
        }
        offsetMs += note.dur + 80;
      });

      simTimers.push(setTimeout(() => { state.liveRms = 0; }, offsetMs));
      simTimers.push(setTimeout(() => {
        if (!state.simRunning) return;
        state.simRunning = false;
        finalizeTake(tr().simLabel, null);
        syncWakeLock();
      }, offsetMs + 680));
    } catch (err) {
      state.simRunning = false;
      syncWakeLock();
      showToast(err.message);
    }
  }

  /* ========== 10. 七環雪原冰鏡畫布渲染引擎 ========== */
  const canvas = $('mirror-canvas');
  const ctx2d = canvas.getContext('2d');
  let cssW = 800;
  let cssH = 365;

  function initParticles() {
    state.particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * cssW,
      y: Math.random() * cssH,
      vx: (Math.random() - 0.5) * 0.28,
      vy: 0.14 + Math.random() * 0.36, // soft falling snow
      r: 0.8 + Math.random() * 1.9,
      depth: 0.35 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function resizeCanvas() {
    const wrap = $('canvas-wrap');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = Math.max(280, rect.width || 800);
    cssH = Math.max(250, rect.height || 365);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!state.particles.length) initParticles();
  }

  function drawBackdrop(c, w, h, nowMs, rms) {
    const pal = getPalette();
    const bg = c.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    bg.addColorStop(0, pal.bgCenter);
    bg.addColorStop(0.58, pal.bgMid);
    bg.addColorStop(1, pal.bgEdge);
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Subtle drifting snow
    const driftBoost = 1 + Math.min(2.6, rms * 14);
    for (const p of state.particles) {
      p.x += (p.vx + Math.sin(nowMs * 0.0008 + p.phase) * 0.12) * driftBoost;
      p.y += p.vy * driftBoost;
      if (p.y > h + 8) { p.y = -8; p.x = Math.random() * w; }
      if (p.x < -8) p.x = w + 8;
      if (p.x > w + 8) p.x = -8;
      const alpha = (0.28 + 0.5 * (0.5 + 0.5 * Math.sin(nowMs * 0.002 + p.phase))) * p.depth;
      c.fillStyle = pal.snow;
      c.globalAlpha = Math.min(0.85, alpha);
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // Shockwaves on reveal
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.08 + 3;
      sw.alpha *= 0.93;
      if (sw.alpha < 0.02) { state.shockwaves.splice(i, 1); continue; }
      c.strokeStyle = sw.col;
      c.globalAlpha = sw.alpha;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  function drawSevenRingAstrolabe(nowMs) {
    const pal = getPalette();
    const d = tr();
    const cx = cssW / 2;
    const cy = cssH / 2;
    const baseR = Math.min(cssW, cssH) * (state.standMode ? 0.30 : 0.27);
    const energy = Math.min(1, state.liveRms * 5.2);
    const r = baseR + Math.sin(nowMs / 820) * 4 + energy * 22;

    // Subtle breathing aura
    const glow = ctx2d.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.9);
    glow.addColorStop(0, state.hasCapturedSound ? 'rgba(155, 245, 244, 0.20)' : 'rgba(222, 193, 142, 0.12)');
    glow.addColorStop(0.6, 'rgba(222, 193, 142, 0.04)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx2d.fillStyle = glow;
    ctx2d.beginPath();
    ctx2d.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
    ctx2d.fill();

    // Seven concentric antique-bronze & celadon rings (MISOL Seven-Ring motif)
    ctx2d.save();
    ctx2d.translate(cx, cy);
    for (let i = 0; i < 7; i++) {
      const rr = r * (0.58 + i * 0.145);
      const speed = (i % 2 === 0 ? 1 : -1) * (0.00009 + i * 0.00002);
      ctx2d.save();
      ctx2d.rotate(nowMs * speed);
      ctx2d.strokeStyle = i % 2 === 0 ? pal.ringGold : pal.ringJade;
      ctx2d.lineWidth = i === 3 ? 1.5 : 1.0;
      const gapCount = i === 0 || i === 6 ? 2 : 3;
      const arcSpan = (Math.PI * 2) / gapCount;
      for (let k = 0; k < gapCount; k++) {
        ctx2d.beginPath();
        ctx2d.arc(0, 0, rr, k * arcSpan + 0.12, (k + 1) * arcSpan - 0.18);
        ctx2d.stroke();
      }
      ctx2d.restore();
    }
    ctx2d.restore();

    // Audio waveform ring
    ctx2d.save();
    ctx2d.strokeStyle = state.hasCapturedSound ? pal.waveActive : pal.waveIdle;
    ctx2d.lineWidth = state.hasCapturedSound ? 2.4 : 1.5;
    ctx2d.beginPath();
    const pts = 96;
    for (let i = 0; i <= pts; i++) {
      const ang = (i / pts) * Math.PI * 2;
      let amp = 0;
      if (state.micActive && timeBuf) {
        const idx = Math.floor((i / pts) * (timeBuf.length - 1));
        amp = timeBuf[idx] * 38;
      } else if (state.simRunning) {
        amp = (Math.sin(ang * 5 + nowMs * 0.012) * 0.6 + Math.sin(ang * 9 - nowMs * 0.009) * 0.4) * energy * 18;
      } else {
        amp = Math.sin(ang * 6 + nowMs * 0.002) * 2.2;
      }
      const rr = r + amp;
      const x = cx + Math.cos(ang) * rr;
      const y = cy + Math.sin(ang) * rr;
      if (i === 0) ctx2d.moveTo(x, y);
      else ctx2d.lineTo(x, y);
    }
    ctx2d.closePath();
    ctx2d.stroke();
    ctx2d.restore();

    // Center distance-legible typography (auto-wrapped for narrow mobile screens)
    const isNarrow = cssW < 480;
    const titlePx = isNarrow ? 15 : state.standMode ? 20 : 16;
    const subPx = isNarrow ? 12 : state.standMode ? 14.5 : 12.5;
    const maxTextW = Math.max(200, cssW - 44);
    const wrapLines = (text, fontStr) => {
      ctx2d.font = fontStr;
      if (ctx2d.measureText(text).width <= maxTextW) return [text];
      const hasSpaces = /\s/.test(text);
      const tokens = hasSpaces ? text.split(/\s+/) : Array.from(text);
      const sep = hasSpaces ? ' ' : '';
      const lines = [];
      let cur = '';
      for (const tok of tokens) {
        const next = cur ? cur + sep + tok : tok;
        if (cur && ctx2d.measureText(next).width > maxTextW) {
          lines.push(cur);
          cur = tok;
        } else {
          cur = next;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    };

    const drawCenteredBlock = (titleStr, subStr, ringPct) => {
      const tFont = `600 ${titlePx}px "Noto Serif TC", Georgia, serif`;
      const sFont = `400 ${subPx}px "Noto Serif TC", system-ui, sans-serif`;
      const tLines = wrapLines(titleStr, tFont);
      const sLines = wrapLines(subStr, sFont);
      const tLH = Math.round(titlePx * 1.42);
      const sLH = Math.round(subPx * 1.45);
      const totalH = tLines.length * tLH + 6 + sLines.length * sLH;
      let y = cy - totalH / 2 + tLH * 0.78;
      ctx2d.textAlign = 'center';
      ctx2d.fillStyle = pal.textPrimary;
      ctx2d.font = tFont;
      tLines.forEach((ln) => { ctx2d.fillText(ln, cx, y); y += tLH; });
      y += 6;
      ctx2d.fillStyle = ringPct !== null ? (state.theme === 'light' ? '#1f7a68' : '#9bf5f4') : pal.textMuted;
      ctx2d.font = sFont;
      sLines.forEach((ln) => { ctx2d.fillText(ln, cx, y); y += sLH; });
      if (ringPct !== null) {
        ctx2d.strokeStyle = pal.scan;
        ctx2d.lineWidth = 4;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r * 1.15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ringPct);
        ctx2d.stroke();
      }
    };

    if (state.phase === 'idle') {
      drawCenteredBlock(d.canvasIdleTitle, d.canvasIdleSub, null);
    } else if (state.hasCapturedSound) {
      const silentMs = nowMs - state.lastSoundMs;
      if (state.silenceDelayMs > 0 && silentMs > 180) {
        const pct = Math.min(1, silentMs / state.silenceDelayMs);
        drawCenteredBlock(d.canvasRecTitle, `${d.canvasCondense} ${Math.round(pct * 100)}%`, pct);
      } else {
        const recSec = ((nowMs - state.phraseStartMs) / 1000).toFixed(1);
        drawCenteredBlock(d.canvasRecTitle, `${recSec}s · ${d.canvasRecHint}`, null);
      }
    } else {
      drawCenteredBlock(d.canvasRecWaitTitle, d.canvasRecWaitSub, null);
    }
  }

  function drawRoundedRect(c, x, y, w, h, r) {
    c.beginPath();
    if (typeof c.roundRect === 'function') {
      c.roundRect(x, y, w, h, r);
    } else {
      c.moveTo(x + r, y);
      c.lineTo(x + w - r, y);
      c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r);
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r);
      c.quadraticCurveTo(x, y, x + r, y);
      c.closePath();
    }
  }

  function renderPitchPlot(c, box, frames, tonicPc, scaleMode, tempId, a4Hz, revealFrac, hoverX, isLive, statsOverlay) {
    const pal = getPalette();
    const d = tr();
    const { x: ox, y: oy, w, h } = box;
    const padL = state.standMode ? 76 : 64;
    const padR = 22;
    const padT = 40;
    const padB = 28;
    const plotX = ox + padL;
    const plotY = oy + padT;
    const plotW = Math.max(120, w - padL - padR);
    const plotH = Math.max(100, h - padT - padB);

    if (!frames.length) {
      c.textAlign = 'center';
      c.fillStyle = pal.textMuted;
      c.font = '500 14px "Noto Serif TC", sans-serif';
      c.fillText(d.canvasLiveWait, ox + w / 2, oy + h / 2);
      return;
    }

    let minM = Infinity;
    let maxM = -Infinity;
    frames.forEach((f) => { if (f.midi < minM) minM = f.midi; if (f.midi > maxM) maxM = f.midi; });
    let yMin = Math.floor(minM) - 0.85;
    let yMax = Math.ceil(maxM) + 0.85;
    if (yMax - yMin < 3.2) {
      const mid = (minM + maxM) / 2;
      yMin = mid - 1.6;
      yMax = mid + 1.6;
    }

    const tMin = frames[0].t;
    const tMax = Math.max(tMin + 800, frames[frames.length - 1].t);
    const xOf = (t) => plotX + ((t - tMin) / (tMax - tMin)) * plotW;
    const yOf = (m) => plotY + ((yMax - m) / (yMax - yMin)) * plotH;

    const firstNote = Math.ceil(yMin);
    const lastNote = Math.floor(yMax);
    const stepNote = lastNote - firstNote > 10 ? 2 : 1;

    for (let m = firstNote; m <= lastNote; m += stepNote) {
      const yEt = yOf(m);
      const targetOff = getTargetOffsetCents(m, tonicPc, tempId);
      const yTarget = yOf(m + targetOff / 100);

      const bandTop = yOf(m + (targetOff + state.toleranceCents) / 100);
      const bandBot = yOf(m + (targetOff - state.toleranceCents) / 100);
      c.fillStyle = pal.band;
      c.fillRect(plotX, bandTop, plotW, Math.max(1, bandBot - bandTop));

      c.save();
      c.setLineDash([4, 5]);
      c.strokeStyle = pal.etLine;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(plotX, yEt);
      c.lineTo(plotX + plotW, yEt);
      c.stroke();
      c.restore();

      c.strokeStyle = pal.targetLine;
      c.lineWidth = state.standMode ? 1.8 : 1.3;
      c.beginPath();
      c.moveTo(plotX, yTarget);
      c.lineTo(plotX + plotW, yTarget);
      c.stroke();

      c.textAlign = 'right';
      const labelPx = state.standMode ? 14 : 11.5;
      c.font = `700 ${labelPx}px "JetBrains Mono", monospace`;
      const isTonic = (((m % 12) + 12) % 12) === tonicPc;
      c.fillStyle = isTonic ? pal.scan : pal.textPrimary;
      c.fillText(midiToName(m, tonicPc, scaleMode), plotX - 10, yTarget + (state.standMode ? 5 : 4));

      if (Math.abs(targetOff) >= 3 && lastNote - firstNote <= 12) {
        c.textAlign = 'right';
        c.font = `500 ${state.standMode ? 11 : 9.5}px "JetBrains Mono", monospace`;
        c.fillStyle = pal.targetLine;
        c.fillText(`${targetOff > 0 ? '+' : ''}${targetOff.toFixed(1)}¢`, plotX + plotW - 4, yTarget - 4);
      }
    }

    const scanX = plotX + plotW * revealFrac;
    c.save();
    c.beginPath();
    c.rect(plotX - 4, plotY - 12, Math.max(0, scanX - plotX + 4), plotH + 24);
    c.clip();

    c.lineCap = 'round';
    c.lineJoin = 'round';
    const traceW = state.standMode ? 4.0 : 3.0;
    for (let i = 1; i < frames.length; i++) {
      const prev = frames[i - 1];
      const cur = frames[i];
      if (cur.t - prev.t > 180 || Math.abs(cur.midi - prev.midi) > 4.5) continue;
      const ev = evalPitch(cur.midi, tonicPc, tempId);
      const col = pitchColor(Math.abs(ev.targetCents));

      c.strokeStyle = col;
      c.globalAlpha = state.theme === 'light' ? 0.16 : 0.24;
      c.lineWidth = traceW * 3.1;
      c.beginPath();
      c.moveTo(xOf(prev.t), yOf(prev.midi));
      c.lineTo(xOf(cur.t), yOf(cur.midi));
      c.stroke();

      c.globalAlpha = 0.98;
      c.lineWidth = traceW;
      c.beginPath();
      c.moveTo(xOf(prev.t), yOf(prev.midi));
      c.lineTo(xOf(cur.t), yOf(cur.midi));
      c.stroke();
    }
    c.restore();
    c.globalAlpha = 1;

    if (revealFrac < 0.995) {
      const lg = c.createLinearGradient(scanX - 38, 0, scanX + 4, 0);
      lg.addColorStop(0, 'rgba(155,245,244,0)');
      lg.addColorStop(1, 'rgba(155,245,244,0.42)');
      c.fillStyle = lg;
      c.fillRect(scanX - 38, plotY, 42, plotH);

      c.strokeStyle = pal.scan;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(scanX, plotY);
      c.lineTo(scanX, plotY + plotH);
      c.stroke();
    }

    // Distance-legible summary badge (visible when not hovering inspector)
    if (statsOverlay && hoverX === null && !isLive) {
      const badgeText = `${statsOverlay.accuracy}% · ${fmtCents(statsOverlay.avgBias)}`;
      const badgeW = state.standMode ? 176 : 138;
      const badgeH = state.standMode ? 42 : 30;
      const bx = ox + w - badgeW - 14;
      const by = oy + 2;
      c.fillStyle = pal.badgeBg;
      c.strokeStyle = statsOverlay.accuracy >= 80 ? pal.ok : statsOverlay.accuracy >= 55 ? pal.warn : pal.off;
      c.lineWidth = 1.6;
      drawRoundedRect(c, bx, by, badgeW, badgeH, badgeH / 2);
      c.fill();
      c.stroke();
      c.textAlign = 'center';
      c.fillStyle = statsOverlay.accuracy >= 80 ? pal.ok : statsOverlay.accuracy >= 55 ? pal.warn : pal.off;
      c.font = `700 ${state.standMode ? 19 : 13.5}px "JetBrains Mono", monospace`;
      c.fillText(badgeText, bx + badgeW / 2, by + (state.standMode ? 27 : 20));
    }

    // Time ticks
    c.textAlign = 'center';
    c.fillStyle = pal.textMuted;
    c.font = `500 ${state.standMode ? 11.5 : 10}px "JetBrains Mono", monospace`;
    const spanSec = (tMax - tMin) / 1000;
    const tickCount = Math.min(6, Math.max(2, Math.floor(plotW / 115)));
    for (let k = 0; k <= tickCount; k++) {
      const frac = k / tickCount;
      c.fillText(`${(spanSec * frac).toFixed(1)}s`, plotX + plotW * frac, oy + h - 8);
    }

    if (hoverX !== null && !isLive) {
      const insp = $('canvas-inspector');
      if (hoverX >= plotX && hoverX <= plotX + plotW) {
        const targetT = tMin + ((hoverX - plotX) / plotW) * (tMax - tMin);
        let nearestFrame = frames[0];
        let bestDist = Infinity;
        for (const f of frames) {
          const dist = Math.abs(f.t - targetT);
          if (dist < bestDist) { bestDist = dist; nearestFrame = f; }
        }
        if (bestDist < 260) {
          const fx = xOf(nearestFrame.t);
          const fy = yOf(nearestFrame.midi);
          const ev = evalPitch(nearestFrame.midi, tonicPc, tempId);
          const col = pitchColor(Math.abs(ev.targetCents));
          const beat = calcHarmonicBeatHz(nearestFrame.hz, ev.nearest, tonicPc, a4Hz);

          c.strokeStyle = pal.scan;
          c.globalAlpha = 0.45;
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(fx, plotY);
          c.lineTo(fx, plotY + plotH);
          c.stroke();
          c.globalAlpha = 1;

          c.fillStyle = col;
          c.beginPath();
          c.arc(fx, fy, 6.5, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = pal.bgEdge;
          c.lineWidth = 2;
          c.stroke();

          insp.classList.remove('hidden');
          $('insp-note').textContent = midiToName(ev.nearest, tonicPc, scaleMode);
          $('insp-degree').textContent = getScaleDegree(ev.nearest, tonicPc, scaleMode);
          $('insp-hz').textContent = `${nearestFrame.hz.toFixed(1)} Hz`;
          $('insp-target-lbl').textContent = `${d.inspTargetPrefix}${getTempShort(tempId)}`;
          $('insp-target-cents').textContent = fmtCents(ev.targetCents);
          $('insp-target-cents').style.color = col;
          $('insp-et-cents').textContent = fmtCents(ev.etCents);
          $('insp-beat-hz').textContent = beat < 0.35 ? d.beatLock : `${beat.toFixed(1)} ${d.beatUnit}`;
        } else {
          insp.classList.add('hidden');
        }
      } else {
        insp.classList.add('hidden');
      }
    }
  }

  function renderLoop(nowMs) {
    if (document.hidden && !state.micActive && !state.simRunning) {
      rafId = null;
      return;
    }
    pollMicrophone(nowMs);
    drawBackdrop(ctx2d, cssW, cssH, nowMs, state.liveRms);

    if (state.phase === 'revealed' && state.revealProgress < 1) {
      const dt = (nowMs - state.revealStartMs) / 640;
      state.revealProgress = Math.min(1, 1 - Math.pow(1 - Math.max(0, dt), 3));
    }

    const legend = $('canvas-legend');
    const telemetry = $('hud-telemetry');
    const isLivePlot = state.mode === 'live' && (state.micActive || state.simRunning);
    const isRevealedPlot = state.phase === 'revealed' && state.activeTake;
    if (telemetry) telemetry.classList.toggle('hidden', Boolean(isLivePlot || isRevealedPlot));

    if (isLivePlot) {
      legend.classList.remove('hidden');
      $('legend-target-name').textContent = `${getTempShort()} (${getKeyLabel()})`;
      renderPitchPlot(ctx2d, { x: 0, y: 12, w: cssW, h: cssH - 12 }, state.liveRing, state.tonicPc, state.scaleMode, state.temperament, state.a4Hz, 1, null, true, null);
    } else if (isRevealedPlot) {
      const tk = state.activeTake;
      const re = getCachedAnalysis(tk);
      legend.classList.remove('hidden');
      $('legend-target-name').textContent = `${getTempShort()} (${getKeyLabel()})`;
      renderPitchPlot(ctx2d, { x: 0, y: 12, w: cssW, h: cssH - 12 }, tk.frames, state.tonicPc, state.scaleMode, state.temperament, tk.a4Hz, state.revealProgress, state.hoverX, false, re.stats);
      if (state.hoverX === null) $('canvas-inspector').classList.add('hidden');
    } else {
      legend.classList.add('hidden');
      $('canvas-inspector').classList.add('hidden');
      drawSevenRingAstrolabe(nowMs);
    }

    rafId = requestAnimationFrame(renderLoop);
  }

  /* ========== 11. 1200×680 MISOL 報告圖卡 ========== */
  function renderReportCardCanvas() {
    const tk = state.activeTake;
    if (!tk) return;
    const d = tr();
    const pal = getPalette();
    const rc = $('report-preview-canvas');
    const c = rc.getContext('2d');
    const W = 1200;
    const H = 680;

    const re = getCachedAnalysis(tk);
    const st = re.stats;
    if (!st) return;

    const bg = c.createRadialGradient(W * 0.5, H * 0.25, 40, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, pal.bgCenter);
    bg.addColorStop(0.55, pal.bgMid);
    bg.addColorStop(1, pal.bgEdge);
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    // Frame border & corner brackets
    c.strokeStyle = pal.ringGold;
    c.lineWidth = 1.5;
    c.strokeRect(24, 24, W - 48, H - 48);
    c.strokeStyle = state.theme === 'light' ? '#7d5427' : '#dec18e';
    c.lineWidth = 3;
    [[24, 24, 1, 1], [W - 24, 24, -1, 1], [24, H - 24, 1, -1], [W - 24, H - 24, -1, -1]].forEach(([x, y, dx, dy]) => {
      c.beginPath();
      c.moveTo(x, y + dy * 18);
      c.lineTo(x, y);
      c.lineTo(x + dx * 18, y);
      c.stroke();
    });

    // MISOL 4-point star emblem
    c.fillStyle = state.theme === 'light' ? 'rgba(125, 84, 39, 0.14)' : 'rgba(222, 193, 142, 0.14)';
    c.strokeStyle = state.theme === 'light' ? 'rgba(125, 84, 39, 0.45)' : 'rgba(222, 193, 142, 0.55)';
    c.lineWidth = 1.5;
    drawRoundedRect(c, 48, 46, 52, 52, 14);
    c.fill();
    c.stroke();
    c.fillStyle = state.theme === 'light' ? '#7d5427' : '#dec18e';
    c.beginPath();
    c.moveTo(74, 56);
    c.lineTo(78, 68);
    c.lineTo(90, 72);
    c.lineTo(78, 76);
    c.lineTo(74, 88);
    c.lineTo(70, 76);
    c.lineTo(58, 72);
    c.lineTo(70, 68);
    c.closePath();
    c.fill();

    const customPiece = $('report-piece-input').value.trim();
    c.textAlign = 'left';
    c.fillStyle = pal.textPrimary;
    c.font = '600 26px "Cormorant Garamond", "Noto Serif TC", serif';
    c.fillText(d.reportTitle, 116, 70);

    c.fillStyle = pal.textMuted;
    c.font = '400 13.5px "Noto Serif TC", sans-serif';
    c.fillText(customPiece || `${tk.label} · ${tk.timestamp}`, 116, 94);

    const metaTxt = `${getKeyLabel()}  |  ${getTempName()}  |  A4 = ${tk.a4Hz.toFixed(1)} Hz`;
    c.textAlign = 'right';
    c.fillStyle = state.theme === 'light' ? '#1f7a68' : '#9bf5f4';
    c.font = '700 13px "JetBrains Mono", "Noto Serif TC", monospace';
    c.fillText(metaTxt, W - 50, 72);
    c.fillStyle = pal.textMuted;
    c.font = '500 11.5px "JetBrains Mono", monospace';
    c.fillText(`TOLERANCE ±${state.toleranceCents}¢  //  SPECULUM BOREALE`, W - 50, 94);

    // Plot area
    c.fillStyle = state.theme === 'light' ? 'rgba(248, 244, 236, 0.85)' : 'rgba(3, 11, 17, 0.78)';
    c.strokeStyle = pal.ringGold;
    c.lineWidth = 1.2;
    drawRoundedRect(c, 48, 118, W - 96, 305, 18);
    c.fill();
    c.stroke();

    const prevStand = state.standMode;
    state.standMode = false;
    renderPitchPlot(c, { x: 48, y: 118, w: W - 96, h: 305 }, tk.frames, state.tonicPc, state.scaleMode, state.temperament, tk.a4Hz, 1, null, false, null);
    state.standMode = prevStand;

    const biasStr = Math.abs(st.avgBias) < 2.2
      ? `${d.biasStable} (${fmtCents(st.avgBias)})`
      : st.avgBias > 0 ? `${d.biasHigh} ${fmtCents(st.avgBias)}` : `${d.biasLow} ${fmtCents(st.avgBias)}`;
    const statsData = [
      { lbl: d.statAcc, val: `${st.accuracy}%`, col: st.accuracy >= 80 ? pal.ok : st.accuracy >= 55 ? pal.warn : pal.off },
      { lbl: d.statBias, val: biasStr, col: pal.textPrimary },
      { lbl: d.statCount, val: `${st.noteCount} / ${st.durationSec.toFixed(1)}s`, col: pal.textPrimary },
      { lbl: d.statVib, val: st.avgVib >= 8 ? `±${(st.avgVib / 2).toFixed(0)}¢` : d.vibStraight, col: state.theme === 'light' ? '#7d5427' : '#dec18e' },
    ];
    const cardW = (W - 96 - 36) / 4;
    statsData.forEach((sd, i) => {
      const x = 48 + i * (cardW + 12);
      const y = 440;
      c.fillStyle = state.theme === 'light' ? 'rgba(248, 244, 236, 0.92)' : 'rgba(11, 28, 38, 0.88)';
      c.strokeStyle = pal.ringGold;
      drawRoundedRect(c, x, y, cardW, 74, 14);
      c.fill();
      c.stroke();
      c.textAlign = 'left';
      c.fillStyle = pal.textMuted;
      c.font = '500 12px "Noto Serif TC", sans-serif';
      c.fillText(sd.lbl, x + 18, y + 26);
      c.fillStyle = sd.col;
      c.font = '700 21px "JetBrains Mono", "Noto Serif TC", monospace';
      c.fillText(sd.val, x + 18, y + 56);
    });

    const shownSegs = re.segments.slice(0, 6);
    if (shownSegs.length) {
      const gap = 10;
      const sw = (W - 96 - gap * (shownSegs.length - 1)) / shownSegs.length;
      shownSegs.forEach((s, i) => {
        const x = 48 + i * (sw + gap);
        const y = 530;
        const col = pitchColor(Math.abs(s.targetCents));
        c.fillStyle = state.theme === 'light' ? 'rgba(248, 244, 236, 0.9)' : 'rgba(7, 21, 30, 0.92)';
        c.strokeStyle = col;
        c.globalAlpha = 0.65;
        drawRoundedRect(c, x, y, sw, 82, 12);
        c.fill();
        c.stroke();
        c.globalAlpha = 1;

        c.textAlign = 'left';
        c.fillStyle = pal.textPrimary;
        c.font = '700 16px "JetBrains Mono", monospace';
        c.fillText(s.name, x + 12, y + 26);

        c.fillStyle = pal.textMuted;
        c.font = '500 11px "JetBrains Mono", sans-serif';
        c.fillText(`${s.degree} (${s.ratio})`, x + 12, y + 46);

        c.fillStyle = col;
        c.font = '700 14px "JetBrains Mono", monospace';
        c.fillText(fmtCents(s.targetCents), x + 12, y + 68);

        c.textAlign = 'right';
        c.fillStyle = pal.textMuted;
        c.font = '500 10.5px "JetBrains Mono", monospace';
        c.fillText(`${s.actualHz.toFixed(1)}Hz`, x + sw - 10, y + 68);
      });
    }

    c.textAlign = 'left';
    c.fillStyle = pal.textMuted;
    c.font = '500 11.5px "JetBrains Mono", monospace';
    c.fillText('SKYWOLF ACADEMY  //  SPECULUM BOREALE', 48, H - 36);
    c.textAlign = 'right';
    c.fillText('LOCAL-ONLY ACOUSTIC ANALYSIS · ZERO UPLOAD', W - 48, H - 36);
  }

  /* ========== 12. UI 渲染與六語系同步 ========== */
  function renderAnalysisBar() {
    const bar = $('analysis-bar');
    const tk = state.activeTake;
    const d = tr();
    if (!tk || state.phase !== 'revealed') {
      bar.classList.add('hidden');
      return;
    }
    const re = getCachedAnalysis(tk);
    const st = re.stats;
    if (!st) { bar.classList.add('hidden'); return; }

    bar.classList.remove('hidden');
    const accEl = $('stat-accuracy');
    accEl.textContent = `${st.accuracy}%`;
    accEl.className = `stat-val ${st.accuracy >= 80 ? 'is-ok' : st.accuracy >= 55 ? 'is-warn' : 'is-off'}`;

    const biasTxt = Math.abs(st.avgBias) < 2.2
      ? `${d.biasStable} (${fmtCents(st.avgBias)})`
      : st.avgBias > 0 ? `${d.biasHigh} ${fmtCents(st.avgBias)}` : `${d.biasLow} ${fmtCents(st.avgBias)}`;
    $('stat-bias').textContent = biasTxt;
    $('stat-count').textContent = `${st.noteCount} / ${st.durationSec.toFixed(1)}s`;
    $('stat-vibrato').textContent = st.avgVib >= 8 ? `±${(st.avgVib / 2).toFixed(0)}¢` : d.vibStraight;
    $('btn-play-ram').classList.toggle('hidden', !tk.audioUrl);

    $('note-segments-list').innerHTML = re.segments.length
      ? re.segments.map((s, idx) => {
          const absC = Math.abs(s.targetCents);
          const cls = absC <= state.toleranceCents ? 'ok' : absC <= state.toleranceCents * 2.2 ? 'warn' : 'off';
          const scoopTxt = Math.abs(s.scoopCents) >= 6 ? `${d.scoopPrefix}${fmtCents(s.scoopCents)}` : d.scoopOk;
          const beatTxt = s.beatHz < 0.35 ? d.noBeat : `${s.beatHz.toFixed(1)} Hz`;
          return `<button type="button" data-play-seg="${s.midiInt}" class="seg-card ${cls}">
            <div class="seg-card-top">
              <div><span style="font-size:10px;opacity:.6;font-family:var(--font-mono)">#${idx + 1} </span><span class="seg-card-name">${s.name}</span> <span style="font-size:11px;opacity:.8">${s.degree}</span></div>
              <span class="seg-card-cents">${fmtCents(s.targetCents)}</span>
            </div>
            <div class="seg-card-sub"><span>${s.actualHz.toFixed(1)} → ${s.targetHz.toFixed(1)}Hz</span><span>${s.ratio}</span></div>
            <div class="seg-card-sub"><span>${scoopTxt}</span><span>${beatTxt}</span></div>
          </button>`;
        }).join('')
      : `<div style="font-size:12px;color:var(--text-muted)">${d.segEmpty}</div>`;
  }

  function renderHistoryList() {
    const d = tr();
    $('history-count').textContent = String(state.history.length);
    const wrap = $('history-list');
    if (!state.history.length) {
      wrap.innerHTML = `<span class="history-empty">${d.histEmpty}</span>`;
      return;
    }
    wrap.innerHTML = state.history.map((tk) => {
      const on = state.activeTake && state.activeTake.id === tk.id && state.phase === 'revealed';
      return `<button type="button" data-load-take="${tk.id}" class="mini-chip ${on ? 'is-active' : ''}">${tk.label} · ${tk.stats.accuracy}%</button>`;
    }).join('');
  }

  function syncControlsUI() {
    const d = tr();
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-stand', String(state.standMode));

    const themeBtn = $('btn-theme');
    themeBtn.textContent = state.theme === 'dark' ? '☀' : '☾';
    themeBtn.title = state.theme === 'dark' ? d.themeToLight : d.themeToDark;
    themeBtn.setAttribute('aria-label', themeBtn.title);

    const standBtn = $('btn-stand-mode');
    standBtn.classList.toggle('is-on', state.standMode);
    standBtn.setAttribute('aria-pressed', String(state.standMode));
    standBtn.textContent = state.standMode ? d.standActive : d.standBtn;

    const setModePair = (bId, lId) => {
      $(bId).className = state.mode === 'blind' ? 'is-active' : '';
      $(lId).className = state.mode === 'live' ? 'is-jade' : '';
    };
    setModePair('mode-blind-btn', 'mode-live-btn');
    setModePair('mode-blind-btn-m', 'mode-live-btn-m');

    const micBtn = $('btn-mic-toggle');
    $('mic-btn-label').textContent = state.micActive ? d.btnMicStop : d.btnMicStart;
    micBtn.className = state.micActive ? 'btn btn-danger' : 'btn btn-jade';
    if ($('mic-meter-wrap')) $('mic-meter-wrap').classList.toggle('hidden', !state.micActive);

    $('drone-active-badge').classList.toggle('hidden', !state.droneOn);
    $('drone-icon').textContent = state.droneOn ? '■' : '▶';
    $('drone-btn-text').textContent = state.droneOn ? d.droneStop : d.droneStart;
    $('btn-drone-toggle').className = state.droneOn ? 'btn btn-jade is-active' : 'btn btn-jade';

    $('scale-major-btn').className = state.scaleMode === 'major' ? 'is-active' : '';
    $('scale-minor-btn').className = state.scaleMode === 'minor' ? 'is-jade' : '';

    const labels = state.scaleMode === 'minor' ? TONIC_LABELS_MINOR : TONIC_LABELS_MAJOR;
    if ($('oct-display')) $('oct-display').textContent = `Oct ${state.tonicOct}`;
    $('tonic-hz-readout').textContent = `${midiToName(getTonicDroneMidi())} = ${getTonicDroneFreq().toFixed(2)} Hz`;
    $('tonic-grid').innerHTML = labels.map((n, pc) => {
      const on = state.tonicPc === pc;
      return `<button type="button" data-tonic="${pc}" class="tonic-btn ${on ? 'is-active' : ''}">${n}</button>`;
    }).join('');

    $('ds-temp-ji').className = state.dsUseJI ? 'is-ok' : '';
    $('ds-temp-et').className = !state.dsUseJI ? 'is-warn' : '';
    $('ds-interval-grid').innerHTML = DOUBLE_STOP_INTERVALS.map((iv) => {
      const on = state.dsInterval === iv.id;
      return `<button type="button" data-ds-iv="${iv.id}" class="ds-btn ${on ? 'is-active' : ''}">${iv.label}</button>`;
    }).join('');

    const ds = getDoubleStopInfo();
    if (ds.f2) {
      $('ds-readout-upper').textContent = `${ds.upperName} (${ds.f2.toFixed(1)}Hz)`;
      $('ds-readout-beat').textContent = ds.beatHz < 0.05 ? d.dsBeatLock : `${ds.beatHz.toFixed(2)} ${d.dsBeatMoving}`;
      $('ds-readout-beat').className = `tele-v ${ds.beatHz < 0.05 ? 'is-ok' : 'is-warn'}`;
      $('ds-readout-tartini').textContent = ds.tartiniHz >= 27 ? `${ds.tartiniName} (${ds.tartiniHz.toFixed(1)}Hz)` : '--';
    } else {
      $('ds-readout-upper').textContent = d.dsSingle;
      $('ds-readout-beat').textContent = '--';
      $('ds-readout-beat').className = 'tele-v';
      $('ds-readout-tartini').textContent = '--';
    }

    $('open-string-presets').innerHTML = OPEN_STRING_PRESETS.map((p, i) =>
      `<button type="button" data-open-str="${i}" class="mini-chip">${p.label}</button>`
    ).join('');

    $('a4-display').textContent = `${state.a4Hz.toFixed(1)} Hz`;
    $('a4-slider').value = String(state.a4Hz);
    document.querySelectorAll('.a4-preset').forEach((b) => {
      const on = Math.abs(parseFloat(b.dataset.a4Preset) - state.a4Hz) < 0.05;
      b.classList.toggle('is-active', on);
    });

    document.querySelectorAll('.voice-btn').forEach((b) => {
      const v = b.dataset.droneVoice;
      b.classList.toggle('is-active', v === state.droneVoice);
      if (d.voices && d.voices[v]) b.textContent = d.voices[v];
    });
    $('drone-vol').value = String(Math.round(state.droneVol * 100));
    $('drone-vol-label').textContent = `${Math.round(state.droneVol * 100)}%`;

    document.querySelectorAll('.temp-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.temp === state.temperament);
    });
    $('sel-silence').value = String(state.silenceDelayMs);
    $('sel-tolerance').value = String(state.toleranceCents);
    if ($('sel-mic-sens')) $('sel-mic-sens').value = state.micSens;

    // Sticky Stand Dock sync
    const dockDrone = $('dock-drone');
    dockDrone.classList.toggle('is-drone-on', state.droneOn);
    $('dock-drone-lbl').textContent = `${d.dockDrone}${state.droneOn ? ' ■' : ''}`;
    const dockMic = $('dock-mic');
    dockMic.classList.toggle('is-mic-on', state.micActive);
    $('dock-mic-lbl').textContent = state.micActive ? d.btnMicStop : d.dockMic;
    const canReveal = state.mode === 'blind' && state.micActive && state.hasCapturedSound;
    const dockAction = $('dock-action');
    dockAction.classList.toggle('is-reveal', canReveal);
    $('dock-action-lbl').textContent = canReveal ? d.dockReveal : d.dockSim;

    // Stage status bar
    const dot = $('stage-dot');
    const txt = $('stage-status');
    $('btn-reveal-now').classList.toggle('hidden', !canReveal);
    $('hud-telemetry').textContent = `SPECULUM // ${getKeyLabel()} // ${getTempShort()} // A4=${state.a4Hz.toFixed(1)}Hz`;

    if (state.simRunning) {
      dot.className = 'status-dot is-sim';
      txt.textContent = d.statusSim;
    } else if (state.micActive) {
      dot.className = 'status-dot is-rec';
      txt.textContent = state.mode === 'blind'
        ? (state.hasCapturedSound ? d.statusListeningRec : d.statusListeningWait)
        : d.statusLive;
    } else if (state.phase === 'revealed' && state.activeTake) {
      dot.className = 'status-dot is-ok';
      txt.textContent = `${d.statusRevealedPrefix}${state.activeTake.label}${d.statusRevealedSuffix}`;
    } else {
      dot.className = 'status-dot';
      txt.textContent = d.statusIdle;
    }
  }

  function applyLanguage(lang) {
    currentLang = SUPPORTED_LANGS.includes(lang) ? lang : 'zh-Hant';
    document.documentElement.lang = currentLang;
    try { localStorage.setItem(LS_LANG, currentLang); } catch {}
    const d = tr();
    document.title = d.metaTitle;
    const setText = (id, val) => { const el = $(id); if (el && val !== undefined) el.textContent = val; };

    const sel = $('langSelect');
    if (sel) sel.value = currentLang;

    setText('brand-title', d.brandTitle);
    setText('brand-sub', d.brandSub);
    setText('back-main-link', d.backMain);
    setText('to-repertoire-link', d.toRepertoire);
    setText('mode-blind-btn', d.modeBlind);
    setText('mode-live-btn', d.modeLive);
    setText('mode-blind-btn-m', d.modeBlind);
    setText('mode-live-btn-m', d.modeLive);
    setText('btn-help', d.helpBtn);
    setText('hero-kicker', d.kicker);
    setText('btn-reveal-now', d.btnRevealNow);
    setText('btn-sim-violin', d.btnSim);

    setText('legend-et-name', d.legendET);
    setText('legend-lock-name', d.legendLock);
    setText('legend-warn-name', d.legendWarn);
    setText('legend-off-name', d.legendOff);
    setText('insp-et-lbl', d.inspET);
    setText('insp-beat-lbl', d.inspBeat);

    setText('lbl-stat-acc', d.statAcc);
    setText('lbl-stat-bias', d.statBias);
    setText('lbl-stat-count', d.statCount);
    setText('lbl-stat-vib', d.statVib);
    setText('btn-play-ram', d.btnPlayRam);
    setText('btn-play-ideal', d.btnPlayIdeal);
    setText('btn-export-card', d.btnExportCard);
    setText('btn-clear-trace', d.btnClearTrace);
    setText('seg-hint-txt', d.segHint);

    setText('drone-title', d.droneTitle);
    setText('drone-sub', d.droneSub);
    setText('drone-active-badge', d.droneBadge);
    setText('lbl-tonic-mode', d.tonicModeLbl);
    setText('scale-major-btn', d.scaleMajor);
    setText('scale-minor-btn', d.scaleMinor);
    setText('lbl-ds-title', d.dsTitle);
    setText('ds-temp-ji', d.dsJI);
    setText('ds-temp-et', d.dsET);
    setText('lbl-ds-upper', d.dsUpper);
    setText('lbl-ds-beat', d.dsBeat);
    setText('lbl-ds-tartini', d.dsTartini);
    setText('lbl-open-str', d.openStrLbl);
    setText('lbl-a4', d.a4Label);
    setText('lbl-voice', d.voiceLabel);
    setText('lbl-vol', d.volLabel);

    setText('temp-title', d.tempTitle);
    setText('temp-sub', d.tempSub);
    setText('temp-ji-name', d.tempJI);
    setText('temp-ji-desc', d.tempJIDesc);
    setText('temp-pyth-name', d.tempPyth);
    setText('temp-pyth-desc', d.tempPythDesc);
    setText('temp-et-name', d.tempET);
    setText('temp-et-desc', d.tempETDesc);
    setText('lbl-silence', d.lblSilence);
    setText('lbl-tol', d.lblTol);
    setText('lbl-mic-sens', d.lblMicSens);
    Array.from($('sel-silence').options).forEach((o, i) => { if (d.silenceOpts[i]) o.textContent = d.silenceOpts[i]; });
    Array.from($('sel-tolerance').options).forEach((o, i) => { if (d.tolOpts[i]) o.textContent = d.tolOpts[i]; });
    if ($('sel-mic-sens') && Array.isArray(d.micSensOpts)) {
      Array.from($('sel-mic-sens').options).forEach((o, i) => { if (d.micSensOpts[i]) o.textContent = d.micSensOpts[i]; });
    }
    setText('lbl-hist-title', d.histTitle);

    setText('report-modal-title', d.reportTitle);
    setText('btn-close-report', d.closeBtn);
    $('report-piece-input').placeholder = d.reportPlaceholder;
    setText('btn-download-png', d.reportDownload);

    setText('help-modal-title', d.helpTitle);
    setText('btn-close-help', d.closeBtn);
    $('help-modal-body').innerHTML = d.helpItems.map((h) => `<p>${h}</p>`).join('') + `<p style="color:var(--text-muted);font-size:12px">${d.helpPrivacy}</p>`;

    setText('footer-note-text', d.footerNote);
    setText('footer-home-link', d.backMain);
    setText('footer-rep-link', d.toRepertoire);

    syncControlsUI();
    renderAnalysisBar();
    renderHistoryList();
  }

  /* ========== 13. 事件綁定 ========== */
  function setA4(val) {
    state.a4Hz = Math.max(410, Math.min(448, Math.round(val * 2) / 2));
    savePrefs();
    updateDronePitchSmooth();
    syncControlsUI();
  }

  function bindEvents() {
    const setMode = (m) => {
      state.mode = m;
      if (state.micActive && m === 'blind' && !mediaRecorder) startEphemeralRecorder();
      syncControlsUI();
    };
    $('mode-blind-btn').addEventListener('click', () => setMode('blind'));
    $('mode-live-btn').addEventListener('click', () => setMode('live'));
    $('mode-blind-btn-m').addEventListener('click', () => setMode('blind'));
    $('mode-live-btn-m').addEventListener('click', () => setMode('live'));

    $('btn-theme').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      savePrefs();
      syncControlsUI();
      if (!$('report-overlay').classList.contains('hidden')) renderReportCardCanvas();
    });
    $('btn-stand-mode').addEventListener('click', () => {
      state.standMode = !state.standMode;
      savePrefs();
      syncControlsUI();
      setTimeout(resizeCanvas, 260);
    });
    $('langSelect').addEventListener('change', (e) => {
      applyLanguage(e.target.value);
    });

    const toggleMic = () => (state.micActive ? stopMic() : startMic());
    const toggleDrone = () => (state.droneOn ? stopDrone(false) : startDrone());
    const triggerRevealOrSim = () => {
      if (state.mode === 'blind' && state.micActive && state.hasCapturedSound) {
        finishTakeWithAudio(tr().liveLabel);
      } else {
        runViolinSimulation();
      }
    };

    $('btn-mic-toggle').addEventListener('click', toggleMic);
    $('btn-reveal-now').addEventListener('click', () => { if (state.hasCapturedSound) finishTakeWithAudio(tr().liveLabel); });
    $('btn-sim-violin').addEventListener('click', runViolinSimulation);
    $('btn-drone-toggle').addEventListener('click', toggleDrone);

    // Sticky Stand Dock
    $('dock-drone').addEventListener('click', toggleDrone);
    $('dock-mic').addEventListener('click', toggleMic);
    $('dock-action').addEventListener('click', triggerRevealOrSim);

    $('scale-major-btn').addEventListener('click', () => { state.scaleMode = 'major'; syncControlsUI(); renderAnalysisBar(); });
    $('scale-minor-btn').addEventListener('click', () => { state.scaleMode = 'minor'; syncControlsUI(); renderAnalysisBar(); });

    $('tonic-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tonic]');
      if (!b) return;
      state.tonicPc = parseInt(b.dataset.tonic, 10);
      updateDronePitchSmooth();
      syncControlsUI();
      renderAnalysisBar();
    });
    if ($('oct-dec')) $('oct-dec').addEventListener('click', () => {
      state.tonicOct = Math.max(1, state.tonicOct - 1);
      updateDronePitchSmooth();
      syncControlsUI();
    });
    if ($('oct-inc')) $('oct-inc').addEventListener('click', () => {
      state.tonicOct = Math.min(5, state.tonicOct + 1);
      updateDronePitchSmooth();
      syncControlsUI();
    });

    $('ds-interval-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ds-iv]');
      if (!b) return;
      state.dsInterval = b.dataset.dsIv;
      if (state.droneOn) updateDronePitchSmooth();
      syncControlsUI();
    });
    $('ds-temp-ji').addEventListener('click', () => { state.dsUseJI = true; updateDronePitchSmooth(); syncControlsUI(); });
    $('ds-temp-et').addEventListener('click', () => { state.dsUseJI = false; updateDronePitchSmooth(); syncControlsUI(); });

    $('open-string-presets').addEventListener('click', (e) => {
      const b = e.target.closest('[data-open-str]');
      if (!b) return;
      const p = OPEN_STRING_PRESETS[parseInt(b.dataset.openStr, 10)];
      if (!p) return;
      state.tonicPc = p.pc;
      state.tonicOct = p.oct;
      state.dsInterval = p.ds;
      state.scaleMode = p.mode;
      state.dsUseJI = true;
      startDrone();
      renderAnalysisBar();
      showToast(`${p.label} (${state.a4Hz.toFixed(1)} Hz)`);
    });

    $('a4-slider').addEventListener('input', (e) => setA4(parseFloat(e.target.value)));
    $('a4-dec').addEventListener('click', () => setA4(state.a4Hz - 0.5));
    $('a4-inc').addEventListener('click', () => setA4(state.a4Hz + 0.5));
    document.querySelectorAll('.a4-preset').forEach((b) => b.addEventListener('click', () => setA4(parseFloat(b.dataset.a4Preset))));

    document.querySelectorAll('.voice-btn').forEach((b) => b.addEventListener('click', () => {
      state.droneVoice = b.dataset.droneVoice;
      savePrefs();
      if (state.droneOn) startDrone();
      else syncControlsUI();
    }));
    $('drone-vol').addEventListener('input', (e) => {
      state.droneVol = (parseInt(e.target.value, 10) || 32) / 100;
      savePrefs();
      if (droneNodes && audioCtx) droneNodes.master.gain.setTargetAtTime(state.droneVol * 0.48, audioCtx.currentTime, 0.03);
      syncControlsUI();
    });

    document.querySelectorAll('.temp-btn').forEach((b) => b.addEventListener('click', () => {
      state.temperament = b.dataset.temp;
      savePrefs();
      syncControlsUI();
      renderAnalysisBar();
    }));
    $('sel-silence').addEventListener('change', (e) => { state.silenceDelayMs = parseInt(e.target.value, 10) || 0; savePrefs(); });
    $('sel-tolerance').addEventListener('change', (e) => { state.toleranceCents = parseInt(e.target.value, 10) || 8; savePrefs(); renderAnalysisBar(); });
    if ($('sel-mic-sens')) $('sel-mic-sens').addEventListener('change', (e) => {
      state.micSens = ['near', 'stand', 'high'].includes(e.target.value) ? e.target.value : 'stand';
      savePrefs();
    });

    $('btn-play-ram').addEventListener('click', () => {
      if (!state.activeTake || !state.activeTake.audioUrl) return;
      new Audio(state.activeTake.audioUrl).play().catch(() => {});
    });
    $('btn-play-ideal').addEventListener('click', () => {
      if (!state.activeTake) return;
      stopIdealPlayback();
      const re = getCachedAnalysis(state.activeTake);
      if (!re.segments.length) return;
      re.segments.forEach((seg, i) => {
        const tid = setTimeout(() => playSinglePureNote(seg.midiInt, 0.72, state.tonicPc, state.temperament, state.activeTake.a4Hz), i * 520);
        idealTimers.push(tid);
      });
    });

    $('btn-export-card').addEventListener('click', () => {
      if (!state.activeTake) return;
      renderReportCardCanvas();
      $('report-overlay').classList.remove('hidden');
    });
    $('report-piece-input').addEventListener('input', renderReportCardCanvas);
    $('btn-close-report').addEventListener('click', () => $('report-overlay').classList.add('hidden'));
    $('report-overlay').addEventListener('click', (e) => { if (e.target === $('report-overlay')) $('report-overlay').classList.add('hidden'); });
    $('btn-download-png').addEventListener('click', () => {
      const rc = $('report-preview-canvas');
      const a = document.createElement('a');
      a.download = `misol-speculum-report-${Date.now()}.png`;
      a.href = rc.toDataURL('image/png');
      a.click();
      showToast('PNG 1200×680');
    });

    $('note-segments-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-play-seg]');
      if (!b) return;
      stopIdealPlayback();
      const m = parseInt(b.dataset.playSeg, 10);
      playSinglePureNote(m, 1.1);
      showToast(`${midiToName(m)} (${getTargetRatio(m)})`);
    });

    $('btn-clear-trace').addEventListener('click', () => {
      stopIdealPlayback();
      state.activeTake = null;
      state.phase = state.micActive ? 'listening' : 'idle';
      renderAnalysisBar();
      renderHistoryList();
      syncControlsUI();
    });

    $('history-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-load-take]');
      if (!b) return;
      const found = state.history.find((t) => t.id === b.dataset.loadTake);
      if (found) {
        stopIdealPlayback();
        state.activeTake = found;
        state.phase = 'revealed';
        triggerCinematicReveal();
        renderAnalysisBar();
        renderHistoryList();
        syncControlsUI();
      }
    });

    // Canvas hover / touch inspect + tap-to-reveal (hands-free stand ergonomics)
    const setHoverFromClientX = (clientX) => {
      const rect = canvas.getBoundingClientRect();
      state.hoverX = clientX - rect.left;
    };
    canvas.addEventListener('mousemove', (e) => setHoverFromClientX(e.clientX));
    canvas.addEventListener('mouseleave', () => { state.hoverX = null; });
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches[0]) setHoverFromClientX(e.touches[0].clientX);
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) setHoverFromClientX(e.touches[0].clientX);
    }, { passive: true });
    canvas.addEventListener('touchend', () => { state.hoverX = null; });
    canvas.addEventListener('click', () => {
      if (state.phase === 'listening' && state.micActive && state.hasCapturedSound) {
        finishTakeWithAudio(tr().liveLabel);
        return;
      }
      if (state.phase === 'idle') {
        const now = Date.now();
        if (now - lastCanvasTapMs < 320) toggleDrone();
        lastCanvasTapMs = now;
      }
    });

    $('btn-help').addEventListener('click', () => $('help-overlay').classList.remove('hidden'));
    $('btn-close-help').addEventListener('click', () => $('help-overlay').classList.add('hidden'));
    $('help-overlay').addEventListener('click', (e) => { if (e.target === $('help-overlay')) $('help-overlay').classList.add('hidden'); });

    // Keyboard & Bluetooth Page-Turner Pedal support
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $('help-overlay').classList.add('hidden');
        $('report-overlay').classList.add('hidden');
        return;
      }
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) return;
      if (e.code === 'Space') { e.preventDefault(); toggleDrone(); }
      else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleMic(); }
      else if (e.key === 'r' || e.key === 'R' || e.key === 'PageDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        triggerRevealOrSim();
      }
    });

    document.addEventListener('visibilitychange', () => {
      syncWakeLock();
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(renderLoop);
      }
    });
    window.addEventListener('pagehide', () => {
      stopIdealPlayback();
      stopSimulation();
      stopDrone(true);
      if (state.micActive) stopMic();
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (wakeLock) { try { wakeLock.release(); } catch {} wakeLock = null; }
      state.history.forEach((tk) => {
        if (tk && tk.audioUrl) { try { URL.revokeObjectURL(tk.audioUrl); } catch {} }
      });
    });
    window.addEventListener('resize', resizeCanvas);
  }

  function init() {
    try {
      loadPrefs();
      resizeCanvas();
      initParticles();
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(resizeCanvas).observe($('canvas-wrap'));
      }
      bindEvents();
      applyLanguage(currentLang);
      rafId = requestAnimationFrame(renderLoop);
    } catch (err) {
      console.error('MISOL Speculum Boreale init error:', err);
    }
  }

  init();
  window.addEventListener('load', resizeCanvas);
})();
