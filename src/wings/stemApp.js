import './stem.css';
import { STEM_I18N } from './stemI18n.js';
import { encodeShareHash, decodeShareHash, copyShareUrl } from '../instruments/studioShare.js';

const LANG_KEY = 'skywolf-lang';
const SUPPORTED_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ms', 'id'];
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const CHLADNI_PRESETS = [
  { n: 1, m: 2 },
  { n: 2, m: 3 },
  { n: 3, m: 4 },
  { n: 2, m: 5 },
  { n: 4, m: 5 },
  { n: 5, m: 7 },
];

const HARMONO_PRESETS = [
  { x: 1, y: 1, phi: 90, detune: 0 },
  { x: 3, y: 2, phi: 45, detune: 0 },
  { x: 4, y: 3, phi: 60, detune: 0 },
  { x: 5, y: 4, phi: 30, detune: 0 },
  { x: 5, y: 3, phi: 75, detune: 0 },
  { x: 9, y: 8, phi: 45, detune: 0 },
];

function getSavedLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q && SUPPORTED_LANGS.includes(q)) return q;
    const s = localStorage.getItem(LANG_KEY);
    if (s && SUPPORTED_LANGS.includes(s)) return s;
  } catch {}
  return 'zh-Hant';
}

const hashCfg = decodeShareHash();
const state = {
  lang: getSavedLang(),
  tab: 'chladni', // 'chladni' | 'harmono'
  n: 2,
  m: 5,
  rx: 3,
  ry: 2,
  phi: 45,
  detune: 0, // cents (-12..+12)
  damp: 0.012,
  soundOn: false,
};

if (hashCfg && hashCfg.inst === 'stem') {
  if (hashCfg.tab === 'chladni' || hashCfg.tab === 'harmono') state.tab = hashCfg.tab;
  if (typeof hashCfg.n === 'number') state.n = Math.round(clamp(hashCfg.n, 1, 9));
  if (typeof hashCfg.m === 'number') state.m = Math.round(clamp(hashCfg.m, 1, 9));
  if (typeof hashCfg.rx === 'number') state.rx = Math.round(clamp(hashCfg.rx, 1, 9));
  if (typeof hashCfg.ry === 'number') state.ry = Math.round(clamp(hashCfg.ry, 1, 9));
  if (typeof hashCfg.phi === 'number') state.phi = Math.round(clamp(hashCfg.phi, 0, 360));
  if (typeof hashCfg.detune === 'number') state.detune = clamp(Math.round(hashCfg.detune * 2) / 2, -12, 12);
  if (typeof hashCfg.damp === 'number') state.damp = clamp(hashCfg.damp, 0.002, 0.04);
}

const dict = () => STEM_I18N[state.lang] || STEM_I18N['zh-Hant'];

// =========================================================================
// Audio Engine (Soft Bowed-Plate Resonance & Dual-Sine Beating)
// =========================================================================
let ac = null;
let masterGain = null;
let oscA = null;
let oscB = null;
let panA = null;
let panB = null;

function ensureAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC();
    masterGain = ac.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ac.destination);

    oscA = ac.createOscillator();
    oscB = ac.createOscillator();
    oscA.type = 'sine';
    oscB.type = 'sine';

    panA = ac.createStereoPanner ? ac.createStereoPanner() : null;
    panB = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (panA && panB) {
      panA.pan.value = -0.26;
      panB.pan.value = 0.26;
      oscA.connect(panA); panA.connect(masterGain);
      oscB.connect(panB); panB.connect(masterGain);
    } else {
      oscA.connect(masterGain);
      oscB.connect(masterGain);
    }
    oscA.start();
    oscB.start();
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}

function getChladniFreq() {
  return Math.round(clamp(120 + (state.n * state.n + state.m * state.m) * 8.4, 140, 880));
}

function getHarmonoFreqs() {
  const base = 220;
  const f1 = base * (state.rx / Math.min(state.rx, state.ry));
  const f2 = base * (state.ry / Math.min(state.rx, state.ry)) * Math.pow(2, state.detune / 1200);
  const scale = Math.max(f1, f2) > 660 ? 0.5 : 1;
  return { f1: f1 * scale, f2: f2 * scale };
}

function syncAudioParams() {
  if (!ac || !masterGain || !oscA || !oscB) return;
  const now = ac.currentTime;
  if (!state.soundOn) {
    masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
    return;
  }
  if (state.tab === 'chladni') {
    const f = getChladniFreq();
    oscA.frequency.setTargetAtTime(f, now, 0.05);
    oscB.frequency.setTargetAtTime(f * 1.502, now, 0.05);
    masterGain.gain.setTargetAtTime(0.075, now, 0.08);
  } else {
    const { f1, f2 } = getHarmonoFreqs();
    oscA.frequency.setTargetAtTime(f1, now, 0.04);
    oscB.frequency.setTargetAtTime(f2, now, 0.04);
    masterGain.gain.setTargetAtTime(0.085, now, 0.08);
  }
}

// =========================================================================
// Chladni Plate Physics Engine (2,200 Golden & Celadon Star-Sand Grains)
// =========================================================================
const SAND_COUNT = 2600;
const sx = new Float32Array(SAND_COUNT);
const sy = new Float32Array(SAND_COUNT);
const svx = new Float32Array(SAND_COUNT);
const svy = new Float32Array(SAND_COUNT);
const sTone = new Uint8Array(SAND_COUNT); // 0 gold, 1 cream, 2 celadon

function scatterSand() {
  for (let i = 0; i < SAND_COUNT; i++) {
    sx[i] = Math.random() * 2 - 1;
    sy[i] = Math.random() * 2 - 1;
    svx[i] = (Math.random() - 0.5) * 0.02;
    svy[i] = (Math.random() - 0.5) * 0.02;
    const r = Math.random();
    sTone[i] = r > 0.8 ? 2 : r > 0.3 ? 0 : 1;
  }
}

function chladniVal(x, y, n, m) {
  const u = x * 0.5;
  const v = y * 0.5;
  if (n === m) {
    return Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v);
  }
  return Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v)
    - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * v);
}

let pointerDown = false;
let ptrNormX = 0;
let ptrNormY = 0;
let ptrRipple = 0;

// Offscreen subtle nodal contour cache (rebuilt only when n or m changes)
let fieldCacheKey = '';
let fieldCanvas = null;

function ensureFieldCache(n, m) {
  const key = `${n}:${m}`;
  if (fieldCacheKey === key && fieldCanvas) return fieldCanvas;
  fieldCacheKey = key;
  const sz = 160;
  if (!fieldCanvas) {
    fieldCanvas = document.createElement('canvas');
    fieldCanvas.width = sz;
    fieldCanvas.height = sz;
  }
  const fctx = fieldCanvas.getContext('2d');
  const img = fctx.createImageData(sz, sz);
  const data = img.data;
  for (let py = 0; py < sz; py++) {
    const y = (py / (sz - 1)) * 2 - 1;
    for (let px = 0; px < sz; px++) {
      const x = (px / (sz - 1)) * 2 - 1;
      const amp = Math.abs(chladniVal(x, y, n, m));
      // Soft luminous celadon highlight tracing the exact nodal valley (f ≈ 0)
      const glow = Math.exp(-(amp * amp) / 0.0085);
      const idx = (py * sz + px) * 4;
      data[idx] = 137;
      data[idx + 1] = 223;
      data[idx + 2] = 214;
      data[idx + 3] = Math.round(glow * 34);
    }
  }
  fctx.putImageData(img, 0, 0);
  return fieldCanvas;
}

function stepChladni(dt) {
  const n = state.n;
  const m = state.m;
  const dtScale = Math.min(2, dt * 60);

  if (ptrRipple > 0) ptrRipple = Math.max(0, ptrRipple - dt * 2.4);

  for (let i = 0; i < SAND_COUNT; i++) {
    let x = sx[i];
    let y = sy[i];
    const amp = Math.abs(chladniVal(x, y, n, m));

    // True Chladni plate physics: isotropic random bounce proportional to vibration amplitude!
    // Grains bounce briskly off antinodes and freeze evenly along the ENTIRE nodal curve (zero clumping).
    const hop = (amp > 0.055 ? (0.006 + amp * 0.055) : 0.00055) * Math.sqrt(dtScale);
    const angle = Math.random() * TAU;
    let dx = Math.cos(angle) * hop;
    let dy = Math.sin(angle) * hop;

    // Interactive finger sweep scatter
    if (pointerDown) {
      const pdx = x - ptrNormX;
      const pdy = y - ptrNormY;
      const d2 = pdx * pdx + pdy * pdy;
      if (d2 < 0.09 && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = (1 - d / 0.3) * 0.075 * dtScale;
        dx += (pdx / d) * push;
        dy += (pdy / d) * push;
      }
    }

    x += dx;
    y += dy;

    // Wrap/respawn softly inside square brass plate if bounced past edge
    if (x < -0.98 || x > 0.98 || y < -0.98 || y > 0.98) {
      x = Math.random() * 1.92 - 0.96;
      y = Math.random() * 1.92 - 0.96;
    }

    sx[i] = x;
    sy[i] = y;
  }
}

function drawChladniScene(ctx, cx, cy, size, { exportMode = false } = {}) {
  const half = size / 2;
  const x0 = cx - half;
  const y0 = cy - half;

  // Ambient halo behind resonant plate
  const aura = ctx.createRadialGradient(cx, cy, size * 0.25, cx, cy, size * 0.78);
  aura.addColorStop(0, 'rgba(137, 223, 214, 0.09)');
  aura.addColorStop(1, 'rgba(4, 13, 20, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.78, 0, TAU);
  ctx.fill();

  // Plate shadow & dark obsidian steel surface
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(x0 + 6, y0 + 10, size, size);

  const plateGrad = ctx.createRadialGradient(cx - half * 0.22, cy - half * 0.24, size * 0.08, cx, cy, size * 0.85);
  plateGrad.addColorStop(0, '#132e3f');
  plateGrad.addColorStop(0.6, '#071722');
  plateGrad.addColorStop(1, '#040c13');
  ctx.fillStyle = plateGrad;
  ctx.fillRect(x0, y0, size, size);

  // Subtle cached nodal valley glow underneath golden grains
  const fc = ensureFieldCache(state.n, state.m);
  ctx.drawImage(fc, x0 + size * 0.02, y0 + size * 0.02, size * 0.96, size * 0.96);

  // Subtle engraved calibration crosshairs
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, y0 + 10); ctx.lineTo(cx, y0 + size - 10);
  ctx.moveTo(x0 + 10, cy); ctx.lineTo(x0 + size - 10, cy);
  ctx.stroke();

  // Golden & celadon star-sand grains
  const colors = ['#e8c682', '#f8efd9', '#89dfd6'];
  for (let c = 0; c < 3; c++) {
    ctx.fillStyle = colors[c];
    for (let i = 0; i < SAND_COUNT; i++) {
      if (sTone[i] !== c) continue;
      const px = cx + sx[i] * half * 0.96;
      const py = cy + sy[i] * half * 0.96;
      const r = exportMode ? 1.85 : (c === 1 ? 1.55 : 1.75);
      ctx.fillRect(px - r * 0.5, py - r * 0.5, r, r);
    }
  }

  // Interactive stir ripple
  if (!exportMode && ptrRipple > 0.02) {
    const rx = cx + ptrNormX * half * 0.96;
    const ry = cy + ptrNormY * half * 0.96;
    ctx.strokeStyle = `rgba(137, 223, 214, ${(ptrRipple * 0.65).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rx, ry, (1 - ptrRipple) * size * 0.16 + 10, 0, TAU);
    ctx.stroke();
  }

  // Brushed brass double frame & corner mounting rivets
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.66)';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(x0, y0, size, size);
  ctx.strokeStyle = 'rgba(137, 223, 214, 0.24)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x0 + 6, y0 + 6, size - 12, size - 12);

  const rivets = [
    [x0 + 13, y0 + 13], [x0 + size - 13, y0 + 13],
    [x0 + 13, y0 + size - 13], [x0 + size - 13, y0 + size - 13],
  ];
  ctx.fillStyle = '#e2c082';
  rivets.forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.8, 0, TAU);
    ctx.fill();
  });
  ctx.restore();
}

// =========================================================================
// Harmonograph (Brass Double-Pendulum Lissajous Ribbon Engine)
// =========================================================================
let livePhaseShift = 0;

function drawHarmonographScene(ctx, cx, cy, size, { exportMode = false } = {}) {
  const R = size * 0.48;
  const rx = state.rx;
  const ry = state.ry;
  const phiRad = ((state.phi * Math.PI) / 180) + livePhaseShift;
  const detuneRatio = Math.pow(2, state.detune / 1200);
  const f1 = rx;
  const f2 = ry * detuneRatio;
  const damp = state.damp;

  // Obsidian lens dial + engraved antique brass degree bezel
  const bg = ctx.createRadialGradient(cx, cy, R * 0.12, cx, cy, R * 1.12);
  bg.addColorStop(0, '#0f2a3a');
  bg.addColorStop(0.74, '#061520');
  bg.addColorStop(1, '#040b12');
  ctx.save();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.04, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = 'rgba(226, 192, 130, 0.56)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.04, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(137, 223, 214, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.99, 0, TAU);
  ctx.stroke();

  // Subtle brass degree ticks around bezel
  for (let d = 0; d < 360; d += 15) {
    const rad = (d * Math.PI) / 180;
    const major = d % 90 === 0;
    const r0 = R * 0.99;
    const r1 = R * (major ? 1.09 : 1.06);
    ctx.strokeStyle = major ? 'rgba(247, 222, 176, 0.56)' : 'rgba(226, 192, 130, 0.2)';
    ctx.lineWidth = major ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * r0, cy + Math.sin(rad) * r0);
    ctx.lineTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
    ctx.stroke();
  }

  // Luminous continuous ribbon curve (gold -> celadon harmonic gradient)
  const steps = exportMode ? 2400 : 1800;
  const maxT = TAU * 4.5;
  const dt = maxT / steps;

  const grad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  grad.addColorStop(0, 'rgba(137, 223, 214, 0.88)');
  grad.addColorStop(0.5, 'rgba(247, 222, 176, 0.94)');
  grad.addColorStop(1, 'rgba(226, 192, 130, 0.52)');

  ctx.strokeStyle = grad;
  ctx.lineWidth = exportMode ? 1.85 : 1.45;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const decay = Math.exp(-damp * t);
    const x = (Math.sin(t * f1 + phiRad) * 0.84 + Math.sin(t * f1 * 2) * 0.1) * decay;
    const y = (Math.sin(t * f2) * 0.84 + Math.cos(t * f2 * 2) * 0.1) * decay;
    const px = cx + x * R * 0.92;
    const py = cy + y * R * 0.92;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Bright delicate pendulum nib tracer traveling along the curve
  if (!exportMode) {
    const nt = (performance.now() * 0.0012) % maxT;
    const d = Math.exp(-damp * nt * 0.35);
    const tx = cx + (Math.sin(nt * f1 + phiRad) * 0.84 + Math.sin(nt * f1 * 2) * 0.1) * d * R * 0.92;
    const ty = cy + (Math.sin(nt * f2) * 0.84 + Math.cos(nt * f2 * 2) * 0.1) * d * R * 0.92;
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.arc(tx, ty, 3.8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(137, 223, 214, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(tx, ty, 9, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// Main Canvas Loop & Geometry
// =========================================================================
const stageEl = $('#stemStage');
const canvas = $('#stemCanvas');
const ctx = canvas.getContext('2d');
let viewW = 600;
let viewH = 480;
let plateSize = 360;
let rafId = 0;
let lastT = performance.now();

function resizeCanvas() {
  const rect = stageEl.getBoundingClientRect();
  const w = Math.max(260, rect.width);
  const h = Math.max(260, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = w;
  viewH = h;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const isMobile = w <= 780;
  const topReserve = isMobile ? 54 : 30;
  plateSize = Math.max(200, Math.min(w - (isMobile ? 28 : 260), h - topReserve - 24, 470));
}

function getPlateCenter() {
  const isMobile = viewW <= 780;
  return {
    cx: viewW / 2,
    cy: isMobile ? viewH * 0.54 : viewH * 0.5,
  };
}

function render() {
  ctx.clearRect(0, 0, viewW, viewH);
  const { cx, cy } = getPlateCenter();
  if (state.tab === 'chladni') {
    drawChladniScene(ctx, cx, cy, plateSize, { exportMode: false });
  } else {
    drawHarmonographScene(ctx, cx, cy, plateSize, { exportMode: false });
  }
}

function tick(now) {
  if (document.hidden) { rafId = 0; return; }
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
  lastT = now;

  if (state.tab === 'chladni') {
    stepChladni(dt);
  } else if (Math.abs(state.detune) > 0.05) {
    // Animate precession proportional to audible acoustic detuning
    livePhaseShift = (livePhaseShift + state.detune * dt * 0.14) % TAU;
  }
  render();
  rafId = requestAnimationFrame(tick);
}

function ensureLoop() {
  if (!document.hidden && !rafId) {
    lastT = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}

// Pointer stir on Chladni plate
function updatePtrNorm(e) {
  const rect = canvas.getBoundingClientRect();
  const { cx, cy } = getPlateCenter();
  const half = plateSize / 2;
  ptrNormX = clamp((e.clientX - rect.left - cx) / half, -1, 1);
  ptrNormY = clamp((e.clientY - rect.top - cy) / half, -1, 1);
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.tab !== 'chladni') return;
  pointerDown = true;
  ptrRipple = 1;
  updatePtrNorm(e);
  canvas.setPointerCapture?.(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!pointerDown || state.tab !== 'chladni') return;
  updatePtrNorm(e);
});
const endPtr = () => { pointerDown = false; };
canvas.addEventListener('pointerup', endPtr);
canvas.addEventListener('pointercancel', endPtr);

// =========================================================================
// Export 1200×680 Museum Poster PNG
// =========================================================================
function exportStemCardPng() {
  const d = dict();
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 680;
  const g = c.getContext('2d');
  if (!g) return;

  const bg = g.createRadialGradient(860, 340, 20, 600, 340, 820);
  bg.addColorStop(0, '#14394e');
  bg.addColorStop(0.56, '#071622');
  bg.addColorStop(1, '#030a11');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1200, 680);

  g.strokeStyle = 'rgba(226, 192, 130, 0.62)';
  g.lineWidth = 2;
  g.strokeRect(30, 30, 1140, 620);
  g.strokeStyle = 'rgba(137, 223, 214, 0.25)';
  g.lineWidth = 1;
  g.strokeRect(40, 40, 1120, 600);

  // Right visual artwork
  if (state.tab === 'chladni') {
    drawChladniScene(g, 875, 340, 420, { exportMode: true });
  } else {
    drawHarmonographScene(g, 875, 340, 430, { exportMode: true });
  }

  g.fillStyle = '#89dfd6';
  g.font = '600 16px "JetBrains Mono", monospace';
  g.fillText('SKYWOLF ACADEMY · STEM LAB WING', 76, 108);

  g.fillStyle = '#f5ecd9';
  g.font = '600 50px "Cormorant Garamond", "Noto Serif TC", Georgia, serif';
  g.fillText(state.tab === 'chladni' ? d.cardTitleChladni : d.cardTitleHarmono, 76, 186);

  g.fillStyle = '#e2c082';
  g.font = '500 22px "Noto Serif TC", "Plus Jakarta Sans", serif';
  g.fillText(state.tab === 'chladni' ? d.titleChladni : d.titleHarmono, 76, 234);

  g.strokeStyle = 'rgba(226, 192, 130, 0.36)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(76, 286);
  g.lineTo(580, 286);
  g.stroke();

  const stats = state.tab === 'chladni'
    ? [
        ['MODE (n, m)', `(${state.n}, ${state.m})`],
        ['RESONANCE', `${getChladniFreq()} Hz`],
        ['PARTICLES', `${SAND_COUNT}`],
        ['EQUATION', 'cos·cos−cos·cos'],
      ]
    : [
        ['RATIO X : Y', `${state.rx} : ${state.ry}`],
        ['PHASE φ', `${state.phi}°`],
        ['DETUNE Δ', `${state.detune >= 0 ? '+' : ''}${state.detune.toFixed(1)}c`],
        ['BEAT RATE', `${Math.abs(getHarmonoFreqs().f1 - getHarmonoFreqs().f2).toFixed(2)} Hz`],
      ];

  stats.forEach(([lbl, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 76 + col * 260;
    const by = 324 + row * 116;
    g.fillStyle = 'rgba(13, 35, 50, 0.72)';
    g.strokeStyle = 'rgba(226, 192, 130, 0.32)';
    g.lineWidth = 1.2;
    g.fillRect(bx, by, 240, 96);
    g.strokeRect(bx, by, 240, 96);
    g.fillStyle = '#9eb7bf';
    g.font = '600 13px "JetBrains Mono", monospace';
    g.fillText(lbl, bx + 18, by + 32);
    g.fillStyle = idx === 0 ? '#89dfd6' : '#f7deb0';
    g.font = `700 ${idx === 3 && state.tab === 'chladni' ? 19 : 26}px "JetBrains Mono", monospace`;
    g.fillText(val, bx + 18, by + 68);
  });

  const dateStr = new Date().toISOString().slice(0, 10);
  g.fillStyle = '#6f8a94';
  g.font = '500 15px "JetBrains Mono", monospace';
  g.fillText(`HUNT FOR TRUTH · ${dateStr}`, 76, 598);
  g.fillStyle = 'rgba(226, 192, 130, 0.76)';
  g.fillText('Navisk Skywoofer · SkyWolf Academy', 76, 622);

  try {
    const a = document.createElement('a');
    a.download = `skywolf-stem-${state.tab}.png`;
    a.href = c.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(d.toastPng);
  } catch {}
}

// =========================================================================
// UI Sync & Localization
// =========================================================================
let toastTid = 0;
function showToast(msg) {
  const el = $('#stemToast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTid);
  toastTid = setTimeout(() => el.classList.remove('show'), 2200);
}

function renderPresets() {
  const host = $('#stemPresets');
  const d = dict();
  host.replaceChildren();
  if (state.tab === 'chladni') {
    CHLADNI_PRESETS.forEach((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 's-btn' + (state.n === p.n && state.m === p.m ? ' is-active' : '');
      b.textContent = `(${p.n},${p.m}) ${d.presetsChladni[idx] || ''}`;
      b.onclick = () => {
        state.n = p.n;
        state.m = p.m;
        syncSlidersAndReadout();
        renderPresets();
        syncAudioParams();
      };
      host.append(b);
    });
  } else {
    HARMONO_PRESETS.forEach((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 's-btn' + (state.rx === p.x && state.ry === p.y ? ' is-active' : '');
      b.textContent = d.presetsHarmono[idx] || `${p.x}:${p.y}`;
      b.onclick = () => {
        state.rx = p.x;
        state.ry = p.y;
        state.phi = p.phi;
        state.detune = p.detune;
        livePhaseShift = 0;
        syncSlidersAndReadout();
        renderPresets();
        syncAudioParams();
      };
      host.append(b);
    });
  }
}

function syncSlidersAndReadout() {
  const d = dict();
  $('#modeNRange').value = String(state.n);
  $('#modeNVal').textContent = String(state.n);
  $('#modeMRange').value = String(state.m);
  $('#modeMVal').textContent = String(state.m);
  $('#ratioXRange').value = String(state.rx);
  $('#ratioXVal').textContent = String(state.rx);
  $('#ratioYRange').value = String(state.ry);
  $('#ratioYVal').textContent = String(state.ry);
  $('#phiRange').value = String(state.phi);
  $('#phiVal').textContent = `${state.phi}°`;
  $('#detuneRange').value = String(state.detune);
  $('#detuneVal').textContent = `${state.detune > 0 ? '+' : ''}${state.detune.toFixed(1)}c`;

  const ro = $('#stemReadout');
  if (state.tab === 'chladni') {
    ro.innerHTML = `<span>(n,m) <b>(${state.n},${state.m})</b></span><span>${d.lblFreq} <b>${getChladniFreq()} Hz</b></span>`;
  } else {
    const { f1, f2 } = getHarmonoFreqs();
    const beat = Math.abs(f1 - f2).toFixed(1);
    ro.innerHTML = `<span><b>${state.rx}:${state.ry}</b></span><span>Δ <b>${beat} Hz</b></span>`;
  }
}

function applyLang() {
  const d = dict();
  document.documentElement.lang = state.lang;
  document.title = d.pageTitle;
  $('#langSelect').value = state.lang;

  $$('[data-t]').forEach((el) => {
    const k = el.dataset.t;
    if (d[k]) el.textContent = d[k];
  });

  const isCh = state.tab === 'chladni';
  $('#stemKicker').textContent = isCh ? d.kickerChladni : d.kickerHarmono;
  $('#stemTitle').textContent = isCh ? d.titleChladni : d.titleHarmono;
  $('#stemHint').textContent = isCh ? d.hintChladni : d.hintHarmono;
  $('#noteTitle').textContent = isCh ? d.noteTitleChladni : d.noteTitleHarmono;
  $('#noteBody').textContent = isCh ? d.noteBodyChladni : d.noteBodyHarmono;
  $('#soundBtn').textContent = state.soundOn ? d.lblSoundOn : d.lblSoundOff;
  $('#soundBtn').classList.toggle('is-active', state.soundOn);
  $('#resetBtn').textContent = isCh ? d.lblScatter : d.lblRedraw;

  $('#chladniSliders').hidden = !isCh;
  $('#harmonoSliders').hidden = isCh;
  $$('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));

  renderPresets();
  syncSlidersAndReadout();
}

// =========================================================================
// Wire Events & Lifecycle
// =========================================================================
function init() {
  scatterSand();
  applyLang();
  resizeCanvas();
  ensureLoop();

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeCanvas).observe(stageEl);
  }
  window.addEventListener('resize', resizeCanvas);

  $('#langSelect').onchange = (e) => {
    state.lang = e.target.value;
    try { localStorage.setItem(LANG_KEY, state.lang); } catch {}
    applyLang();
  };

  $$('[data-tab]').forEach((b) => {
    b.onclick = () => {
      if (state.tab === b.dataset.tab) return;
      state.tab = b.dataset.tab;
      $('#notePop').hidden = true;
      applyLang();
      syncAudioParams();
    };
  });

  $('#modeNRange').oninput = (e) => { state.n = Number(e.target.value); syncSlidersAndReadout(); renderPresets(); syncAudioParams(); };
  $('#modeMRange').oninput = (e) => { state.m = Number(e.target.value); syncSlidersAndReadout(); renderPresets(); syncAudioParams(); };
  $('#ratioXRange').oninput = (e) => { state.rx = Number(e.target.value); syncSlidersAndReadout(); renderPresets(); syncAudioParams(); };
  $('#ratioYRange').oninput = (e) => { state.ry = Number(e.target.value); syncSlidersAndReadout(); renderPresets(); syncAudioParams(); };
  $('#phiRange').oninput = (e) => { state.phi = Number(e.target.value); syncSlidersAndReadout(); };
  $('#detuneRange').oninput = (e) => { state.detune = Number(e.target.value); syncSlidersAndReadout(); syncAudioParams(); };

  $('#resetBtn').onclick = () => {
    if (state.tab === 'chladni') {
      scatterSand();
      showToast(dict().toastScatter);
    } else {
      livePhaseShift = 0;
      state.phi = 45;
      state.detune = 0;
      syncSlidersAndReadout();
      syncAudioParams();
      showToast(dict().toastRedraw);
    }
  };

  $('#soundBtn').onclick = () => {
    state.soundOn = !state.soundOn;
    if (state.soundOn) ensureAudio();
    syncAudioParams();
    applyLang();
  };

  $('#infoBtn').onclick = () => { $('#notePop').hidden = !$('#notePop').hidden; };
  $('#noteCloseBtn').onclick = () => { $('#notePop').hidden = true; };

  $('#shareBtn').onclick = async () => {
    await copyShareUrl({
      inst: 'stem',
      tab: state.tab,
      n: state.n,
      m: state.m,
      rx: state.rx,
      ry: state.ry,
      phi: state.phi,
      detune: state.detune,
      damp: state.damp,
    });
    showToast(dict().toastShare);
  };
  $('#exportBtn').onclick = exportStemCardPng;

  $('#fsBtn').onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (masterGain && ac) masterGain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
    } else {
      ensureLoop();
      syncAudioParams();
    }
  });
  window.addEventListener('pagehide', () => {
    state.soundOn = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (masterGain && ac) masterGain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.03);
  });
}

init();
