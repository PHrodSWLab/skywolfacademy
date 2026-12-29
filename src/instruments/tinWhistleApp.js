import './studioChrome.css';
import './tinWhistle.css';
import { initStudioChrome, loadPrefs, savePrefs } from './studioChrome.js';
import { midiToFreqTemperament, createConcertIR } from './acoustics.js';
import { decodeShareHash, copyShareUrl, downloadTextFile, exportPracticeCardPng } from './studioShare.js';
import {
  WHISTLE_KEYS,
  TRACKS,
  FINGERING_CHART,
  NOTE_TO_MIDI,
  WHISTLE_LIBRARY,
  midiToTrackInfo,
  holesToWrittenMidi,
  parseAbcTune,
  exportTuneToAbc,
} from './tinWhistleData.js';

const STORAGE_KEY = 'skywolf-whistle-v3';
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const svgEl = (tag, attrs = {}) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};

const hashCfg = decodeShareHash();
const state = {
  ...loadPrefs(STORAGE_KEY, {
    keyId: 'D',
    mat: 'brass',
    volume: 76,
    speed: 100,
    space: 'hall',
    temperament: '12tet',
    a4: 442,
    vibCents: 8,
    offsetMs: 0,
    inputMode: 'melody', // 'melody' | 'fingering'
    songIdx: 0,
    loop: false,
    ladder: false,
    micThreshold: 0.012,
    introDone: false,
  }),
};
if (hashCfg && hashCfg.inst === 'whistle') {
  if (WHISTLE_KEYS.some((k) => k.id === hashCfg.keyId)) state.keyId = hashCfg.keyId;
  if (['brass', 'nickel', 'wood', 'glaze'].includes(hashCfg.mat)) state.mat = hashCfg.mat;
  if (['12tet', 'just', 'pythag'].includes(hashCfg.temperament)) state.temperament = hashCfg.temperament;
  if (typeof hashCfg.a4 === 'number') state.a4 = clamp(hashCfg.a4, 410, 448);
  if (typeof hashCfg.songIdx === 'number') state.songIdx = clamp(hashCfg.songIdx, 0, WHISTLE_LIBRARY.length - 1);
}

let customTune = null;
let mode = 'free'; // 'free' | 'demo' | 'practice' | 'game'
let overblowHeld = false;
let overblowLatched = false;
let activeHoles = [1, 1, 1, 1, 1, 1];
let currentWrittenMidi = 74;
let playing = false;
let playToken = 0;
let playOriginMs = 0;
let playOriginCtx = 0;
let playPosMs = 0;
let compiled = null;
let scheduleCursor = 0;
let schedTimer = 0;
let uiTimers = [];
let repFilter = 'all';

// Practice & Challenge state
let pracIndex = 0;
let pracTargetMidi = null;
const DIFFS = {
  relaxed:  { leadMs: 2400, hitMs: 210, perfMs: 105, scrollPxPerSec: 210 },
  standard: { leadMs: 1900, hitMs: 165, perfMs: 80,  scrollPxPerSec: 270 },
  master:   { leadMs: 1450, hitMs: 120, perfMs: 55,  scrollPxPerSec: 340 },
};
let gameActive = false;
let gameDiff = 'standard';
let gameStartCtx = 0;
let gameNotes = [];
let gameScore = 0;
let gameCombo = 0;
let gameMaxCombo = 0;
let gameJudged = { perfect: 0, good: 0, miss: 0 };
let lastRank = null;
let lastHitMidi = -1;
let canTongueHit = true;

// Onboarding 3 steps
const INTRO_STEPS = [
  { targetMidi: 74, title: '第一步：喚醒基音 D5（六孔全閉）', desc: '免麥克風也能暢玩！點擊下方 D5 琴鍵或按 A 鍵，聆聽吹嘴氣流切音與管身泛音。' },
  { targetMidi: 84, title: '第二步：交叉指法 C♮6（♭7 音）', desc: '按 W 鍵或點擊 C6！留意左側哨笛自動切為「開 L1、按 L2/L3」的愛爾蘭經典交叉指法。' },
  { targetMidi: 86, title: '第三步：啟動第二八度超吹！', desc: '按住 Shift 再按 A（或先點「⇧ 超吹」再點 D5），感受明亮的白金超吹光暈！' },
];
let introStep = -1;

// Optional YIN Microphone Engine (Pre-allocated buffers — ZERO GC per frame!)
let micEnabled = false;
let micStream = null;
let micSource = null;
let micHp = null;
let micLp = null;
let micAnalyser = null;
let micTimeBuf = null;
let yinBuf = null;
let micDetectedMidi = -1;
let micDetectedFreq = -1;
let micCents = 0;
let micRms = 0;

// =========================================================================
// Fipple Edge-Tone Physical Synthesizer (Offline Web Audio + IR)
// =========================================================================
let ac = null;
let masterGain = null;
let compressor = null;
let dryGain = null;
let wetGain = null;
let reverbNode = null;
let breathBuf = null;
const activeVoices = new Set(); // properly tracks ALL oscillators incl. vibrato!

function getWhistleKey() {
  return WHISTLE_KEYS.find((k) => k.id === state.keyId) || WHISTLE_KEYS[0];
}

function getSoundingFreq(writtenMidi) {
  const wk = getWhistleKey();
  const soundingMidi = writtenMidi + wk.offset;
  return midiToFreqTemperament(soundingMidi, state.a4, state.temperament, wk.rootPc);
}

function midiToName(midi) {
  const names = ['C', 'C#', 'D', 'E♭', 'E', 'F', 'F#', 'G', 'A♭', 'A', 'B♭', 'B'];
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return `${names[pc]}${oct}`;
}

function ensureAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC();
    compressor = ac.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.0;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.14;

    masterGain = ac.createGain();
    masterGain.gain.value = (state.volume / 100) * 0.86;

    dryGain = ac.createGain();
    dryGain.gain.value = 0.82;
    wetGain = ac.createGain();
    wetGain.gain.value = state.space === 'temple' ? 0.54 : state.space === 'hall' ? 0.38 : 0.24;

    reverbNode = ac.createConvolver();
    reverbNode.buffer = createConcertIR(ac, state.space);

    const len = ac.sampleRate * 2;
    breathBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = breathBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    dryGain.connect(compressor);
    reverbNode.connect(wetGain);
    wetGain.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}

function updateReverbSpace(space) {
  state.space = space;
  if (!ac || !reverbNode || !wetGain) return;
  reverbNode.buffer = createConcertIR(ac, space);
  wetGain.gain.setTargetAtTime(space === 'temple' ? 0.54 : space === 'hall' ? 0.38 : 0.24, ac.currentTime, 0.04);
}

/**
 * Plays a physically modeled fipple flute tone with chiff attack,
 * tube material harmonic profile, subtle natural vibrato & clean cleanup.
 */
function playWhistleTone(writtenMidi, { when = 0, duration = 0.45, velocity = 0.86, slideFromSemi = 0 } = {}) {
  const ctx = ensureAudio();
  const start = when > ctx.currentTime ? when : ctx.currentTime;
  const dur = Math.max(0.055, duration);
  const freq = getSoundingFreq(writtenMidi);
  const isOb = writtenMidi >= 86;

  // Material acoustics profiles
  const mats = {
    brass:  { h2: 0.22, h3: 0.06, breath: 0.048, chiff: 0.11, cutoff: 4600, q: 1.8 },
    nickel: { h2: 0.28, h3: 0.11, breath: 0.058, chiff: 0.14, cutoff: 6200, q: 2.2 },
    wood:   { h2: 0.12, h3: 0.03, breath: 0.035, chiff: 0.07, cutoff: 3100, q: 1.4 },
    glaze:  { h2: 0.18, h3: 0.09, breath: 0.042, chiff: 0.09, cutoff: 7400, q: 2.5 },
  };
  const m = mats[state.mat] || mats.brass;
  const vel = clamp(velocity, 0.15, 1.0);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(0.42 * vel, start + 0.024);
  env.gain.setValueAtTime(0.38 * vel, start + Math.max(0.04, dur - 0.06));
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.03);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(m.cutoff * (isOb ? 1.25 : 1), freq * 6), start);

  // Fundamental + controlled fipple harmonics
  const oscs = [];
  const freqs = [
    [1, 0.90, 'sine'],
    [2, isOb ? m.h2 * 1.25 : m.h2, 'triangle'],
    [3, isOb ? m.h3 * 1.4 : m.h3, 'sine'],
  ];

  // Natural gentle diaphragm vibrato (delayed onset, NOT ±34 cents siren!)
  const vibOsc = ctx.createOscillator();
  const vibGain = ctx.createGain();
  vibOsc.frequency.value = 5.2;
  const vibHz = freq * (Math.pow(2, state.vibCents / 1200) - 1);
  vibGain.gain.setValueAtTime(0, start);
  vibGain.gain.linearRampToValueAtTime(vibHz, start + Math.min(0.28, dur * 0.55));
  vibOsc.connect(vibGain);
  vibOsc.start(start);
  vibOsc.stop(start + dur + 0.05);

  freqs.forEach(([mult, amp, type]) => {
    const o = ctx.createOscillator();
    o.type = type;
    const targetF = freq * mult;
    if (slideFromSemi) {
      o.frequency.setValueAtTime(targetF * Math.pow(2, slideFromSemi / 12), start);
      o.frequency.exponentialRampToValueAtTime(targetF, start + Math.min(0.11, dur * 0.35));
    } else {
      o.frequency.setValueAtTime(targetF * 1.008, start);
      o.frequency.exponentialRampToValueAtTime(targetF, start + 0.018);
    }
    if (mult === 1) vibGain.connect(o.frequency);
    const g = ctx.createGain();
    g.gain.value = amp;
    o.connect(g); g.connect(lp);
    o.start(start); o.stop(start + dur + 0.05);
    oscs.push(o);
  });

  // Sustained air-edge breathiness
  const airSrc = ctx.createBufferSource();
  airSrc.buffer = breathBuf;
  airSrc.loop = true;
  const airBp = ctx.createBiquadFilter();
  airBp.type = 'bandpass';
  airBp.frequency.value = clamp(freq * (isOb ? 1.55 : 2.05), 400, 6800);
  airBp.Q.value = m.q;
  const airG = ctx.createGain();
  airG.gain.value = m.breath * (isOb ? 1.45 : 1.0) * vel;
  airSrc.connect(airBp); airBp.connect(airG); airG.connect(lp);
  airSrc.start(start); airSrc.stop(start + dur + 0.05);

  // Sharp labium chiff transient burst on note onset
  const chiffSrc = ctx.createBufferSource();
  chiffSrc.buffer = breathBuf;
  const chiffBp = ctx.createBiquadFilter();
  chiffBp.type = 'bandpass';
  chiffBp.frequency.value = clamp(freq * 2.4, 900, 5200);
  chiffBp.Q.value = 1.4;
  const chiffG = ctx.createGain();
  chiffG.gain.setValueAtTime(m.chiff * vel, start);
  chiffG.gain.exponentialRampToValueAtTime(0.0001, start + 0.048);
  chiffSrc.connect(chiffBp); chiffBp.connect(chiffG); chiffG.connect(lp);
  chiffSrc.start(start); chiffSrc.stop(start + 0.06);

  lp.connect(env);
  env.connect(dryGain);
  env.connect(reverbNode);

  const voice = { oscs, vibOsc, airSrc, chiffSrc, env };
  activeVoices.add(voice);
  oscs[0].onended = () => activeVoices.delete(voice);
}

function stopAllVoices() {
  if (!ac) return;
  const now = ac.currentTime;
  for (const v of activeVoices) {
    try {
      v.env.gain.cancelScheduledValues(now);
      v.env.gain.setTargetAtTime(0.0001, now, 0.02);
      v.oscs.forEach((o) => { try { o.stop(now + 0.08); } catch {} });
      try { v.vibOsc.stop(now + 0.08); } catch {}
      try { v.airSrc.stop(now + 0.08); } catch {}
      try { v.chiffSrc.stop(now + 0.08); } catch {}
    } catch {}
  }
  activeVoices.clear();
}

// Celtic Traditional Ornaments (Cut / Tap / Roll / Slide)
function triggerOrnament(kind, writtenMidi = currentWrittenMidi) {
  const ctx = ensureAudio();
  const base = ctx.currentTime;
  if (kind === 'cut') {
    playWhistleTone(writtenMidi + 2, { when: base, duration: 0.055, velocity: 0.72 });
    playWhistleTone(writtenMidi, { when: base + 0.048, duration: 0.42, velocity: 0.92 });
    showToast('Cut 上倚音');
  } else if (kind === 'tap') {
    playWhistleTone(Math.max(74, writtenMidi - 2), { when: base, duration: 0.055, velocity: 0.68 });
    playWhistleTone(writtenMidi, { when: base + 0.048, duration: 0.42, velocity: 0.92 });
    showToast('Tap 下倚音');
  } else if (kind === 'roll') {
    // Classic 5-note Irish roll: note -> cut -> note -> tap -> note
    const seq = [
      [writtenMidi, 0.08],
      [writtenMidi + 2, 0.048],
      [writtenMidi, 0.075],
      [Math.max(74, writtenMidi - 2), 0.048],
      [writtenMidi, 0.36],
    ];
    let t = base;
    seq.forEach(([m, d]) => {
      playWhistleTone(m, { when: t, duration: d, velocity: 0.88 });
      t += d * 0.92;
    });
    showToast('Roll 經典五音捲奏');
  } else if (kind === 'slide') {
    playWhistleTone(writtenMidi, { when: base, duration: 0.55, velocity: 0.9, slideFromSemi: -2 });
  }
  animateNoteFeedback(writtenMidi, 0.9);
}

// =========================================================================
// Optional Professional YIN (CMNDF) Microphone Pitch Detector
// (Zero GC allocations per frame; eliminates O(N²) octave errors!)
// =========================================================================
function detectPitchYin(buf, sampleRate) {
  let rmsSum = 0;
  const n = buf.length;
  for (let i = 0; i < n; i++) rmsSum += buf[i] * buf[i];
  const rms = Math.sqrt(rmsSum / n);
  if (rms < state.micThreshold) return { freq: -1, rms };

  const half = n >> 1;
  const maxLag = Math.min(half, Math.ceil(sampleRate / 240));
  const minLag = Math.max(2, Math.floor(sampleRate / 2800));
  if (!yinBuf || yinBuf.length < maxLag + 1) yinBuf = new Float32Array(maxLag + 1);

  yinBuf[0] = 1;
  let runningSum = 0;
  let tauEstimate = -1;
  const threshold = 0.14;

  for (let tau = 1; tau <= maxLag; tau++) {
    let sum = 0;
    for (let i = 0; i < half; i++) {
      const diff = buf[i] - buf[i + tau];
      sum += diff * diff;
    }
    runningSum += sum;
    yinBuf[tau] = runningSum > 0 ? (sum * tau) / runningSum : 1;
    if (tau >= minLag && tauEstimate === -1 && yinBuf[tau] < threshold) {
      let local = tau;
      while (local + 1 <= maxLag && yinBuf[local + 1] < yinBuf[local]) local++;
      tauEstimate = local;
    }
  }
  if (tauEstimate === -1) return { freq: -1, rms };

  // Parabolic interpolation
  const s0 = yinBuf[Math.max(1, tauEstimate - 1)];
  const s1 = yinBuf[tauEstimate];
  const s2 = yinBuf[Math.min(maxLag, tauEstimate + 1)];
  const denom = 2 * (2 * s1 - s2 - s0);
  const betterTau = denom !== 0 ? tauEstimate + (s2 - s0) / denom : tauEstimate;
  const freq = sampleRate / betterTau;
  return { freq: Number.isFinite(freq) && freq > 220 && freq < 2900 ? freq : -1, rms };
}

async function toggleMic() {
  if (micEnabled) {
    micEnabled = false;
    try { micStream?.getTracks().forEach((t) => t.stop()); } catch {}
    micStream = null;
    micAnalyser = null;
    $('#micBtn').textContent = '麥克風：關';
    $('#micBtn').classList.remove('gold-active');
    $('#micMeter').hidden = true;
    showToast('已關閉麥克風偵測');
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    showToast('此瀏覽器不支援麥克風輸入');
    return;
  }
  try {
    const ctx = ensureAudio();
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false },
    });
    micSource = ctx.createMediaStreamSource(micStream);
    micHp = ctx.createBiquadFilter();
    micHp.type = 'highpass';
    micHp.frequency.value = 250; // removes AC hum & rumble
    micLp = ctx.createBiquadFilter();
    micLp.type = 'lowpass';
    micLp.frequency.value = 3600; // preserves B6 / C#7 harmonics
    micAnalyser = ctx.createAnalyser();
    micAnalyser.fftSize = 2048;
    micTimeBuf = new Float32Array(micAnalyser.fftSize);
    yinBuf = new Float32Array(1024);

    micSource.connect(micHp);
    micHp.connect(micLp);
    micLp.connect(micAnalyser);

    micEnabled = true;
    $('#micBtn').textContent = '麥克風：開';
    $('#micBtn').classList.add('gold-active');
    $('#micMeter').hidden = false;
    ensureLoop();
    showToast('YIN 麥克風音高追蹤已啟動！');
  } catch {
    showToast('麥克風權限被拒，仍可免麥克風使用鍵盤／孔位／MIDI 演奏');
  }
}

function calibrateMic() {
  if (!micEnabled || !micAnalyser || !micTimeBuf) {
    showToast('請先開啟「麥克風：開」再進行底噪校準');
    return;
  }
  $('#micCalibStatus').textContent = '採樣中…請保持安靜';
  let maxRms = 0;
  let count = 0;
  const tid = setInterval(() => {
    if (!micAnalyser) { clearInterval(tid); return; }
    micAnalyser.getFloatTimeDomainData(micTimeBuf);
    let s = 0;
    for (let i = 0; i < micTimeBuf.length; i++) s += micTimeBuf[i] * micTimeBuf[i];
    const r = Math.sqrt(s / micTimeBuf.length);
    if (r > maxRms) maxRms = r;
    count++;
    if (count >= 20) {
      clearInterval(tid);
      state.micThreshold = clamp(maxRms * 2.4, 0.008, 0.09);
      savePrefs(STORAGE_KEY, { micThreshold: state.micThreshold });
      $('#micCalibStatus').textContent = `門檻 ${state.micThreshold.toFixed(3)}`;
      showToast('環境底噪校準完成！');
    }
  }, 100);
}

// =========================================================================
// Render Authentic 6-Hole SVG (L1-L3, R1-R3 — NO Thumb Hole!)
// =========================================================================
const holeEls = [];
const HOLE_YS = [126, 178, 232, 316, 370, 424];
const HOLE_LABELS = ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'];
const HOLE_KEY_LABELS = ['1', '2', '3', '4', '5', '6'];

function buildWhistleSvg() {
  const g = $('#twHolesGroup');
  g.replaceChildren();
  holeEls.length = 0;

  HOLE_YS.forEach((cy, i) => {
    const hole = svgEl('circle', {
      cx: 90,
      cy,
      r: 12,
      class: 'tw-hole is-closed',
      'data-idx': i,
      role: 'button',
      tabindex: '0',
      'aria-label': `孔位 ${HOLE_LABELS[i]}`,
    });
    const lbl = svgEl('text', { x: 56, y: cy + 3.5, 'text-anchor': 'end', class: 'tw-hole-lbl' });
    lbl.textContent = HOLE_LABELS[i];
    const klbl = svgEl('text', { x: 124, y: cy + 3.5, 'text-anchor': 'start', class: 'tw-hole-lbl' });
    klbl.textContent = HOLE_KEY_LABELS[i];

    hole.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activeHoles[i] = activeHoles[i] ? 0 : 1;
      syncHolesVisual();
      const wm = holesToWrittenMidi(activeHoles, overblowHeld || overblowLatched);
      triggerNoteInput(wm, 0.88, 0.48);
    });

    g.append(hole, lbl, klbl);
    holeEls.push(hole);
  });
  syncHolesVisual();
}

function syncHolesVisual(glow = false, isOverblow = false) {
  holeEls.forEach((el, i) => {
    el.classList.toggle('is-closed', Boolean(activeHoles[i]));
    el.classList.toggle('is-open', !activeHoles[i]);
    el.classList.toggle('is-glow', glow && Boolean(activeHoles[i]));
  });
  const ob = isOverblow || overblowHeld || overblowLatched;
  $('#twAura').setAttribute('stroke', ob ? 'rgba(247,222,176,0.72)' : 'rgba(247,222,176,0)');
  $('#overblowTag').hidden = !ob;
  $('#twBreathCone').setAttribute('fill', glow ? (ob ? 'rgba(247,222,176,0.28)' : 'rgba(137,223,214,0.22)') : 'rgba(137,223,214,0)');
  $('#whistleSvg').classList.toggle('is-low', getWhistleKey().low);
  $('#twKeyBadge').textContent = getWhistleKey().label.toUpperCase();
}

function buildScaleKeys() {
  const host = $('#twKeysRow');
  host.replaceChildren();
  const wk = getWhistleKey();
  TRACKS.forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tw-note-key';
    btn.dataset.midi = String(t.midi);
    btn.style.setProperty('--nc', t.color);
    const soundName = midiToName(t.midi + wk.offset);
    btn.innerHTML = `<strong>${t.deg}</strong><span>${soundName}</span><kbd>${t.key}</kbd>`;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.classList.add('is-down');
      const wm = t.midi + ((overblowHeld || overblowLatched || e.shiftKey) ? 12 : 0);
      triggerNoteInput(wm, 0.9, 0.5);
    });
    const up = () => btn.classList.remove('is-down');
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    host.append(btn);
  });
}

function animateNoteFeedback(writtenMidi, strength = 1) {
  const info = midiToTrackInfo(writtenMidi);
  activeHoles = info.holes.slice();
  currentWrittenMidi = writtenMidi;
  syncHolesVisual(true, info.isOverblow);

  const wk = getWhistleKey();
  const freq = getSoundingFreq(writtenMidi);
  $('#noteReadout').textContent = `${midiToName(writtenMidi + wk.offset)} (${info.track.deg}${info.isOverblow ? '̇' : ''})`;
  $('#freqReadout').textContent = `${Math.round(freq)} Hz`;

  // Spawn glowing breath particles on the canvas
  spawnBurst(info.trackIdx, info.isOverblow ? '#f7deb0' : info.track.color, strength);
  window.__swPulseStage?.(0.28 + strength * 0.2, info.isOverblow ? 'gold' : 'jade');

  clearTimeout(glowResetTid);
  glowResetTid = setTimeout(() => syncHolesVisual(false, overblowHeld || overblowLatched), 260);
}
let glowResetTid = 0;

function triggerNoteInput(writtenMidi, velocity = 0.9, duration = 0.45, fromMic = false) {
  if (!fromMic) playWhistleTone(writtenMidi, { velocity, duration });
  animateNoteFeedback(writtenMidi, velocity);

  // Onboarding guide advancement
  if (introStep >= 0 && introStep < INTRO_STEPS.length) {
    if (writtenMidi === INTRO_STEPS[introStep].targetMidi) {
      introStep++;
      if (introStep >= INTRO_STEPS.length) {
        introStep = -1;
        state.introDone = true;
        savePrefs(STORAGE_KEY, { introDone: true });
        renderIntro();
        showToast('太棒了！已掌握 C♮ 交叉指法與超吹第二八度');
      } else {
        renderIntro();
      }
    }
  }

  // Practice check
  if (mode === 'practice' && pracTargetMidi === writtenMidi) {
    advancePractice();
  }

  // Challenge hit judge
  if (mode === 'game' && gameActive && ac) {
    judgeChallengeNote(writtenMidi);
  }
}

// =========================================================================
// Single Unified Flowing-Rune Ribbon & Particle Canvas (FIXED DPI!)
// =========================================================================
const canvas = $('#twCanvas');
const ctx2d = canvas.getContext('2d');
let stageW = 800;
let stageH = 520;
let hitX = 210;
const particles = [];
const rings = [];
let loopRaf = 0;

function resizeCanvas() {
  const r = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  stageW = Math.max(1, r.width);
  stageH = Math.max(1, r.height);
  canvas.width = Math.floor(stageW * dpr);
  canvas.height = Math.floor(stageH * dpr);
  // FIX: setTransform replaces instead of compounding scale!
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  hitX = clamp(stageW * 0.19, 148, 232);
}
window.addEventListener('resize', resizeCanvas);
setTimeout(resizeCanvas, 50);

function getLaneY(trackIdx) {
  const top = 74;
  const bot = Math.max(top + 160, stageH - 146);
  const step = (bot - top) / 7;
  // Highest track (C#6, idx 7) at top; lowest (D5, idx 0) at bottom
  return bot - trackIdx * step;
}

function spawnBurst(trackIdx, color, strength = 1) {
  const y = getLaneY(trackIdx);
  rings.push({ x: hitX, y, r: 8, alpha: 0.9, color });
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
    const sp = 45 + Math.random() * 90 * strength;
    particles.push({ x: hitX, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.55, maxLife: 0.55, r: 2 + Math.random() * 2, color });
  }
  ensureLoop();
}

function ensureLoop() {
  if (!loopRaf && !document.hidden) {
    lastFrame = performance.now();
    loopRaf = requestAnimationFrame(tickStage);
  }
}

let lastFrame = performance.now();
function tickStage(now) {
  const needLoop = micEnabled || playing || gameActive || particles.length > 0 || rings.length > 0;
  if (document.hidden || !needLoop) {
    ctx2d.clearRect(0, 0, stageW, stageH);
    loopRaf = 0;
    return;
  }
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  // Optional YIN mic frame analysis
  if (micEnabled && micAnalyser && micTimeBuf && ac) {
    micAnalyser.getFloatTimeDomainData(micTimeBuf);
    const { freq, rms } = detectPitchYin(micTimeBuf, ac.sampleRate);
    micRms = rms;
    $('#micBarFill').style.width = `${Math.min(100, Math.round(rms * 900))}%`;
    if (rms < state.micThreshold * 0.7 || freq < 0) {
      canTongueHit = true;
      $('#tongueDot').classList.add('ready');
      $('#centsReadout').textContent = '';
    } else {
      const wk = getWhistleKey();
      const floatMidi = 12 * Math.log2(freq / state.a4) + 69;
      const writtenFloat = floatMidi - wk.offset;
      const rounded = Math.round(writtenFloat);
      micCents = Math.round((writtenFloat - rounded) * 100);
      $('#centsReadout').textContent = `${micCents >= 0 ? '+' : ''}${micCents}c`;
      if (Math.abs(micCents) < 42 && rounded >= 74 && rounded <= 97) {
        if (rounded !== lastHitMidi || canTongueHit) {
          lastHitMidi = rounded;
          canTongueHit = false;
          $('#tongueDot').classList.remove('ready');
          triggerNoteInput(rounded, clamp(rms * 6, 0.35, 1), 0.25, true);
        }
      }
      micDetectedMidi = rounded;
      micDetectedFreq = freq;
    }
  }

  ctx2d.clearRect(0, 0, stageW, stageH);

  // Subtle horizontal diatonic lanes when Demo or Game is active
  if (playing || gameActive) {
    ctx2d.strokeStyle = 'rgba(226,192,130,0.42)';
    ctx2d.lineWidth = 2;
    ctx2d.beginPath();
    ctx2d.moveTo(hitX, 62);
    ctx2d.lineTo(hitX, Math.max(200, stageH - 114));
    ctx2d.stroke();

    TRACKS.forEach((t) => {
      const y = getLaneY(t.idx);
      const g = ctx2d.createLinearGradient(hitX, y, stageW - 20, y);
      g.addColorStop(0, 'rgba(255,255,255,0.12)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx2d.strokeStyle = g;
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      ctx2d.moveTo(hitX, y);
      ctx2d.lineTo(stageW - 20, y);
      ctx2d.stroke();

      ctx2d.fillStyle = t.color;
      ctx2d.globalAlpha = 0.7;
      ctx2d.font = '600 10.5px "JetBrains Mono", monospace';
      ctx2d.textAlign = 'right';
      ctx2d.textBaseline = 'middle';
      ctx2d.fillText(t.deg, hitX - 8, y);
      ctx2d.globalAlpha = 1;
    });
  }

  // Draw flowing rune notes during Demo or Wind Challenge
  if (ac && (playing || gameActive)) {
    const cfg = DIFFS[gameDiff] || DIFFS.standard;
    const speed = state.speed / 100;
    const pxPerSec = cfg.scrollPxPerSec * speed;
    const nowSec = gameActive ? (ac.currentTime - gameStartCtx) : (playOriginMs / 1000 + (ac.currentTime - playOriginCtx) * speed);
    const list = gameActive ? gameNotes : (compiled?.events || []);

    let remaining = 0;
    for (const n of list) {
      if (gameActive) {
        if (n.judged) continue;
        const dtSec = (n.dueSec - state.offsetMs / 1000) - nowSec;
        if (dtSec < -(cfg.hitMs / 1000)) {
          n.judged = true;
          gameCombo = 0;
          gameJudged.miss++;
          updateGameHud('MISS');
          continue;
        }
        remaining++;
        if (dtSec > cfg.leadMs / 1000 + 1.2) continue;
        drawRuneOrb(hitX + dtSec * pxPerSec, getLaneY(n.trackIdx), n.durSec * pxPerSec, n.color, n.isOverblow, n.orn);
      } else {
        const dtSec = n.t / 1000 - nowSec;
        if (dtSec < -n.dur / 1000 - 0.5 || dtSec > 5.0) continue;
        drawRuneOrb(hitX + dtSec * pxPerSec, getLaneY(n.trackIdx), (n.dur / 1000) * pxPerSec, n.color, n.isOverblow, n.orn);
      }
    }

    if (gameActive && remaining === 0) {
      stopGame(true);
    }
  }

  // Particles & expanding resonance rings
  for (let i = rings.length - 1; i >= 0; i--) {
    const rg = rings[i];
    rg.r += 96 * dt;
    rg.alpha -= dt * 1.9;
    if (rg.alpha <= 0.01) { rings.splice(i, 1); continue; }
    ctx2d.strokeStyle = rg.color;
    ctx2d.globalAlpha = rg.alpha;
    ctx2d.lineWidth = 2.4;
    ctx2d.beginPath(); ctx2d.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx2d.stroke();
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx2d.fillStyle = p.color;
    ctx2d.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx2d.beginPath(); ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx2d.fill();
  }
  ctx2d.globalAlpha = 1;
  loopRaf = requestAnimationFrame(tickStage);
}

function drawRuneOrb(x, y, tailW, color, isOverblow, orn) {
  if (x + tailW < hitX - 40 || x > stageW + 60) return;
  const drawX = Math.max(hitX, x);
  const w = Math.max(0, x + tailW - drawX);
  if (w > 18) {
    ctx2d.fillStyle = color;
    ctx2d.globalAlpha = 0.28;
    ctx2d.fillRect(drawX, y - 5, w, 10);
    ctx2d.globalAlpha = 0.72;
    ctx2d.fillStyle = isOverblow ? '#ffffff' : color;
    ctx2d.fillRect(drawX, y - 1.5, w, 3);
    ctx2d.globalAlpha = 1;
  }
  // Diamond Celtic rune head
  ctx2d.save();
  ctx2d.translate(x, y);
  ctx2d.beginPath();
  ctx2d.moveTo(-14, 0); ctx2d.lineTo(0, -10); ctx2d.lineTo(14, 0); ctx2d.lineTo(0, 10); ctx2d.closePath();
  ctx2d.fillStyle = '#07141e';
  ctx2d.fill();
  ctx2d.lineWidth = isOverblow ? 2.6 : 2;
  ctx2d.strokeStyle = isOverblow ? '#ffffff' : color;
  ctx2d.stroke();
  ctx2d.beginPath();
  ctx2d.moveTo(-5, 0); ctx2d.lineTo(0, -3.5); ctx2d.lineTo(5, 0); ctx2d.lineTo(0, 3.5); ctx2d.closePath();
  ctx2d.fillStyle = isOverblow ? '#f7deb0' : color;
  ctx2d.fill();
  if (orn) {
    ctx2d.fillStyle = '#f7deb0';
    ctx2d.font = '700 8.5px "JetBrains Mono", monospace';
    ctx2d.textAlign = 'center';
    ctx2d.fillText(orn.toUpperCase(), 0, -14);
  }
  ctx2d.restore();
}

// =========================================================================
// Song Compilation & Precision Web Audio Lookahead Scheduler
// =========================================================================
function getActiveSong() {
  return customTune || WHISTLE_LIBRARY[state.songIdx] || WHISTLE_LIBRARY[0];
}

function compileTune(tune) {
  const msPerBeat = 60000 / (tune.bpm || 105);
  let t = 0;
  const events = [];
  tune.sequence.forEach(([noteName, beats, orn]) => {
    const dur = beats * msPerBeat;
    if (noteName !== '-' && NOTE_TO_MIDI[noteName]) {
      const midi = NOTE_TO_MIDI[noteName];
      const info = midiToTrackInfo(midi);
      events.push({ midi, trackIdx: info.trackIdx, color: info.track.color, isOverblow: info.isOverblow, t, dur, orn: orn || '' });
    }
    t += dur;
  });
  return { tune, events, totalMs: Math.max(1000, t) };
}

function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function selectSong(idx, tuneOverride = null) {
  stopAllPlayback();
  customTune = tuneOverride;
  if (!tuneOverride) state.songIdx = clamp(idx, 0, WHISTLE_LIBRARY.length - 1);
  compiled = compileTune(getActiveSong());
  playPosMs = 0;
  if (!tuneOverride) $('#songSelect').value = String(state.songIdx);
  $('#twScrub').value = '0';
  $('#twCurTime').textContent = '0:00';
  $('#twTotTime').textContent = fmtTime(compiled.totalMs);
  renderRepDrawer();
  if (mode === 'practice') startPractice();
  if (!tuneOverride) savePrefs(STORAGE_KEY, { songIdx: state.songIdx });
}

function stopAllPlayback() {
  playToken++;
  playing = false;
  clearInterval(schedTimer);
  schedTimer = 0;
  uiTimers.forEach((id) => clearTimeout(id));
  uiTimers = [];
  stopAllVoices();
  if (gameActive) stopGame(false);
  syncPlayBtn();
}

function syncPlayBtn() {
  $('#playBtn').textContent = playing ? '⏸ 暫停' : '▶ 播放';
}

function startDemo(fromMs = playPosMs) {
  if (!compiled) compiled = compileTune(getActiveSong());
  if (mode === 'free') setMode('demo');
  const ctx = ensureAudio();
  stopAllPlayback();
  const token = playToken;
  playing = true;
  syncPlayBtn();

  const speed = state.speed / 100;
  playOriginMs = clamp(fromMs, 0, compiled.totalMs);
  playOriginCtx = ctx.currentTime + 0.08;
  scheduleCursor = compiled.events.findIndex((ev) => ev.t >= playOriginMs - 1);
  if (scheduleCursor < 0) { playOriginMs = 0; scheduleCursor = 0; }

  const pump = () => {
    if (!playing || token !== playToken) return;
    const curMs = playOriginMs + (ctx.currentTime - playOriginCtx) * 1000 * speed;
    playPosMs = clamp(curMs, 0, compiled.totalMs);
    $('#twCurTime').textContent = fmtTime(playPosMs);
    $('#twScrub').value = String(Math.round((playPosMs / Math.max(1, compiled.totalMs)) * 1000));

    const lookAhead = curMs + 220 * speed;
    while (scheduleCursor < compiled.events.length) {
      const ev = compiled.events[scheduleCursor];
      if (ev.t > lookAhead) break;
      const when = playOriginCtx + (ev.t - playOriginMs) / (1000 * speed);
      const durSec = Math.max(0.08, (ev.dur / 1000) / speed * 0.92);
      if (ev.orn === 'cut') {
        playWhistleTone(ev.midi + 2, { when, duration: 0.048, velocity: 0.65 });
        playWhistleTone(ev.midi, { when: when + 0.04, duration: durSec, velocity: 0.9 });
      } else if (ev.orn === 'slide') {
        playWhistleTone(ev.midi, { when, duration: durSec, velocity: 0.9, slideFromSemi: -2 });
      } else if (ev.orn === 'roll' && durSec > 0.25) {
        playWhistleTone(ev.midi, { when, duration: 0.06, velocity: 0.85 });
        playWhistleTone(ev.midi + 2, { when: when + 0.055, duration: 0.045, velocity: 0.7 });
        playWhistleTone(ev.midi, { when: when + 0.095, duration: Math.max(0.1, durSec - 0.1), velocity: 0.9 });
      } else {
        playWhistleTone(ev.midi, { when, duration: durSec, velocity: 0.88 });
      }
      const delay = Math.max(0, (when - ctx.currentTime) * 1000);
      const tid = setTimeout(() => {
        if (token !== playToken) return;
        animateNoteFeedback(ev.midi, 0.85);
      }, delay);
      uiTimers.push(tid);
      scheduleCursor++;
    }

    if (curMs >= compiled.totalMs + 350) {
      if (state.loop || state.ladder) {
        if (state.ladder) {
          state.speed = Math.min(150, state.speed + 5);
          $('#speedRange').value = String(state.speed);
          $('#speedVal').textContent = `${state.speed}%`;
          savePrefs(STORAGE_KEY, { speed: state.speed });
          showToast(`漸速階梯升級！目前速度 ${state.speed}%`);
        }
        startDemo(0);
      } else {
        stopAllPlayback();
        playPosMs = 0;
        $('#twCurTime').textContent = '0:00';
        $('#twScrub').value = '0';
      }
    }
  };
  ensureLoop();
  pump();
  schedTimer = setInterval(pump, 35);
}

// =========================================================================
// Practice (Wait-for-Note Guided Fingering)
// =========================================================================
function clearKeyTargets() {
  $$('.tw-note-key').forEach((b) => b.classList.remove('is-target'));
}

function startPractice() {
  if (!compiled) compiled = compileTune(getActiveSong());
  pracIndex = -1;
  advancePractice();
}

function advancePractice() {
  clearKeyTargets();
  pracIndex++;
  if (pracIndex >= compiled.events.length) {
    pracTargetMidi = null;
    $('#twPracProg').textContent = `${compiled.events.length} / ${compiled.events.length}`;
    $('#twPracPrompt').textContent = '全曲跟練完成！';
    showToast('恭喜完成整首愛爾蘭哨笛跟練！');
    return;
  }
  const ev = compiled.events[pracIndex];
  pracTargetMidi = ev.midi;
  const info = midiToTrackInfo(ev.midi);
  activeHoles = info.holes.slice();
  syncHolesVisual(true, info.isOverblow);
  const keyBtn = $(`.tw-note-key[data-midi="${info.track.midi}"]`);
  keyBtn?.classList.add('is-target');
  $('#twPracProg').textContent = `${pracIndex + 1} / ${compiled.events.length}`;
  $('#twPracPrompt').textContent = `目標：${info.track.deg}${info.isOverblow ? '̇ (按 Shift 超吹)' : ''} [${info.track.key}]`;
}

// =========================================================================
// Wind Challenge (Horizontal Flowing Runes + Optional Mic or Keyboard/MIDI)
// =========================================================================
function startGame() {
  if (!compiled) compiled = compileTune(getActiveSong());
  stopAllPlayback();
  setMode('game');
  $('#twSummaryModal').hidden = true;
  $('#twRankPill').hidden = true;
  const ctx = ensureAudio();

  gameDiff = $('#twGameDiff').value || 'standard';
  const speed = state.speed / 100;
  gameScore = 0;
  gameCombo = 0;
  gameMaxCombo = 0;
  gameJudged = { perfect: 0, good: 0, miss: 0 };
  gameActive = true;
  playing = true;
  gameStartCtx = ctx.currentTime + 2.1;
  gameNotes = compiled.events.map((ev) => ({
    ...ev,
    dueSec: 2.1 + (ev.t / 1000) / speed,
    durSec: (ev.dur / 1000) / speed,
    judged: false,
  }));
  $('#twGameStartBtn').disabled = true;
  $('#twGameStopBtn').disabled = false;
  updateGameHud('READY');
  ensureLoop();
}

function judgeChallengeNote(writtenMidi) {
  const cfg = DIFFS[gameDiff] || DIFFS.standard;
  const nowSec = ac.currentTime - gameStartCtx;
  let best = null;
  let bestAbs = Infinity;
  for (const n of gameNotes) {
    if (n.judged || n.midi !== writtenMidi) continue;
    const absMs = Math.abs((nowSec - (n.dueSec - state.offsetMs / 1000)) * 1000);
    if (absMs < bestAbs && absMs <= cfg.hitMs) {
      best = n;
      bestAbs = absMs;
    }
  }
  if (!best) return;
  best.judged = true;
  if (bestAbs <= cfg.perfMs) {
    gameScore += (best.isOverblow ? 140 : 100) + gameCombo * 5;
    gameCombo++;
    gameJudged.perfect++;
    updateGameHud(best.isOverblow ? 'HIGH WIND' : 'PERFECT');
    spawnBurst(best.trackIdx, best.isOverblow ? '#f7deb0' : best.color, 1.3);
  } else {
    gameScore += best.isOverblow ? 90 : 70;
    gameCombo++;
    gameJudged.good++;
    updateGameHud('GREAT');
  }
  gameMaxCombo = Math.max(gameMaxCombo, gameCombo);
}

function updateGameHud(judge) {
  const tot = gameJudged.perfect + gameJudged.good + gameJudged.miss;
  const acc = tot ? Math.round(((gameJudged.perfect + gameJudged.good * 0.65) / tot) * 100) : 100;
  $('#twScore').textContent = String(gameScore);
  $('#twCombo').textContent = String(gameCombo);
  $('#twAcc').textContent = `${acc}%`;
  const j = $('#twJudge');
  j.textContent = judge;
  j.style.color = judge === 'MISS' ? '#ef7b6c' : judge === 'HIGH WIND' ? '#f7deb0' : '#89dfd6';
}

function stopGame(showSummary) {
  gameActive = false;
  playing = false;
  $('#twGameStartBtn').disabled = false;
  $('#twGameStopBtn').disabled = true;
  syncPlayBtn();
  if (showSummary) {
    const tot = gameJudged.perfect + gameJudged.good + gameJudged.miss;
    const acc = tot ? Math.round(((gameJudged.perfect + gameJudged.good * 0.65) / tot) * 100) : 100;
    const rank = acc >= 95 ? 'S' : acc >= 86 ? 'A' : acc >= 72 ? 'B' : acc >= 58 ? 'C' : 'D';
    lastRank = { rank, score: gameScore, combo: gameMaxCombo, acc };
    $('#twSumRank').textContent = rank;
    $('#twSumSong').textContent = compiled.tune.title;
    $('#twSumScore').textContent = String(gameScore);
    $('#twSumCombo').textContent = String(gameMaxCombo);
    $('#twSumAcc').textContent = `${acc}%`;
    $('#twSumPM').textContent = `${gameJudged.perfect} / ${gameJudged.miss}`;
    $('#twSummaryModal').hidden = false;
    const pill = $('#twRankPill');
    pill.textContent = `RANK ${rank} · ${acc}%`;
    pill.hidden = false;
  }
}

function setMode(next) {
  if (next === mode) return;
  stopAllPlayback();
  clearKeyTargets();
  mode = next;
  document.body.dataset.twMode = mode;
  $$('#modeGroup button').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  $('#twTransportBar').hidden = mode === 'game';
  $('#twGameBar').hidden = mode !== 'game';
  $('#twGameHud').hidden = mode !== 'game';
  $('#twPracHud').hidden = mode !== 'practice';
  if (mode === 'practice') startPractice();
}

// =========================================================================
// Drawers: Repertoire & Complete 16-Note Visual Fingering Chart
// =========================================================================
let chromeRef = null;

function renderRepDrawer() {
  const host = $('#repList');
  host.replaceChildren();
  WHISTLE_LIBRARY.forEach((t, i) => {
    if (repFilter !== 'all' && t.category !== repFilter) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tw-rep-item' + (!customTune && i === state.songIdx ? ' active' : '');
    btn.innerHTML = `<div><strong>${t.title}</strong><small>${t.meter} · ${t.bpm} BPM · ${t.sequence.length} 音</small></div><span class="tw-badge">${t.diff}</span>`;
    btn.onclick = () => {
      selectSong(i);
      chromeRef?.closeAllDrawers();
      showToast(`已切換：${t.title}`);
      if (mode === 'demo') startDemo(0);
    };
    host.append(btn);
  });
}

function renderFingeringChart() {
  const host = $('#fingeringGrid');
  host.replaceChildren();
  const wk = getWhistleKey();
  FINGERING_CHART.forEach((f) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'tw-chart-card';
    const circles = f.holes.map((closed, idx) =>
      `<circle cx="12" cy="${8 + idx * 10 + (idx >= 3 ? 4 : 0)}" r="3.6" fill="${closed ? '#e2c082' : 'none'}" stroke="#89dfd6" stroke-width="1.2"/>`
    ).join('');
    card.innerHTML = `
      <strong>${midiToName(f.midi + wk.offset)} (${f.deg})</strong>
      <svg width="24" height="68" viewBox="0 0 24 68" aria-hidden="true">${circles}</svg>
      <small>${f.tip}</small>
    `;
    card.onclick = () => {
      activeHoles = f.holes.slice();
      syncHolesVisual(true, f.oct === 2);
      playWhistleTone(f.midi, { duration: 0.65, velocity: 0.88 });
      animateNoteFeedback(f.midi, 0.85);
    };
    host.append(card);
  });
}

// =========================================================================
// Onboarding & Web MIDI & Toast
// =========================================================================
function renderIntro() {
  const card = $('#twIntroCard');
  clearKeyTargets();
  if (introStep < 0 || introStep >= INTRO_STEPS.length) {
    card.hidden = true;
    return;
  }
  const s = INTRO_STEPS[introStep];
  card.hidden = false;
  $('#twIntroStep').textContent = `${introStep + 1} / ${INTRO_STEPS.length}`;
  $('#twIntroTitle').textContent = s.title;
  $('#twIntroDesc').textContent = s.desc;
  const info = midiToTrackInfo(s.targetMidi);
  $(`.tw-note-key[data-midi="${info.track.midi}"]`)?.classList.add('is-target');
}

function initMidi() {
  const text = $('#midiText');
  const badge = $('#midiBadge');
  if (!navigator.requestMIDIAccess) {
    if (text) text.textContent = '無 MIDI';
    return;
  }
  navigator.requestMIDIAccess().then((access) => {
    const bind = () => {
      let count = 0;
      for (const inp of access.inputs.values()) {
        count++;
        inp.onmidimessage = (msg) => {
          const [status, d1, d2] = msg.data;
          if ((status & 0xf0) === 0x90 && d2 > 0) {
            const wk = getWhistleKey();
            let written = d1 - wk.offset;
            while (written < 74) written += 12;
            while (written > 97) written -= 12;
            triggerNoteInput(written, clamp(d2 / 110, 0.25, 1), 0.45);
          }
        };
      }
      if (text) text.textContent = count > 0 ? `MIDI (${count})` : 'MIDI 待命';
      badge?.classList.toggle('connected', count > 0);
    };
    bind();
    access.onstatechange = bind;
  }).catch(() => {
    if (text) text.textContent = 'MIDI 受阻';
  });
}

let toastTid = 0;
function showToast(msg) {
  const el = $('#twToast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTid);
  toastTid = setTimeout(() => el.classList.remove('show'), 2200);
}

// =========================================================================
// Initialize Controls & Single Unified Keyboard Listener
// =========================================================================
const MELODY_KEYS = { a: 74, s: 76, d: 78, f: 79, g: 81, h: 83, w: 84, j: 85, k: 86 };
const HOLE_KEYS = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5 };

function init() {
  chromeRef = initStudioChrome({
    kbdHintKey: 'twKbdHint',
    onLangChange: () => {},
  });

  document.body.dataset.twMat = state.mat;
  $$('#matGroup button').forEach((b) => b.classList.toggle('active', b.dataset.mat === state.mat));
  $('#keySelect').value = state.keyId;
  $('#volRange').value = String(state.volume);
  $('#volVal').textContent = `${state.volume}%`;
  $('#speedRange').value = String(state.speed);
  $('#speedVal').textContent = `${state.speed}%`;
  $('#spaceSelect').value = state.space;
  $('#tempSelect').value = state.temperament;
  $('#a4Range').value = String(state.a4);
  $('#a4Val').textContent = `${state.a4} Hz`;
  $('#vibRange').value = String(state.vibCents);
  $('#vibVal').textContent = `${state.vibCents} cents`;
  $('#offsetRange').value = String(state.offsetMs);
  $('#offsetVal').textContent = `${state.offsetMs} ms`;
  $('#micCalibStatus').textContent = `門檻 ${state.micThreshold.toFixed(3)}`;
  $('#twLoopBtn').classList.toggle('gold-active', Boolean(state.loop));
  $('#twLadderBtn').classList.toggle('gold-active', Boolean(state.ladder));
  $('#inputModeBtn').textContent = state.inputMode === 'fingering' ? '真實孔位' : '旋律鍵盤';

  const sel = $('#songSelect');
  WHISTLE_LIBRARY.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = s.title;
    sel.append(opt);
  });

  buildWhistleSvg();
  buildScaleKeys();
  renderFingeringChart();
  selectSong(state.songIdx);
  $('#abcTextarea').value = exportTuneToAbc(getActiveSong());
  initMidi();

  if (!state.introDone) {
    introStep = 0;
    renderIntro();
  }

  // Event bindings
  sel.onchange = (e) => selectSong(Number(e.target.value));
  $('#playBtn').onclick = () => {
    if (mode === 'game') { gameActive ? stopGame(false) : startGame(); return; }
    if (playing) stopAllPlayback(); else startDemo(playPosMs);
  };
  $('#stopBtn').onclick = () => { stopAllPlayback(); playPosMs = 0; $('#twCurTime').textContent = '0:00'; $('#twScrub').value = '0'; };

  $$('#modeGroup button').forEach((b) => b.onclick = () => setMode(b.dataset.mode));
  $('#keySelect').onchange = (e) => {
    state.keyId = e.target.value;
    buildScaleKeys();
    renderFingeringChart();
    syncHolesVisual(false);
    savePrefs(STORAGE_KEY, { keyId: state.keyId });
    showToast(`已切換至 ${getWhistleKey().label}`);
  };
  $$('#matGroup button').forEach((b) => b.onclick = () => {
    state.mat = b.dataset.mat;
    document.body.dataset.twMat = state.mat;
    $$('#matGroup button').forEach((x) => x.classList.toggle('active', x === b));
    savePrefs(STORAGE_KEY, { mat: state.mat });
  });
  $('#inputModeBtn').onclick = () => {
    state.inputMode = state.inputMode === 'melody' ? 'fingering' : 'melody';
    $('#inputModeBtn').textContent = state.inputMode === 'fingering' ? '真實孔位' : '旋律鍵盤';
    savePrefs(STORAGE_KEY, { inputMode: state.inputMode });
    showToast(state.inputMode === 'fingering' ? '孔位模式：按 1–6 開關 L1–R3 孔位' : '旋律模式：按 A–J / W 吹奏');
  };
  $('#micBtn').onclick = toggleMic;
  $('#micCalibBtn').onclick = calibrateMic;

  $('#obHoldBtn').onclick = () => {
    overblowLatched = !overblowLatched;
    $('#obHoldBtn').classList.toggle('gold-active', overblowLatched);
    syncHolesVisual(false, overblowLatched);
  };
  $$('[data-orn]').forEach((b) => b.onclick = () => triggerOrnament(b.dataset.orn));

  $('#twScrub').oninput = (e) => {
    if (!compiled) return;
    playPosMs = (Number(e.target.value) / 1000) * compiled.totalMs;
    $('#twCurTime').textContent = fmtTime(playPosMs);
    if (playing) startDemo(playPosMs);
  };
  $('#twLoopBtn').onclick = () => { state.loop = !state.loop; $('#twLoopBtn').classList.toggle('gold-active', state.loop); savePrefs(STORAGE_KEY, { loop: state.loop }); };
  $('#twLadderBtn').onclick = () => { state.ladder = !state.ladder; $('#twLadderBtn').classList.toggle('gold-active', state.ladder); savePrefs(STORAGE_KEY, { ladder: state.ladder }); };

  $('#twGameStartBtn').onclick = startGame;
  $('#twGameStopBtn').onclick = () => stopGame(false);
  $('#twSumRetryBtn').onclick = startGame;
  $('#twSumCloseBtn').onclick = () => { $('#twSummaryModal').hidden = true; };
  $('#twSumCardBtn').onclick = () => exportCard();

  $$('[data-rep-filter]').forEach((b) => b.onclick = () => {
    repFilter = b.dataset.repFilter;
    $$('[data-rep-filter]').forEach((x) => x.classList.toggle('gold-active', x === b));
    renderRepDrawer();
  });

  $('#abcLoadBtn').onclick = () => {
    const parsed = parseAbcTune($('#abcTextarea').value);
    if (!parsed) { showToast('無法解析 ABC 樂譜，請檢查音符格式'); return; }
    selectSong(0, parsed);
    showToast(`已載入 ABC：${parsed.title}（${parsed.sequence.length} 音）`);
  };
  $('#abcExportBtn').onclick = () => {
    $('#abcTextarea').value = exportTuneToAbc(getActiveSong());
    showToast('已匯出當前曲目為 ABC 記譜');
  };
  $('#abcDownloadBtn').onclick = () => {
    const tune = getActiveSong();
    downloadTextFile(`${tune.id || 'skywolf-whistle'}.abc`, exportTuneToAbc(tune), 'text/plain;charset=utf-8');
  };

  $('#volRange').oninput = (e) => {
    state.volume = Number(e.target.value);
    $('#volVal').textContent = `${state.volume}%`;
    if (masterGain && ac) masterGain.gain.setTargetAtTime((state.volume / 100) * 0.86, ac.currentTime, 0.025);
    savePrefs(STORAGE_KEY, { volume: state.volume });
  };
  $('#speedRange').oninput = (e) => {
    state.speed = Number(e.target.value);
    $('#speedVal').textContent = `${state.speed}%`;
    savePrefs(STORAGE_KEY, { speed: state.speed });
    if (playing && mode === 'demo') startDemo(playPosMs);
  };
  $('#spaceSelect').onchange = (e) => { updateReverbSpace(e.target.value); savePrefs(STORAGE_KEY, { space: state.space }); };
  $('#tempSelect').onchange = (e) => { state.temperament = e.target.value; savePrefs(STORAGE_KEY, { temperament: state.temperament }); };
  $('#a4Range').oninput = (e) => { state.a4 = Number(e.target.value); $('#a4Val').textContent = `${state.a4} Hz`; savePrefs(STORAGE_KEY, { a4: state.a4 }); };
  $('#vibRange').oninput = (e) => { state.vibCents = Number(e.target.value); $('#vibVal').textContent = `${state.vibCents} cents`; savePrefs(STORAGE_KEY, { vibCents: state.vibCents }); };
  $('#offsetRange').oninput = (e) => { state.offsetMs = Number(e.target.value); $('#offsetVal').textContent = `${state.offsetMs} ms`; savePrefs(STORAGE_KEY, { offsetMs: state.offsetMs }); };

  $('#twIntroSkip').onclick = () => { introStep = -1; state.introDone = true; savePrefs(STORAGE_KEY, { introDone: true }); renderIntro(); };
  $('#twGuideBtn').onclick = () => { if (mode !== 'free') setMode('free'); introStep = 0; renderIntro(); };

  $('#shareBtn').onclick = async () => {
    await copyShareUrl({ inst: 'whistle', keyId: state.keyId, mat: state.mat, temperament: state.temperament, a4: state.a4, songIdx: state.songIdx });
    showToast('已複製含調性與管材設定的分享連結！');
  };
  const exportCard = () => {
    exportPracticeCardPng({
      title: '翠風六孔 · 愛爾蘭哨笛',
      relic: `RELIC VI · ${getWhistleKey().label.toUpperCase()} · ${state.mat.toUpperCase()}`,
      subtitle: getActiveSong().title,
      stats: [
        ['A4 PITCH', `${state.a4} Hz`],
        ['TEMPERAMENT', state.temperament.toUpperCase()],
        ['SCORE / RANK', lastRank ? `${lastRank.rank} (${lastRank.acc}%)` : 'FREE PLAY'],
        ['SPACE', state.space.toUpperCase()],
      ],
      filename: 'skywolf-tin-whistle-card.png',
      accent: '#89dfd6',
    });
    showToast('已下載 1200×680 練習報告圖卡');
  };
  $('#cardBtn').onclick = exportCard;

  // Pause gracefully on hidden tab instead of kicking user out!
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing && mode === 'demo') {
      stopAllPlayback();
    }
  });

  // Single unified keyboard dispatcher
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Shift') { overblowHeld = true; syncHolesVisual(false, true); return; }
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches('input, select, textarea, [contenteditable="true"]')) return;
    if (e.code === 'Space' && mode !== 'practice') {
      e.preventDefault();
      $('#playBtn').click();
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'q') { e.preventDefault(); triggerOrnament('cut'); return; }
    if (k === 'e') { e.preventDefault(); triggerOrnament('tap'); return; }
    if (k === 'r') { e.preventDefault(); triggerOrnament('roll'); return; }

    if (state.inputMode === 'fingering' && k in HOLE_KEYS) {
      e.preventDefault();
      const idx = HOLE_KEYS[k];
      activeHoles[idx] = activeHoles[idx] ? 0 : 1;
      syncHolesVisual();
      const wm = holesToWrittenMidi(activeHoles, overblowHeld || overblowLatched);
      triggerNoteInput(wm, 0.88, 0.45);
      return;
    }
    if (k in MELODY_KEYS) {
      e.preventDefault();
      const baseMidi = MELODY_KEYS[k];
      const wm = baseMidi + ((overblowHeld || overblowLatched) && baseMidi < 86 ? 12 : 0);
      const info = midiToTrackInfo(baseMidi);
      $(`.tw-note-key[data-midi="${info.track.midi}"]`)?.classList.add('is-down');
      triggerNoteInput(wm, 0.9, 0.48);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'Shift') { overblowHeld = false; syncHolesVisual(false, overblowLatched); return; }
    const k = e.key.toLowerCase();
    if (k in MELODY_KEYS) {
      const info = midiToTrackInfo(MELODY_KEYS[k]);
      $(`.tw-note-key[data-midi="${info.track.midi}"]`)?.classList.remove('is-down');
    }
  });
}

init();
