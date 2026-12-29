import './styles/academy.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getSavedLang, setSavedLang, SKYWOLF_I18N } from './i18n/skywolfI18n.js';
import { createSkyClock } from './utils/skyClock.js';
import { initAetheriaHero } from './webgl/aetheriaHero.js';
import { initAetheriaCampus } from './webgl/aetheriaCampus.js';
import { initStudioWidgets } from './components/studioWidgets.js';
import { initCalculatorsAndSearch } from './components/calculatorsAndSearch.js';

gsap.registerPlugin(ScrollTrigger);

let currentLang = getSavedLang();
const getLang = () => currentLang;
const getDict = () => SKYWOLF_I18N[currentLang] || SKYWOLF_I18N['zh-Hant'];
const skyClock = createSkyClock();

let heroCtrl = null;
let campusCtrl = null;
let studioCtrl = null;
let calcCtrl = null;

function smoothNavigatePage(href) {
  const veil = document.getElementById('pageVeil');
  if (!veil || document.body.classList.contains('low')) {
    location.href = href;
    return;
  }
  veil.classList.add('is-leaving');
  window.setTimeout(() => { location.href = href; }, 210);
}

window.addEventListener('pageshow', () => {
  document.getElementById('pageVeil')?.classList.remove('is-leaving');
});

function bindSmoothPageLinks() {
  document.querySelectorAll('a[data-page-link]').forEach((a) => {
    if (a.dataset.bound) return;
    a.dataset.bound = '1';
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      smoothNavigatePage(a.getAttribute('href'));
    });
  });
}

function renderDynamicBlocks() {
  const d = getDict();

  // Act I: 3 Visitor Path Cards
  const vpWrap = document.getElementById('visitor-paths');
  if (vpWrap) {
    vpWrap.replaceChildren();
    d.visitorPaths.forEach((vp) => {
      const a = document.createElement('a');
      a.href = vp.target;
      a.className = 'path-card';
      a.innerHTML = `<span class="kicker">${vp.num}</span><strong>${vp.title}</strong><span class="path-desc">${vp.desc}</span><span class="path-cta">${vp.cta}</span>`;
      vpWrap.append(a);
    });
  }

  // Act IV (Theory Games): Featured Game Cards
  const gameWrap = document.getElementById('game-cards');
  if (gameWrap && Array.isArray(d.gameCards)) {
    gameWrap.replaceChildren();
    d.gameCards.forEach((gc, i) => {
      const a = document.createElement('a');
      a.href = gc.href;
      a.className = 'hall-art-card game-feature-card';
      a.setAttribute('data-page-link', '');
      const imgSrc = d.gameImages?.[i] || './img/game-chord-strike.jpg';
      a.innerHTML = `
        <div class="hall-art-media"><img src="${imgSrc}" alt="${gc.title}" decoding="async" /></div>
        <div class="hall-art-body">
          <span class="kicker">${gc.badge}</span>
          <h3>${gc.title}</h3>
          <p>${gc.desc}</p>
          <span class="hall-cta">${gc.cta}</span>
        </div>
      `;
      gameWrap.append(a);
    });
  }

  // Act IV (Conservatory): 5 Single-Screen Instrument Simulator Cards
  const instWrap = document.getElementById('instrument-cards');
  if (instWrap && Array.isArray(d.instCards)) {
    instWrap.replaceChildren();
    d.instCards.forEach((ic, i) => {
      const a = document.createElement('a');
      a.href = ic.href;
      a.className = 'hall-art-card';
      a.setAttribute('data-page-link', '');
      const imgSrc = d.instImages?.[i] || './og-cover.jpg';
      a.innerHTML = `
        <div class="hall-art-media"><img src="${imgSrc}" alt="${ic.title}" decoding="async" /></div>
        <div class="hall-art-body">
          <span class="kicker">${ic.badge}</span>
          <h3>${ic.title}</h3>
          <p>${ic.desc}</p>
          <span class="hall-cta">${ic.cta}</span>
        </div>
      `;
      instWrap.append(a);
    });
  }

  // Act IV (Tools): 3 Illustrated Utility Tool Hall Cards
  const toolWrap = document.getElementById('tool-cards');
  if (toolWrap) {
    toolWrap.replaceChildren();
    d.toolCards.forEach((tc, i) => {
      const a = document.createElement('a');
      a.href = tc.href;
      a.className = 'hall-art-card';
      a.setAttribute('data-page-link', '');
      const imgSrc = d.hallImages?.[i] || './og-cover.jpg';
      a.innerHTML = `
        <div class="hall-art-media"><img src="${imgSrc}" alt="${tc.title}" decoding="async" /></div>
        <div class="hall-art-body">
          <span class="kicker">${tc.badge}</span>
          <h3>${tc.title}</h3>
          <p>${tc.desc}</p>
          <span class="hall-cta">${tc.cta}</span>
        </div>
      `;
      toolWrap.append(a);
    });
  }

  // Act V: 3-Step Visual Learning Ladder
  const ladderWrap = document.getElementById('ladder-grid');
  if (ladderWrap) {
    ladderWrap.replaceChildren();
    d.ladderSteps.forEach(([num, title, desc]) => {
      const div = document.createElement('div');
      div.className = 'ladder-card';
      div.innerHTML = `<span class="kicker">${num}</span><strong>${title}</strong><p>${desc}</p>`;
      ladderWrap.append(div);
    });
  }

  // Act VI: 4-Node Brand Timeline
  const tlWrap = document.getElementById('brand-timeline');
  if (tlWrap) {
    tlWrap.replaceChildren();
    d.timeline.forEach(([year, title, desc]) => {
      const div = document.createElement('div');
      div.className = 'tl-node';
      div.innerHTML = `<span class="tl-year">${year}</span><strong>${title}</strong><p>${desc}</p>`;
      tlWrap.append(div);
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

  // FAQ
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

  // Mini-lesson pills
  d.lessonCards.forEach((parts, i) => {
    const el = document.querySelector(`[data-lc="${i}-1"]`);
    if (el) el.textContent = parts[1];
  });

  // Roman rail tooltips
  document.querySelectorAll('.rail-dot').forEach((btn, i) => {
    if (d.railActs[i]) btn.title = d.railActs[i];
  });

  bindSmoothPageLinks();
}

function applyLanguage(lang) {
  currentLang = setSavedLang(lang);
  const d = getDict();
  document.title = d.metaTitle;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof d[key] === 'string') el.textContent = d[key];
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
    dict: () => smoothNavigatePage('./encyclopedia.html'),
    repertoire: () => smoothNavigatePage('./repertoire.html'),
    intonation: () => smoothNavigatePage('./intonation.html'),
    lab: () => { studioCtrl?.setTab(0); document.getElementById('act-workshop')?.scrollIntoView({ behavior: 'smooth' }); },
    piano: () => { studioCtrl?.setTab(1); document.getElementById('act-workshop')?.scrollIntoView({ behavior: 'smooth' }); },
    metro: () => { studioCtrl?.setTab(2); document.getElementById('act-workshop')?.scrollIntoView({ behavior: 'smooth' }); },
    fifth: () => { studioCtrl?.setTab(3); document.getElementById('act-workshop')?.scrollIntoView({ behavior: 'smooth' }); },
    ear: () => { studioCtrl?.setTab(4); document.getElementById('act-workshop')?.scrollIntoView({ behavior: 'smooth' }); },
    course: () => document.getElementById('act-course')?.scrollIntoView({ behavior: 'smooth' }),
    misol: () => document.getElementById('ensemble')?.scrollIntoView({ behavior: 'smooth' }),
  };
  map[id]?.();
}

function initOverture() {
  const veil = document.getElementById('overtureVeil');
  if (!veil) return;
  window.setTimeout(() => veil.classList.add('is-done'), 260);
}

function initConductorCursor() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let mx = 0, my = 0, rx = 0, ry = 0, raf = 0;
  window.addEventListener('pointermove', (e) => {
    if (document.body.classList.contains('low')) return;
    mx = e.clientX;
    my = e.clientY;
    dot.style.opacity = '1';
    ring.style.opacity = '1';
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    const isHover = Boolean(e.target.closest('a, button, select, input, summary'));
    ring.classList.toggle('is-hover', isHover);
    if (!raf) {
      const follow = () => {
        rx += (mx - rx) * 0.2;
        ry += (my - ry) * 0.2;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
        if (Math.hypot(mx - rx, my - ry) > 0.5) raf = requestAnimationFrame(follow);
        else raf = 0;
      };
      raf = requestAnimationFrame(follow);
    }
  });
}

function initChapterRail() {
  const dots = [...document.querySelectorAll('.rail-dot')];
  const sections = dots.map((b) => document.querySelector(b.dataset.rail)).filter(Boolean);
  dots.forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelector(b.dataset.rail)?.scrollIntoView({ behavior: 'smooth' });
    });
  });
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const idx = sections.indexOf(entry.target);
        if (idx >= 0) dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      });
    },
    { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
  );
  sections.forEach((s) => obs.observe(s));
}

function initScrollReveals() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || document.body.classList.contains('low')) return;
  document.querySelectorAll('.reveal-block').forEach((el) => {
    gsap.from(el, {
      y: 22,
      opacity: 0,
      duration: 0.72,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

studioCtrl = initStudioWidgets({ getDict });
campusCtrl = initAetheriaCampus({
  getDict,
  skyClock,
  onNavigateLandmark: navigateLandmark,
});
heroCtrl = initAetheriaHero({ getDict, skyClock });
calcCtrl = initCalculatorsAndSearch({
  getDict,
  getLang,
  onSelectTab: (i) => studioCtrl?.setTab(i),
});

document.getElementById('langSelect')?.addEventListener('change', (e) => applyLanguage(e.target.value));
applyLanguage(currentLang);
initOverture();
initConductorCursor();
initChapterRail();
initScrollReveals();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
