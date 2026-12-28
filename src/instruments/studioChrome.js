/**
 * Shared Chrome Controller for SkyWolf Conservatory Single-Screen Instrument Studios (P2).
 * - Full 5-language sync via localStorage['skywolf-lang'] & STUDIO_I18N
 * - Frosted-glass overlay drawers (zero page scroll!)
 * - Aetheria Sky Clock tint + ambient dust motes + collapsible Relic Plaque
 * - Built-in compact Metronome Halo (woodblock pulse + BPM popover)
 * - Alt-hold / toggle Keyboard Shortcut Overlay bar
 * - Safe localStorage preferences helpers
 */

import { createSkyClock } from '../utils/skyClock.js';
import { STUDIO_I18N } from './studioI18n.js';

export const SUPPORTED_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ms', 'id'];
export const CHROME_I18N = STUDIO_I18N;
const LANG_KEY = 'skywolf-lang';

export function getSavedLang() {
  try {
    const p = new URLSearchParams(window.location.search).get('lang');
    if (p && SUPPORTED_LANGS.includes(p)) return p;
    const s = localStorage.getItem(LANG_KEY);
    if (s && SUPPORTED_LANGS.includes(s)) return s;
  } catch {}
  return 'zh-Hant';
}

export function setSavedLang(lang) {
  const safe = SUPPORTED_LANGS.includes(lang) ? lang : 'zh-Hant';
  try { localStorage.setItem(LANG_KEY, safe); } catch {}
  document.documentElement.lang = safe;
  return safe;
}

export function getChromeDict(lang = getSavedLang()) {
  return STUDIO_I18N[lang] || STUDIO_I18N['zh-Hant'];
}

export function loadPrefs(storageKey, fallback = {}) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { ...fallback };
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? { ...fallback, ...parsed } : { ...fallback };
  } catch {
    return { ...fallback };
  }
}

export function savePrefs(storageKey, patch) {
  try {
    const cur = loadPrefs(storageKey);
    localStorage.setItem(storageKey, JSON.stringify({ ...cur, ...patch }));
  } catch {}
}

export function initStudioChrome({ onLangChange, kbdHintKey } = {}) {
  let lang = getSavedLang();
  const langSelect = document.getElementById('langSelect');
  const fsBtn = document.getElementById('swFsBtn');
  const backdrop = document.getElementById('drawerBackdrop');
  const stageFrame = document.querySelector('.stage-frame');

  // Auto-inject sleek Metronome Halo inside footer (desktop/tablet)
  let metroBtn = null;
  let metroPop = null;
  let metroCtx = null;
  let metroTimer = null;
  let metroOn = false;
  let metroBeat = 0;
  let metroBpm = loadPrefs('skywolf-metro-prefs', { bpm: 88 }).bpm || 88;
  metroBpm = Math.max(40, Math.min(200, Number(metroBpm) || 88));

  const footer = document.querySelector('.sw-footer');
  if (footer && !document.getElementById('swMetroBtn')) {
    const wrap = document.createElement('div');
    wrap.className = 'metro-inline hide-sm';
    wrap.innerHTML = `
      <button id="swMetroBtn" class="btn metro-btn" type="button" title="Metronome" aria-label="節拍器">
        <span class="metro-ring" aria-hidden="true"></span>
        <span id="swMetroLbl">${metroBpm}</span>
      </button>
      <div id="swMetroPop" class="metro-pop" hidden>
        <div class="ctrl-group">
          <span class="ctrl-label" data-chrome="lblBpm">BPM</span>
          <input id="swMetroRange" type="range" min="40" max="200" value="${metroBpm}" aria-label="Metronome BPM" />
          <span id="swMetroVal" class="val-readout">${metroBpm}</span>
        </div>
        <button id="swMetroToggle" class="btn gold-active" type="button">▶</button>
      </div>
    `;
    const lastGroup = footer.lastElementChild;
    footer.insertBefore(wrap, lastGroup || null);
    metroBtn = wrap.querySelector('#swMetroBtn');
    metroPop = wrap.querySelector('#swMetroPop');
    const range = wrap.querySelector('#swMetroRange');
    const valEl = wrap.querySelector('#swMetroVal');
    const lblEl = wrap.querySelector('#swMetroLbl');
    const togEl = wrap.querySelector('#swMetroToggle');

    const playTick = (accent) => {
      try {
        if (!metroCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          metroCtx = new AC();
        }
        if (metroCtx.state === 'suspended') metroCtx.resume();
        const now = metroCtx.currentTime;
        const osc = metroCtx.createOscillator();
        const g = metroCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(accent ? 1180 : 860, now);
        osc.frequency.exponentialRampToValueAtTime(accent ? 540 : 420, now + 0.028);
        g.gain.setValueAtTime(accent ? 0.22 : 0.13, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g); g.connect(metroCtx.destination);
        osc.start(now); osc.stop(now + 0.055);
      } catch {}
      metroBtn?.classList.remove('is-beat', 'is-accent');
      void metroBtn?.offsetWidth;
      metroBtn?.classList.add('is-beat');
      if (accent) metroBtn?.classList.add('is-accent');
    };

    const setMetro = (on) => {
      metroOn = on;
      clearInterval(metroTimer);
      metroBtn?.classList.toggle('is-running', on);
      if (togEl) togEl.textContent = on ? '■' : '▶';
      if (on) {
        metroBeat = 0;
        playTick(true);
        metroTimer = window.setInterval(() => {
          metroBeat = (metroBeat + 1) % 4;
          playTick(metroBeat === 0);
        }, Math.round(60000 / metroBpm));
      }
    };

    metroBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = metroPop.hidden;
      metroPop.hidden = !willOpen;
    });
    togEl?.addEventListener('click', () => setMetro(!metroOn));
    range?.addEventListener('input', (e) => {
      metroBpm = Number(e.target.value);
      valEl.textContent = String(metroBpm);
      lblEl.textContent = String(metroBpm);
      savePrefs('skywolf-metro-prefs', { bpm: metroBpm });
      if (metroOn) setMetro(true);
    });
    document.addEventListener('click', (e) => {
      if (metroPop && !metroPop.hidden && !wrap.contains(e.target)) metroPop.hidden = true;
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && metroOn) setMetro(false);
    });
    window.addEventListener('pagehide', () => clearInterval(metroTimer));
  }

  // Auto-inject Keyboard Shortcut Hint Bar (Alt-hold or click toggle!)
  let kbdBar = null;
  if (stageFrame && kbdHintKey) {
    kbdBar = document.createElement('div');
    kbdBar.id = 'swKbdOverlay';
    kbdBar.className = 'kbd-overlay';
    kbdBar.hidden = true;
    stageFrame.appendChild(kbdBar);

    const topRight = document.querySelector('.sw-topbar-right');
    if (topRight && !document.getElementById('swKbdBtn')) {
      const kb = document.createElement('button');
      kb.id = 'swKbdBtn';
      kb.type = 'button';
      kb.className = 'btn hide-md';
      kb.textContent = '⌨';
      kb.title = 'Keyboard shortcuts (Alt)';
      kb.setAttribute('aria-label', '顯示鍵盤對照');
      kb.addEventListener('click', () => {
        const next = kbdBar.hidden;
        kbdBar.hidden = !next;
        kb.classList.toggle('gold-active', next);
        stageFrame.classList.toggle('show-kbd', next);
      });
      topRight.insertBefore(kb, fsBtn || langSelect || null);
    }

    let altPinned = false;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Alt' && !e.repeat && kbdBar.hidden) {
        altPinned = true;
        kbdBar.hidden = false;
        stageFrame.classList.add('show-kbd');
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Alt' && altPinned) {
        altPinned = false;
        if (!document.getElementById('swKbdBtn')?.classList.contains('gold-active')) {
          kbdBar.hidden = true;
          stageFrame.classList.remove('show-kbd');
        }
      }
    });
  }

  function applyChromeLang(next) {
    lang = setSavedLang(next);
    const d = STUDIO_I18N[lang] || STUDIO_I18N['zh-Hant'];
    if (langSelect) langSelect.value = lang;
    document.querySelectorAll('[data-chrome]').forEach((el) => {
      const k = el.dataset.chrome;
      if (d[k]) el.textContent = d[k];
    });
    if (kbdBar && kbdHintKey && d[kbdHintKey]) {
      kbdBar.textContent = d[kbdHintKey];
    }
    if (fsBtn) fsBtn.title = document.fullscreenElement ? d.exitFs : d.fullscreen;
    if (metroBtn) metroBtn.title = d.metroTitle;
    onLangChange?.(lang, d);
  }

  langSelect?.addEventListener('change', (e) => applyChromeLang(e.target.value));

  // Fullscreen toggle (also wired for mobile landscape pills!)
  const toggleFs = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };
  fsBtn?.addEventListener('click', toggleFs);
  document.querySelectorAll('[data-fs-toggle]').forEach((b) => b.addEventListener('click', toggleFs));
  document.addEventListener('fullscreenchange', () => {
    const d = STUDIO_I18N[lang] || STUDIO_I18N['zh-Hant'];
    if (fsBtn) {
      fsBtn.textContent = document.fullscreenElement ? '⤫' : '⛶';
      fsBtn.title = document.fullscreenElement ? d.exitFs : d.fullscreen;
    }
  });

  // Overlay Drawer System (Zero Page Scroll)
  function closeAllDrawers() {
    document.querySelectorAll('.studio-drawer.open').forEach((el) => el.classList.remove('open'));
    document.querySelectorAll('[data-drawer]').forEach((b) => b.classList.remove('gold-active'));
    if (backdrop) backdrop.hidden = true;
  }

  document.querySelectorAll('[data-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.drawer);
      if (!target) return;
      const wasOpen = target.classList.contains('open');
      closeAllDrawers();
      if (!wasOpen) {
        target.classList.add('open');
        btn.classList.add('gold-active');
        if (backdrop) backdrop.hidden = false;
        window.dispatchEvent(new CustomEvent('sw-drawer-open', { detail: btn.dataset.drawer }));
      }
    });
  });

  document.querySelectorAll('[data-drawer-close]').forEach((btn) => {
    btn.addEventListener('click', closeAllDrawers);
  });
  backdrop?.addEventListener('click', closeAllDrawers);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllDrawers();
  });

  // Aetheria Sky Clock Subtle Stage Atmosphere (zero GPS, updates once per minute)
  try {
    const sky = createSkyClock();
    const applySkyTint = () => {
      sky.tick();
      const s = sky.getState();
      const root = document.documentElement.style;
      const r = Math.round(18 + s.dawn * 78 + s.dusk * 88 + s.day * 22);
      const g = Math.round(46 + s.dawn * 46 + s.dusk * 24 + s.day * 54);
      const b = Math.round(72 + s.night * 22 + s.day * 42);
      const sideR = Math.round(137 * s.day * 0.25 + 226 * (s.dawn + s.dusk) * 0.22 + 30 * s.night * 0.35);
      const sideG = Math.round(223 * s.day * 0.16 + 170 * (s.dawn + s.dusk) * 0.18 + 68 * s.night * 0.25);
      const sideB = Math.round(214 * s.day * 0.18 + 110 * (s.dawn + s.dusk) * 0.12 + 98 * s.night * 0.3);
      root.setProperty('--sky-glow-top', `rgba(${r}, ${g}, ${b}, 0.42)`);
      root.setProperty('--sky-glow-side', `rgba(${sideR}, ${sideG}, ${sideB}, 0.18)`);
      const tag = document.getElementById('skyMoodTag');
      if (tag) {
        const icon = s.night > 0.6 ? '☾' : (s.dawn > 0.35 || s.dusk > 0.35) ? '◐' : '☀';
        tag.textContent = `${icon} ${s.city}`;
      }
    };
    applySkyTint();
    const skyTimer = window.setInterval(() => { if (!document.hidden) applySkyTint(); }, 60000);
    window.addEventListener('pagehide', () => clearInterval(skyTimer), { once: true });
  } catch {}

  // V3 Couture: Tactile Film Grain Overlay & Back-Link Diamond Crest
  if (!document.querySelector('.sw-film-grain')) {
    const grain = document.createElement('div');
    grain.className = 'sw-film-grain';
    grain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grain);
  }
  const backLink = document.querySelector('.sw-back-link');
  if (backLink && !backLink.querySelector('.sw-crest')) {
    const crest = document.createElement('span');
    crest.className = 'sw-crest';
    crest.setAttribute('aria-hidden', 'true');
    backLink.prepend(crest);
  }

  // V3 Couture: Rotating 7-Ring Celestial Armillary Halo + Live Energy Reactivity
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let energyVal = 0;
  let energyRaf = 0;
  window.__swPulseStage = (amount = 0.72, tone = 'gold') => {
    if (!stageFrame || reduceMotion) return;
    energyVal = Math.min(1, Math.max(energyVal, Number(amount) || 0.6));
    const rgb = tone === 'jade' ? '137, 223, 214' : tone === 'coral' ? '242, 155, 136' : '226, 192, 130';
    stageFrame.style.setProperty('--stage-ring-color', rgb);
    stageFrame.style.setProperty('--stage-energy', energyVal.toFixed(3));
    if (!energyRaf) {
      const decay = () => {
        energyVal *= 0.92;
        if (energyVal < 0.008) {
          energyVal = 0;
          stageFrame.style.setProperty('--stage-energy', '0');
          energyRaf = 0;
          return;
        }
        stageFrame.style.setProperty('--stage-energy', energyVal.toFixed(3));
        energyRaf = requestAnimationFrame(decay);
      };
      energyRaf = requestAnimationFrame(decay);
    }
  };

  window.__swRipple = (x, y, color = '#89dfd6') => {
    if (reduceMotion) return;
    const rp = document.createElement('div');
    rp.className = 'sw-ripple';
    rp.style.left = `${x}px`;
    rp.style.top = `${y}px`;
    rp.style.setProperty('--rp-col', color);
    document.body.appendChild(rp);
    setTimeout(() => rp.remove(), 960);
  };

  // Auto-trigger subtle luminous shockwave on mode / material / key switches
  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.segmented button, .key-bar button, #demoBtn');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const isJade = Boolean(btn.closest('.jade-seg, .mint-seg'));
    window.__swRipple(r.left + r.width / 2, r.top + r.height / 2, isJade ? '#89dfd6' : '#e2c082');
    window.__swPulseStage(0.45, isJade ? 'jade' : 'gold');
  });

  if (stageFrame && !stageFrame.querySelector('.sw-armillary')) {
    const arm = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arm.setAttribute('viewBox', '0 0 800 800');
    arm.setAttribute('class', 'sw-armillary');
    arm.setAttribute('aria-hidden', 'true');
    const ticks = Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      const r1 = i % 3 === 0 ? 314 : 322;
      const r2 = 334;
      return `<line x1="${(400 + Math.cos(a) * r1).toFixed(1)}" y1="${(400 + Math.sin(a) * r1).toFixed(1)}" x2="${(400 + Math.cos(a) * r2).toFixed(1)}" y2="${(400 + Math.sin(a) * r2).toFixed(1)}" stroke="rgba(226,192,130,${i % 6 === 0 ? '0.62' : '0.28'})" stroke-width="${i % 6 === 0 ? '1.3' : '0.8'}"/>`;
    }).join('');
    arm.innerHTML = `
      <g fill="none">
        <g class="arm-spin-slow">
          <circle cx="400" cy="400" r="356" stroke="rgba(226,192,130,0.22)" stroke-width="0.9" stroke-dasharray="2 8"/>
          <circle cx="400" cy="400" r="334" stroke="rgba(226,192,130,0.3)" stroke-width="1"/>
          ${ticks}
          <ellipse cx="400" cy="400" rx="298" ry="120" stroke="rgba(137,223,214,0.24)" stroke-width="0.9" transform="rotate(-18 400 400)"/>
        </g>
        <g class="arm-spin-rev">
          <circle cx="400" cy="400" r="286" stroke="rgba(137,223,214,0.22)" stroke-width="0.85" stroke-dasharray="18 14"/>
          <circle cx="400" cy="400" r="244" stroke="rgba(226,192,130,0.2)" stroke-width="0.8"/>
          <circle cx="400" cy="400" r="202" stroke="rgba(137,223,214,0.18)" stroke-width="0.75"/>
          <ellipse cx="400" cy="400" rx="260" ry="88" stroke="rgba(226,192,130,0.22)" stroke-width="0.85" transform="rotate(32 400 400)"/>
          <circle cx="400" cy="114" r="3" fill="#89dfd6" opacity="0.7"/>
          <circle cx="400" cy="686" r="2.6" fill="#e2c082" opacity="0.7"/>
        </g>
        <circle cx="400" cy="400" r="158" stroke="rgba(226,192,130,0.16)" stroke-width="0.7"/>
        <path d="M 400 40 L 404 52 L 400 48 L 396 52 Z M 400 760 L 404 748 L 400 752 L 396 748 Z M 40 400 L 52 396 L 48 400 L 52 404 Z M 760 400 L 748 396 L 752 400 L 748 404 Z" fill="rgba(226,192,130,0.48)"/>
      </g>
    `;
    stageFrame.prepend(arm);
  }

  // Smooth pointer spotlight sheen on .stage-frame
  if (stageFrame && !reduceMotion) {
    let spotRaf = 0;
    let nextMx = 50, nextMy = 40;
    stageFrame.addEventListener('pointermove', (e) => {
      const r = stageFrame.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      nextMx = ((e.clientX - r.left) / r.width) * 100;
      nextMy = ((e.clientY - r.top) / r.height) * 100;
      if (!spotRaf) {
        spotRaf = requestAnimationFrame(() => {
          stageFrame.style.setProperty('--mx', `${nextMx.toFixed(1)}%`);
          stageFrame.style.setProperty('--my', `${nextMy.toFixed(1)}%`);
          spotRaf = 0;
        });
      }
    }, { passive: true });
  }

  // Lightweight Ambient Floating Dust Motes inside .stage-frame
  if (stageFrame && !reduceMotion) {
    const dust = document.createElement('canvas');
    dust.className = 'ambient-dust';
    dust.setAttribute('aria-hidden', 'true');
    stageFrame.prepend(dust);
    const dctx = dust.getContext('2d');
    const motes = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random(), y: Math.random(),
      r: 0.7 + Math.random() * 1.35,
      vx: (Math.random() - 0.5) * 0.004,
      vy: -0.005 - Math.random() * 0.007,
      a: 0.14 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      tint: i % 3 === 0 ? '137,223,214' : '245,216,158',
    }));
    const sizeDust = () => {
      const rect = stageFrame.getBoundingClientRect();
      dust.width = Math.max(1, Math.floor(rect.width));
      dust.height = Math.max(1, Math.floor(rect.height));
    };
    sizeDust();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(sizeDust).observe(stageFrame);
    let lastT = performance.now();
    const drawDust = (now) => {
      if (!document.hidden && dctx) {
        const dt = Math.min(0.08, (now - lastT) / 1000);
        lastT = now;
        dctx.clearRect(0, 0, dust.width, dust.height);
        for (const m of motes) {
          m.x = (m.x + m.vx * dt + 1) % 1;
          m.y = (m.y + m.vy * dt + 1) % 1;
          const tw = 0.55 + 0.45 * Math.sin(now * 0.001 + m.phase);
          dctx.fillStyle = `rgba(${m.tint}, ${(m.a * tw).toFixed(3)})`;
          dctx.beginPath();
          dctx.arc(m.x * dust.width, m.y * dust.height, m.r, 0, Math.PI * 2);
          dctx.fill();
        }
      } else {
        lastT = now;
      }
      requestAnimationFrame(drawDust);
    };
    requestAnimationFrame(drawDust);
  }

  // Horizontal Strip Overflow Gradient Cues
  const strip = document.querySelector('.sw-strip');
  if (strip) {
    const syncStripFade = () => {
      const canL = strip.scrollLeft > 4;
      const canR = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 4;
      strip.classList.toggle('fade-left', canL);
      strip.classList.toggle('fade-right', canR);
    };
    strip.addEventListener('scroll', syncStripFade, { passive: true });
    window.addEventListener('resize', syncStripFade);
    setTimeout(syncStripFade, 80);
  }

  // Collapsible Relic Plaque
  const plaqueBtn = document.getElementById('relicToggleBtn');
  const plaqueCard = document.getElementById('relicCard');
  if (plaqueBtn && plaqueCard) {
    plaqueBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = plaqueCard.hidden;
      plaqueCard.hidden = !willOpen;
      plaqueBtn.classList.toggle('is-open', willOpen);
    });
    document.addEventListener('click', (e) => {
      if (!plaqueCard.hidden && !plaqueCard.contains(e.target) && e.target !== plaqueBtn) {
        plaqueCard.hidden = true;
        plaqueBtn.classList.remove('is-open');
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !plaqueCard.hidden) {
        plaqueCard.hidden = true;
        plaqueBtn.classList.remove('is-open');
      }
    });
  }

  applyChromeLang(lang);
  return { getLang: () => lang, getDict: () => STUDIO_I18N[lang] || STUDIO_I18N['zh-Hant'], closeAllDrawers };
}
