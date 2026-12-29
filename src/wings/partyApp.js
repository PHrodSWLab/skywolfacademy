import './party.css';
import { PARTY_I18N, SPECTRUM_DECK, SPY_WORD_PAIRS } from './partyData.js';

const LANG_KEY = 'skywolf-lang';
const SUPPORTED_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ms', 'id'];
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function getSavedLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q && SUPPORTED_LANGS.includes(q)) return q;
    const s = localStorage.getItem(LANG_KEY);
    if (s && SUPPORTED_LANGS.includes(s)) return s;
  } catch {}
  return 'zh-Hant';
}

const state = {
  lang: getSavedLang(),
  tab: 'dial', // 'dial' | 'clock' | 'spy'
  soundOn: true,

  // Game I: Spectrum Astrolabe Dial
  deckCat: 'all',
  cardIndex: 0,
  dialPhase: 'ready', // 'ready' | 'peek' | 'guess' | 'reveal'
  targetAngle: 90, // degrees 18..162 (0 = left, 180 = right)
  guessAngle: 90,
  shutterOpen: 0, // animated 0..1
  teamTurn: 'A',
  scoreA: 0,
  scoreB: 0,

  // Game II: Blind Stopwatch Duel
  clockTarget: 5,
  clockPlayers: 2,
  clockPhase: 'idle', // 'idle' | 'run' | 'done'
  clockStartMs: 0,
  clockResults: [], // Array<number | null>

  // Game III: Odd-Word Pass-and-Play
  spyPlayers: 4,
  spyPhase: 'setup', // 'setup' | 'pass' | 'discuss' | 'reveal'
  spyCurrent: 0,
  spyCardOpen: false,
  spyIndex: 0,
  spyCrewWord: null,
  spyOddWord: null,
  spyTimerOn: false,
  spyTimerSec: 180,
};

const dict = () => PARTY_I18N[state.lang] || PARTY_I18N['zh-Hant'];
const loc = (obj) => (obj ? (obj[state.lang] || obj['zh-Hant'] || obj.en || '') : '');

// =========================================================================
// Lightweight Web Audio Chimes (Zero External Files)
// =========================================================================
let ac = null;
function ensureAudio() {
  if (!state.soundOn) return null;
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}

function playTone(freq, dur = 0.25, gainVal = 0.08, type = 'sine', delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(gainVal, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(now); osc.stop(now + dur + 0.04);
}

function playFanfare(pts) {
  if (pts === 4) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.72, 0.075, 'triangle', i * 0.07));
  } else if (pts === 3) {
    [440, 554.37, 659.25].forEach((f, i) => playTone(f, 0.55, 0.065, 'sine', i * 0.06));
  } else if (pts === 2) {
    [392, 493.88].forEach((f, i) => playTone(f, 0.42, 0.06, 'sine', i * 0.07));
  } else {
    playTone(293.66, 0.25, 0.05, 'triangle', 0);
    playTone(220, 0.42, 0.05, 'triangle', 0.12);
  }
}

// =========================================================================
// Toast
// =========================================================================
let toastTid = 0;
function showToast(msg) {
  const el = $('#ptToast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTid);
  toastTid = setTimeout(() => el.classList.remove('show'), 2100);
}

// =========================================================================
// GAME I: Spectrum Astrolabe Dial (Canvas + Sparks + Shutter Animation)
// =========================================================================
const dialCanvas = $('#dialCanvas');
const dCtx = dialCanvas.getContext('2d');
let dialW = 600;
let dialH = 320;
let dialCx = 300;
let dialCy = 260;
let dialR = 200;
let draggingDial = false;
let lastTickStep = -1;
const sparks = [];

function getFilteredSpectrum() {
  if (state.deckCat === 'all') return SPECTRUM_DECK;
  return SPECTRUM_DECK.filter((c) => c.cat === state.deckCat);
}

function getCurrentCard() {
  const list = getFilteredSpectrum();
  return list[state.cardIndex % list.length] || SPECTRUM_DECK[0];
}

function drawNewCard(announce = false) {
  const list = getFilteredSpectrum();
  state.cardIndex = Math.floor(Math.random() * list.length);
  state.targetAngle = 20 + Math.random() * 140;
  state.guessAngle = 90;
  state.dialPhase = 'ready';
  syncDialUi();
  if (announce) {
    playTone(587.33, 0.18, 0.045, 'triangle');
    showToast(dict().toastNewCard);
  }
}

function scoreFromDelta(degDiff) {
  if (degDiff <= 6.5) return 4;
  if (degDiff <= 15.5) return 3;
  if (degDiff <= 25.5) return 2;
  return 0;
}

function spawnBurst(angleDeg, color) {
  const rad = Math.PI + (angleDeg * Math.PI) / 180;
  const bx = dialCx + Math.cos(rad) * (dialR * 0.78);
  const by = dialCy + Math.sin(rad) * (dialR * 0.78);
  for (let i = 0; i < 24; i++) {
    const a = Math.random() * TAU;
    const sp = 50 + Math.random() * 140;
    sparks.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.7 + Math.random() * 0.5, max: 1.2, r: 1.8 + Math.random() * 2.4, color });
  }
}

function resizeDial() {
  const wrap = dialCanvas.parentElement;
  if (!wrap) return;
  const r = wrap.getBoundingClientRect();
  dialW = Math.max(260, r.width);
  dialH = Math.max(160, r.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  dialCanvas.width = Math.floor(dialW * dpr);
  dialCanvas.height = Math.floor(dialH * dpr);
  dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  dialR = Math.max(96, Math.min(dialW * 0.43, dialH * 0.78, 240));
  dialCx = dialW / 2;
  dialCy = dialH * 0.87;
}

function drawDial(dt) {
  if (state.tab !== 'dial') return;
  const goalOpen = (state.dialPhase === 'peek' || state.dialPhase === 'reveal') ? 1 : 0;
  state.shutterOpen += (goalOpen - state.shutterOpen) * Math.min(1, dt * 8);

  dCtx.clearRect(0, 0, dialW, dialH);

  // Subtle ambient backlight
  const bg = dCtx.createRadialGradient(dialCx, dialCy, dialR * 0.1, dialCx, dialCy, dialR * 1.15);
  bg.addColorStop(0, 'rgba(137, 223, 214, 0.14)');
  bg.addColorStop(0.7, 'rgba(10, 32, 46, 0.36)');
  bg.addColorStop(1, 'rgba(4, 13, 20, 0)');
  dCtx.fillStyle = bg;
  dCtx.beginPath();
  dCtx.arc(dialCx, dialCy, dialR * 1.15, Math.PI, TAU);
  dCtx.closePath();
  dCtx.fill();

  // Semicircle obsidian glass well
  dCtx.save();
  dCtx.beginPath();
  dCtx.arc(dialCx, dialCy, dialR, Math.PI, TAU);
  dCtx.closePath();
  dCtx.fillStyle = 'rgba(6, 20, 31, 0.92)';
  dCtx.fill();
  dCtx.clip();

  // Secret Target 4-tier Wedges (revealed when shutter opens!)
  const drawWedge = (halfSpanDeg, fill) => {
    const a0 = Math.PI + ((state.targetAngle - halfSpanDeg) * Math.PI) / 180;
    const a1 = Math.PI + ((state.targetAngle + halfSpanDeg) * Math.PI) / 180;
    dCtx.beginPath();
    dCtx.moveTo(dialCx, dialCy);
    dCtx.arc(dialCx, dialCy, dialR, a0, a1);
    dCtx.closePath();
    dCtx.fillStyle = fill;
    dCtx.fill();
  };
  if (state.shutterOpen > 0.02) {
    drawWedge(25.5, `rgba(137, 223, 214, ${(0.28 * state.shutterOpen).toFixed(3)})`);
    drawWedge(15.5, `rgba(226, 192, 130, ${(0.44 * state.shutterOpen).toFixed(3)})`);
    drawWedge(6.5, `rgba(247, 222, 176, ${(0.92 * state.shutterOpen).toFixed(3)})`);
  }

  // Animated Eclipse Shutter Curtain
  const cover = 1 - state.shutterOpen;
  if (cover > 0.01) {
    dCtx.fillStyle = `rgba(9, 28, 42, ${(cover * 0.96).toFixed(3)})`;
    dCtx.beginPath();
    dCtx.arc(dialCx, dialCy, dialR * (0.2 + 0.85 * cover), Math.PI, TAU);
    dCtx.closePath();
    dCtx.fill();

    // Decorative crescent star engravings on shutter
    dCtx.strokeStyle = `rgba(226, 192, 130, ${(cover * 0.22).toFixed(3)})`;
    dCtx.lineWidth = 1.2;
    [0.42, 0.64, 0.84].forEach((k) => {
      dCtx.beginPath();
      dCtx.arc(dialCx, dialCy, dialR * k, Math.PI, TAU);
      dCtx.stroke();
    });
  }
  dCtx.restore();

  // Outer engraved brass rim & degree ticks
  dCtx.strokeStyle = 'rgba(226, 192, 130, 0.72)';
  dCtx.lineWidth = 2.5;
  dCtx.beginPath();
  dCtx.arc(dialCx, dialCy, dialR, Math.PI, TAU);
  dCtx.stroke();

  dCtx.beginPath();
  dCtx.moveTo(dialCx - dialR - 8, dialCy);
  dCtx.lineTo(dialCx + dialR + 8, dialCy);
  dCtx.stroke();

  for (let d = 0; d <= 180; d += 7.5) {
    const rad = Math.PI + (d * Math.PI) / 180;
    const major = d % 45 === 0;
    const r0 = dialR - (major ? 12 : 7);
    const r1 = dialR + (major ? 6 : 2);
    dCtx.strokeStyle = major ? 'rgba(247, 222, 176, 0.78)' : 'rgba(226, 192, 130, 0.28)';
    dCtx.lineWidth = major ? 1.8 : 1;
    dCtx.beginPath();
    dCtx.moveTo(dialCx + Math.cos(rad) * r0, dialCy + Math.sin(rad) * r0);
    dCtx.lineTo(dialCx + Math.cos(rad) * r1, dialCy + Math.sin(rad) * r1);
    dCtx.stroke();
  }

  // Draggable Brass-Jade Astrolabe Needle
  const nRad = Math.PI + (state.guessAngle * Math.PI) / 180;
  const nx = dialCx + Math.cos(nRad) * (dialR - 4);
  const ny = dialCy + Math.sin(nRad) * (dialR - 4);

  dCtx.save();
  dCtx.strokeStyle = '#ef7b6c';
  dCtx.lineWidth = 4;
  dCtx.lineCap = 'round';
  dCtx.shadowColor = 'rgba(239, 123, 110, 0.5)';
  dCtx.shadowBlur = 12;
  dCtx.beginPath();
  dCtx.moveTo(dialCx, dialCy);
  dCtx.lineTo(nx, ny);
  dCtx.stroke();
  dCtx.restore();

  // Handle orb on tip of needle
  dCtx.fillStyle = '#f7deb0';
  dCtx.strokeStyle = '#06141f';
  dCtx.lineWidth = 2;
  dCtx.beginPath();
  dCtx.arc(nx, ny, 9.5, 0, TAU);
  dCtx.fill();
  dCtx.stroke();

  // Center brass pivot boss
  dCtx.fillStyle = '#e2c082';
  dCtx.strokeStyle = '#06141f';
  dCtx.lineWidth = 3;
  dCtx.beginPath();
  dCtx.arc(dialCx, dialCy, 18, 0, TAU);
  dCtx.fill();
  dCtx.stroke();
  dCtx.fillStyle = '#89dfd6';
  dCtx.beginPath();
  dCtx.arc(dialCx, dialCy, 6, 0, TAU);
  dCtx.fill();

  // Celebration sparks
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) { sparks.splice(i, 1); continue; }
    dCtx.globalAlpha = clamp(p.life / p.max, 0, 1);
    dCtx.fillStyle = p.color;
    dCtx.beginPath();
    dCtx.arc(p.x, p.y, p.r, 0, TAU);
    dCtx.fill();
  }
  dCtx.globalAlpha = 1;
}

function updateNeedleFromPointer(e) {
  const r = dialCanvas.getBoundingClientRect();
  const dx = e.clientX - r.left - dialCx;
  const dy = e.clientY - r.top - dialCy;
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (deg > 0) deg = dx < 0 ? -180 : 0;
  state.guessAngle = clamp(180 + deg, 0, 180);
  const step = Math.round(state.guessAngle / 15);
  if (step !== lastTickStep) {
    lastTickStep = step;
    playTone(540 + step * 28, 0.05, 0.018, 'triangle');
  }
}

dialCanvas.addEventListener('pointerdown', (e) => {
  if (state.tab !== 'dial' || state.dialPhase === 'reveal') return;
  draggingDial = true;
  dialCanvas.setPointerCapture?.(e.pointerId);
  updateNeedleFromPointer(e);
});
dialCanvas.addEventListener('pointermove', (e) => {
  if (!draggingDial) return;
  updateNeedleFromPointer(e);
});
const endDial = () => { draggingDial = false; };
dialCanvas.addEventListener('pointerup', endDial);
dialCanvas.addEventListener('pointercancel', endDial);

function syncDialUi() {
  const d = dict();
  const card = getCurrentCard();
  $('#poleLeft').textContent = loc(card.l);
  $('#poleRight').textContent = loc(card.r);
  $('#scoreALbl').textContent = `${d.teamA} ${state.scoreA}`;
  $('#scoreBLbl').textContent = `${d.teamB} ${state.scoreB}`;
  $('#turnBadge').textContent = state.teamTurn === 'A' ? d.teamA : d.teamB;

  const st = $('#dialStatus');
  st.classList.remove('is-win');
  const peekBtn = $('#btnPeek');
  const revBtn = $('#btnReveal');

  if (state.dialPhase === 'ready') {
    st.textContent = d.phaseReady;
    peekBtn.textContent = d.btnPeek;
    peekBtn.hidden = false;
    revBtn.hidden = true;
  } else if (state.dialPhase === 'peek') {
    st.textContent = d.phasePeek;
    peekBtn.textContent = d.btnHide;
    peekBtn.hidden = false;
    revBtn.hidden = true;
  } else if (state.dialPhase === 'guess') {
    st.textContent = d.phaseGuess;
    peekBtn.hidden = true;
    revBtn.textContent = d.btnReveal;
    revBtn.hidden = false;
  } else {
    const diff = Math.abs(state.guessAngle - state.targetAngle);
    const pts = scoreFromDelta(diff);
    st.textContent = pts === 4 ? d.bullseye : pts === 3 ? d.great : pts === 2 ? d.close : d.miss;
    st.classList.toggle('is-win', pts >= 3);
    peekBtn.hidden = true;
    revBtn.textContent = d.btnNextRound;
    revBtn.hidden = false;
  }
}

// =========================================================================
// GAME II: Blind Stopwatch Duel (1–4P Same-Device)
// =========================================================================
const CLOCK_KEYS = ['A', 'F', 'J', 'L'];
let clockTimeout = 0;

function renderClockPads() {
  const d = dict();
  const host = $('#clockPads');
  host.replaceChildren();

  let bestIdx = -1;
  let bestDelta = Infinity;
  if (state.clockPhase === 'done') {
    state.clockResults.forEach((t, i) => {
      if (typeof t === 'number') {
        const delta = Math.abs(t - state.clockTarget);
        if (delta < bestDelta) { bestDelta = delta; bestIdx = i; }
      }
    });
  }

  for (let i = 0; i < state.clockPlayers; i++) {
    const val = state.clockResults[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'clock-pad';
    if (typeof val === 'number') btn.classList.add('is-locked');
    if (i === bestIdx) btn.classList.add('is-best');

    const title = document.createElement('strong');
    title.textContent = `P${i + 1} (${CLOCK_KEYS[i]})`;
    const sub = document.createElement('span');
    if (state.clockPhase === 'done' && typeof val === 'number') {
      const diff = val - state.clockTarget;
      sub.textContent = `${val.toFixed(2)}s (${diff >= 0 ? '+' : ''}${diff.toFixed(2)}s)`;
    } else if (typeof val === 'number') {
      sub.textContent = 'LOCKED ✓';
    } else {
      sub.textContent = state.clockPhase === 'run' ? d.clockPress : `${state.clockTarget.toFixed(2)}s`;
    }
    btn.append(title, sub);
    btn.onclick = () => lockClockPlayer(i);
    host.append(btn);
  }
}

function startClock() {
  clearTimeout(clockTimeout);
  state.clockPhase = 'run';
  state.clockStartMs = performance.now();
  state.clockResults = new Array(state.clockPlayers).fill(null);
  $('#clockRing').classList.remove('is-fog');
  $('#clockSub').textContent = dict().clockFog;
  $('#btnClockStart').textContent = dict().btnResetClock;
  playTone(440, 0.2, 0.06, 'sine');
  renderClockPads();

  clockTimeout = setTimeout(() => {
    if (state.clockPhase === 'run') finishClock();
  }, (state.clockTarget + 4) * 1000);
}

function lockClockPlayer(idx) {
  if (state.clockPhase !== 'run' || state.clockResults[idx] !== null) return;
  const elapsed = (performance.now() - state.clockStartMs) / 1000;
  state.clockResults[idx] = elapsed;
  playTone(520 + idx * 90, 0.14, 0.055, 'triangle');
  renderClockPads();
  if (state.clockResults.every((v) => v !== null)) finishClock();
}

function finishClock() {
  clearTimeout(clockTimeout);
  state.clockPhase = 'done';
  $('#clockRing').classList.remove('is-fog');
  $('#clockReadout').textContent = `${state.clockTarget.toFixed(2)}s`;
  let bestIdx = -1;
  let bestDelta = Infinity;
  state.clockResults.forEach((t, i) => {
    if (typeof t === 'number' && Math.abs(t - state.clockTarget) < bestDelta) {
      bestDelta = Math.abs(t - state.clockTarget);
      bestIdx = i;
    }
  });
  $('#clockSub').textContent = bestIdx >= 0
    ? `${dict().clockBest}: P${bestIdx + 1} (±${bestDelta.toFixed(2)}s)`
    : dict().clockWait;
  playFanfare(bestDelta <= 0.15 ? 4 : bestDelta <= 0.35 ? 3 : 2);
  renderClockPads();
}

// =========================================================================
// GAME III: Odd-Word Pass-and-Play (Undercover Dealer)
// =========================================================================
let spyTimerId = 0;

function fmtTimer(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function dealSpyGame() {
  clearInterval(spyTimerId);
  state.spyTimerOn = false;
  state.spyTimerSec = 180;
  const pool = state.deckCat === 'all' ? SPY_WORD_PAIRS : SPY_WORD_PAIRS.filter((p) => p.cat === state.deckCat);
  const pair = pool[Math.floor(Math.random() * pool.length)] || SPY_WORD_PAIRS[0];
  const flip = Math.random() > 0.5;
  state.spyCrewWord = flip ? pair.a : pair.b;
  state.spyOddWord = flip ? pair.b : pair.a;
  state.spyIndex = Math.floor(Math.random() * state.spyPlayers);
  state.spyCurrent = 0;
  state.spyCardOpen = false;
  state.spyPhase = 'pass';
  playTone(523.25, 0.18, 0.05, 'triangle');
  renderSpyUi();
}

function renderSpyUi() {
  const d = dict();
  const card = $('#spyCard');
  const grid = $('#spyRevealGrid');
  const nextBtn = $('#spyNextBtn');
  const timerBtn = $('#spyTimerBtn');
  const timerLbl = $('#spyTimerLbl');
  const revealBtn = $('#spyRevealBtn');

  grid.hidden = state.spyPhase !== 'reveal';
  timerBtn.hidden = state.spyPhase !== 'discuss';
  timerLbl.hidden = state.spyPhase !== 'discuss';
  revealBtn.hidden = state.spyPhase !== 'discuss';
  nextBtn.hidden = !(state.spyPhase === 'pass' && state.spyCardOpen);
  card.hidden = state.spyPhase === 'reveal';
  card.classList.toggle('is-open', state.spyCardOpen);

  if (state.spyPhase === 'setup') {
    $('#spyCardKicker').textContent = `${state.spyPlayers} ${d.spyCount}`;
    $('#spyCardMain').textContent = d.btnDealSpy;
    $('#spyCardHint').textContent = d.titleSpy;
  } else if (state.spyPhase === 'pass') {
    const pNum = state.spyCurrent + 1;
    if (!state.spyCardOpen) {
      $('#spyCardKicker').textContent = `${d.spyPassTitle} ${d.spyPlayerLbl} ${pNum}`;
      $('#spyCardMain').textContent = `${d.spyPlayerLbl} ${pNum}`;
      $('#spyCardHint').textContent = d.spyHoldHint;
    } else {
      const isSpy = state.spyCurrent === state.spyIndex;
      $('#spyCardKicker').textContent = `${d.spyPlayerLbl} ${pNum}`;
      $('#spyCardMain').textContent = loc(isSpy ? state.spyOddWord : state.spyCrewWord);
      $('#spyCardHint').textContent = d.spyNextPlayer;
    }
    nextBtn.textContent = d.spyNextPlayer;
  } else if (state.spyPhase === 'discuss') {
    $('#spyCardKicker').textContent = d.spyAllSeen;
    $('#spyCardMain').textContent = d.spyDiscussTitle;
    $('#spyCardHint').textContent = '';
    timerLbl.textContent = fmtTimer(state.spyTimerSec);
    timerBtn.textContent = state.spyTimerOn ? d.spyTimerStop : d.spyTimerStart;
    revealBtn.textContent = d.spyRevealBtn;
  } else {
    grid.replaceChildren();
    for (let i = 0; i < state.spyPlayers; i++) {
      const isSpy = i === state.spyIndex;
      const pill = document.createElement('div');
      pill.className = `spy-pill${isSpy ? ' is-spy' : ''}`;
      const nm = document.createElement('strong');
      nm.textContent = `${d.spyPlayerLbl} ${i + 1}`;
      const role = document.createElement('div');
      role.textContent = isSpy
        ? `${d.spyRoleSpy} · ${loc(state.spyOddWord)}`
        : `${d.spyRoleCrew} · ${loc(state.spyCrewWord)}`;
      pill.append(nm, role);
      grid.append(pill);
    }
  }
}

// =========================================================================
// Main RAF Loop (Drives Dial Shutter + Sparks + Clock Fog)
// =========================================================================
let rafId = 0;
let lastT = performance.now();

function tick(now) {
  if (document.hidden) { rafId = 0; return; }
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
  lastT = now;

  if (state.tab === 'dial') {
    drawDial(dt);
  } else if (state.tab === 'clock' && state.clockPhase === 'run') {
    const elapsed = (now - state.clockStartMs) / 1000;
    if (elapsed < 1.5) {
      $('#clockReadout').textContent = `${elapsed.toFixed(2)}s`;
    } else {
      $('#clockRing').classList.add('is-fog');
      $('#clockReadout').textContent = '??.??';
    }
  }
  rafId = requestAnimationFrame(tick);
}

function ensureLoop() {
  if (!document.hidden && !rafId) {
    lastT = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}

// =========================================================================
// Language & Tab Sync
// =========================================================================
function applyLang() {
  const d = dict();
  document.documentElement.lang = state.lang;
  document.title = d.pageTitle;
  $('#langSelect').value = state.lang;

  $$('[data-t]').forEach((el) => {
    const k = el.dataset.t;
    if (d[k]) el.textContent = d[k];
  });

  $('#soundBtn').textContent = state.soundOn ? d.soundOn : d.soundOff;
  $('#soundBtn').classList.toggle('is-active', state.soundOn);

  const kicker = state.tab === 'dial' ? d.kickerDial : state.tab === 'clock' ? d.kickerClock : d.kickerSpy;
  const title = state.tab === 'dial' ? d.titleDial : state.tab === 'clock' ? d.titleClock : d.titleSpy;
  $('#ptKicker').textContent = kicker;
  $('#ptTitle').textContent = title;

  $$('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
  $('#dialPanel').hidden = state.tab !== 'dial';
  $('#clockPanel').hidden = state.tab !== 'clock';
  $('#spyPanel').hidden = state.tab !== 'spy';
  $('#dialDeckBar').hidden = state.tab !== 'dial';
  $('#clockDeckBar').hidden = state.tab !== 'clock';
  $('#spyDeckBar').hidden = state.tab !== 'spy';

  $('#btnClockStart').textContent = state.clockPhase === 'idle' ? d.btnStartClock : d.btnResetClock;
  if (state.clockPhase === 'idle') $('#clockSub').textContent = d.clockWait;

  syncDialUi();
  renderClockPads();
  renderSpyUi();
}

function init() {
  // Start with a fresh non-center target
  state.targetAngle = 22 + Math.random() * 136;
  applyLang();
  resizeDial();
  ensureLoop();

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeDial).observe(dialCanvas.parentElement);
  }
  window.addEventListener('resize', resizeDial);

  $('#langSelect').onchange = (e) => {
    state.lang = e.target.value;
    try { localStorage.setItem(LANG_KEY, state.lang); } catch {}
    applyLang();
  };

  $$('[data-tab]').forEach((b) => {
    b.onclick = () => {
      state.tab = b.dataset.tab;
      applyLang();
      if (state.tab === 'dial') setTimeout(resizeDial, 10);
    };
  });

  $('#soundBtn').onclick = () => {
    state.soundOn = !state.soundOn;
    if (state.soundOn) playTone(659.25, 0.14, 0.045, 'triangle');
    applyLang();
  };
  $('#fsBtn').onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  // Game I events
  $('#deckSel').onchange = (e) => {
    state.deckCat = e.target.value;
    if (state.tab === 'dial') drawNewCard(true);
  };
  $('#btnNewCard').onclick = () => drawNewCard(true);
  $('#btnPeek').onclick = () => {
    if (state.dialPhase === 'ready') {
      state.dialPhase = 'peek';
      playTone(440, 0.18, 0.045, 'sine');
    } else if (state.dialPhase === 'peek') {
      state.dialPhase = 'guess';
      playTone(349.23, 0.16, 0.04, 'sine');
    }
    syncDialUi();
  };
  $('#btnReveal').onclick = () => {
    if (state.dialPhase === 'guess') {
      state.dialPhase = 'reveal';
      const pts = scoreFromDelta(Math.abs(state.guessAngle - state.targetAngle));
      if (state.teamTurn === 'A') state.scoreA += pts;
      else state.scoreB += pts;
      playFanfare(pts);
      spawnBurst(state.targetAngle, pts >= 3 ? '#f7deb0' : '#89dfd6');
      syncDialUi();
    } else if (state.dialPhase === 'reveal') {
      state.teamTurn = state.teamTurn === 'A' ? 'B' : 'A';
      drawNewCard(false);
    }
  };
  $('#btnResetScore').onclick = () => {
    state.scoreA = 0;
    state.scoreB = 0;
    syncDialUi();
    showToast(dict().toastReset);
  };

  // Game II events
  $('#clockTargetSel').onchange = (e) => {
    state.clockTarget = Number(e.target.value);
    state.clockPhase = 'idle';
    $('#clockReadout').textContent = `${state.clockTarget.toFixed(2)}s`;
    applyLang();
  };
  $('#clockPlayersSel').onchange = (e) => {
    state.clockPlayers = Number(e.target.value);
    state.clockPhase = 'idle';
    state.clockResults = new Array(state.clockPlayers).fill(null);
    renderClockPads();
  };
  $('#btnClockStart').onclick = startClock;

  // Game III events
  $('#spyPlayersSel').onchange = (e) => {
    state.spyPlayers = Number(e.target.value);
    state.spyPhase = 'setup';
    renderSpyUi();
  };
  $('#btnDealSpy').onclick = dealSpyGame;
  $('#spyCard').onclick = () => {
    if (state.spyPhase === 'setup') { dealSpyGame(); return; }
    if (state.spyPhase === 'pass' && !state.spyCardOpen) {
      state.spyCardOpen = true;
      playTone(587.33, 0.14, 0.045, 'triangle');
      renderSpyUi();
    }
  };
  $('#spyNextBtn').onclick = () => {
    state.spyCardOpen = false;
    state.spyCurrent++;
    if (state.spyCurrent >= state.spyPlayers) {
      state.spyPhase = 'discuss';
      playFanfare(3);
    } else {
      playTone(440, 0.12, 0.038, 'sine');
    }
    renderSpyUi();
  };
  $('#spyTimerBtn').onclick = () => {
    if (state.spyTimerOn) {
      clearInterval(spyTimerId);
      state.spyTimerOn = false;
    } else {
      state.spyTimerOn = true;
      spyTimerId = setInterval(() => {
        state.spyTimerSec = Math.max(0, state.spyTimerSec - 1);
        $('#spyTimerLbl').textContent = fmtTimer(state.spyTimerSec);
        if (state.spyTimerSec === 0) {
          clearInterval(spyTimerId);
          state.spyTimerOn = false;
          playFanfare(0);
          renderSpyUi();
        }
      }, 1000);
    }
    renderSpyUi();
  };
  $('#spyRevealBtn').onclick = () => {
    clearInterval(spyTimerId);
    state.spyTimerOn = false;
    state.spyPhase = 'reveal';
    playFanfare(4);
    renderSpyUi();
  };

  // Keyboard shortcuts for Blind Stopwatch Duel (A/F/J/L)
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches('input, select, textarea')) return;
    if (state.tab === 'clock' && state.clockPhase === 'run') {
      const idx = CLOCK_KEYS.indexOf(e.key.toUpperCase());
      if (idx >= 0 && idx < state.clockPlayers) {
        e.preventDefault();
        lockClockPlayer(idx);
      }
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      ensureLoop();
    }
  });
  window.addEventListener('pagehide', () => {
    clearInterval(spyTimerId);
    clearTimeout(clockTimeout);
    cancelAnimationFrame(rafId);
    rafId = 0;
  });
}

init();
