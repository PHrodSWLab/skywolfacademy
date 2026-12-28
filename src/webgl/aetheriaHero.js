/**
 * Aetheria Hero Controller V2
 * - Driven by privacy-first Solar Sky Clock (live local timezone / 2-min 24h cycle / manual scrubber)
 * - Procedural layered city + bridges + twilight atmosphere + stars + drifting airship light trails
 * - Three.js PBR celadon crystal core + 3 brushed brass armillary rings + click chime
 */

import * as THREE from 'three';
import gsap from 'gsap';
import anime from 'animejs';
import { playCrystalChime } from '../audio/skywolfAudio.js';

export function initAetheriaHero({ getDict, skyClock }) {
  const hero = document.getElementById('act-hero');
  const city = document.getElementById('city');
  const skyCanvas = document.getElementById('sa-sky');
  const orb = document.getElementById('orb');
  const modeSelect = document.getElementById('mode');
  const timeSlider = document.getElementById('sa-time-range');
  const cityTimeEl = document.getElementById('sky-city-time');
  const captionEl = document.getElementById('caption');
  const btnLive = document.getElementById('clock-live');
  const btnCycle = document.getElementById('clock-cycle');
  const btnManual = document.getElementById('clock-manual');
  if (!hero || !city || !skyCanvas || !orb || !modeSelect || !timeSlider) return { updateLabels: () => {} };

  const ctx = city.getContext('2d');
  const skyCtx = skyCanvas.getContext('2d');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rnd = Array.from({ length: 240 }, () => [Math.random(), Math.random(), Math.random()]);

  let fxRender = null;
  let isLight = true;
  let failed = false;
  let visible = true;
  let angle = 0;
  let lastFrame = 0;
  let latestClock = skyClock.getState();
  const state = { phase: 0, x: 0, y: 0, flash: 0 };

  function drawCity() {
    const rect = city.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(1.6, window.devicePixelRatio || 1, 2200 / rect.width);
    const W = (city.width = Math.round(rect.width * dpr));
    const H = (city.height = Math.round(rect.height * dpr));
    const small = window.innerWidth <= 780;
    const S = H / (small ? 760 : 610);
    const X = W * (small ? 0.52 : 0.72);
    const Y = H * (small ? 0.25 : 0.37);

    let seed = 2026;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const fill = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
    const poly = (col, ...pts) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath();
      ctx.fill();
    };
    const line = (x, y, u, v, col, lw = 1) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(u, v);
      ctx.stroke();
    };
    const ring = (x, y, rad, col, lw = 1) => {
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.lineWidth = lw;
      ctx.strokeStyle = col;
      ctx.stroke();
    };

    ctx.save();
    ctx.translate(X, Y);
    ctx.scale(S, S);
    const left = -X / S;
    const right = (W - X) / S;
    const span = W / S;

    const grad = ctx.createLinearGradient(0, -250, 0, 410);
    ['#0b243b', '#2e637a', '#e4b789', '#83acb4', '#163448'].forEach((v, i) => grad.addColorStop(i / 4, v));
    fill(left, -320, span, 1140, grad);

    const sun = ctx.createRadialGradient(0, 6, 0, 0, 6, 360);
    sun.addColorStop(0, '#ffffea');
    sun.addColorStop(0.22, '#ffe1a8');
    sun.addColorStop(0.5, '#ffca8848');
    sun.addColorStop(1, '#ffd89900');
    fill(-380, -320, 760, 720, sun);

    for (let i = 0; i < 360; i++) {
      fill(left + rand() * span, rand() * 240 - 200, rand() * 2, 1.4, '#fffbe58c');
    }
    for (let i = 0; i < 42; i++) {
      const cx = left + rand() * span;
      const cy = rand() * 210 - 130;
      poly('#ffead516', cx, cy, cx + rand() * 170, cy - 3, cx + 190, cy + 1, cx + 40, cy + 3);
    }
    for (const rad of [112, 118, 154, 240]) ring(0, 0, rad, '#fff4c278', 0.85);
    for (let i = 0; i < 120; i++) {
      const a = (i * Math.PI) / 60;
      const k = i % 5 ? 122 : 132;
      line(118 * Math.cos(a), 118 * Math.sin(a), k * Math.cos(a), k * Math.sin(a), '#fff3cfa8');
    }

    function tower(x, y, w, b, col, lit, detailed) {
      const u = w / 2;
      fill(x - u, y, w, b - y, col);
      fill(x - u, y, w * 0.24, b - y, lit);
      fill(x + u * 0.58, y, w * 0.2, b - y, '#071b2e44');
      poly(col, x - u, y, x, y - w * 0.85, x + u, y);
      poly(lit, x - u, y, x, y - w * 0.85, x - u * 0.54, y);
      line(x, y - w * 0.8, x, y - w * 1.32, lit, 1.2);
      fill(x - 1, y - w * 1.32, 2, 2, '#fff3c5');
      for (let f = y + 16; f < b; f += 10) {
        for (let hx = x - u * 0.28; hx < x + u * 0.85; hx += 5) {
          if (rand() > 0.55) fill(hx, f, 1.8, 3.8, rand() > 0.48 ? '#ffe4a8b8' : '#89dfd690');
        }
      }
      if (detailed) {
        for (const s of [-1, 1]) {
          const px = x + s * u;
          fill(px - 3, y - 14, 6, b - y + 14, col);
          line(px, y - 26, px, b, lit, 1.4);
        }
      }
    }

    function bridge(y, col, accent) {
      for (let x = -1400; x < right; x += 154) {
        fill(x, y, 155, 9, col);
        fill(x, y, 155, 2, accent);
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(x + 77, y + 78, 73, Math.PI, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.stroke();
        fill(x - 3, y + 64, 14, 380, col);
      }
    }

    for (let j = 0; j < 4; j++) {
      const col = ['#859ba8', '#527488', '#305064', '#122c42'][j];
      const lit = ['#e8c4a0', '#9eb4b8', '#7c999c', '#52727d'][j];
      for (let x = left - 80; x < right + 80; ) {
        const w = 10 + rand() * (15 + j * 7);
        const y = 106 + j * 64 - rand() * 104 + Math.max(0, 115 - Math.abs(x)) * 0.6;
        tower(x, y, w, 620, col, lit, false);
        x += w * (0.78 + rand() * 0.45);
      }
      const fog = ctx.createLinearGradient(0, 84 + j * 62, 0, 218 + j * 62);
      fog.addColorStop(0, '#f5d7b200');
      fog.addColorStop(1, '#e6deb688');
      fill(left, 84 + j * 62, span, 200, fog);
      if (j === 1) bridge(168, '#446577', '#e8ca94');
    }

    for (const [x, y, w] of [[-255, 42, 46], [230, 28, 50], [-302, 120, 36], [278, 132, 39]]) {
      tower(x, y, w, 540, '#1f3e53', '#b8a88a', true);
    }
    bridge(276, '#152e42', '#f2ca8a');
    tower(0, 168, 54, 620, '#0f2b40', '#e2c082', true);

    if (isLight || failed) {
      poly('#1e4254', 0, -70, 38, 0, 0, 70, -38, 0);
      poly('#89dfd6', 0, -70, 0, 24, -38, 0);
      poly('#3a9699', 0, -70, 38, 0, 0, 24);
      ring(0, 0, 86, '#a8834d', 2.8);
    }
    ctx.restore();
  }

  function setupOrb() {
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl2', { alpha: true, antialias: true });
    if (!gl) throw new Error('No WebGL2');
    const renderer = new THREE.WebGLRenderer({ canvas: cv, context: gl, alpha: true, antialias: true });
    const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    const scene = new THREE.Scene();
    const axis = new THREE.Group();
    cam.position.z = 10;
    scene.add(axis);
    renderer.setSize(480, 480, false);

    const brass = new THREE.MeshStandardMaterial({ color: 0xe2c082, metalness: 0.65, roughness: 0.25 });
    const gem = new THREE.MeshPhysicalMaterial({
      color: 0x52c7c2,
      flatShading: true,
      metalness: 0.18,
      roughness: 0.14,
      emissive: 0x073444,
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.12), gem);
    core.scale.set(0.84, 1.56, 0.84);
    axis.add(core);

    const rings = [2.42, 2.16, 1.94].map((rad, j) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(rad, j ? 0.04 : 0.064, 12, 120), brass);
      axis.add(m);
      return m;
    });

    const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.036, 0.17, 0.034), brass, 72);
    const mat4 = new THREE.Matrix4();
    for (let i = 0; i < 72; i++) {
      mat4.makeRotationZ((i * Math.PI) / 36).multiply(new THREE.Matrix4().makeTranslation(0, 2.62, 0));
      ticks.setMatrixAt(i, mat4);
    }
    rings[0].add(ticks);

    scene.add(new THREE.HemisphereLight(0xfff7db, 0x2f5b6d, 2.1));
    const l1 = new THREE.DirectionalLight(0xffedb3, 3.2);
    l1.position.set(-4, 5, 3);
    const l2 = new THREE.DirectionalLight(0x89dfd6, 2.8);
    l2.position.set(3, -3, 3);
    scene.add(l1, l2);

    orb.replaceChildren(cv);
    cv.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      failed = true;
      fxRender = null;
      cv.remove();
      orb.style.visibility = 'hidden';
      drawCity();
    });

    return () => {
      if (!visible || isLight || document.hidden) return;
      const a = state.phase;
      axis.rotation.set(state.y, state.x, 0.13);
      rings[0].rotation.set(0.28, 0.3, a * 0.3);
      rings[1].rotation.set(0.38 + a * 0.1, 1.12, a);
      rings[2].rotation.set(1.15, 0.21, -a);
      core.rotation.set(0.15, a + 0.45, 0.04);
      gem.emissiveIntensity = 0.85 + latestClock.night * 0.55 + state.flash * 2.4;
      renderer.render(scene, cam);
    };
  }

  function paintOrb() {
    if (fxRender) fxRender();
  }

  function updateClockHud(st) {
    const periods = getDict().timePeriods || ['晨曦', '白晝', '黃昏', '星夜'];
    const pName = periods[st.periodIdx] || periods[1];
    if (cityTimeEl) cityTimeEl.textContent = `${st.city} · ${st.formattedTime} · ${pName}`;
    if (captionEl) captionEl.textContent = `AETHERIA　✧　${st.city.toUpperCase()}　·　${st.formattedTime}　·　${pName}`;
    if (document.activeElement !== timeSlider) {
      timeSlider.value = st.hour.toFixed(2);
    }
    btnLive?.classList.toggle('is-active', st.mode === 'live');
    btnCycle?.classList.toggle('is-active', st.mode === 'cycle');
    btnManual?.classList.toggle('is-active', st.mode === 'manual');
    btnLive?.setAttribute('aria-pressed', String(st.mode === 'live'));
    btnCycle?.setAttribute('aria-pressed', String(st.mode === 'cycle'));
    btnManual?.setAttribute('aria-pressed', String(st.mode === 'manual'));
  }

  function drawSky(ms, st = latestClock) {
    const W = (skyCanvas.width = skyCanvas.clientWidth || 1);
    const H = (skyCanvas.height = skyCanvas.clientHeight || 1);
    const still = mq.matches || modeSelect.value === 'low';
    const t = still ? 0 : ms / 1000;

    skyCtx.clearRect(0, 0, W, H);

    // Dawn warm rose-gold tint
    if (st.dawn > 0.02) {
      const g = skyCtx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(232, 162, 128, ${st.dawn * 0.12})`);
      g.addColorStop(1, `rgba(244, 198, 126, ${st.dawn * 0.30})`);
      skyCtx.fillStyle = g;
      skyCtx.fillRect(0, 0, W, H);
    }

    // Golden-hour dusk amber wash
    if (st.dusk > 0.02) {
      const g = skyCtx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(204, 108, 62, ${st.dusk * 0.16})`);
      g.addColorStop(1, `rgba(242, 152, 74, ${st.dusk * 0.34})`);
      skyCtx.fillStyle = g;
      skyCtx.fillRect(0, 0, W, H);
    }

    // Deep starry night wash
    if (st.night > 0.01) {
      skyCtx.fillStyle = `rgba(3, 11, 28, ${st.night * 0.72})`;
      skyCtx.fillRect(0, 0, W, H);
    }

    // Stars & distant window glow
    rnd.forEach(([a, b, d], i) => {
      const star = i < 110;
      const tw = still ? 0.85 : 0.45 + 0.55 * Math.sin(t * (1 + d * 2) + i);
      skyCtx.globalAlpha = st.night * tw;
      skyCtx.fillStyle = star ? '#fffdf6' : d > 0.38 ? '#e2c082' : '#89dfd6';
      skyCtx.fillRect(a * W, star ? b * H * 0.44 : H * (0.64 + b * 0.32), star ? 1.5 : 2.8, star ? 1.5 : 2.2 + d * 2.5);
    });

    // Subtle moving celestial airship light trails
    if (!still) {
      for (let i = 0; i < 10; i++) {
        const [a, b, d] = rnd[i + 130];
        const dir = i % 2 ? 1 : -1;
        const len = 34 + d * 56;
        const x = ((((a + dir * t * (0.014 + d * 0.032)) % 1) + 1) % 1) * (W + 180) - 90;
        const y = H * (0.1 + b * 0.52) + Math.sin(t + i) * 4;
        const g = skyCtx.createLinearGradient(x - dir * len, y, x, y);
        g.addColorStop(0, '#89dfd600');
        g.addColorStop(1, i % 3 ? '#89dfd6' : '#e2c082');
        skyCtx.globalAlpha = 0.36 + st.night * 0.52;
        skyCtx.fillStyle = g;
        skyCtx.fillRect(Math.min(x, x - dir * len), y, len, 1.5 + d);
        skyCtx.fillStyle = '#fff';
        skyCtx.fillRect(x - 1.5, y - 1, 3 + d * 2.4, 2.8);
      }
    }
    skyCtx.globalAlpha = 1;
  }

  function spinOrb(withSound = false) {
    if (withSound) playCrystalChime();
    if (!isLight && visible && !failed) {
      angle += Math.PI / 3;
      state.flash = 1;
      gsap.to(state, {
        phase: angle,
        flash: 0,
        duration: 1.35,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: paintOrb,
      });
    }
  }

  function chooseMode() {
    const val = modeSelect.value;
    isLight = val === 'low' || (val === 'auto' && (mq.matches || navigator.connection?.saveData || (navigator.hardwareConcurrency || 4) < 4));
    document.body.classList.toggle('low', isLight);
    if (isLight) gsap.killTweensOf(state);
    if (!isLight && !fxRender && !failed) {
      try { fxRender = setupOrb(); } catch { failed = true; }
    }
    orb.style.visibility = isLight || failed ? 'hidden' : 'visible';
    drawCity();
    drawSky(lastFrame, latestClock);
    paintOrb();
  }

  orb.addEventListener('click', () => spinOrb(true));
  btnLive?.addEventListener('click', () => skyClock.setMode('live'));
  btnCycle?.addEventListener('click', () => skyClock.setMode('cycle'));
  btnManual?.addEventListener('click', () => skyClock.setMode('manual'));
  timeSlider.addEventListener('input', () => skyClock.setManualHour(parseFloat(timeSlider.value)));

  hero.addEventListener('pointermove', (e) => {
    if (isLight || !visible || failed || e.pointerType !== 'mouse') return;
    const rect = city.getBoundingClientRect();
    gsap.to(state, {
      x: (e.clientX / rect.width - 0.5) * 0.58,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 0.42,
      duration: 0.48,
      overwrite: 'auto',
      onUpdate: paintOrb,
    });
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) paintOrb();
    else gsap.killTweensOf(state);
  }).observe(hero);

  new ResizeObserver(drawCity).observe(city);
  modeSelect.addEventListener('change', chooseMode);
  mq.addEventListener?.('change', chooseMode);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) gsap.killTweensOf(state);
    else paintOrb();
  });

  skyClock.subscribe((st) => {
    latestClock = st;
    updateClockHud(st);
    if (visible) {
      drawSky(lastFrame, st);
      paintOrb();
    }
  });

  const loop = (ms) => {
    requestAnimationFrame(loop);
    if (ms - lastFrame < 42 || document.hidden) return;
    lastFrame = ms;
    skyClock.tick(ms);
    if (visible) drawSky(ms, latestClock);
  };

  chooseMode();
  requestAnimationFrame(loop);

  if (!isLight) {
    anime({
      targets: '#copy > *',
      translateY: [16, 0],
      opacity: [0, 1],
      duration: 760,
      delay: anime.stagger(75),
      easing: 'easeOutCubic',
    });
  }

  return {
    updateLabels: () => {
      updateClockHud(latestClock);
      drawSky(lastFrame, latestClock);
    },
  };
}
