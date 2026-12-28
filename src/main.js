import './styles/academy.css';
import { getSavedLang, setSavedLang, SKYWOLF_I18N } from './i18n/skywolfI18n.js';
import { initAetheriaHero } from './webgl/aetheriaHero.js';
import { initAetheriaCampus } from './webgl/aetheriaCampus.js';
import { initStudioWidgets } from './components/studioWidgets.js';
import { initCalculatorsAndSearch } from './components/calculatorsAndSearch.js';

let currentLang = getSavedLang();
const getLang = () => currentLang;
const getDict = () => SKYWOLF_I18N[currentLang] || SKYWOLF_I18N['zh-Hant'];

let heroCtrl = null;
let campusCtrl = null;
let studioCtrl = null;
let calcCtrl = null;

function renderDynamicBlocks() {
  const d = getDict();

  // 3 Flagship Tool Halls
  const toolWrap = document.getElementById('tool-cards');
  if (toolWrap) {
    toolWrap.replaceChildren();
    d.toolCards.forEach((tc) => {
      const a = document.createElement('a');
      a.href = tc.href;
      a.className = 'hall-card';
      a.innerHTML = `<span class="kicker">${tc.badge}</span><h3>${tc.title}</h3><p>${tc.desc}</p><span class="hall-cta">${tc.cta}</span>`;
      toolWrap.append(a);
    });
  }

  // Resident Ensemble stats
  const statsWrap = document.getElementById('ensemble-stats');
  if (statsWrap) {
    statsWrap.replaceChildren();
    d.ensembleStats.forEach(([num, label]) => {
      const div = document.createElement('div');
      div.className = 'stat-item';
      div.innerHTML = `<strong>${num}</strong><span>${label}</span>`;
      statsWrap.append(div);
    });
  }

  // FAQ list
  const faqWrap = document.getElementById('faq-list');
  if (faqWrap) {
    faqWrap.replaceChildren();
    d.faqs.forEach(([q, a]) => {
      const det = document.createElement('details');
      const sum = document.createElement('summary');
      sum.textContent = q;
      const p = document.createElement('p');
      p.textContent = a;
      det.append(sum, p);
      faqWrap.append(det);
    });
  }

  // Guide links
  d.guideLinks.forEach(([q, a], i) => {
    const qEl = document.querySelector(`[data-g-q="${i}"]`);
    const aEl = document.querySelector(`[data-g-a="${i}"]`);
    if (qEl) qEl.textContent = q;
    if (aEl) aEl.textContent = a;
  });

  // Mini-lesson cards
  d.lessonCards.forEach((parts, i) => {
    parts.forEach((txt, j) => {
      const el = document.querySelector(`[data-lc="${i}-${j}"]`);
      if (el) el.textContent = txt;
    });
  });
}

function applyLanguage(lang) {
  currentLang = setSavedLang(lang);
  const d = getDict();
  document.title = d.metaTitle;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof d[key] === 'string') {
      el.textContent = d[key];
    }
  });
  const langSelect = document.getElementById('langSelect');
  if (langSelect) langSelect.value = currentLang;
  const searchBtn = document.getElementById('sa-open');
  if (searchBtn) searchBtn.textContent = `⌕ ${d.navSearch}`;
  const orb = document.getElementById('orb');
  if (orb) orb.setAttribute('aria-label', d.orbLabel);
  renderDynamicBlocks();
  heroCtrl?.updateLabels();
  campusCtrl?.updateLabels();
  studioCtrl?.updateLabels();
  calcCtrl?.updateLabels();
}

function navigateLandmark(id) {
  const map = {
    dict: () => { location.href = './encyclopedia.html'; },
    repertoire: () => { location.href = './repertoire.html'; },
    intonation: () => { location.href = './intonation.html'; },
    piano: () => { studioCtrl?.setTab(0, true); document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }); },
    metro: () => { studioCtrl?.setTab(1, true); document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }); },
    ear: () => { studioCtrl?.setTab(2, true); document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }); },
    fifth: () => { studioCtrl?.setTab(3, true); document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }); },
    lab: () => document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth' }),
    course: () => document.getElementById('course')?.scrollIntoView({ behavior: 'smooth' }),
    misol: () => document.getElementById('ensemble')?.scrollIntoView({ behavior: 'smooth' }),
  };
  map[id]?.();
}

studioCtrl = initStudioWidgets({ getDict });
campusCtrl = initAetheriaCampus({
  getDict,
  onSelectLandmark: navigateLandmark,
  onToggleDayNight: (makeNight) => heroCtrl?.setNight(makeNight),
});
heroCtrl = initAetheriaHero({
  getDict,
  onNightChange: (night) => campusCtrl?.setNight(night),
});
calcCtrl = initCalculatorsAndSearch({
  getDict,
  getLang,
  onSelectTab: (i) => studioCtrl?.setTab(i, true),
});

document.getElementById('langSelect')?.addEventListener('change', (e) => {
  applyLanguage(e.target.value);
});

applyLanguage(currentLang);

// Register Service Worker for offline resilience
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
