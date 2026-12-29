import './studioChrome.css';
import './paigu.css';
import { initStudioChrome, loadPrefs, savePrefs } from './studioChrome.js';
import { midiToFreqTemperament, createConcertIR, seededRand } from './acoustics.js';
import { decodeShareHash, copyShareUrl, exportPracticeCardPng } from './studioShare.js';
import { DRUMS, KEY_MAP, PAIGU_PLAYLIST, compilePaiguScore } from './paiguData.js';

const STORAGE_KEY = 'skywolf-paigu-v3';
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const drumById = new Map(DRUMS.map((d) => [d.id, d]));

// Softly migrate legacy settings if present
let legacy = {};
try {
  const old = JSON.parse(localStorage.getItem('skywolf.paigu.settings') || 'null');
  if (old && typeof old === 'object') legacy = old;
} catch {}

const hashCfg = decodeShareHash();
const state = {
  ...loadPrefs(STORAGE_KEY, {
    volume: typeof legacy.volume === 'number' ? legacy.volume : 76,
    speed: typeof legacy.speed === 'number' ? legacy.speed : 100,
    space: 'room',
    zone: legacy.zone === 'rim' ? 'rim' : 'center',
    stick: 'maple', // 'maple' | 'soft' | 'bamboo'
    temperament: '12tet',
    a4: 442,
    offsetMs: 0,
    tuning: Array.isArray(legacy.tuning) && legacy.tuning.length === 5 ? legacy.tuning : [0, 0, 0, 0, 0],
    triplet: Boolean(legacy.triplet),
    click: Boolean(legacy.click),
    loop: Boolean(legacy.loop),
    ladder: false,
    sticking: true,
    songIndex: typeof legacy.song === 'number' ? clamp(legacy.song, 0, PAIGU_PLAYLIST.length - 1) : 0,
    introDone: false,
  }),
};
if (hashCfg && hashCfg.inst === 'paigu') {
  if (['maple', 'soft', 'bamboo'].includes(hashCfg.stick)) state.stick = hashCfg.stick;
  if (['12tet', 'just', 'pythag'].includes(hashCfg.temperament)) state.temperament = hashCfg.temperament;
  if (typeof hashCfg.a4 === 'number') state.a4 = clamp(hashCfg.a4, 410, 448);
  if (typeof hashCfg.songIndex === 'number') state.songIndex = clamp(hashCfg.songIndex, 0, PAIGU_PLAYLIST.length - 1);
  if (Array.isArray(hashCfg.tuning) && hashCfg.tuning.length === 5) state.tuning = hashCfg.tuning.map((x) => clamp(Number(x) || 0, -12, 12));
}

let mode = 'free'; // 'free' | 'demo' | 'practice' | 'game'
let rollMode = false;
let activeRolls = new Map(); // key/id -> intervalId
let score = null;
let playing = false;
let playToken = 0;
let playOriginMs = 0;
let playOriginCtx = 0;
let playPosMs = 0;
let scheduleCursor = 0;
let schedTimer = 0;
let uiTimers = [];

// Practice state
let pracIndex = 0;
let pracNeeded = new Set();

// Same-stage Drum Challenge state
const DIFFS = {
  relaxed:  { leadSec: 2.1, perfect: 115, great: 210, good: 300 },
  standard: { leadSec: 1.6, perfect: 80,  great: 155, good: 235 },
  master:   { leadSec: 1.2, perfect: 55,  great: 110, good: 175 },
};
let gameActive = false;
let gameDiff = 'standard';
let gameTargets = []; // { id, dueCtx, judged, zone, hand, leadSec }
let gameScore = 0;
let gameCombo = 0;
let gameMaxCombo = 0;
let gameJudged = { perfect: 0, great: 0, good: 0, miss: 0 };
let lastRank = null;

// Onboarding 3-step interactive guide
const INTRO_STEPS = [
  { targetIds: [1], title: '第一步：試擊五號高音鼓（C4 · Q）', desc: '五面排鼓由左小（高音）至右大（低音）排列。點擊鼓面或按 Q / 1，體會鼓心與鼓邊的音色差異。' },
  { targetIds: [5], title: '第二步：轟鳴一號低音鼓（F2 · T）', desc: '點擊最右側最大的一號鼓或按 T / 5；試著按住 Shift + 鍵盤，感受連續「滾奏 Tremolo Roll」！' },
  { targetIds: [3], title: '第三步：掌握三號主鼓與「鼓神挑戰」', desc: '點擊正中三號鼓（E / 3），完成引導後可切換至「鼓神挑戰」，音符將直接落在實體五面赤漆鼓面上！' },
];
let introStep = -1;

// Optional local audio overrides (decoded strictly in memory — zero remote fetches!)
const localBuffers = new Map();

// =========================================================================
// Pure Web Audio Precision-Scheduled Physical Paigu Synthesizer
// (Replaces v2.1's broken setTimeout + Audio().cloneNode() MP3 hack!)
// =========================================================================
let ac = null;
let masterGain = null;
let compressor = null;
let dryGain = null;
let wetGain = null;
let reverbNode = null;
let noiseBuf = null;

function ensureAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC();
    compressor = ac.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 14;
    compressor.ratio.value = 3.8;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.14;

    masterGain = ac.createGain();
    masterGain.gain.value = (state.volume / 100) * 0.92;

    dryGain = ac.createGain();
    dryGain.gain.value = 0.84;
    wetGain = ac.createGain();
    wetGain.gain.value = state.space === 'temple' ? 0.50 : state.space === 'hall' ? 0.36 : 0.22;

    reverbNode = ac.createConvolver();
    reverbNode.buffer = createConcertIR(ac, state.space);

    // Reusable short white noise buffer for transient slap & membrane air
    const nLen = Math.floor(ac.sampleRate * 0.28);
    noiseBuf = ac.createBuffer(1, nLen, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) d[i] = Math.random() * 2 - 1;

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
  wetGain.gain.setTargetAtTime(space === 'temple' ? 0.50 : space === 'hall' ? 0.36 : 0.22, ac.currentTime, 0.04);
}

function getDrumFreq(drum) {
  const semiOffset = Number(state.tuning[drum.id - 1]) || 0;
  return midiToFreqTemperament(drum.midi + semiOffset, state.a4, state.temperament, 5); // F rootPc = 5
}

/**
 * Radial physical drum synthesis:
 * rNorm: 0..0.48 center | 0.48..0.74 mid | 0.74..0.94 rim | >0.94 hardwood click
 */
function synthDrum(drum, { when = 0, velocity = 0.9, rNorm = 0.25 } = {}) {
  const ctx = ensureAudio();
  const start = when > ctx.currentTime ? when : ctx.currentTime;
  const vel = clamp(velocity, 0.15, 1.0);
  const f0 = getDrumFreq(drum);

  const panNode = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (panNode) panNode.pan.setValueAtTime(drum.pan, start);

  // Optional local sample override scheduled strictly via Web Audio clock!
  const custom = localBuffers.get(drum.id);
  if (custom) {
    const src = ctx.createBufferSource();
    src.buffer = custom;
    src.playbackRate.setValueAtTime(Math.pow(2, (Number(state.tuning[drum.id - 1]) || 0) / 12), start);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.95, start);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = rNorm > 0.72 ? 8500 : 3800;
    src.connect(filt); filt.connect(g);
    if (panNode) { g.connect(panNode); panNode.connect(dryGain); panNode.connect(reverbNode); }
    else { g.connect(dryGain); g.connect(reverbNode); }
    src.start(start);
    return;
  }

  // Stick material acoustics
  const stickProfiles = {
    maple:  { atkMs: 0.0025, noiseGain: 0.34, bright: 1.0,  decay: 1.0  },
    soft:   { atkMs: 0.0065, noiseGain: 0.14, bright: 0.62, decay: 1.18 },
    bamboo: { atkMs: 0.0018, noiseGain: 0.44, bright: 1.38, decay: 0.85 },
  };
  const sp = stickProfiles[state.stick] || stickProfiles.maple;

  const isRimClick = rNorm > 0.94;
  const isRim = rNorm > 0.72 && !isRimClick;
  const zoneRatio = clamp(rNorm, 0, 1);

  const bus = ctx.createGain();
  bus.gain.setValueAtTime(1, start);
  if (panNode) {
    bus.connect(panNode);
    panNode.connect(dryGain);
    panNode.connect(reverbNode);
  } else {
    bus.connect(dryGain);
    bus.connect(reverbNode);
  }

  if (isRimClick) {
    // Crisp hardwood hoop knock
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f0 * 4.8 * sp.bright, start);
    o.frequency.exponentialRampToValueAtTime(f0 * 2.1, start + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.65 * vel, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.075);
    o.connect(g); g.connect(bus);
    o.start(start); o.stop(start + 0.085);
  } else {
    // Mode 0: fundamental tension pitch-drop membrane
    const bodyDecay = (drum.id === 5 ? 0.86 : drum.id === 4 ? 0.66 : drum.id === 3 ? 0.52 : drum.id === 2 ? 0.40 : 0.31) * sp.decay * (1 - zoneRatio * 0.25);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const dropFactor = isRim ? 1.24 : 1.52 - zoneRatio * 0.22;
    osc.frequency.setValueAtTime(f0 * dropFactor, start);
    osc.frequency.exponentialRampToValueAtTime(f0, start + 0.048 + drum.id * 0.01);

    const g0 = ctx.createGain();
    g0.gain.setValueAtTime(0.0001, start);
    g0.gain.linearRampToValueAtTime((isRim ? 0.58 : 0.94) * vel, start + sp.atkMs);
    g0.gain.exponentialRampToValueAtTime(0.0001, start + bodyDecay);

    // Subtle lacquer shell body warmth filter
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'peaking';
    bodyFilter.frequency.value = f0 * 1.45;
    bodyFilter.Q.value = 1.4;
    bodyFilter.gain.value = isRim ? 1.5 : 5.2;

    osc.connect(g0); g0.connect(bodyFilter); bodyFilter.connect(bus);
    osc.start(start); osc.stop(start + bodyDecay + 0.04);

    // Mode 1 & Mode 2: circular drumhead Bessel overtones (1.59, 2.14, 2.65)
    const modes = isRim ? [[1.59, 0.44], [2.14, 0.32], [2.65, 0.22]] : [[1.59, 0.24], [2.14, 0.14]];
    modes.forEach(([ratio, amp]) => {
      const mOsc = ctx.createOscillator();
      mOsc.type = 'triangle';
      mOsc.frequency.setValueAtTime(f0 * ratio * (isRim ? 1.06 : 1.02), start);
      mOsc.frequency.exponentialRampToValueAtTime(f0 * ratio, start + 0.032);
      const mg = ctx.createGain();
      const md = bodyDecay * (isRim ? 0.72 : 0.52);
      mg.gain.setValueAtTime(amp * vel * (0.65 + zoneRatio * 0.7), start);
      mg.gain.exponentialRampToValueAtTime(0.0001, start + md);
      mOsc.connect(mg); mg.connect(bus);
      mOsc.start(start); mOsc.stop(start + md + 0.03);
    });
  }

  // Stick transient slap (bandpassed noise)
  const nSrc = ctx.createBufferSource();
  nSrc.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(clamp((isRimClick ? 2400 : isRim ? 1850 : 960) * sp.bright * (f0 / 160) * 0.65 + 420, 420, 4600), start);
  bp.Q.value = isRimClick ? 3.2 : 1.5;
  const ng = ctx.createGain();
  const nDur = isRimClick ? 0.035 : isRim ? 0.065 : 0.085;
  ng.gain.setValueAtTime(sp.noiseGain * vel * (isRim || isRimClick ? 1.35 : 0.9), start);
  ng.gain.exponentialRampToValueAtTime(0.0001, start + nDur);
  nSrc.connect(bp); bp.connect(ng); ng.connect(bus);
  nSrc.start(start); nSrc.stop(start + nDur + 0.02);
}

function playClickTick(when, accent) {
  const ctx = ensureAudio();
  const start = when > ctx.currentTime ? when : ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(accent ? 1320 : 920, start);
  o.frequency.exponentialRampToValueAtTime(accent ? 640 : 440, start + 0.026);
  g.gain.setValueAtTime(accent ? 0.24 : 0.14, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);
  o.connect(g); g.connect(masterGain);
  o.start(start); o.stop(start + 0.055);
}

// =========================================================================
// Render Verbatim 5-Drum Lacquer SVG Stage + Sticking Badges
// =========================================================================
const drumEls = new Map();
const badgeEls = new Map();

function renderInstrument() {
  const rand = seededRand(9502);
  $('#skinGrain').innerHTML = Array.from({ length: 250 }, () => {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    const x = Math.cos(a) * r * 61;
    const y = Math.sin(a) * r * 47;
    return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(0.15 + rand() * 0.5).toFixed(2)}" fill="${rand() > 0.55 ? '#fff8da' : '#75592c'}" opacity=".16"/>`;
  }).join('');

  const studs = Array.from({ length: 32 }, (_, i) => {
    const a = (i * Math.PI) / 16;
    return `<ellipse cx="${(66 * Math.cos(a)).toFixed(2)}" cy="${(50 * Math.sin(a)).toFixed(2)}" rx="1.9" ry="1.6" fill="url(#metal)" stroke="#4b3827" stroke-width=".45"/>`;
  }).join('');

  $('#drums').innerHTML = DRUMS.slice().sort((a, b) => a.y - b.y).map((d) => `
    <g transform="translate(${d.x} ${d.y}) scale(${d.scale})">
      <ellipse cy="126" rx="79" ry="16" fill="#000" opacity=".38"/>
      <g id="drum-${d.id}" class="pg-drum" data-id="${d.id}" tabindex="0" role="button" aria-label="${d.name} (${d.note})，按 ${d.key}">
        <use href="#standParts"/>
        <use href="#shell"/>
        <use href="#headRim"/>
        <g class="skin">
          <use href="#skinArt"/>
          <text x="0" y="2" text-anchor="middle" fill="#4f3618" font-size="18" font-weight="700" font-family="Noto Serif TC, Georgia, serif" pointer-events="none">${d.name}</text>
          <text x="0" y="21" text-anchor="middle" fill="#6f502a" font-size="11" font-family="JetBrains Mono, monospace" pointer-events="none">${d.note}</text>
        </g>
        ${studs}
        <ellipse class="highlight" rx="78" ry="60" fill="none" stroke="#ffe3aa" stroke-width="2.6"/>
      </g>
      <g id="badge-${d.id}" class="pg-stick-badge" transform="translate(0 -74)" opacity="0">
        <rect x="-15" y="-11" width="30" height="22" rx="11"/>
        <text>L</text>
      </g>
      <g transform="translate(0 150)" pointer-events="none">
        <rect x="-32" y="-12" width="64" height="22" rx="11" fill="rgba(5,16,25,0.88)" stroke="rgba(226,192,130,0.45)"/>
        <text text-anchor="middle" y="3" font-size="11.5" fill="#e2c082" font-family="JetBrains Mono, monospace">${d.numKey} / ${d.key}</text>
      </g>
    </g>
  `).join('');

  drumEls.clear();
  badgeEls.clear();
  DRUMS.forEach((d) => {
    const el = $(`#drum-${d.id}`);
    drumEls.set(d.id, el);
    badgeEls.set(d.id, $(`#badge-${d.id}`));

    const startHit = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      // Compute radial hit position relative to drum head ellipse (rx=62, ry=48)
      let rNorm = state.zone === 'rim' ? 0.84 : 0.24;
      const skinEl = el.querySelector('.skin');
      if (skinEl) {
        const sr = skinEl.getBoundingClientRect();
        if (sr.width > 0 && sr.height > 0) {
          const dx = (e.clientX - (sr.left + sr.width / 2)) / (sr.width / 2);
          const dy = (e.clientY - (sr.top + sr.height / 2)) / (sr.height / 2);
          rNorm = clamp(Math.hypot(dx, dy), 0, 1.05);
        }
      }
      triggerManualHit(d.id, rNorm, 0.92);
      if (rollMode || e.shiftKey) startRoll(`ptr_${e.pointerId}`, d.id, rNorm);
    };
    const endHit = (e) => stopRoll(`ptr_${e.pointerId}`);

    el.addEventListener('pointerdown', startHit);
    el.addEventListener('pointerup', endHit);
    el.addEventListener('pointercancel', endHit);
    el.addEventListener('pointerleave', endHit);
  });
}

function showStickingBadge(id, hand) {
  const g = badgeEls.get(id);
  if (!g) return;
  g.classList.remove('is-L', 'is-R', 'is-both');
  g.classList.add(hand === '齊' ? 'is-both' : hand === 'L' ? 'is-L' : 'is-R');
  g.querySelector('text').textContent = hand;
  g.setAttribute('opacity', '1');
}

function clearStickingBadges() {
  badgeEls.forEach((g) => g.setAttribute('opacity', '0'));
}

function startRoll(token, id, rNorm) {
  stopRoll(token);
  const tid = setInterval(() => {
    const drum = drumById.get(id);
    if (!drum) return;
    synthDrum(drum, { velocity: 0.72 + Math.random() * 0.16, rNorm });
    flashDrum(id, 0.65);
  }, 68);
  activeRolls.set(token, tid);
}

function stopRoll(token) {
  const tid = activeRolls.get(token);
  if (tid) { clearInterval(tid); activeRolls.delete(token); }
}

// =========================================================================
// Single Unified Sleeping StageFX + Same-Stage Waterfall Canvas
// =========================================================================
const fxCanvas = $('#pgFxCanvas');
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

function getDrumScreenCenter(id) {
  const el = drumEls.get(id)?.querySelector('.skin');
  if (!el || !fxCanvas) return null;
  const stageR = fxCanvas.parentElement.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return {
    x: r.left - stageR.left + r.width / 2,
    y: r.top - stageR.top + r.height / 2,
    rx: Math.max(24, r.width / 2),
    ry: Math.max(18, r.height / 2),
  };
}

function ensureFxLoop() {
  if (!fxRaf && !document.hidden) {
    fxLastT = performance.now();
    fxRaf = requestAnimationFrame(tickFx);
  }
}

function spawnDrumFx(id, color = '#f7deb0', strength = 1) {
  const c = getDrumScreenCenter(id);
  if (!c) return;
  ripples.push({ x: c.x, y: c.y, rx: c.rx * 0.45, ry: c.ry * 0.45, maxScale: 1.9 + strength * 0.5, alpha: 0.9, color });
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
    const sp = 36 + Math.random() * 68 * strength;
    sparks.push({ x: c.x, y: c.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 22, life: 0.45 + Math.random() * 0.3, maxLife: 0.75, r: 1.5 + Math.random() * 2, color });
  }
  ensureFxLoop();
}

let fxLastT = performance.now();
function tickFx(now) {
  if (document.hidden || (!ripples.length && !sparks.length && !gameActive)) {
    fxCtx?.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    fxRaf = 0;
    return;
  }
  const dt = Math.min(0.05, (now - fxLastT) / 1000);
  fxLastT = now;
  const stageR = fxCanvas.parentElement.getBoundingClientRect();
  fxCtx.clearRect(0, 0, stageR.width, stageR.height);

  // Same-stage Waterfall Challenge orbs dropping onto the REAL lacquer drums!
  if (gameActive && ac) {
    const cfg = DIFFS[gameDiff] || DIFFS.standard;
    const nowCtx = ac.currentTime;
    const offsetSec = state.offsetMs / 1000;
    let remaining = 0;

    for (const t of gameTargets) {
      if (t.judged) continue;
      const dtSec = (t.dueCtx - offsetSec) - nowCtx;
      if (dtSec < -(cfg.good / 1000)) {
        t.judged = true;
        gameCombo = 0;
        gameJudged.miss++;
        updateGameHud('MISS');
        continue;
      }
      remaining++;
      if (dtSec <= t.leadSec && dtSec >= -0.2) {
        const c = getDrumScreenCenter(t.id);
        if (!c) continue;
        const p = clamp(1 - dtSec / t.leadSec, 0, 1.12);
        const startY = Math.max(18, c.y - Math.min(260, stageR.height * 0.56));
        const orbY = startY + (c.y - startY) * p;
        const orbColor = t.zone === 'rim' ? '#f29b88' : t.hand === 'L' ? '#89dfd6' : '#f7deb0';

        // Vertical guide beam
        const grad = fxCtx.createLinearGradient(c.x, startY, c.x, c.y);
        grad.addColorStop(0, 'rgba(226,192,130,0)');
        grad.addColorStop(1, t.zone === 'rim' ? 'rgba(242,155,136,0.34)' : 'rgba(137,223,214,0.30)');
        fxCtx.strokeStyle = grad;
        fxCtx.lineWidth = 2;
        fxCtx.beginPath();
        fxCtx.moveTo(c.x, startY);
        fxCtx.lineTo(c.x, c.y);
        fxCtx.stroke();

        // Shrinking target halo right on the real drum membrane
        const ringScale = 1 + (1 - Math.min(1, p)) * 0.72;
        fxCtx.strokeStyle = orbColor;
        fxCtx.globalAlpha = clamp(p * 1.1, 0.12, 0.92);
        fxCtx.lineWidth = 2.6;
        fxCtx.beginPath();
        fxCtx.ellipse(c.x, c.y, c.rx * ringScale, c.ry * ringScale, 0, 0, Math.PI * 2);
        fxCtx.stroke();

        // Falling glowing pearl orb with sticking glyph
        fxCtx.globalAlpha = 1;
        fxCtx.fillStyle = orbColor;
        fxCtx.beginPath();
        fxCtx.arc(c.x, orbY, 13, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.fillStyle = '#06141f';
        fxCtx.font = '700 11px "JetBrains Mono", monospace';
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.fillText(t.hand === '齊' ? '齊' : t.hand, c.x, orbY + 0.5);
      }
    }

    if (remaining === 0) {
      stopGame(true);
    }
  }

  // Elliptical membrane ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    rp.rx += 82 * dt;
    rp.ry += 62 * dt;
    rp.alpha -= dt * 1.9;
    if (rp.alpha <= 0.01) { ripples.splice(i, 1); continue; }
    fxCtx.strokeStyle = rp.color;
    fxCtx.globalAlpha = rp.alpha;
    fxCtx.lineWidth = 2.4;
    fxCtx.beginPath();
    fxCtx.ellipse(rp.x, rp.y, rp.rx, rp.ry, 0, 0, Math.PI * 2);
    fxCtx.stroke();
  }

  // Ember sparks
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 120 * dt;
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

function flashDrum(id, strength = 1, customHex) {
  const el = drumEls.get(id);
  if (!el) return;
  el.classList.remove('is-hit');
  void el.getBoundingClientRect();
  el.classList.add('is-hit');
  setTimeout(() => el.classList.remove('is-hit'), 160);
  spawnDrumFx(id, customHex || (state.zone === 'rim' ? '#f29b88' : '#f7deb0'), strength);
  window.__swPulseStage?.(0.36 + strength * 0.25, state.zone === 'rim' ? 'coral' : 'gold');
}

function triggerManualHit(id, rNorm = 0.25, velocity = 0.92) {
  const drum = drumById.get(id);
  if (!drum) return;
  synthDrum(drum, { velocity, rNorm });
  const zoneLabel = rNorm > 0.94 ? '木圈 rim-click' : rNorm > 0.72 ? '鼓邊' : rNorm > 0.48 ? '中圈' : '鼓心';
  flashDrum(id, velocity, rNorm > 0.72 ? '#f29b88' : '#f7deb0');
  $('#hitLabel').textContent = `${drum.name} (${drum.note}) · ${Math.round(getDrumFreq(drum))} Hz · ${zoneLabel}`;

  // Onboarding guide progress
  if (introStep >= 0 && introStep < INTRO_STEPS.length) {
    if (INTRO_STEPS[introStep].targetIds.includes(id)) {
      introStep++;
      if (introStep >= INTRO_STEPS.length) {
        introStep = -1;
        state.introDone = true;
        savePrefs(STORAGE_KEY, { introDone: true });
        renderIntro();
        showToast('太棒了！已熟悉五鼓赤雷舞台');
      } else {
        renderIntro();
      }
    }
  }

  // Practice check
  if (mode === 'practice' && pracNeeded.has(id)) {
    pracNeeded.delete(id);
    drumEls.get(id)?.classList.remove('is-target');
    if (pracNeeded.size === 0) advancePractice();
  }

  // Challenge judge check
  if (mode === 'game' && gameActive && ac) judgeGameHit(id);
}

// =========================================================================
// Score Selection & Precision Web Audio Lookahead Scheduler
// =========================================================================
function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function selectSong(idx) {
  stopAllPlayback();
  state.songIndex = clamp(idx, 0, PAIGU_PLAYLIST.length - 1);
  score = compilePaiguScore(state.songIndex, state.triplet);
  playPosMs = 0;
  $('#songSelect').value = String(state.songIndex);
  $('#pgScrub').value = '0';
  $('#pgCurTime').textContent = '0:00';
  $('#pgTotTime').textContent = fmtTime(score.totalMs);
  $$('#repList .pg-rep-item').forEach((b, i) => b.classList.toggle('active', i === state.songIndex));
  if (mode === 'practice') startPractice();
  savePrefs(STORAGE_KEY, { songIndex: state.songIndex });
}

function stopAllPlayback() {
  playToken++;
  playing = false;
  clearInterval(schedTimer);
  schedTimer = 0;
  uiTimers.forEach((id) => clearTimeout(id));
  uiTimers = [];
  clearStickingBadges();
  if (gameActive) stopGame(false);
  syncPlayBtn();
}

function syncPlayBtn() {
  $('#playBtn').textContent = playing ? '⏸ 暫停' : '▶ 播放';
}

function startDemo(fromMs = playPosMs) {
  if (!score) score = compilePaiguScore(state.songIndex, state.triplet);
  if (mode === 'free') setMode('demo');
  const ctx = ensureAudio();
  stopAllPlayback();
  const token = playToken;
  playing = true;
  syncPlayBtn();

  const speed = state.speed / 100;
  playOriginMs = clamp(fromMs, 0, score.totalMs);
  playOriginCtx = ctx.currentTime + 0.06;
  scheduleCursor = score.events.findIndex((ev) => ev.t >= playOriginMs - 1);
  if (scheduleCursor < 0) { playOriginMs = 0; scheduleCursor = 0; }

  // Schedule click track if enabled
  let nextClickMs = Math.ceil(playOriginMs / 500) * 500;
  let clickBeat = Math.round(nextClickMs / 500);

  const pump = () => {
    if (!playing || token !== playToken) return;
    const elapsedMs = (ctx.currentTime - playOriginCtx) * 1000 * speed;
    const curMs = playOriginMs + elapsedMs;
    playPosMs = clamp(curMs, 0, score.totalMs);
    $('#pgCurTime').textContent = fmtTime(playPosMs);
    $('#pgScrub').value = String(Math.round((playPosMs / Math.max(1, score.totalMs)) * 1000));

    const lookAheadMs = curMs + 180 * speed;
    if (state.click) {
      while (nextClickMs <= lookAheadMs && nextClickMs <= score.totalMs) {
        const when = playOriginCtx + (nextClickMs - playOriginMs) / (1000 * speed);
        playClickTick(when, clickBeat % 4 === 0);
        nextClickMs += 500;
        clickBeat++;
      }
    }

    while (scheduleCursor < score.events.length) {
      const ev = score.events[scheduleCursor];
      if (ev.t > lookAheadMs) break;
      const when = playOriginCtx + (ev.t - playOriginMs) / (1000 * speed);
      const rNorm = ev.zone === 'rim' ? 0.84 : (state.zone === 'rim' ? 0.84 : 0.24);
      ev.ids.forEach((id) => {
        const drum = drumById.get(id);
        if (!drum) return;
        synthDrum(drum, { when, velocity: 0.9, rNorm });
        const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
        const tid = setTimeout(() => {
          if (token !== playToken) return;
          flashDrum(id, 0.85, ev.zone === 'rim' ? '#f29b88' : '#f7deb0');
          if (state.sticking) showStickingBadge(id, ev.hand);
        }, delayMs);
        uiTimers.push(tid);
      });
      scheduleCursor++;
    }

    if (curMs >= score.totalMs + 280) {
      if (state.loop || state.ladder) {
        if (state.ladder) {
          state.speed = Math.min(160, state.speed + 5);
          $('#speedRange').value = String(state.speed);
          $('#speedVal').textContent = `${state.speed}%`;
          savePrefs(STORAGE_KEY, { speed: state.speed });
          showToast(`漸速階梯升級！目前速度 ${state.speed}%`);
        }
        startDemo(0);
      } else {
        stopAllPlayback();
        playPosMs = 0;
        $('#pgCurTime').textContent = '0:00';
        $('#pgScrub').value = '0';
      }
    }
  };
  pump();
  schedTimer = setInterval(pump, 35);
}

// =========================================================================
// Practice (Wait-for-note with Sticking Badges)
// =========================================================================
function clearTargets() {
  drumEls.forEach((el) => el.classList.remove('is-target'));
  clearStickingBadges();
}

function startPractice() {
  if (!score) score = compilePaiguScore(state.songIndex, state.triplet);
  clearTargets();
  pracIndex = -1;
  advancePractice();
}

function advancePractice() {
  clearTargets();
  pracIndex++;
  if (pracIndex >= score.events.length) {
    $('#pgPracProg').textContent = `${score.events.length} / ${score.events.length}`;
    $('#pgPracPrompt').textContent = '練習曲完成！';
    showToast('太強了！全曲逐音跟練完成');
    return;
  }
  const ev = score.events[pracIndex];
  pracNeeded = new Set(ev.ids);
  ev.ids.forEach((id) => {
    drumEls.get(id)?.classList.add('is-target');
    if (state.sticking) showStickingBadge(id, ev.hand);
  });
  $('#pgPracProg').textContent = `${pracIndex + 1} / ${score.events.length}`;
  const label = ev.ids.map((id) => {
    const d = drumById.get(id);
    return d ? `${d.short}(${d.key})` : id;
  }).join(' + ');
  $('#pgPracPrompt').textContent = `[${ev.hand}] ${label}${ev.zone === 'rim' ? ' · 鼓邊' : ''}`;
}

// =========================================================================
// Same-Stage Drum Challenge (鼓神挑戰)
// =========================================================================
function startGame() {
  if (!score) score = compilePaiguScore(state.songIndex, state.triplet);
  stopAllPlayback();
  setMode('game');
  $('#pgSummaryModal').hidden = true;
  $('#pgRankPill').hidden = true;
  $('#pgStage').classList.remove('is-aura');
  const ctx = ensureAudio();

  gameDiff = $('#pgGameDiff').value || 'standard';
  const cfg = DIFFS[gameDiff] || DIFFS.standard;
  const speed = state.speed / 100;

  gameScore = 0;
  gameCombo = 0;
  gameMaxCombo = 0;
  gameJudged = { perfect: 0, great: 0, good: 0, miss: 0 };
  gameActive = true;
  playing = true;
  $('#pgGameStartBtn').disabled = true;
  $('#pgGameStopBtn').disabled = false;
  updateGameHud('READY');

  const lead = 1.9;
  const startCtx = ctx.currentTime + lead;
  gameTargets = [];
  score.events.forEach((ev) => {
    ev.ids.forEach((id) => {
      gameTargets.push({
        id,
        dueCtx: startCtx + (ev.t / 1000) / speed,
        judged: false,
        zone: ev.zone || 'center',
        hand: ev.hand,
        leadSec: cfg.leadSec,
      });
    });
  });

  ensureFxLoop();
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
  if (bestAbs <= cfg.perfect) {
    gameScore += 100 + gameCombo * 5;
    gameCombo++;
    gameJudged.perfect++;
    updateGameHud('PERFECT');
    flashDrum(id, 1.25, '#f7deb0');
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
  $('#pgStage').classList.toggle('is-aura', gameCombo >= 20);
}

function updateGameHud(judge) {
  const tot = gameJudged.perfect + gameJudged.great + gameJudged.good + gameJudged.miss;
  const weighted = gameJudged.perfect * 1 + gameJudged.great * 0.78 + gameJudged.good * 0.5;
  const acc = tot ? Math.round((weighted / tot) * 100) : 100;
  $('#pgScore').textContent = String(gameScore);
  $('#pgCombo').textContent = String(gameCombo);
  $('#pgAcc').textContent = `${acc}%`;
  const j = $('#pgJudge');
  j.textContent = judge;
  j.style.color = judge === 'PERFECT' ? '#f7deb0' : judge === 'MISS' ? '#ef7b6c' : '#89dfd6';
}

function stopGame(showSummary) {
  gameActive = false;
  playing = false;
  $('#pgStage').classList.remove('is-aura');
  $('#pgGameStartBtn').disabled = false;
  $('#pgGameStopBtn').disabled = true;
  syncPlayBtn();
  if (showSummary) {
    const tot = gameJudged.perfect + gameJudged.great + gameJudged.good + gameJudged.miss;
    const weighted = gameJudged.perfect * 1 + gameJudged.great * 0.78 + gameJudged.good * 0.5;
    const acc = tot ? Math.round((weighted / tot) * 100) : 100;
    const rank = acc >= 95 ? 'S' : acc >= 88 ? 'A' : acc >= 75 ? 'B' : acc >= 60 ? 'C' : 'D';
    lastRank = { rank, score: gameScore, combo: gameMaxCombo, acc };
    $('#pgSumRank').textContent = rank;
    $('#pgSumSong').textContent = score.song.name;
    $('#pgSumScore').textContent = String(gameScore);
    $('#pgSumCombo').textContent = String(gameMaxCombo);
    $('#pgSumAcc').textContent = `${acc}%`;
    $('#pgSumPM').textContent = `${gameJudged.perfect} / ${gameJudged.miss}`;
    $('#pgSummaryModal').hidden = false;
    const pill = $('#pgRankPill');
    pill.textContent = `RANK ${rank} · ${acc}%`;
    pill.hidden = false;
  }
}

function setMode(next) {
  if (next === mode) return;
  stopAllPlayback();
  clearTargets();
  mode = next;
  document.body.dataset.pgMode = mode;
  $$('#modeGroup button').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  $('#pgDemoControls').hidden = mode === 'game' || mode === 'practice';
  $('#pgGameBar').hidden = mode !== 'game';
  $('#pgGameHud').hidden = mode !== 'game';
  $('#pgPracHud').hidden = mode !== 'practice';
  if (mode === 'practice') startPractice();
}

// =========================================================================
// Onboarding Guide
// =========================================================================
function renderIntro() {
  const card = $('#pgIntroCard');
  clearTargets();
  if (introStep < 0 || introStep >= INTRO_STEPS.length) {
    card.hidden = true;
    return;
  }
  const s = INTRO_STEPS[introStep];
  card.hidden = false;
  $('#pgIntroStep').textContent = `${introStep + 1} / ${INTRO_STEPS.length}`;
  $('#pgIntroTitle').textContent = s.title;
  $('#pgIntroDesc').textContent = s.desc;
  s.targetIds.forEach((id) => drumEls.get(id)?.classList.add('is-target'));
}

// =========================================================================
// Web MIDI Support (Velocity + Automatic drum pad mapping)
// =========================================================================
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
            // Map GM drum pads or chromatic keys to drums 1..5
            const id = ((d1 % 5) + 1);
            triggerManualHit(id, state.zone === 'rim' ? 0.84 : 0.24, clamp(d2 / 110, 0.25, 1));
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

// Optional Local Audio Files Override
async function handleLocalAudio(fileList) {
  const ctx = ensureAudio();
  let loaded = 0;
  for (const file of fileList) {
    try {
      const ab = await file.arrayBuffer();
      const buf = await ctx.decodeAudioData(ab);
      const m = file.name.match(/([1-5])/);
      if (m) {
        localBuffers.set(Number(m[1]), buf);
        loaded++;
      }
    } catch {}
  }
  $('#localAudioStatus').textContent = loaded > 0
    ? `已載入 ${loaded} 個本機鼓音取樣（其餘使用物理合成）`
    : '未能辨識檔名（請包含 1–5 鼓號）';
  showToast(loaded > 0 ? `已載入 ${loaded} 個本機鼓音取樣` : '檔名未匹配鼓號 1–5');
}

// Toast
let toastTid = 0;
function showToast(msg) {
  const el = $('#pgToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTid);
  toastTid = setTimeout(() => el.classList.remove('show'), 2200);
}

// Build Independent 5-Drum Tuning Sliders
function buildTuningUI() {
  const host = $('#tuningList');
  host.replaceChildren();
  DRUMS.forEach((d, idx) => {
    const row = document.createElement('div');
    row.className = 'pg-tune-row';
    const val = Number(state.tuning[idx]) || 0;
    row.innerHTML = `<span>${d.short} ${d.note}</span><input type="range" min="-12" max="12" value="${val}" data-idx="${idx}" /><strong>${val > 0 ? '+' : ''}${val} st</strong>`;
    const input = row.querySelector('input');
    const out = row.querySelector('strong');
    input.oninput = () => {
      const v = Number(input.value);
      state.tuning[idx] = v;
      out.textContent = `${v > 0 ? '+' : ''}${v} st`;
      savePrefs(STORAGE_KEY, { tuning: state.tuning });
    };
    host.append(row);
  });
}

// Init
function init() {
  const chrome = initStudioChrome({
    kbdHintKey: 'pgKbdHint',
    onLangChange: () => {},
  });

  renderInstrument();
  buildTuningUI();

  // Populate songs & repertoire drawer
  const sel = $('#songSelect');
  const list = $('#repList');
  PAIGU_PLAYLIST.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = `${s.name} (${s.meter})`;
    sel.append(opt);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pg-rep-item' + (i === state.songIndex ? ' active' : '');
    btn.innerHTML = `<div><strong>${s.name}</strong><small>${s.desc} · ${s.meter}</small></div><span class="pg-badge">${s.difficulty}</span>`;
    btn.onclick = () => {
      selectSong(i);
      chrome.closeAllDrawers();
      showToast(`已切換：${s.name}`);
      if (mode === 'demo') startDemo(0);
    };
    list.append(btn);
  });

  // Sync UI state
  $$('#zoneGroup button').forEach((b) => b.classList.toggle('active', b.dataset.zone === state.zone));
  $$('#stickGroup button').forEach((b) => b.classList.toggle('active', b.dataset.stick === state.stick));
  $('#stickingBtn').classList.toggle('gold-active', state.sticking);
  document.body.classList.toggle('hide-sticking', !state.sticking);
  $('#pgLoopBtn').classList.toggle('gold-active', state.loop);
  $('#pgLadderBtn').classList.toggle('gold-active', state.ladder);
  $('#pgClickBtn').classList.toggle('gold-active', state.click);
  $('#tripletToggle').checked = state.triplet;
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

  selectSong(state.songIndex);
  initMidi();

  if (!state.introDone) {
    introStep = 0;
    renderIntro();
  }

  // Bindings
  sel.onchange = (e) => selectSong(Number(e.target.value));
  $('#playBtn').onclick = () => {
    if (mode === 'game') { gameActive ? stopGame(false) : startGame(); return; }
    if (playing) stopAllPlayback(); else startDemo(playPosMs);
  };
  $('#stopBtn').onclick = () => { stopAllPlayback(); playPosMs = 0; $('#pgCurTime').textContent = '0:00'; $('#pgScrub').value = '0'; };

  $$('#modeGroup button').forEach((b) => b.onclick = () => setMode(b.dataset.mode));
  $$('#zoneGroup button').forEach((b) => b.onclick = () => {
    state.zone = b.dataset.zone;
    $$('#zoneGroup button').forEach((x) => x.classList.toggle('active', x === b));
    savePrefs(STORAGE_KEY, { zone: state.zone });
  });
  $$('#stickGroup button').forEach((b) => b.onclick = () => {
    state.stick = b.dataset.stick;
    $$('#stickGroup button').forEach((x) => x.classList.toggle('active', x === b));
    savePrefs(STORAGE_KEY, { stick: state.stick });
  });
  $('#rollBtn').onclick = () => {
    rollMode = !rollMode;
    $('#rollBtn').classList.toggle('gold-active', rollMode);
    showToast(rollMode ? '滾奏模式已開：按住鼓面或按鍵自動連擊' : '滾奏模式已關');
  };
  $('#stickingBtn').onclick = () => {
    state.sticking = !state.sticking;
    $('#stickingBtn').classList.toggle('gold-active', state.sticking);
    document.body.classList.toggle('hide-sticking', !state.sticking);
    savePrefs(STORAGE_KEY, { sticking: state.sticking });
  };

  $('#pgScrub').oninput = (e) => {
    if (!score) return;
    playPosMs = (Number(e.target.value) / 1000) * score.totalMs;
    $('#pgCurTime').textContent = fmtTime(playPosMs);
    if (playing) startDemo(playPosMs);
  };
  $('#pgLoopBtn').onclick = () => {
    state.loop = !state.loop;
    $('#pgLoopBtn').classList.toggle('gold-active', state.loop);
    savePrefs(STORAGE_KEY, { loop: state.loop });
  };
  $('#pgLadderBtn').onclick = () => {
    state.ladder = !state.ladder;
    $('#pgLadderBtn').classList.toggle('gold-active', state.ladder);
    savePrefs(STORAGE_KEY, { ladder: state.ladder });
    showToast(state.ladder ? '漸速階梯已開：每輪結束自動 +5% 速度' : '漸速階梯已關');
  };
  $('#pgClickBtn').onclick = () => {
    state.click = !state.click;
    $('#pgClickBtn').classList.toggle('gold-active', state.click);
    savePrefs(STORAGE_KEY, { click: state.click });
  };
  $('#tripletToggle').onchange = (e) => {
    state.triplet = e.target.checked;
    score = compilePaiguScore(state.songIndex, state.triplet);
    savePrefs(STORAGE_KEY, { triplet: state.triplet });
    showToast(state.triplet ? '練習曲 3 已啟用精確三連音' : '已恢復原本 ms 記譜');
  };

  $('#pgGameStartBtn').onclick = startGame;
  $('#pgGameStopBtn').onclick = () => stopGame(false);
  $('#pgSumRetryBtn').onclick = startGame;
  $('#pgSumCloseBtn').onclick = () => { $('#pgSummaryModal').hidden = true; };
  $('#pgSumCardBtn').onclick = () => exportCard();

  $('#resetTuneBtn').onclick = () => {
    state.tuning = [0, 0, 0, 0, 0];
    buildTuningUI();
    savePrefs(STORAGE_KEY, { tuning: state.tuning });
    showToast('已復位五鼓音高');
  };

  $('#volRange').oninput = (e) => {
    state.volume = Number(e.target.value);
    $('#volVal').textContent = `${state.volume}%`;
    if (masterGain && ac) masterGain.gain.setTargetAtTime((state.volume / 100) * 0.92, ac.currentTime, 0.025);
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

  $('#localAudioInput').onchange = (e) => { if (e.target.files?.length) handleLocalAudio(e.target.files); };
  $('#resetAudioBtn').onclick = () => {
    localBuffers.clear();
    $('#localAudioStatus').textContent = '目前：Web Audio 精準物理鼓膜合成';
    showToast('已恢復離線物理鼓膜合成');
  };

  $('#pgIntroSkip').onclick = () => { introStep = -1; state.introDone = true; savePrefs(STORAGE_KEY, { introDone: true }); renderIntro(); };
  $('#pgGuideBtn').onclick = () => { if (mode !== 'free') setMode('free'); introStep = 0; renderIntro(); };

  $('#shareBtn').onclick = async () => {
    await copyShareUrl({ inst: 'paigu', stick: state.stick, temperament: state.temperament, a4: state.a4, songIndex: state.songIndex, tuning: state.tuning });
    showToast('已複製含五鼓調音與鼓槌設定的分享連結！');
  };
  const exportCard = () => {
    exportPracticeCardPng({
      title: '赤雷五鼓 · 排鼓演奏室',
      relic: `RELIC V · ${state.stick.toUpperCase()} STICK`,
      subtitle: score?.song?.name || 'C4 → F2 五鼓自由演奏',
      stats: [
        ['A4 PITCH', `${state.a4} Hz`],
        ['SPEED', `${state.speed}%`],
        ['RANK / ACC', lastRank ? `${lastRank.rank} (${lastRank.acc}%)` : 'FREE PLAY'],
        ['SPACE', state.space.toUpperCase()],
      ],
      filename: 'skywolf-paigu-card.png',
      accent: '#ef7b6c',
    });
    showToast('已下載 1200×680 練習報告圖卡');
  };
  $('#cardBtn').onclick = exportCard;

  // SINGLE unified keyboard listener (supports Shift+hold Tremolo Roll!)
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
      const rNorm = state.zone === 'rim' ? 0.84 : 0.24;
      triggerManualHit(id, rNorm, 0.92);
      if (rollMode || e.shiftKey) startRoll(`kbd_${e.key.toLowerCase()}`, id, rNorm);
    }
  });
  window.addEventListener('keyup', (e) => {
    stopRoll(`kbd_${e.key.toLowerCase()}`);
    if (e.key === 'Shift') {
      for (const k of Array.from(activeRolls.keys())) stopRoll(k);
    }
  });
}

init();
