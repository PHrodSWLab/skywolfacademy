import './studioChrome.css';
import './etherealDrum.css';
import { initStudioChrome, loadPrefs, savePrefs } from './studioChrome.js';
import { midiToFreqTemperament, createConcertIR } from './acoustics.js';
import { encodeShareHash, decodeShareHash, copyShareUrl, downloadTextFile, exportPracticeCardPng } from './studioShare.js';
import { DRUM_NOTES, KEY_MAP, ETHEREAL_PLAYLIST } from './etherealDrumData.js';
import { createAstrolabeEngine, ASTRO_PRESETS, ASTRO_QUESTS, exportAstrolabeCardPng } from './etherealAstrolabe.js';

const STORAGE_KEY = 'skywolf-ethereal-v3';
const MAX_REC_MS = 10 * 60 * 1000;
const MAX_REC_HITS = 4000;
const ASTRO_MAX_POLYPHONY = 10;

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const svgEl = (tag, attrs = {}) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};

const noteById = new Map(DRUM_NOTES.map((n) => [n.id, n]));
const MIDI_MIN = 59;
const MIDI_MAX = 83;

// Load preferences (also softly migrating legacy theme/offset from v2 if present)
let legacyTheme = 'sirius';
try {
  const v2 = JSON.parse(localStorage.getItem('skywolf-ethereal-v2') || 'null');
  if (v2?.theme && ['sirius', 'purple', 'green', 'cinnabar'].includes(v2.theme)) legacyTheme = v2.theme;
} catch {}

const hashCfg = decodeShareHash();
const state = {
  ...loadPrefs(STORAGE_KEY, {
    theme: legacyTheme,
    timbre: 'steel',
    volume: 76,
    speed: 100,
    space: 'hall',
    temperament: '12tet',
    a4: 442,
    offsetMs: 0,
    labelMode: 'both',
    songIndex: 0,
    loop: false,
    introDone: false,
  }),
};
if (hashCfg && hashCfg.inst === 'ethereal') {
  if (['sirius', 'purple', 'green', 'cinnabar'].includes(hashCfg.theme)) state.theme = hashCfg.theme;
  if (['steel', 'bowl', 'crystal'].includes(hashCfg.timbre)) state.timbre = hashCfg.timbre;
  if (['12tet', 'just', 'pythag'].includes(hashCfg.temperament)) state.temperament = hashCfg.temperament;
  if (typeof hashCfg.a4 === 'number') state.a4 = clamp(hashCfg.a4, 410, 448);
  if (typeof hashCfg.songIndex === 'number') state.songIndex = clamp(hashCfg.songIndex, 0, ETHEREAL_PLAYLIST.length - 1);
}

let mode = 'free'; // 'free' | 'demo' | 'practice' | 'game' | 'astrolabe'
let astro = null;
let currentLang = (() => {
  try { return localStorage.getItem('skywolf-lang') || 'zh-Hant'; } catch { return 'zh-Hant'; }
})();
let compiled = null;
let playing = false;
let playToken = 0;
let playOriginMs = 0;
let playOriginCtx = 0;
let playPosMs = 0;
let scheduleCursor = 0;
let schedTimer = 0;
let abStart = null; // 0..1
let abEnd = null;
let abStage = 0; // 0 none, 1 picked A, 2 active A-B
let lastHitId = null;

// Practice state
let pracIndex = 0;
let pracNeeded = new Set();

// Recording state
let recording = false;
let recStartMs = 0;
let recHits = [];
let recPlaybackTimers = [];

// Zen Challenge state
const DIFFS = {
  relaxed:  { leadMs: 2100, perfect: 130, great: 230, good: 330 },
  standard: { leadMs: 1650, perfect: 95,  great: 175, good: 260 },
  master:   { leadMs: 1250, perfect: 65,  great: 125, good: 195 },
};
let gameActive = false;
let gameDiff = 'standard';
let gameTargets = []; // { id, dueCtx, dueMs, judged, ringEl }
let gameScore = 0;
let gameCombo = 0;
let gameMaxCombo = 0;
let gameJudged = { perfect: 0, great: 0, good: 0, miss: 0 };
let gameRaf = 0;
let lastGameRank = null;

// Phase Astrolabe state
let phaseOpen = false;
let phaseRaf = 0;
let phaseAngleA = 0;
let phaseAngleB = 0;
let phaseRateOffset = 0.04;
let recentPhaseHits = []; // { angle, t, color }

// Onboarding 3-step guide
const INTRO_STEPS = [
  { targetIds: [1], title: '第一步：喚醒中心主音（3̣ · B3）', desc: '輕點鼓面正中央低音舌片，或按下鍵盤 Z 鍵，感受鋼舌泛音與木室／音樂廳殘響。' },
  { targetIds: [4, 2, 3], title: '第二步：探索內環中音區（1 · 2 · 3）', desc: '內環承載主旋律骨幹。試著依序點擊或按 A / S / D，聆聽立體聲像隨方位展開。' },
  { targetIds: [10, 15, 9], title: '第三步：點亮外環高音（1̇ · 2̇ · 3̇）', desc: '外環音色清越如琉璃。點擊或按 E / R / T，完成引導後即可自由演奏或開啟「禪音挑戰」！' },
];
let introStep = -1;

// Local optional AudioBuffer overrides
const localBuffers = new Map(); // id -> AudioBuffer

// Audio Engine (Offline Stereo Physical-Modeling Steel Tongue Synthesis)
let ac = null;
let masterGain = null;
let compressor = null;
let dryGain = null;
let reverbNode = null;
let wetGain = null;
const activeVoices = new Set(); // { gain, oscs, stopAt }

function ensureAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC();
    compressor = ac.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.16;

    masterGain = ac.createGain();
    masterGain.gain.value = (state.volume / 100) * 0.85;

    dryGain = ac.createGain();
    dryGain.gain.value = 0.78;
    wetGain = ac.createGain();
    wetGain.gain.value = state.space === 'temple' ? 0.56 : state.space === 'hall' ? 0.42 : 0.28;

    reverbNode = ac.createConvolver();
    reverbNode.buffer = createConcertIR(ac, state.space);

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
  wetGain.gain.setTargetAtTime(space === 'temple' ? 0.56 : space === 'hall' ? 0.42 : 0.28, ac.currentTime, 0.04);
}

function getNoteFreq(note) {
  return midiToFreqTemperament(note.midi, state.a4, state.temperament, 7); // G major rootPc = 7
}

function getNotePan(note) {
  if (note.ring === 'center') return 0;
  const rad = ((note.angle - 90) * Math.PI) / 180;
  return Math.cos(rad) * (note.ring === 'outer' ? 0.64 : 0.42);
}

function trimVoices(cap = ASTRO_MAX_POLYPHONY) {
  if (!ac || activeVoices.size < cap) return;
  const now = ac.currentTime;
  const excess = activeVoices.size - cap + 1;
  let removed = 0;
  for (const v of activeVoices) {
    if (removed >= excess) break;
    try {
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setValueAtTime(Math.max(0.0001, v.gain.gain.value || 0.05), now);
      v.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      v.oscs?.forEach((o) => { try { o.stop(now + 0.08); } catch {} });
      v.src?.stop?.(now + 0.08);
    } catch {}
    activeVoices.delete(v);
    removed++;
  }
}

function synthTongue(note, {
  when = 0,
  velocity = 0.88,
  muted = false,
  timbreOverride = null,
  decayMulOverride = 1,
  panOverride = null,
  harmonicShimmer = false,
  respectCap = false,
} = {}) {
  const ctx = ensureAudio();
  if (respectCap) trimVoices(ASTRO_MAX_POLYPHONY);
  const start = when > ctx.currentTime ? when : ctx.currentTime;
  const vel = clamp(velocity, 0.12, 1);
  const useTimbre = timbreOverride && ['steel', 'bowl', 'crystal'].includes(timbreOverride)
    ? timbreOverride
    : state.timbre;

  // If user loaded a local AudioBuffer override for this tongue, schedule precisely
  const customBuf = harmonicShimmer ? null : localBuffers.get(note.id);
  if (customBuf) {
    const src = ctx.createBufferSource();
    src.buffer = customBuf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.9, start);
    if (muted) {
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.24);
    }
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = typeof panOverride === 'number' ? clamp(panOverride, -0.85, 0.85) : getNotePan(note);
      src.connect(g); g.connect(pan); pan.connect(dryGain); pan.connect(reverbNode);
    } else { src.connect(g); g.connect(dryGain); g.connect(reverbNode); }
    src.start(start);
    const v = { gain: g, src, stopAt: start + Math.min(customBuf.duration, muted ? 0.28 : 4.5) };
    activeVoices.add(v);
    src.onended = () => activeVoices.delete(v);
    return;
  }

  const baseFreq = getNoteFreq(note);
  const freq = harmonicShimmer ? Math.min(3200, baseFreq * 2) : baseFreq;
  const voiceGain = ctx.createGain();
  voiceGain.gain.setValueAtTime(0.0001, start);

  // Timbre profiles: steel tongue, bronze bowl, star crystal
  const presets = {
    steel: {
      ratios: [1, 2.001, 2.756, 4.08],
      amps:   [0.52, 0.20, 0.085, 0.032],
      decays: [3.2,  1.65, 0.72,  0.34],
      noiseAmp: 0.045,
      filterHz: Math.min(6200, freq * 6.5),
      pitchDrop: 1.006,
    },
    bowl: {
      ratios: [1, 2.71, 4.92, 7.21],
      amps:   [0.44, 0.23, 0.095, 0.038],
      decays: [4.2,  2.4,  1.25,  0.55],
      noiseAmp: 0.025,
      filterHz: Math.min(7200, freq * 8),
      pitchDrop: 1.002,
    },
    crystal: {
      ratios: [1, 2.0, 3.003, 5.42],
      amps:   [0.48, 0.16, 0.11, 0.05],
      decays: [3.6,  2.1,  1.05, 0.58],
      noiseAmp: 0.06,
      filterHz: 9000,
      pitchDrop: 1.004,
    },
  };
  const cfg = presets[useTimbre] || presets.steel;
  const baseDecayScale = muted ? 0.14 : (freq > 600 ? 0.76 : freq < 300 ? 1.15 : 1.0);
  const decayScale = baseDecayScale * clamp(decayMulOverride || 1, 0.45, 1.25);
  const maxDur = Math.max(...cfg.decays) * decayScale + 0.15;

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(muted ? Math.min(1800, cfg.filterHz * 0.5) : cfg.filterHz, start);
  lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 2.1), start + maxDur * 0.7);
  lp.Q.value = 0.85;

  const panNode = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (panNode) {
    const panVal = typeof panOverride === 'number' ? clamp(panOverride, -0.85, 0.85) : getNotePan(note);
    panNode.pan.setValueAtTime(panVal, start);
  }

  // Body air warmth
  voiceGain.gain.linearRampToValueAtTime(vel * (harmonicShimmer ? 0.42 : 0.78), start + (harmonicShimmer ? 0.018 : 0.008));
  voiceGain.gain.setTargetAtTime(0.0001, start + 0.015, (maxDur * 0.34));

  const oscs = [];
  cfg.ratios.forEach((ratio, i) => {
    if (harmonicShimmer && i > 1) return;
    const osc = ctx.createOscillator();
    osc.type = i === 0 ? 'sine' : (useTimbre === 'crystal' && i === 2 ? 'triangle' : 'sine');
    const f = freq * ratio;
    osc.frequency.setValueAtTime(f * (i === 0 ? cfg.pitchDrop : 1.002), start);
    osc.frequency.exponentialRampToValueAtTime(f, start + 0.028);

    const g = ctx.createGain();
    const d = cfg.decays[i] * decayScale;
    g.gain.setValueAtTime(cfg.amps[i], start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + d);

    osc.connect(g);
    g.connect(lp);
    osc.start(start);
    osc.stop(start + d + 0.04);
    oscs.push(osc);
  });

  // Soft mallet strike transient (filtered short noise)
  if (!harmonicShimmer) {
    const bufLen = Math.floor(ctx.sampleRate * 0.022);
    const nBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const nd = nBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = nBuf;
    const nBp = ctx.createBiquadFilter();
    nBp.type = 'bandpass';
    nBp.frequency.value = clamp(freq * 3.2, 600, 3200);
    nBp.Q.value = 1.6;
    const nG = ctx.createGain();
    nG.gain.setValueAtTime(cfg.noiseAmp * vel, start);
    nG.gain.exponentialRampToValueAtTime(0.0001, start + 0.02);
    nSrc.connect(nBp); nBp.connect(nG); nG.connect(lp);
    nSrc.start(start);
  }

  lp.connect(voiceGain);
  if (panNode) {
    voiceGain.connect(panNode);
    panNode.connect(dryGain);
    panNode.connect(reverbNode);
  } else {
    voiceGain.connect(dryGain);
    voiceGain.connect(reverbNode);
  }

  const voice = { gain: voiceGain, oscs, stopAt: start + maxDur + 0.08 };
  activeVoices.add(voice);
  oscs[0].onended = () => activeVoices.delete(voice);
}

function chokeAll() {
  if (!ac) return;
  const now = ac.currentTime;
  for (const v of activeVoices) {
    try {
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setValueAtTime(Math.max(0.0001, v.gain.gain.value || 0.08), now);
      v.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      v.oscs?.forEach((o) => { try { o.stop(now + 0.14); } catch {} });
      v.src?.stop?.(now + 0.14);
    } catch {}
  }
  activeVoices.clear();
  window.__swPulseStage?.(0.22, 'coral');
  showToast('已止音 / 悶音');
}

// =========================================================================
// Single Sleeping StageFX Canvas (Zero wasted CPU when idle/hidden)
// =========================================================================
const fxCanvas = $('#fxCanvas');
const fxCtx = fxCanvas?.getContext('2d');
const ripples = [];
const sparks = [];
let fxRaf = 0;

function sizeFx() {
  if (!fxCanvas) return;
  const r = fxCanvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCanvas.width = Math.max(1, Math.floor(r.width * dpr));
  fxCanvas.height = Math.max(1, Math.floor(r.height * dpr));
  fxCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', sizeFx);
setTimeout(sizeFx, 40);

function spawnTongueFx(id, accentHex, strength = 1) {
  const el = tongueEls.get(id);
  if (!el || !fxCanvas || !fxCtx) return;
  const stageR = fxCanvas.parentElement.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const cx = r.left - stageR.left + r.width / 2;
  const cy = r.top - stageR.top + r.height / 2;
  const baseR = Math.max(24, r.width * 0.44);

  ripples.push({ x: cx, y: cy, r: baseR * 0.6, maxR: baseR * (2.6 + strength), alpha: 0.85, color: accentHex });
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8 + Math.random() * 0.5;
    const sp = 28 + Math.random() * 58 * strength;
    sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.55 + Math.random() * 0.35, maxLife: 0.9, r: 1.5 + Math.random() * 2, color: accentHex });
  }
  if (!fxRaf && !document.hidden) {
    fxLastT = performance.now();
    fxRaf = requestAnimationFrame(tickFx);
  }
}

let fxLastT = performance.now();
function tickFx(now) {
  if (document.hidden || (!ripples.length && !sparks.length)) {
    fxCtx?.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    fxRaf = 0;
    return;
  }
  const dt = Math.min(0.05, (now - fxLastT) / 1000);
  fxLastT = now;
  const rect = fxCanvas.parentElement.getBoundingClientRect();
  fxCtx.clearRect(0, 0, rect.width, rect.height);

  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 4.2) + 18 * dt;
    rp.alpha -= dt * 1.15;
    if (rp.alpha <= 0.01) { ripples.splice(i, 1); continue; }
    fxCtx.strokeStyle = rp.color;
    fxCtx.globalAlpha = rp.alpha;
    fxCtx.lineWidth = 2;
    fxCtx.beginPath();
    fxCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    fxCtx.stroke();
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vx *= 0.94;
    sp.vy *= 0.94;
    sp.life -= dt;
    if (sp.life <= 0) { sparks.splice(i, 1); continue; }
    fxCtx.fillStyle = sp.color;
    fxCtx.globalAlpha = clamp(sp.life / sp.maxLife, 0, 1);
    fxCtx.beginPath();
    fxCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    fxCtx.fill();
  }
  fxCtx.globalAlpha = 1;
  fxRaf = requestAnimationFrame(tickFx);
}

// =========================================================================
// Render 15-Tongue Lotus SVG Drum
// =========================================================================
const tongueEls = new Map();
const tongueCenters = new Map();

function buildDrumSvg() {
  const host = $('#edTongues');
  host.replaceChildren();
  tongueEls.clear();
  tongueCenters.clear();

  const cx0 = 320;
  const cy0 = 320;

  for (const n of DRUM_NOTES) {
    let x = cx0;
    let y = cy0;
    let g;
    if (n.ring === 'center') {
      g = svgEl('g', { class: 'ed-tongue', 'data-id': n.id, tabindex: '0', role: 'button', 'aria-label': `${n.pitch} (${n.key})` });
      // Lotus inner circle tongue + decorative slit arcs
      g.append(svgEl('circle', { cx: cx0, cy: cy0, r: 74, class: 't-slot' }));
      g.append(svgEl('circle', { cx: cx0, cy: cy0, r: 66, class: 't-body' }));
      g.append(svgEl('circle', { cx: cx0, cy: cy0, r: 58, fill: 'none', stroke: 'rgba(226,192,130,0.22)', 'stroke-width': 1 }));
    } else {
      const dist = n.ring === 'inner' ? 142 : 226;
      const rad = ((n.angle - 90) * Math.PI) / 180;
      x = cx0 + Math.cos(rad) * dist;
      y = cy0 + Math.sin(rad) * dist;
      const petalW = n.ring === 'inner' ? 35 : 37;
      const petalH = n.ring === 'inner' ? 40 : 42;
      g = svgEl('g', {
        class: 'ed-tongue',
        'data-id': n.id,
        tabindex: '0',
        role: 'button',
        'aria-label': `${n.pitch} (${n.key})`,
        transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${n.angle.toFixed(1)})`,
      });
      // Authentic lotus-petal tongue path (pointing outward toward -Y in local coords)
      const slotD = `M ${-petalW + 4} ${petalH * 0.5} C ${-petalW - 3} ${-petalH * 0.35}, ${-petalW * 0.45} ${-petalH * 0.92}, 0 ${-petalH} C ${petalW * 0.45} ${-petalH * 0.92}, ${petalW + 3} ${-petalH * 0.35}, ${petalW - 4} ${petalH * 0.5}`;
      const bodyD = `M ${-petalW + 8} ${petalH * 0.58} Q 0 ${petalH * 0.72} ${petalW - 8} ${petalH * 0.58} C ${petalW + 1} ${-petalH * 0.28}, ${petalW * 0.4} ${-petalH * 0.8}, 0 ${-petalH * 0.88} C ${-petalW * 0.4} ${-petalH * 0.8}, ${-petalW - 1} ${-petalH * 0.28}, ${-petalW + 8} ${petalH * 0.58} Z`;
      g.append(svgEl('path', { d: slotD, class: 't-slot' }));
      g.append(svgEl('path', { d: bodyD, class: 't-body' }));
    }
    tongueCenters.set(n.id, { x, y, r: n.ring === 'center' ? 66 : 38 });

    // Counter-rotated crisp label group so digits stay upright!
    const lblG = svgEl('g', n.ring === 'center'
      ? { transform: `translate(${cx0} ${cy0})` }
      : { transform: `rotate(${(-n.angle).toFixed(1)})` });

    const degT = svgEl('text', { x: 0, y: -5, class: 't-deg' });
    degT.textContent = n.label;
    lblG.append(degT);

    if (n.dot === 'above') lblG.append(svgEl('circle', { cx: 0, cy: -19, r: 2.2, class: 't-dot' }));
    if (n.dot === 'below') lblG.append(svgEl('circle', { cx: 0, cy: 9, r: 2.2, class: 't-dot' }));

    const keyT = svgEl('text', { x: 0, y: n.ring === 'center' ? 28 : 23, class: 't-key' });
    keyT.textContent = n.key;
    lblG.append(keyT);

    const pitchT = svgEl('text', { x: 0, y: 0, class: 't-pitch' });
    pitchT.textContent = n.pitch;
    lblG.append(pitchT);

    g.append(lblG);
    host.append(g);
    tongueEls.set(n.id, g);
  }
  applyLabelMode();

  // Pointer play + multi-touch glissando
  const wrap = $('#drumSvg');
  let downPointers = new Map();
  const hitTest = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.ed-tongue');
    return el ? Number(el.dataset.id) : 0;
  };
  wrap.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const id = hitTest(e);
    if (!id) return;
    e.preventDefault();
    downPointers.set(e.pointerId, id);
    triggerManualHit(id, 0.92, e.shiftKey);
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!downPointers.has(e.pointerId)) return;
    const id = hitTest(e);
    if (id && id !== downPointers.get(e.pointerId)) {
      downPointers.set(e.pointerId, id);
      triggerManualHit(id, 0.72, e.shiftKey);
    }
  });
  const endPtr = (e) => downPointers.delete(e.pointerId);
  wrap.addEventListener('pointerup', endPtr);
  wrap.addEventListener('pointercancel', endPtr);
  wrap.addEventListener('pointerleave', endPtr);
}

function applyLabelMode() {
  const m = state.labelMode;
  tongueEls.forEach((g) => {
    const deg = g.querySelector('.t-deg');
    const dot = g.querySelector('.t-dot');
    const key = g.querySelector('.t-key');
    const pit = g.querySelector('.t-pitch');
    if (deg) deg.style.display = (m === 'both' || m === 'jianpu') ? '' : 'none';
    if (dot) dot.style.display = (m === 'both' || m === 'jianpu') ? '' : 'none';
    if (key) key.style.display = m === 'both' ? '' : 'none';
    if (pit) pit.style.display = m === 'pitch' ? '' : 'none';
  });
}

function getAccentHex() {
  return getComputedStyle(document.body).getPropertyValue('--ed-accent').trim() || '#89dfd6';
}

function flashTongue(id, strength = 1, customHex) {
  const el = tongueEls.get(id);
  if (!el) return;
  el.classList.remove('is-hit');
  void el.getBoundingClientRect();
  el.classList.add('is-hit');
  setTimeout(() => el.classList.remove('is-hit'), 260);
  spawnTongueFx(id, customHex || getAccentHex(), strength);
  window.__swPulseStage?.(0.32 + strength * 0.25, state.theme === 'cinnabar' ? 'coral' : 'jade');
}

function triggerManualHit(id, velocity = 0.9, muted = false) {
  const note = noteById.get(id);
  if (!note) return;
  synthTongue(note, { velocity, muted });
  flashTongue(id, velocity);
  lastHitId = id;
  $('#lastNoteReadout').textContent = `${note.pitch} · 簡譜 ${note.label}${note.dot === 'above' ? '̇' : note.dot === 'below' ? '̣' : ''} · ${Math.round(getNoteFreq(note))} Hz (${note.key})`;

  // Push to Phase Astrolabe
  recentPhaseHits.push({ angle: (note.angle * Math.PI) / 180, t: performance.now(), ring: note.ring });
  if (recentPhaseHits.length > 24) recentPhaseHits.shift();

  // Record if active
  if (recording) {
    const dt = Math.round(performance.now() - recStartMs);
    if (dt <= MAX_REC_MS && recHits.length < MAX_REC_HITS) {
      recHits.push({ t: dt, id, v: Number(velocity.toFixed(2)) });
      updateRecStatus();
    } else {
      toggleRecording();
      showToast('已達錄音上限，自動停止');
    }
  }

  // Interactive 3-step onboarding check
  if (introStep >= 0 && introStep < INTRO_STEPS.length) {
    if (INTRO_STEPS[introStep].targetIds.includes(id)) {
      introStep++;
      if (introStep >= INTRO_STEPS.length) {
        introStep = -1;
        state.introDone = true;
        savePrefs(STORAGE_KEY, { introDone: true });
        renderIntro();
        showToast('太棒了！已熟悉十五音雙環配置');
      } else {
        renderIntro();
      }
    }
  }

  // Practice wait-for-note check
  if (mode === 'practice' && pracNeeded.has(id)) {
    pracNeeded.delete(id);
    tongueEls.get(id)?.classList.remove('is-target');
    if (pracNeeded.size === 0) advancePracticeStep();
  }

  // Zen Challenge judgment check
  if (mode === 'game' && gameActive && ac) {
    judgeGameHit(id);
  }

  // Phase Astrolabe tap-to-seed into active orbit (A or B)
  if (mode === 'astrolabe' && astro) {
    astro.seedNote(id);
  }
}

// =========================================================================
// Song Compilation & High-Precision Lookahead Scheduler (Demo)
// =========================================================================
function compileSong(idx) {
  const song = ETHEREAL_PLAYLIST[idx] || ETHEREAL_PLAYLIST[0];
  let t = 0;
  const events = song.notes.map(([ids, ms], i) => {
    const ev = { index: i, ids: ids.slice(), t, dur: ms };
    t += ms;
    return ev;
  });
  return { song, events, totalMs: Math.max(1000, t) };
}

function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function selectSong(idx) {
  stopAllPlayback();
  state.songIndex = clamp(idx, 0, ETHEREAL_PLAYLIST.length - 1);
  compiled = compileSong(state.songIndex);
  playPosMs = 0;
  abStart = null; abEnd = null; abStage = 0;
  $('#abBand').hidden = true;
  $('#abBtn').classList.remove('gold-active');
  $('#songSelect').value = String(state.songIndex);
  $('#scrubRange').value = '0';
  $('#curTimeLbl').textContent = '0:00';
  $('#totTimeLbl').textContent = fmtTime(compiled.totalMs);
  $$('#repList .ed-rep-item').forEach((b, i) => b.classList.toggle('active', i === state.songIndex));
  if (mode === 'practice') startPractice();
  savePrefs(STORAGE_KEY, { songIndex: state.songIndex });
}

function stopAllPlayback() {
  playToken++;
  playing = false;
  clearInterval(schedTimer);
  schedTimer = 0;
  recPlaybackTimers.forEach((id) => clearTimeout(id));
  recPlaybackTimers = [];
  if (gameActive) stopGame(false);
  if (astro?.getSnapshot().running) astro.setRunning(false);
  syncPlayBtn();
}

function syncPlayBtn() {
  const btn = $('#playBtn');
  if (!btn) return;
  const activeRun = playing || (mode === 'astrolabe' && Boolean(astro?.getSnapshot().running));
  btn.textContent = activeRun ? '⏸ 暫停' : '▶ 播放';
}

function startDemo(fromMs = playPosMs) {
  if (!compiled) compiled = compileSong(state.songIndex);
  if (mode === 'free') setMode('demo');
  const ctx = ensureAudio();
  stopAllPlayback();
  const token = playToken;
  playing = true;
  syncPlayBtn();

  const speed = state.speed / 100;
  const startWallMs = clamp(fromMs, 0, compiled.totalMs);
  playOriginMs = startWallMs;
  playOriginCtx = ctx.currentTime + 0.06;
  scheduleCursor = compiled.events.findIndex((ev) => ev.t >= startWallMs - 1);
  if (scheduleCursor < 0) { playOriginMs = 0; scheduleCursor = 0; }

  const endMs = abStage === 2 && abEnd !== null ? abEnd * compiled.totalMs : compiled.totalMs;

  const pump = () => {
    if (!playing || token !== playToken) return;
    const elapsedSongMs = (ctx.currentTime - playOriginCtx) * 1000 * speed;
    const curSongMs = playOriginMs + elapsedSongMs;
    playPosMs = clamp(curSongMs, 0, compiled.totalMs);

    // Update UI scrubber
    $('#curTimeLbl').textContent = fmtTime(playPosMs);
    $('#scrubRange').value = String(Math.round((playPosMs / compiled.totalMs) * 1000));

    // Schedule 180ms lookahead
    const lookAheadMs = curSongMs + 180 * speed;
    while (scheduleCursor < compiled.events.length) {
      const ev = compiled.events[scheduleCursor];
      if (ev.t > endMs) break;
      if (ev.t > lookAheadMs) break;
      const when = playOriginCtx + (ev.t - playOriginMs) / (1000 * speed);
      ev.ids.forEach((id) => {
        const note = noteById.get(id);
        if (!note) return;
        synthTongue(note, { when, velocity: 0.85 });
        const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
        const tid = setTimeout(() => {
          if (token !== playToken) return;
          flashTongue(id, 0.85);
          recentPhaseHits.push({ angle: (note.angle * Math.PI) / 180, t: performance.now(), ring: note.ring });
          if (recentPhaseHits.length > 24) recentPhaseHits.shift();
          // Drive phase dual-ring offset in Piano Phase / Glassworks
          if (compiled.song.isPhase) phaseAngleB += 0.14;
        }, delayMs);
        recPlaybackTimers.push(tid);
      });
      scheduleCursor++;
    }

    if (curSongMs >= endMs + 250) {
      if (state.loop || abStage === 2) {
        const restartAt = abStage === 2 && abStart !== null ? abStart * compiled.totalMs : 0;
        startDemo(restartAt);
      } else {
        stopAllPlayback();
        playPosMs = 0;
        $('#curTimeLbl').textContent = '0:00';
        $('#scrubRange').value = '0';
      }
    }
  };
  pump();
  schedTimer = setInterval(pump, 40);
}

// =========================================================================
// Practice (Wait-for-Note Guided Follow)
// =========================================================================
function clearTargets() {
  tongueEls.forEach((el) => el.classList.remove('is-target'));
}

function startPractice() {
  if (!compiled) compiled = compileSong(state.songIndex);
  clearTargets();
  pracIndex = -1;
  advancePracticeStep();
}

function advancePracticeStep() {
  clearTargets();
  pracIndex++;
  if (pracIndex >= compiled.events.length) {
    $('#pracProg').textContent = `${compiled.events.length} / ${compiled.events.length}`;
    $('#pracPrompt').textContent = '全曲跟練完成！';
    showToast('恭喜完成整首曲目跟練！');
    return;
  }
  const ev = compiled.events[pracIndex];
  pracNeeded = new Set(ev.ids);
  ev.ids.forEach((id) => tongueEls.get(id)?.classList.add('is-target'));
  $('#pracProg').textContent = `${pracIndex + 1} / ${compiled.events.length}`;
  const labels = ev.ids.map((id) => {
    const n = noteById.get(id);
    return n ? `${n.label}(${n.key})` : id;
  }).join(' + ');
  $('#pracPrompt').textContent = `請點擊：${labels}`;
}

// =========================================================================
// Zen Challenge (Shrinking Harmonic Rings Directly on Real Drum)
// =========================================================================
function startGame() {
  if (!compiled) compiled = compileSong(state.songIndex);
  stopAllPlayback();
  setMode('game');
  $('#edSummaryModal').hidden = true;
  $('#gameResultBadge').hidden = true;
  const ctx = ensureAudio();

  gameDiff = $('#gameDiff').value || 'standard';
  const cfg = DIFFS[gameDiff] || DIFFS.standard;
  const speed = state.speed / 100;

  gameScore = 0;
  gameCombo = 0;
  gameMaxCombo = 0;
  gameJudged = { perfect: 0, great: 0, good: 0, miss: 0 };
  gameActive = true;
  playing = true;
  $('#gameStartBtn').disabled = true;
  $('#gameStopBtn').disabled = false;
  updateGameHud('READY');

  const leadSec = 2.0;
  const startCtx = ctx.currentTime + leadSec;
  const ringLayer = $('#edGameRings');
  ringLayer.replaceChildren();

  gameTargets = [];
  compiled.events.forEach((ev) => {
    ev.ids.forEach((id) => {
      const c = tongueCenters.get(id);
      if (!c) return;
      const circle = svgEl('circle', {
        cx: c.x.toFixed(1),
        cy: c.y.toFixed(1),
        r: (c.r * 2.2).toFixed(1),
        fill: 'none',
        stroke: '#89dfd6',
        'stroke-width': 3,
        opacity: 0,
      });
      ringLayer.append(circle);
      gameTargets.push({
        id,
        dueCtx: startCtx + (ev.t / 1000) / speed,
        judged: false,
        ringEl: circle,
        baseR: c.r,
        leadSec: cfg.leadMs / 1000,
      });
    });
  });

  const tickGame = () => {
    if (!gameActive || !ac) return;
    const nowCtx = ac.currentTime;
    const offsetSec = state.offsetMs / 1000;
    let remaining = 0;

    for (const t of gameTargets) {
      if (t.judged) continue;
      const dt = (t.dueCtx - offsetSec) - nowCtx;
      if (dt < -(cfg.good / 1000)) {
        t.judged = true;
        t.ringEl.remove();
        gameCombo = 0;
        gameJudged.miss++;
        updateGameHud('MISS');
        continue;
      }
      remaining++;
      if (dt <= t.leadSec && dt >= -0.25) {
        const p = clamp(1 - dt / t.leadSec, 0, 1.15);
        const r = t.baseR * (2.25 - 1.25 * p);
        t.ringEl.setAttribute('r', Math.max(t.baseR * 0.72, r).toFixed(1));
        t.ringEl.setAttribute('opacity', String(clamp(p * 1.15, 0.08, 0.95)));
        t.ringEl.setAttribute('stroke', p > 0.88 ? '#f7deb0' : '#89dfd6');
      } else {
        t.ringEl.setAttribute('opacity', '0');
      }
    }

    if (remaining === 0) {
      stopGame(true);
      return;
    }
    gameRaf = requestAnimationFrame(tickGame);
  };
  gameRaf = requestAnimationFrame(tickGame);
}

function judgeGameHit(id) {
  const cfg = DIFFS[gameDiff] || DIFFS.standard;
  const nowCtx = ac.currentTime;
  const offsetSec = state.offsetMs / 1000;
  let best = null;
  let bestAbs = Infinity;
  for (const t of gameTargets) {
    if (t.judged || t.id !== id) continue;
    const absMs = Math.abs((nowCtx - (t.dueCtx - offsetSec)) * 1000);
    if (absMs < bestAbs && absMs <= cfg.good) {
      best = t;
      bestAbs = absMs;
    }
  }
  if (!best) return;
  best.judged = true;
  best.ringEl.remove();
  if (bestAbs <= cfg.perfect) {
    gameScore += 100 + gameCombo * 5;
    gameCombo++;
    gameJudged.perfect++;
    updateGameHud('PERFECT');
    flashTongue(id, 1.2, '#f7deb0');
  } else if (bestAbs <= cfg.great) {
    gameScore += 70 + gameCombo * 3;
    gameCombo++;
    gameJudged.great++;
    updateGameHud('GREAT');
  } else {
    gameScore += 40;
    gameCombo++;
    gameJudged.good++;
    updateGameHud('GOOD');
  }
  gameMaxCombo = Math.max(gameMaxCombo, gameCombo);
}

function updateGameHud(judge) {
  const tot = gameJudged.perfect + gameJudged.great + gameJudged.good + gameJudged.miss;
  const weighted = gameJudged.perfect * 1 + gameJudged.great * 0.78 + gameJudged.good * 0.5;
  const acc = tot ? Math.round((weighted / tot) * 100) : 100;
  $('#gmScore').textContent = String(gameScore);
  $('#gmCombo').textContent = String(gameCombo);
  $('#gmAcc').textContent = `${acc}%`;
  const j = $('#gmJudge');
  j.textContent = judge;
  j.style.color = judge === 'PERFECT' ? '#f7deb0' : judge === 'MISS' ? '#ef7b6c' : '#89dfd6';
}

function stopGame(showSummary) {
  gameActive = false;
  playing = false;
  cancelAnimationFrame(gameRaf);
  $('#edGameRings').replaceChildren();
  $('#gameStartBtn').disabled = false;
  $('#gameStopBtn').disabled = true;
  syncPlayBtn();
  if (showSummary) {
    const tot = gameJudged.perfect + gameJudged.great + gameJudged.good + gameJudged.miss;
    const weighted = gameJudged.perfect * 1 + gameJudged.great * 0.78 + gameJudged.good * 0.5;
    const acc = tot ? Math.round((weighted / tot) * 100) : 100;
    const rank = acc >= 95 ? 'S' : acc >= 88 ? 'A' : acc >= 75 ? 'B' : acc >= 60 ? 'C' : 'D';
    lastGameRank = { rank, score: gameScore, combo: gameMaxCombo, acc };
    $('#sumRank').textContent = rank;
    $('#sumSong').textContent = compiled.song.name;
    $('#sumScore').textContent = String(gameScore);
    $('#sumCombo').textContent = String(gameMaxCombo);
    $('#sumAcc').textContent = `${acc}%`;
    $('#sumPM').textContent = `${gameJudged.perfect} / ${gameJudged.miss}`;
    $('#edSummaryModal').hidden = false;
    const badge = $('#gameResultBadge');
    badge.textContent = `RANK ${rank} · ${acc}%`;
    badge.hidden = false;
  }
}

// =========================================================================
// Mode Switching (IN-PLACE — zero DOM reparenting!)
// =========================================================================
function setMode(next) {
  if (next === mode) return;
  stopAllPlayback();
  clearTargets();
  mode = next;
  document.body.dataset.edMode = mode;
  $$('#modeGroup button').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  $('#demoControls').hidden = mode !== 'free' && mode !== 'demo';
  $('#gameBar').hidden = mode !== 'game';
  $('#gameHud').hidden = mode !== 'game';
  $('#practiceHud').hidden = mode !== 'practice';
  const isAstro = mode === 'astrolabe';
  $('#astroDock').hidden = !isAstro;
  $('#astroHud').hidden = !isAstro;
  if (isAstro) {
    introStep = -1;
    renderIntro();
    astro?.setActive(true);
    astro?.refreshGeometry();
  } else {
    astro?.setActive(false);
  }
  syncPlayBtn();
  if (mode === 'practice') startPractice();
}

function getLangText(map) {
  if (!map || typeof map !== 'object') return '';
  return map[currentLang] || map['zh-Hant'] || map.en || '';
}

function renderAstroPresets() {
  const sel = $('#astroPresetSel');
  if (!sel) return;
  const cur = astro?.getSnapshot().preset || ASTRO_PRESETS[0].id;
  sel.replaceChildren();
  ASTRO_PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = getLangText(p.label);
    if (p.id === cur) opt.selected = true;
    sel.append(opt);
  });
}

let lastQuestSealKey = '';
function renderAstroQuests(seals = {}, force = false) {
  const host = $('#astroQuestList');
  if (!host) return;
  const key = `${currentLang}:${seals.unison0 ? 1 : 0}${seals.tri120 ? 1 : 0}${seals.fifth3 ? 1 : 0}`;
  if (!force && key === lastQuestSealKey) return;
  lastQuestSealKey = key;
  host.replaceChildren();
  ASTRO_QUESTS.forEach((q) => {
    const done = Boolean(seals[q.id]);
    const item = document.createElement('div');
    item.className = `ed-quest-item${done ? ' done' : ''}`;
    const seal = document.createElement('span');
    seal.className = 'ed-quest-seal';
    seal.textContent = done ? '✦' : '○';
    const box = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = getLangText(q.title);
    const desc = document.createElement('small');
    desc.textContent = getLangText(q.desc);
    box.append(title, desc);
    item.append(seal, box);
    host.append(item);
  });
}

function syncAstroUi(snap) {
  if (!snap) return;
  const phaseLbl = $('#astroPhaseLbl');
  const resLbl = $('#astroResLbl');
  const sealLbl = $('#astroSealLbl');
  const breathLbl = $('#astroBreathLbl');
  const driftVal = $('#astroDriftVal');
  const driftRange = $('#astroDriftRange');
  const runBtn = $('#astroRunBtn');
  const editA = $('#astroEditA');
  const editB = $('#astroEditB');
  const presetSel = $('#astroPresetSel');

  if (phaseLbl) phaseLbl.textContent = `${snap.phaseDeg}°`;
  if (resLbl) resLbl.textContent = String(snap.resonantCount);
  if (sealLbl) sealLbl.textContent = `${snap.sealCount}/3`;
  if (driftVal) driftVal.textContent = `${snap.drift > 0 ? '+' : ''}${snap.drift.toFixed(1)}%`;
  if (driftRange && document.activeElement !== driftRange) driftRange.value = String(snap.drift);
  if (presetSel && presetSel.value !== snap.preset) presetSel.value = snap.preset;
  if (runBtn) runBtn.textContent = snap.running
    ? (currentLang === 'en' ? '⏸ Pause' : currentLang === 'ms' ? '⏸ Jeda' : currentLang === 'id' ? '⏸ Jeda' : currentLang === 'zh-Hans' ? '⏸ 暂停星盘' : '⏸ 暫停星盤')
    : (currentLang === 'en' ? '▶ Start' : currentLang === 'ms' ? '▶ Mula' : currentLang === 'id' ? '▶ Mulai' : currentLang === 'zh-Hans' ? '▶ 启动星盘' : '▶ 啟動星盤');
  if (editA) editA.classList.toggle('active', snap.editTarget === 'A');
  if (editB) editB.classList.toggle('active', snap.editTarget === 'B');
  $$('[data-btimbre]').forEach((b) => b.classList.toggle('active', b.dataset.btimbre === snap.timbreB));

  if (breathLbl) {
    if (snap.breathing) {
      breathLbl.hidden = false;
      const bt = snap.breathTime || 0;
      const labels = currentLang === 'en'
        ? ['Inhale 4s', 'Hold 7s', 'Exhale 8s']
        : (currentLang === 'ms' || currentLang === 'id')
          ? ['Tarik 4s', 'Tahan 7s', 'Hembus 8s']
          : ['吸 4s', '屏 7s', '呼 8s'];
      breathLbl.textContent = bt < 4 ? labels[0] : bt < 11 ? labels[1] : labels[2];
    } else {
      breathLbl.hidden = true;
    }
  }
  renderAstroQuests(snap.seals);
  syncPlayBtn();
}

// =========================================================================
// Phase Astrolabe Visualizer (only runs while drawer is open)
// =========================================================================
const phaseCanvas = $('#phaseCanvas');
const pCtx = phaseCanvas?.getContext('2d');

function tickPhase() {
  if (!phaseOpen || document.hidden || !pCtx) {
    phaseRaf = 0;
    return;
  }
  const w = phaseCanvas.width;
  const h = phaseCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  pCtx.clearRect(0, 0, w, h);

  phaseAngleA += 0.018 * (state.speed / 100);
  phaseAngleB += (0.018 + (compiled?.song.isPhase ? 0.0045 : phaseRateOffset * 0.02)) * (state.speed / 100);
  const diffDeg = Math.round((((phaseAngleB - phaseAngleA) * 180) / Math.PI) % 360 + 360) % 360;
  $('#phaseDegLbl').textContent = `${diffDeg}°`;

  // Rings
  pCtx.strokeStyle = 'rgba(226,192,130,0.28)';
  pCtx.lineWidth = 1.2;
  pCtx.beginPath(); pCtx.arc(cx, cy, 126, 0, Math.PI * 2); pCtx.stroke();
  pCtx.strokeStyle = 'rgba(137,223,214,0.28)';
  pCtx.beginPath(); pCtx.arc(cx, cy, 86, 0, Math.PI * 2); pCtx.stroke();

  // Dual harmonic phase nodes & interference chord
  const ax = cx + Math.cos(phaseAngleA) * 86;
  const ay = cy + Math.sin(phaseAngleA) * 86;
  const bx = cx + Math.cos(phaseAngleB) * 126;
  const by = cy + Math.sin(phaseAngleB) * 126;

  pCtx.strokeStyle = 'rgba(247,222,176,0.45)';
  pCtx.lineWidth = 1.5;
  pCtx.beginPath(); pCtx.moveTo(ax, ay); pCtx.lineTo(bx, by); pCtx.stroke();

  pCtx.fillStyle = '#89dfd6';
  pCtx.beginPath(); pCtx.arc(ax, ay, 7, 0, Math.PI * 2); pCtx.fill();
  pCtx.fillStyle = '#f7deb0';
  pCtx.beginPath(); pCtx.arc(bx, by, 7, 0, Math.PI * 2); pCtx.fill();

  // Recent note resonance constellation
  const now = performance.now();
  for (let i = recentPhaseHits.length - 1; i >= 0; i--) {
    const pt = recentPhaseHits[i];
    const age = (now - pt.t) / 1000;
    if (age > 6) { recentPhaseHits.splice(i, 1); continue; }
    const rad = pt.ring === 'outer' ? 126 : pt.ring === 'inner' ? 86 : 24;
    const px = cx + Math.cos(pt.angle - Math.PI / 2) * rad;
    const py = cy + Math.sin(pt.angle - Math.PI / 2) * rad;
    pCtx.fillStyle = `rgba(137,223,214,${(1 - age / 6).toFixed(2)})`;
    pCtx.beginPath(); pCtx.arc(px, py, 4.5, 0, Math.PI * 2); pCtx.fill();
  }

  phaseRaf = requestAnimationFrame(tickPhase);
}

window.addEventListener('sw-drawer-open', (e) => {
  phaseOpen = e.detail === 'phaseDrawer';
  if (phaseOpen && !phaseRaf) phaseRaf = requestAnimationFrame(tickPhase);
});
document.querySelectorAll('[data-drawer-close], #drawerBackdrop').forEach((el) => {
  el.addEventListener('click', () => { phaseOpen = false; });
});

// =========================================================================
// Recording Studio (skywolf-ethereal-performance-v1 JSON)
// =========================================================================
function updateRecStatus() {
  const dur = recHits.length ? (recHits[recHits.length - 1].t / 1000).toFixed(1) : '0.0';
  $('#recStatus').textContent = recording
    ? `● 錄音中… (${recHits.length} 音符)`
    : `已錄製 ${recHits.length} 音符（長度 ${dur}s）`;
  $('#recPlayBtn').disabled = recHits.length === 0 || recording;
  $('#recExportBtn').disabled = recHits.length === 0 || recording;
}

function toggleRecording() {
  recording = !recording;
  if (recording) {
    recHits = [];
    recStartMs = performance.now();
    $('#recBtn').textContent = '■ 停止錄音';
  } else {
    $('#recBtn').textContent = '● 錄音';
  }
  updateRecStatus();
}

function playRecording() {
  if (!recHits.length) return;
  stopAllPlayback();
  const ctx = ensureAudio();
  const startCtx = ctx.currentTime + 0.08;
  recHits.forEach((h) => {
    const note = noteById.get(h.id);
    if (!note) return;
    const when = startCtx + h.t / 1000;
    synthTongue(note, { when, velocity: h.v || 0.85 });
    const tid = setTimeout(() => flashTongue(h.id, h.v || 0.85), Math.max(0, (when - ctx.currentTime) * 1000));
    recPlaybackTimers.push(tid);
  });
  showToast('正在回放錄音…');
}

// =========================================================================
// Onboarding Guide (Non-blocking 3 steps)
// =========================================================================
function renderIntro() {
  const card = $('#edIntroCard');
  clearTargets();
  if (introStep < 0 || introStep >= INTRO_STEPS.length) {
    card.hidden = true;
    return;
  }
  const s = INTRO_STEPS[introStep];
  card.hidden = false;
  $('#edIntroStep').textContent = `${introStep + 1} / ${INTRO_STEPS.length}`;
  $('#edIntroTitle').textContent = s.title;
  $('#edIntroDesc').textContent = s.desc;
  s.targetIds.forEach((id) => tongueEls.get(id)?.classList.add('is-target'));
}

// =========================================================================
// Web MIDI Support (Velocity + Pitch mapping)
// =========================================================================
function initMidi() {
  const text = $('#midiText');
  const badge = $('#midiBadge');
  if (!navigator.requestMIDIAccess) {
    if (text) text.textContent = '無 MIDI';
    return;
  }
  navigator.requestMIDIAccess().then((access) => {
    const bindInputs = () => {
      let count = 0;
      for (const inp of access.inputs.values()) {
        count++;
        inp.onmidimessage = (msg) => {
          const [status, d1, d2] = msg.data;
          const cmd = status & 0xf0;
          if (cmd === 0x90 && d2 > 0) {
            let midi = d1;
            while (midi < MIDI_MIN) midi += 12;
            while (midi > MIDI_MAX) midi -= 12;
            // Find nearest tongue MIDI pitch
            let best = DRUM_NOTES[0];
            let bestDiff = 99;
            for (const n of DRUM_NOTES) {
              const df = Math.abs(n.midi - midi);
              if (df < bestDiff) { bestDiff = df; best = n; }
            }
            triggerManualHit(best.id, clamp(d2 / 110, 0.25, 1), false);
          }
        };
      }
      if (text) text.textContent = count > 0 ? `MIDI (${count})` : 'MIDI 待命';
      badge?.classList.toggle('connected', count > 0);
    };
    bindInputs();
    access.onstatechange = bindInputs;
  }).catch(() => {
    if (text) text.textContent = 'MIDI 受阻';
  });
}

// =========================================================================
// Toast helper
// =========================================================================
let toastTid = 0;
function showToast(msg) {
  const el = $('#edToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTid);
  toastTid = setTimeout(() => el.classList.remove('show'), 2200);
}

// =========================================================================
// Local Audio Import (Optional Override in Memory — Zero External Fetches)
// =========================================================================
async function handleLocalAudioFiles(fileList) {
  const ctx = ensureAudio();
  let loaded = 0;
  for (const file of fileList) {
    try {
      const ab = await file.arrayBuffer();
      const buf = await ctx.decodeAudioData(ab);
      const upper = file.name.toUpperCase();
      // Match by pitch token (B3..B5) or numeric id
      let target = DRUM_NOTES.find((n) => upper.includes(n.pitch.replace('♯', '#')) || upper.includes(n.pitch.replace('♯', 'S')));
      if (!target) {
        const m = upper.match(/\b(\d{1,2})\b/);
        if (m) target = noteById.get(Number(m[1]));
      }
      if (target) {
        localBuffers.set(target.id, buf);
        loaded++;
      }
    } catch {}
  }
  $('#localAudioStatus').textContent = loaded > 0
    ? `已載入 ${loaded} 個本機取樣（其餘使用物理合成）`
    : '未能辨識檔名（請含 B3–B5 音名或 1–15 編號）';
  showToast(loaded > 0 ? `已載入 ${loaded} 個自訂音色取樣` : '檔名未匹配任何音舌');
}

// =========================================================================
// Wire UI Controls & Single Unified Keyboard Dispatcher
// =========================================================================
function init() {
  const chrome = initStudioChrome({
    kbdHintKey: 'edKbdHint',
    onLangChange: (lang) => {
      currentLang = lang;
      renderAstroPresets();
      renderAstroQuests(astro?.getSnapshot().seals || {}, true);
      syncAstroUi(astro?.getSnapshot());
    },
  });

  // Apply initial theme
  document.body.dataset.edTheme = state.theme;
  $$('#themeGroup button').forEach((b) => b.classList.toggle('active', b.dataset.theme === state.theme));
  $$('#timbreGroup button').forEach((b) => b.classList.toggle('active', b.dataset.timbre === state.timbre));

  // Populate song select & repertoire drawer
  const sel = $('#songSelect');
  const repList = $('#repList');
  ETHEREAL_PLAYLIST.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = s.name;
    sel.append(opt);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ed-rep-item' + (i === state.songIndex ? ' active' : '');
    btn.innerHTML = `<div><strong>${s.name}</strong><small>${s.notes.length} 樂句${s.isPhase ? ' · 相位星盤' : ''}</small></div><span>${i + 1}</span>`;
    btn.onclick = () => {
      selectSong(i);
      chrome.closeAllDrawers();
      showToast(`已切換：${s.name}`);
      if (mode === 'demo') startDemo(0);
    };
    repList.append(btn);
  });

  // Sync control readouts
  $('#volRange').value = String(state.volume);
  $('#volVal').textContent = `${state.volume}%`;
  $('#speedRange').value = String(state.speed);
  $('#speedVal').textContent = `${state.speed}%`;
  $('#spaceSelect').value = state.space;
  $('#tempSelect').value = state.temperament;
  $('#a4Range').value = String(state.a4);
  $('#a4Val').textContent = `${state.a4} Hz`;
  $('#offsetRange').value = String(state.offsetMs);
  $('#offsetVal').textContent = `${state.offsetMs} ms`;
  $('#labelModeSelect').value = state.labelMode;
  $('#loopBtn').classList.toggle('gold-active', Boolean(state.loop));

  buildDrumSvg();
  selectSong(state.songIndex);

  // Initialize full-stage playable Phase Astrolabe Sandbox
  astro = createAstrolabeEngine({
    canvas: $('#astroCanvas'),
    stageEl: $('.ed-stage'),
    drumSvgEl: $('#drumSvg'),
    notes: DRUM_NOTES,
    playNote: (note, opts = {}) => {
      synthTongue(note, {
        velocity: opts.velocity ?? 0.72,
        timbreOverride: opts.timbre || null,
        decayMulOverride: opts.decayMul ?? 0.78,
        panOverride: opts.pan,
        harmonicShimmer: Boolean(opts.harmonicShimmer),
        respectCap: true,
      });
    },
    onDrumPulse: (id, vel, hex) => flashTongue(id, vel * 0.7, hex),
    onStagePulse: (energy, tone) => window.__swPulseStage?.(energy, tone),
    onStateChange: syncAstroUi,
    getThemeAccent: getAccentHex,
    onQuestComplete: (_id, meta) => {
      const name = getLangText(meta?.title);
      showToast(`✦ 已點亮共鳴星印：${name}`);
    },
  });
  renderAstroPresets();
  renderAstroQuests(astro.getSnapshot().seals, true);
  syncAstroUi(astro.getSnapshot());

  // Restore #cfg= astrolabe share state cleanly (if valid)
  if (hashCfg && hashCfg.inst === 'ethereal') {
    if (hashCfg.astro && typeof hashCfg.astro === 'object') {
      astro.applyConfig(hashCfg.astro);
    }
    if (hashCfg.mode === 'astrolabe') {
      setMode('astrolabe');
    }
  }

  initMidi();

  // First-visit non-blocking guide (skip if opened straight into astrolabe share link)
  if (!state.introDone && mode !== 'astrolabe') {
    introStep = 0;
    renderIntro();
  }

  // Event bindings
  sel.onchange = (e) => { selectSong(Number(e.target.value)); };
  $('#playBtn').onclick = () => {
    if (mode === 'astrolabe' && astro) {
      const nextRun = !astro.getSnapshot().running;
      if (nextRun) ensureAudio();
      astro.setRunning(nextRun);
      return;
    }
    if (mode === 'game') { gameActive ? stopGame(false) : startGame(); return; }
    if (playing) stopAllPlayback(); else startDemo(playPosMs);
  };
  $('#stopBtn').onclick = () => { stopAllPlayback(); playPosMs = 0; $('#curTimeLbl').textContent = '0:00'; $('#scrubRange').value = '0'; };

  $$('#modeGroup button').forEach((b) => b.onclick = () => setMode(b.dataset.mode));
  $$('#timbreGroup button').forEach((b) => b.onclick = () => {
    state.timbre = b.dataset.timbre;
    $$('#timbreGroup button').forEach((x) => x.classList.toggle('active', x === b));
    savePrefs(STORAGE_KEY, { timbre: state.timbre });
  });
  $$('#themeGroup button').forEach((b) => b.onclick = () => {
    state.theme = b.dataset.theme;
    document.body.dataset.edTheme = state.theme;
    $$('#themeGroup button').forEach((x) => x.classList.toggle('active', x === b));
    savePrefs(STORAGE_KEY, { theme: state.theme });
  });
  $('#chokeBtn').onclick = chokeAll;

  $('#scrubRange').oninput = (e) => {
    if (!compiled) return;
    playPosMs = (Number(e.target.value) / 1000) * compiled.totalMs;
    $('#curTimeLbl').textContent = fmtTime(playPosMs);
    if (playing) startDemo(playPosMs);
  };
  $('#loopBtn').onclick = () => {
    state.loop = !state.loop;
    $('#loopBtn').classList.toggle('gold-active', state.loop);
    savePrefs(STORAGE_KEY, { loop: state.loop });
  };
  $('#abBtn').onclick = () => {
    if (!compiled) return;
    const p = clamp(playPosMs / compiled.totalMs, 0, 1);
    if (abStage === 0) { abStart = p; abStage = 1; showToast('已設 A 點，移至終點再按一次設 B 點'); }
    else if (abStage === 1) {
      abEnd = Math.max(abStart + 0.04, p);
      abStage = 2;
      const band = $('#abBand');
      band.hidden = false;
      band.style.left = `${(abStart * 100).toFixed(1)}%`;
      band.style.width = `${((abEnd - abStart) * 100).toFixed(1)}%`;
      $('#abBtn').classList.add('gold-active');
      showToast('A-B 循環已啟用');
    } else {
      abStart = null; abEnd = null; abStage = 0;
      $('#abBand').hidden = true;
      $('#abBtn').classList.remove('gold-active');
      showToast('已清除 A-B 循環');
    }
  };

  $('#gameStartBtn').onclick = startGame;
  $('#gameStopBtn').onclick = () => stopGame(false);
  $('#sumRetryBtn').onclick = startGame;
  $('#sumCloseBtn').onclick = () => { $('#edSummaryModal').hidden = true; };
  $('#sumCardBtn').onclick = () => exportCard();

  $('#volRange').oninput = (e) => {
    state.volume = Number(e.target.value);
    $('#volVal').textContent = `${state.volume}%`;
    if (masterGain && ac) masterGain.gain.setTargetAtTime((state.volume / 100) * 0.85, ac.currentTime, 0.025);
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
  $('#offsetRange').oninput = (e) => { state.offsetMs = Number(e.target.value); $('#offsetVal').textContent = `${state.offsetMs} ms`; savePrefs(STORAGE_KEY, { offsetMs: state.offsetMs }); };
  $('#labelModeSelect').onchange = (e) => { state.labelMode = e.target.value; applyLabelMode(); savePrefs(STORAGE_KEY, { labelMode: state.labelMode }); };

  $('#localAudioInput').onchange = (e) => { if (e.target.files?.length) handleLocalAudioFiles(e.target.files); };
  $('#resetAudioBtn').onclick = () => {
    localBuffers.clear();
    $('#localAudioStatus').textContent = '目前：離線立體聲物理合成';
    showToast('已恢復離線立體聲物理合成');
  };

  $('#recBtn').onclick = toggleRecording;
  $('#recPlayBtn').onclick = playRecording;
  $('#recClearBtn').onclick = () => { recHits = []; updateRecStatus(); };
  $('#recExportBtn').onclick = () => {
    const payload = JSON.stringify({ format: 'skywolf-ethereal-performance-v1', createdAt: new Date().toISOString(), hits: recHits }, null, 2);
    downloadTextFile('skywolf-ethereal-recording.json', payload, 'application/json');
  };
  $('#recImportFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const json = JSON.parse(await f.text());
      if (Array.isArray(json.hits)) {
        recHits = json.hits.slice(0, MAX_REC_HITS);
        updateRecStatus();
        showToast(`已匯入 ${recHits.length} 筆演奏紀錄`);
      }
    } catch { showToast('JSON 格式不正確'); }
  };

  // Phase Astrolabe Sandbox bindings
  $('#astroRunBtn').onclick = () => {
    const nextRun = !astro.getSnapshot().running;
    if (nextRun) ensureAudio();
    astro.setRunning(nextRun);
  };
  $('#astroPresetSel').onchange = (e) => {
    astro.applyPreset(e.target.value);
    showToast(`已載入：${$('#astroPresetSel').selectedOptions[0]?.textContent || ''}`);
  };
  $('#astroEditA').onclick = () => astro.setEditTarget('A');
  $('#astroEditB').onclick = () => astro.setEditTarget('B');
  $('#astroRestBtn').onclick = () => {
    astro.seedNote(0);
    showToast('已寫入休止符（空白槽位）');
  };
  $('#astroStepBtn').onclick = () => { ensureAudio(); astro.stepPhase(1); };
  $('#astroSyncBtn').onclick = () => { astro.syncZero(); showToast('已歸零鎖定 0° 同相'); };
  $('#astroDriftRange').oninput = (e) => astro.setDrift(e.target.value);
  $$('[data-btimbre]').forEach((b) => {
    b.onclick = () => astro.setTimbreB(b.dataset.btimbre);
  });
  $('#astroRecImportBtn').onclick = () => {
    const count = astro.importFromHits(recHits);
    showToast(count > 0 ? `已將 ${count} 個錄音音符灌入星盤軌道` : '尚無錄音可灌入（請先在「錄音室」錄製樂句）');
  };

  $('#phaseEnterBtn').onclick = () => {
    phaseOpen = false;
    document.querySelector('[data-drawer-close]')?.click();
    setMode('astrolabe');
    ensureAudio();
    astro.setRunning(true);
  };
  $('#phaseDemoBtn').onclick = () => {
    const pIdx = ETHEREAL_PLAYLIST.findIndex((s) => /Piano Phase/i.test(s.name));
    if (pIdx >= 0) {
      phaseOpen = false;
      chrome.closeAllDrawers();
      if (mode === 'astrolabe') setMode('demo');
      selectSong(pIdx);
      startDemo(0);
    }
  };

  $('#edIntroSkip').onclick = () => { introStep = -1; state.introDone = true; savePrefs(STORAGE_KEY, { introDone: true }); renderIntro(); };
  $('#edGuideBtn').onclick = () => { if (mode !== 'free') setMode('free'); introStep = 0; renderIntro(); };

  $('#shareBtn').onclick = async () => {
    const payload = {
      inst: 'ethereal',
      theme: state.theme,
      timbre: state.timbre,
      temperament: state.temperament,
      a4: state.a4,
      songIndex: state.songIndex,
    };
    if (mode === 'astrolabe' && astro) {
      const snap = astro.getSnapshot();
      payload.mode = 'astrolabe';
      payload.astro = {
        preset: snap.preset,
        slotsA: snap.slotsA,
        slotsB: snap.slotsB,
        drift: snap.drift,
        phaseDeg: snap.phaseDeg,
        timbreA: snap.timbreA,
        timbreB: snap.timbreB,
        bpm: snap.bpm,
      };
    }
    await copyShareUrl(payload);
    showToast(mode === 'astrolabe'
      ? '已複製含相位星盤軌道與 Δ 移相參數的分享連結！'
      : '已複製含當前音律與釉色的分享連結！');
  };
  const exportCard = () => {
    if (mode === 'astrolabe' && astro) {
      const snap = astro.getSnapshot();
      const preset = ASTRO_PRESETS.find((p) => p.id === snap.preset);
      exportAstrolabeCardPng({
        presetName: getLangText(preset?.label) || snap.preset,
        phaseDeg: snap.phaseDeg,
        driftPct: snap.drift,
        bpm: snap.bpm,
        timbreA: snap.timbreA,
        timbreB: snap.timbreB,
        resonantCount: snap.resonantCount,
        sealCount: snap.sealCount,
        accent: getAccentHex(),
        renderMandala: (ctx, cx, cy, r) => astro.renderMandalaToCanvas(ctx, cx, cy, r),
        filename: 'skywolf-phase-mandala.png',
      });
      showToast('已下載 1200×680 相位曼陀羅圖卡');
      return;
    }
    exportPracticeCardPng({
      title: '星瀾空靈鼓 · 十五音',
      relic: `RELIC IV · ${state.theme.toUpperCase()} · ${state.timbre.toUpperCase()}`,
      subtitle: compiled?.song?.name || 'G Major / E Minor 自由演奏',
      stats: [
        ['A4 PITCH', `${state.a4} Hz`],
        ['TEMPERAMENT', state.temperament.toUpperCase()],
        ['SCORE / RANK', lastGameRank ? `${lastGameRank.rank} (${lastGameRank.acc}%)` : 'FREE PLAY'],
        ['SPACE', state.space.toUpperCase()],
      ],
      filename: 'skywolf-ethereal-drum-card.png',
      accent: getAccentHex(),
    });
    showToast('已下載 1200×680 練習報告圖卡');
  };
  $('#cardBtn').onclick = exportCard;
  $('#astroCardBtn').onclick = () => {
    if (!astro) return;
    const snap = astro.getSnapshot();
    const preset = ASTRO_PRESETS.find((p) => p.id === snap.preset);
    exportAstrolabeCardPng({
      presetName: getLangText(preset?.label) || snap.preset,
      phaseDeg: snap.phaseDeg,
      driftPct: snap.drift,
      bpm: snap.bpm,
      timbreA: snap.timbreA,
      timbreB: snap.timbreB,
      resonantCount: snap.resonantCount,
      sealCount: snap.sealCount,
      accent: getAccentHex(),
      renderMandala: (ctx, cx, cy, r) => astro.renderMandalaToCanvas(ctx, cx, cy, r),
      filename: 'skywolf-phase-mandala.png',
    });
    showToast('已下載 1200×680 相位曼陀羅圖卡');
  };

  // Gently fade out hanging voices on visibility hide / pagehide
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && activeVoices.size > 0 && ac) {
      trimVoices(0);
    }
  });
  window.addEventListener('pagehide', () => {
    if (ac && activeVoices.size > 0) trimVoices(0);
  });

  // SINGLE unified keyboard listener (eliminates duplicate listeners from v3.0 draft!)
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches('input, select, textarea, [contenteditable="true"]')) return;
    if (e.code === 'Space' && mode !== 'practice') {
      e.preventDefault();
      $('#playBtn').click();
      return;
    }
    const id = KEY_MAP[e.key.toLowerCase()];
    if (id) {
      e.preventDefault();
      triggerManualHit(id, 0.9, e.shiftKey);
    }
  });
}

init();
