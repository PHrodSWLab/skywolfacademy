import './economy.css';
import { ECON_I18N, TX_AMOUNTS } from './economyData.js';
import { decodeShareHash, copyShareUrl } from '../instruments/studioShare.js';

const LANG_KEY = 'skywolf-lang';
const SUPPORTED_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ms', 'id'];
const CURRENCIES = { RM: 'RM ', 'NT$': 'NT$', USD: '$' };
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

const hashCfg = decodeShareHash();
const state = {
  lang: getSavedLang(),
  tab: 'ledger', // 'ledger' | 'market' | 'runway'
  soundOn: true,
  currency: 'RM',

  // Lab I: Double-entry ledger
  cash: 1500,
  ar: 0,
  gear: 0,
  unearned: 0,
  loan: 0,
  equity: 1500,
  lastTxId: null,

  // Lab II: Supply & Demand
  price: 55,
  dShift: 0,
  sShift: 0,

  // Lab III: Break-even & Runway
  fixedCost: 2400,
  unitPrice: 400,
  varCost: 120,
  reserve: 12000,
};

if (hashCfg && hashCfg.inst === 'economy') {
  if (['ledger', 'market', 'runway'].includes(hashCfg.tab)) state.tab = hashCfg.tab;
  if (Object.hasOwn(CURRENCIES, hashCfg.currency)) state.currency = hashCfg.currency;
  if (typeof hashCfg.price === 'number') state.price = clamp(hashCfg.price, 10, 100);
  if (typeof hashCfg.dShift === 'number') state.dShift = clamp(hashCfg.dShift, -25, 25);
  if (typeof hashCfg.sShift === 'number') state.sShift = clamp(hashCfg.sShift, -25, 25);
  if (typeof hashCfg.fixedCost === 'number') state.fixedCost = clamp(hashCfg.fixedCost, 500, 10000);
  if (typeof hashCfg.unitPrice === 'number') state.unitPrice = clamp(hashCfg.unitPrice, 50, 1500);
  if (typeof hashCfg.varCost === 'number') state.varCost = clamp(hashCfg.varCost, 0, 800);
  if (typeof hashCfg.reserve === 'number') state.reserve = clamp(hashCfg.reserve, 0, 50000);
}

const dict = () => ECON_I18N[state.lang] || ECON_I18N['zh-Hant'];
const money = (v) => {
  const sym = CURRENCIES[state.currency] || 'RM ';
  const abs = Math.abs(Math.round(v)).toLocaleString('en-US');
  return `${v < 0 ? '-' : ''}${sym}${abs}`;
};

// Lightweight Brass Chimes
let ac = null;
function chime(freq = 523.25, dur = 0.28, vol = 0.05) {
  if (!state.soundOn) return;
  try {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.03);
  } catch {}
}

let toastTid = 0;
function showToast(msg) {
  const el = $('#ecToast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTid);
  toastTid = setTimeout(() => el.classList.remove('show'), 2200);
}

// =========================================================================
// LAB I: Double-Entry Brass Scale
// =========================================================================
let tiltTid = 0;
function animateBeamBounce(deg = 6) {
  const beam = $('#scaleBeam');
  if (!beam) return;
  beam.style.transform = `rotate(${deg}deg)`;
  clearTimeout(tiltTid);
  tiltTid = setTimeout(() => {
    beam.style.transform = 'rotate(0deg)';
    chime(659.25, 0.35, 0.045);
  }, 240);
}

function postTx(id) {
  const delta = TX_AMOUNTS[id];
  if (!delta) return;
  const d = dict();
  if (id === 'deliver' && state.unearned < 1200) {
    showToast(d.tx[0].label + ' → ' + d.tx[1].label);
    chime(293.66, 0.2, 0.04);
    return;
  }
  if (id === 'collect' && state.ar < 900) {
    showToast(d.tx[2].label + ' → ' + d.tx[3].label);
    chime(293.66, 0.2, 0.04);
    return;
  }
  state.cash += delta.cash;
  state.ar += delta.ar;
  state.gear += delta.gear;
  state.unearned += delta.unearned;
  state.loan += delta.loan;
  state.equity += delta.equity;
  state.lastTxId = id;
  chime(delta.cash >= 0 ? 523.25 : 392, 0.22, 0.05);
  animateBeamBounce(delta.cash < 0 ? -7 : 7);
  renderLedger();
}

function resetLedger() {
  state.cash = 1500;
  state.ar = 0;
  state.gear = 0;
  state.unearned = 0;
  state.loan = 0;
  state.equity = 1500;
  state.lastTxId = null;
  animateBeamBounce(4);
  renderLedger();
  showToast(dict().toastReset);
}

function renderLedger() {
  const d = dict();
  const totalAssets = state.cash + state.ar + state.gear;
  const totalLiab = state.unearned + state.loan;
  const totalRight = totalLiab + state.equity;

  $('#svgAssetsVal').textContent = money(totalAssets);
  $('#svgRightVal').textContent = money(totalRight);
  $('#totAssets').textContent = money(totalAssets);
  $('#totLiab').textContent = money(totalLiab);
  $('#totEquity').textContent = money(state.equity);

  $('#valCash').textContent = money(state.cash);
  $('#valAr').textContent = money(state.ar);
  $('#valGear').textContent = money(state.gear);
  $('#valUnearned').textContent = money(state.unearned);
  $('#valLoan').textContent = money(state.loan);
  $('#valNetProfit').textContent = money(state.equity - 1500);

  const j = $('#ledgerJournal');
  if (!state.lastTxId) {
    j.innerHTML = `<span>${d.journalEmpty}</span><span class="ledger-badge">${d.balanceOk}</span>`;
  } else {
    const meta = d.tx.find((t) => t.id === state.lastTxId);
    j.innerHTML = `<span><b>${meta.dr}</b>　|　<b>${meta.cr}</b> — ${meta.note}</span><span class="ledger-badge">${d.balanceOk}</span>`;
  }
}

// =========================================================================
// LAB II: Supply, Demand & Surplus Canvas
// =========================================================================
const marketCanvas = $('#marketCanvas');
const mCtx = marketCanvas.getContext('2d');

function drawMarketChart() {
  if (state.tab !== 'market') return;
  const wrap = marketCanvas.parentElement;
  const r = wrap.getBoundingClientRect();
  const w = Math.max(260, r.width);
  const h = Math.max(180, r.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  marketCanvas.width = Math.floor(w * dpr);
  marketCanvas.height = Math.floor(h * dpr);
  mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pad = { l: 48, r: 24, t: 24, b: 36 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;
  const toX = (q) => pad.l + (q / 100) * pw;
  const toY = (p) => pad.t + ((120 - p) / 120) * ph;

  mCtx.clearRect(0, 0, w, h);

  // Subtle grid
  mCtx.strokeStyle = 'rgba(226, 192, 130, 0.08)';
  mCtx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const gy = pad.t + (ph * i) / 5;
    mCtx.beginPath(); mCtx.moveTo(pad.l, gy); mCtx.lineTo(w - pad.r, gy); mCtx.stroke();
    const gx = pad.l + (pw * i) / 5;
    mCtx.beginPath(); mCtx.moveTo(gx, pad.t); mCtx.lineTo(gx, h - pad.b); mCtx.stroke();
  }

  // Curves: P_d(q) = 100 + dShift - q ; P_s(q) = 10 + sShift + q
  const dInt = 100 + state.dShift;
  const sInt = 10 + state.sShift;
  const qStar = clamp((dInt - sInt) / 2, 0, 100);
  const pStar = clamp(sInt + qStar, 0, 120);

  const P = state.price;
  const qD = clamp(dInt - P, 0, 100);
  const qS = clamp(P - sInt, 0, 100);
  const qT = Math.min(qD, qS);

  const pAtDemandQt = clamp(dInt - qT, 0, 120);
  const pAtSupplyQt = clamp(sInt + qT, 0, 120);

  // Shaded Consumer Surplus (jade)
  if (qT > 0) {
    mCtx.fillStyle = 'rgba(137, 223, 214, 0.18)';
    mCtx.beginPath();
    mCtx.moveTo(toX(0), toY(P));
    mCtx.lineTo(toX(0), toY(clamp(dInt, 0, 120)));
    mCtx.lineTo(toX(qT), toY(pAtDemandQt));
    mCtx.lineTo(toX(qT), toY(P));
    mCtx.closePath();
    mCtx.fill();

    // Shaded Producer Surplus (gold)
    mCtx.fillStyle = 'rgba(226, 192, 130, 0.18)';
    mCtx.beginPath();
    mCtx.moveTo(toX(0), toY(P));
    mCtx.lineTo(toX(0), toY(clamp(sInt, 0, 120)));
    mCtx.lineTo(toX(qT), toY(pAtSupplyQt));
    mCtx.lineTo(toX(qT), toY(P));
    mCtx.closePath();
    mCtx.fill();
  }

  // Deadweight Loss triangle (coral)
  if (qT < qStar - 0.5) {
    mCtx.fillStyle = 'rgba(239, 138, 115, 0.34)';
    mCtx.beginPath();
    mCtx.moveTo(toX(qT), toY(pAtDemandQt));
    mCtx.lineTo(toX(qT), toY(pAtSupplyQt));
    mCtx.lineTo(toX(qStar), toY(pStar));
    mCtx.closePath();
    mCtx.fill();
  }

  // Axes
  mCtx.strokeStyle = 'rgba(226, 192, 130, 0.45)';
  mCtx.lineWidth = 1.5;
  mCtx.beginPath();
  mCtx.moveTo(pad.l, pad.t);
  mCtx.lineTo(pad.l, h - pad.b);
  mCtx.lineTo(w - pad.r, h - pad.b);
  mCtx.stroke();

  // Demand curve D (jade)
  mCtx.strokeStyle = '#89dfd6';
  mCtx.lineWidth = 2.6;
  mCtx.beginPath();
  mCtx.moveTo(toX(0), toY(clamp(dInt, 0, 120)));
  mCtx.lineTo(toX(clamp(dInt, 0, 100)), toY(clamp(dInt - 100, 0, 120)));
  mCtx.stroke();

  // Supply curve S (gold)
  mCtx.strokeStyle = '#f7deb0';
  mCtx.lineWidth = 2.6;
  mCtx.beginPath();
  mCtx.moveTo(toX(0), toY(clamp(sInt, 0, 120)));
  mCtx.lineTo(toX(clamp(120 - sInt, 0, 100)), toY(clamp(sInt + 100, 0, 120)));
  mCtx.stroke();

  // Price line
  mCtx.setLineDash([6, 5]);
  mCtx.strokeStyle = '#ef8a73';
  mCtx.lineWidth = 1.8;
  mCtx.beginPath();
  mCtx.moveTo(pad.l, toY(P));
  mCtx.lineTo(w - pad.r, toY(P));
  mCtx.stroke();
  mCtx.setLineDash([]);

  // Equilibrium point
  mCtx.fillStyle = '#f7deb0';
  mCtx.beginPath();
  mCtx.arc(toX(qStar), toY(pStar), 5.5, 0, TAU_ONE);
  mCtx.fill();

  // Labels
  mCtx.fillStyle = '#9eb7bf';
  mCtx.font = '600 11px "JetBrains Mono", monospace';
  mCtx.fillText('P', pad.l - 18, pad.t + 10);
  mCtx.fillText('Q', w - pad.r - 8, h - pad.b + 20);
  mCtx.fillStyle = '#ef8a73';
  mCtx.fillText(`P=${P}`, 6, toY(P) + 4);
  mCtx.fillStyle = '#89dfd6';
  mCtx.fillText('D', toX(Math.min(92, Math.max(8, dInt - 20))), toY(Math.max(12, Math.min(108, 22))) - 6);
  mCtx.fillStyle = '#f7deb0';
  mCtx.fillText('S', toX(Math.min(92, Math.max(12, 92 - sInt * 0.5))), toY(Math.min(108, sInt + 78)) - 6);

  // Surplus / Shortage telemetry
  const cs = Math.round(0.5 * qT * Math.max(0, dInt - P));
  const ps = Math.round(0.5 * qT * Math.max(0, P - sInt));
  const dwl = Math.round(0.5 * Math.max(0, qStar - qT) * Math.max(0, pAtDemandQt - pAtSupplyQt));
  const d = dict();
  const stateTxt = Math.abs(P - pStar) <= 2.5 ? d.stateEq : (P < pStar ? d.stateShort : d.stateSurp);
  $('#mktStateVal').textContent = stateTxt;
  $('#mktStateVal').className = Math.abs(P - pStar) <= 2.5 ? 'jade' : 'coral';
  $('#mktCsVal').textContent = String(cs);
  $('#mktPsVal').textContent = String(ps);
  $('#mktDwlVal').textContent = String(dwl);
}
const TAU_ONE = Math.PI * 2;

// =========================================================================
// LAB III: Break-Even & Runway Chart
// =========================================================================
const runwayCanvas = $('#runwayCanvas');
const rCtx = runwayCanvas.getContext('2d');

function drawRunwayChart() {
  if (state.tab !== 'runway') return;
  const wrap = runwayCanvas.parentElement;
  const r = wrap.getBoundingClientRect();
  const w = Math.max(260, r.width);
  const h = Math.max(180, r.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  runwayCanvas.width = Math.floor(w * dpr);
  runwayCanvas.height = Math.floor(h * dpr);
  rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const d = dict();
  const pad = { l: 58, r: 24, t: 24, b: 36 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const margin = state.unitPrice - state.varCost;
  const bep = margin > 0 ? Math.ceil(state.fixedCost / margin) : null;
  const maxQ = bep ? Math.max(12, Math.ceil(bep * 2)) : 20;
  const maxY = Math.max(state.fixedCost * 2.2, maxQ * state.unitPrice * 1.05, 1000);

  const toX = (q) => pad.l + (q / maxQ) * pw;
  const toY = (v) => pad.t + ((maxY - v) / maxY) * ph;

  rCtx.clearRect(0, 0, w, h);

  // Grid
  rCtx.strokeStyle = 'rgba(226, 192, 130, 0.08)';
  rCtx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gy = pad.t + (ph * i) / 4;
    rCtx.beginPath(); rCtx.moveTo(pad.l, gy); rCtx.lineTo(w - pad.r, gy); rCtx.stroke();
  }

  // Shaded Profit & Loss zones if BEP exists
  if (bep !== null && bep <= maxQ) {
    const bx = toX(bep);
    const by = toY(bep * state.unitPrice);
    // Loss zone (coral)
    rCtx.fillStyle = 'rgba(239, 138, 115, 0.16)';
    rCtx.beginPath();
    rCtx.moveTo(toX(0), toY(0));
    rCtx.lineTo(toX(0), toY(state.fixedCost));
    rCtx.lineTo(bx, by);
    rCtx.closePath();
    rCtx.fill();
    // Profit zone (jade)
    rCtx.fillStyle = 'rgba(137, 223, 214, 0.16)';
    rCtx.beginPath();
    rCtx.moveTo(bx, by);
    rCtx.lineTo(toX(maxQ), toY(maxQ * state.unitPrice));
    rCtx.lineTo(toX(maxQ), toY(state.fixedCost + maxQ * state.varCost));
    rCtx.closePath();
    rCtx.fill();
  }

  // Axes
  rCtx.strokeStyle = 'rgba(226, 192, 130, 0.45)';
  rCtx.lineWidth = 1.5;
  rCtx.beginPath();
  rCtx.moveTo(pad.l, pad.t);
  rCtx.lineTo(pad.l, h - pad.b);
  rCtx.lineTo(w - pad.r, h - pad.b);
  rCtx.stroke();

  // Total Cost TC (gold)
  rCtx.strokeStyle = '#f7deb0';
  rCtx.lineWidth = 2.6;
  rCtx.beginPath();
  rCtx.moveTo(toX(0), toY(state.fixedCost));
  rCtx.lineTo(toX(maxQ), toY(state.fixedCost + maxQ * state.varCost));
  rCtx.stroke();

  // Total Revenue TR (jade)
  rCtx.strokeStyle = '#89dfd6';
  rCtx.lineWidth = 2.6;
  rCtx.beginPath();
  rCtx.moveTo(toX(0), toY(0));
  rCtx.lineTo(toX(maxQ), toY(maxQ * state.unitPrice));
  rCtx.stroke();

  // Break-even node
  if (bep !== null && bep <= maxQ) {
    const exactBep = state.fixedCost / margin;
    const bx = toX(exactBep);
    const by = toY(exactBep * state.unitPrice);
    rCtx.fillStyle = '#fff5dc';
    rCtx.strokeStyle = '#89dfd6';
    rCtx.lineWidth = 2.4;
    rCtx.beginPath();
    rCtx.arc(bx, by, 6, 0, TAU_ONE);
    rCtx.fill();
    rCtx.stroke();
    const lbl = `BEP ${bep}`;
    rCtx.font = '700 11px "JetBrains Mono", monospace';
    const tw = rCtx.measureText(lbl).width + 12;
    rCtx.fillStyle = 'rgba(4, 13, 20, 0.88)';
    rCtx.strokeStyle = 'rgba(137, 223, 214, 0.45)';
    rCtx.lineWidth = 1;
    rCtx.fillRect(bx - tw / 2, by - 32, tw, 20);
    rCtx.strokeRect(bx - tw / 2, by - 32, tw, 20);
    rCtx.fillStyle = '#f7deb0';
    rCtx.fillText(lbl, bx - tw / 2 + 6, by - 18);
  }

  rCtx.fillStyle = '#89dfd6';
  rCtx.font = '600 11px "JetBrains Mono", monospace';
  rCtx.fillText(d.revLine, pad.l + 10, pad.t + 16);
  rCtx.fillStyle = '#f7deb0';
  rCtx.fillText(d.costLine, pad.l + 10, pad.t + 32);

  // Metrics
  const bepEl = $('#runBepVal');
  bepEl.textContent = bep !== null ? `${bep} ${d.unitsUnit}` : '∞';
  bepEl.className = bep !== null ? 'jade' : 'coral';
  $('#runMarginVal').textContent = money(margin);
  $('#runMarginVal').className = margin > 0 ? '' : 'coral';
  $('#runMonthsVal').textContent = state.fixedCost > 0
    ? `${(state.reserve / state.fixedCost).toFixed(1)} ${d.monthsUnit}`
    : '∞';
}

// =========================================================================
// Sync UI & 5 Languages
// =========================================================================
function renderTxButtons() {
  const host = $('#txButtons');
  host.replaceChildren();
  dict().tx.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'e-btn';
    b.textContent = t.label;
    b.onclick = () => postTx(t.id);
    host.append(b);
  });
  const rst = document.createElement('button');
  rst.type = 'button';
  rst.className = 'e-btn is-gold';
  rst.textContent = dict().btnResetLedger;
  rst.onclick = resetLedger;
  host.append(rst);
}

function syncSliders() {
  $('#priceRange').value = String(state.price);
  $('#priceVal').textContent = String(state.price);
  $('#dShiftRange').value = String(state.dShift);
  $('#dShiftVal').textContent = `${state.dShift > 0 ? '+' : ''}${state.dShift}`;
  $('#sShiftRange').value = String(state.sShift);
  $('#sShiftVal').textContent = `${state.sShift > 0 ? '+' : ''}${state.sShift}`;

  $('#fixedRange').value = String(state.fixedCost);
  $('#fixedVal').textContent = money(state.fixedCost);
  $('#unitPriceRange').value = String(state.unitPrice);
  $('#unitPriceVal').textContent = money(state.unitPrice);
  $('#varCostRange').value = String(state.varCost);
  $('#varCostVal').textContent = money(state.varCost);
  $('#reserveRange').value = String(state.reserve);
  $('#reserveVal').textContent = money(state.reserve);
}

function applyLang() {
  const d = dict();
  document.documentElement.lang = state.lang;
  document.title = d.pageTitle;
  $('#langSelect').value = state.lang;
  $('#currencySel').value = state.currency;

  $$('[data-t]').forEach((el) => {
    const k = el.dataset.t;
    if (d[k]) el.textContent = d[k];
  });

  $('#soundBtn').textContent = state.soundOn ? d.soundOn : d.soundOff;
  $('#soundBtn').classList.toggle('is-active', state.soundOn);

  const kicker = state.tab === 'ledger' ? d.kickerLedger : state.tab === 'market' ? d.kickerMarket : d.kickerRunway;
  const title = state.tab === 'ledger' ? d.titleLedger : state.tab === 'market' ? d.titleMarket : d.titleRunway;
  $('#ecKicker').textContent = kicker;
  $('#ecTitle').textContent = title;

  $$('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
  $('#ledgerPanel').hidden = state.tab !== 'ledger';
  $('#marketPanel').hidden = state.tab !== 'market';
  $('#runwayPanel').hidden = state.tab !== 'runway';
  $('#ledgerDeck').hidden = state.tab !== 'ledger';
  $('#marketDeck').hidden = state.tab !== 'market';
  $('#runwayDeck').hidden = state.tab !== 'runway';

  renderTxButtons();
  syncSliders();
  renderLedger();
  drawMarketChart();
  drawRunwayChart();
}

function init() {
  applyLang();

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      drawMarketChart();
      drawRunwayChart();
    });
    ro.observe($('.ec-stage'));
  }
  window.addEventListener('resize', () => {
    drawMarketChart();
    drawRunwayChart();
  });

  $('#langSelect').onchange = (e) => {
    state.lang = e.target.value;
    try { localStorage.setItem(LANG_KEY, state.lang); } catch {}
    applyLang();
  };
  $('#currencySel').onchange = (e) => {
    state.currency = e.target.value;
    syncSliders();
    renderLedger();
    drawRunwayChart();
  };

  $$('[data-tab]').forEach((b) => {
    b.onclick = () => {
      state.tab = b.dataset.tab;
      applyLang();
      setTimeout(() => { drawMarketChart(); drawRunwayChart(); }, 10);
    };
  });

  $('#soundBtn').onclick = () => {
    state.soundOn = !state.soundOn;
    if (state.soundOn) chime(587.33, 0.16, 0.04);
    applyLang();
  };
  $('#shareBtn').onclick = async () => {
    await copyShareUrl({
      inst: 'economy',
      tab: state.tab,
      currency: state.currency,
      price: state.price,
      dShift: state.dShift,
      sShift: state.sShift,
      fixedCost: state.fixedCost,
      unitPrice: state.unitPrice,
      varCost: state.varCost,
      reserve: state.reserve,
    });
    showToast(dict().toastShare);
  };
  $('#fsBtn').onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  // Market sliders & presets
  $('#priceRange').oninput = (e) => { state.price = Number(e.target.value); syncSliders(); drawMarketChart(); };
  $('#dShiftRange').oninput = (e) => { state.dShift = Number(e.target.value); syncSliders(); drawMarketChart(); };
  $('#sShiftRange').oninput = (e) => { state.sShift = Number(e.target.value); syncSliders(); drawMarketChart(); };
  $('#btnMktEq').onclick = () => { state.dShift = 0; state.sShift = 0; state.price = 55; syncSliders(); drawMarketChart(); chime(523.25, 0.18, 0.04); };
  $('#btnMktShort').onclick = () => { state.dShift = 10; state.sShift = 0; state.price = 38; syncSliders(); drawMarketChart(); chime(392, 0.18, 0.04); };
  $('#btnMktSurp').onclick = () => { state.dShift = 0; state.sShift = -5; state.price = 78; syncSliders(); drawMarketChart(); chime(440, 0.18, 0.04); };

  // Runway sliders
  $('#fixedRange').oninput = (e) => { state.fixedCost = Number(e.target.value); syncSliders(); drawRunwayChart(); };
  $('#unitPriceRange').oninput = (e) => { state.unitPrice = Number(e.target.value); syncSliders(); drawRunwayChart(); };
  $('#varCostRange').oninput = (e) => { state.varCost = Number(e.target.value); syncSliders(); drawRunwayChart(); };
  $('#reserveRange').oninput = (e) => { state.reserve = Number(e.target.value); syncSliders(); drawRunwayChart(); };
}

init();
