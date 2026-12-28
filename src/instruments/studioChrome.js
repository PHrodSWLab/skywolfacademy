/**
 * Shared Chrome Controller for SkyWolf Conservatory Single-Screen Instrument Studios.
 * - Syncs 5 languages via localStorage.getItem('skywolf-lang')
 * - Controls frosted-glass overlay drawers (zero page scroll!)
 * - Provides Fullscreen API toggle and Escape close
 */

import { createSkyClock } from '../utils/skyClock.js';

export const SUPPORTED_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ms', 'id'];
const LANG_KEY = 'skywolf-lang';

export const CHROME_I18N = {
  'zh-Hant': {
    backHome: '← 天狼學院',
    backHomeText: '天狼學院',
    navDulcimer: '揚琴 402',
    navSheng: '鳳凰笙',
    navKalimba: '拇指琴',
    fullscreen: '全螢幕',
    exitFs: '退出全螢幕',
    close: '關閉',
    drawerSettings: '設定',
    drawerPitchMap: '音域圖',
    drawerEngine: '音色 / 取樣',
    drawerScore: '簡譜編輯器',
    drawerInfo: '演奏說明',
    drawerPresets: '402 滾珠調性',
    btnDemo: '▶ 示範',
    btnRec: '● 錄音',
    btnRecScore: '● 錄音轉譜',
    btnPlayRec: '▶ 回放',
    btnClear: '清除',
    lblVol: '音量',
    lblReverb: '空間',
    lblVel: '力度',
    lblSymp: '共鳴弦',
    lblBreath: '氣息',
    lblBpm: 'BPM',
    lblSpeed: '速度',
  },
  'zh-Hans': {
    backHome: '← 天狼学院',
    backHomeText: '天狼学院',
    navDulcimer: '扬琴 402',
    navSheng: '凤凰笙',
    navKalimba: '拇指琴',
    fullscreen: '全屏',
    exitFs: '退出全屏',
    close: '关闭',
    drawerSettings: '设置',
    drawerPitchMap: '音域图',
    drawerEngine: '音色 / 采样',
    drawerScore: '简谱编辑器',
    drawerInfo: '演奏说明',
    drawerPresets: '402 滚珠调性',
    btnDemo: '▶ 示范',
    btnRec: '● 录音',
    btnRecScore: '● 录音转谱',
    btnPlayRec: '▶ 回放',
    btnClear: '清除',
    lblVol: '音量',
    lblReverb: '空间',
    lblVel: '力度',
    lblSymp: '共鸣弦',
    lblBreath: '气息',
    lblBpm: 'BPM',
    lblSpeed: '速度',
  },
  en: {
    backHome: '← Academy',
    backHomeText: 'Academy',
    navDulcimer: 'Yangqin 402',
    navSheng: 'Sheng',
    navKalimba: 'Kalimba',
    fullscreen: 'Fullscreen',
    exitFs: 'Exit',
    close: 'Close',
    drawerSettings: 'Settings',
    drawerPitchMap: 'Pitch Map',
    drawerEngine: 'Engine / Samples',
    drawerScore: 'Score Editor',
    drawerInfo: 'Guide',
    drawerPresets: '402 Keys',
    btnDemo: '▶ Demo',
    btnRec: '● Rec',
    btnRecScore: '● Rec → Tab',
    btnPlayRec: '▶ Play',
    btnClear: 'Clear',
    lblVol: 'Vol',
    lblReverb: 'Space',
    lblVel: 'Vel',
    lblSymp: 'Symp',
    lblBreath: 'Air',
    lblBpm: 'BPM',
    lblSpeed: 'Speed',
  },
  ms: {
    backHome: '← Akademi',
    backHomeText: 'Akademi',
    navDulcimer: 'Yangqin 402',
    navSheng: 'Sheng',
    navKalimba: 'Kalimba',
    fullscreen: 'Skrin Penuh',
    exitFs: 'Keluar',
    close: 'Tutup',
    drawerSettings: 'Tetapan',
    drawerPitchMap: 'Peta Nada',
    drawerEngine: 'Enjin / Sampel',
    drawerScore: 'Editor Skor',
    drawerInfo: 'Panduan',
    drawerPresets: 'Nada 402',
    btnDemo: '▶ Demo',
    btnRec: '● Rakam',
    btnRecScore: '● Rakam → Tab',
    btnPlayRec: '▶ Main',
    btnClear: 'Padam',
    lblVol: 'Vol',
    lblReverb: 'Ruang',
    lblVel: 'Daya',
    lblSymp: 'Resonans',
    lblBreath: 'Nafas',
    lblBpm: 'BPM',
    lblSpeed: 'Laju',
  },
  id: {
    backHome: '← Akademi',
    backHomeText: 'Akademi',
    navDulcimer: 'Yangqin 402',
    navSheng: 'Sheng',
    navKalimba: 'Kalimba',
    fullscreen: 'Layar Penuh',
    exitFs: 'Keluar',
    close: 'Tutup',
    drawerSettings: 'Setelan',
    drawerPitchMap: 'Peta Nada',
    drawerEngine: 'Mesin / Sampel',
    drawerScore: 'Editor Not',
    drawerInfo: 'Panduan',
    drawerPresets: 'Nada 402',
    btnDemo: '▶ Demo',
    btnRec: '● Rekam',
    btnRecScore: '● Rekam → Tab',
    btnPlayRec: '▶ Putar',
    btnClear: 'Hapus',
    lblVol: 'Vol',
    lblReverb: 'Ruang',
    lblVel: 'Tekanan',
    lblSymp: 'Resonansi',
    lblBreath: 'Napas',
    lblBpm: 'BPM',
    lblSpeed: 'Cepat',
  },
};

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

export function initStudioChrome({ onLangChange } = {}) {
  let lang = getSavedLang();
  const langSelect = document.getElementById('langSelect');
  const fsBtn = document.getElementById('swFsBtn');
  const backdrop = document.getElementById('drawerBackdrop');

  function applyChromeLang(next) {
    lang = setSavedLang(next);
    const d = CHROME_I18N[lang] || CHROME_I18N['zh-Hant'];
    if (langSelect) langSelect.value = lang;
    document.querySelectorAll('[data-chrome]').forEach((el) => {
      const k = el.dataset.chrome;
      if (d[k]) el.textContent = d[k];
    });
    if (fsBtn) {
      fsBtn.title = document.fullscreenElement ? d.exitFs : d.fullscreen;
    }
    onLangChange?.(lang, d);
  }

  langSelect?.addEventListener('change', (e) => applyChromeLang(e.target.value));

  // Fullscreen toggle
  fsBtn?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const d = CHROME_I18N[lang] || CHROME_I18N['zh-Hant'];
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
      // Blend warm dawn/dusk amber, crisp day celadon, or deep night indigo softly behind stage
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

  // Lightweight Ambient Floating Dust Motes inside .stage-frame
  const stageFrame = document.querySelector('.stage-frame');
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (stageFrame && !reduceMotion) {
    const dust = document.createElement('canvas');
    dust.className = 'ambient-dust';
    dust.setAttribute('aria-hidden', 'true');
    stageFrame.prepend(dust);
    const dctx = dust.getContext('2d');
    const motes = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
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

  // Horizontal Strip Overflow Gradient Cues (better mobile discoverability)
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

  // Collapsible Relic Plaque (星閣典藏銘牌)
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
  return { getLang: () => lang, closeAllDrawers };
}
