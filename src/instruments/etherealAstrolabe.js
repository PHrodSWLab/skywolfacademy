/**
 * Starripple Phase Astrolabe Sandbox (相位星盤 · 雙環移相共鳴器)
 * Full-stage, zero-scroll, zero-FAIL generative instrument sandbox for
 * SkyWolf Academy's Ethereal Drum 15. Zero external dependencies.
 */

const SEALS_STORAGE_KEY = 'skywolf-ethereal-astro-seals';
const TAU = Math.PI * 2;
const HALF_PI = Math.PI / 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const wrapRad = (a) => ((a % TAU) + TAU) % TAU;
const wrapDeg = (d) => ((d % 360) + 360) % 360;

export const ASTRO_PRESETS = [
  {
    id: 'phase1',
    label: {
      'zh-Hant': '01 · 齊鳴移相 (Phase I)',
      'zh-Hans': '01 · 齐鸣移相 (Phase I)',
      en: '01 · Unison Phase I',
      ms: '01 · Fasa Sepakat I',
      id: '01 · Fase Selaras I',
    },
    slotsA: [2, 3, 11, 14, 10, 3],
    slotsB: [2, 3, 11, 14, 10, 3],
    driftPct: 0.6,
    bpm: 112,
    phaseDeg: 0,
    timbreA: 'steel',
    timbreB: 'crystal',
    breathing: false,
  },
  {
    id: 'mirror180',
    label: {
      'zh-Hant': '02 · 鏡像星海 (180°)',
      'zh-Hans': '02 · 镜像星海 (180°)',
      en: '02 · Mirror Canon (180°)',
      ms: '02 · Kanon Cermin (180°)',
      id: '02 · Kanon Cermin (180°)',
    },
    slotsA: [4, 2, 11, 10, 15, 11],
    slotsB: [4, 2, 11, 10, 15, 11],
    driftPct: 0,
    bpm: 96,
    phaseDeg: 180,
    timbreA: 'steel',
    timbreB: 'bowl',
    breathing: false,
  },
  {
    id: 'poly34',
    label: {
      'zh-Hant': '03 · 3 : 4 跨拍星律',
      'zh-Hans': '03 · 3 : 4 跨拍星律',
      en: '03 · 3 : 4 Polyrhythm',
      ms: '03 · Poliritma 3 : 4',
      id: '03 · Poliritme 3 : 4',
    },
    slotsA: [4, 13, 10],
    slotsB: [5, 3, 11, 9],
    driftPct: 0,
    bpm: 104,
    phaseDeg: 0,
    timbreA: 'steel',
    timbreB: 'crystal',
    breathing: false,
  },
  {
    id: 'tide54',
    label: {
      'zh-Hant': '04 · 5 : 4 琉璃潮汐',
      'zh-Hans': '04 · 5 : 4 琉璃潮汐',
      en: '04 · 5 : 4 Glaze Tide',
      ms: '04 · Pasang 5 : 4',
      id: '04 · Pasang 5 : 4',
    },
    slotsA: [5, 4, 0, 13, 11],
    slotsB: [1, 2, 15, 0],
    driftPct: 0.2,
    bpm: 98,
    phaseDeg: 0,
    timbreA: 'steel',
    timbreB: 'bowl',
    breathing: false,
  },
  {
    id: 'breath478',
    label: {
      'zh-Hant': '05 · 靜心呼吸 (4-7-8)',
      'zh-Hans': '05 · 静心呼吸 (4-7-8)',
      en: '05 · Breath 4-7-8 Drone',
      ms: '05 · Nafas 4-7-8',
      id: '05 · Napas 4-7-8',
    },
    slotsA: [4, 0, 13, 0],
    slotsB: [10, 0, 0, 3],
    driftPct: 0,
    bpm: 56,
    phaseDeg: 0,
    timbreA: 'bowl',
    timbreB: 'crystal',
    breathing: true,
  },
];

export const ASTRO_QUESTS = [
  {
    id: 'unison0',
    title: {
      'zh-Hant': '歸零重逢',
      'zh-Hans': '归零重逢',
      en: 'Zero Reunion',
      ms: 'Penyatuan Sifar',
      id: 'Reuni Nol',
    },
    desc: {
      'zh-Hant': '將偏移的外環 B 拖曳撥回 0° 同相鎖定。',
      'zh-Hans': '将偏移的外环 B 拖拽拨回 0° 同相锁定。',
      en: 'Scrub an offset outer orbit B back into 0° unison lock.',
      ms: 'Seret orbit luar B kembali ke kunci sefasa 0°.',
      id: 'Geser orbit luar B kembali ke kunci 0°.',
    },
  },
  {
    id: 'tri120',
    title: {
      'zh-Hant': '三角曼陀羅',
      'zh-Hans': '三角曼陀罗',
      en: 'Trigonal Mandala',
      ms: 'Mandala Segitiga',
      id: 'Mandala Trigonal',
    },
    desc: {
      'zh-Hant': '開啟緩慢移相 (Δ ≠ 0)，讓雙環劃過 120°／240° 三角和弦。',
      'zh-Hans': '开启缓慢移相 (Δ ≠ 0)，让双环划过 120°／240° 三角和弦。',
      en: 'Let gentle drift (Δ ≠ 0) weave across 120° or 240°.',
      ms: 'Biarkan hanyutan (Δ ≠ 0) melintasi 120° atau 240°.',
      id: 'Biarkan drift (Δ ≠ 0) melintasi 120° atau 240°.',
    },
  },
  {
    id: 'fifth3',
    title: {
      'zh-Hant': '五度星花',
      'zh-Hans': '五度星花',
      en: 'Triple Fifth Bloom',
      ms: 'Bunga Kuinta',
      id: 'Mekar Kuint',
    },
    desc: {
      'zh-Hant': '連續觸發 3 次同度／八度／四五度協和綻放。',
      'zh-Hans': '连续触发 3 次同度／八度／四五度协和绽放。',
      en: 'Trigger 3 consecutive unison, octave, P4, or P5 blooms.',
      ms: 'Cetuskan 3 bunga konsonan berturut-turut.',
      id: 'Picu 3 mekar konsonan berturut-turut.',
    },
  },
];

function loadSeals() {
  try {
    const raw = JSON.parse(localStorage.getItem(SEALS_STORAGE_KEY) || '{}');
    return {
      unison0: Boolean(raw.unison0),
      tri120: Boolean(raw.tri120),
      fifth3: Boolean(raw.fifth3),
    };
  } catch {
    return { unison0: false, tri120: false, fifth3: false };
  }
}

function saveSeals(seals) {
  try {
    localStorage.setItem(SEALS_STORAGE_KEY, JSON.stringify(seals));
  } catch {}
}

function isHarmonicAngle(deg) {
  const targets = [0, 90, 120, 180, 240, 270];
  for (const t of targets) {
    let d = Math.abs(wrapDeg(deg - t));
    if (d > 180) d = 360 - d;
    if (d <= 8) return t;
  }
  return -1;
}

function angularDistDeg(aDeg, bDeg) {
  let d = Math.abs(wrapDeg(aDeg - bDeg));
  return d > 180 ? 360 - d : d;
}

export function createAstrolabeEngine({
  canvas,
  stageEl,
  drumSvgEl,
  notes,
  playNote,
  onDrumPulse,
  onStagePulse,
  onStateChange,
  getThemeAccent,
  onQuestComplete,
}) {
  const ctx = canvas?.getContext('2d');
  const noteById = new Map(notes.map((n) => [n.id, n]));

  const defaultPreset = ASTRO_PRESETS[0];
  const astro = {
    active: false,
    running: false,
    presetId: defaultPreset.id,
    bpm: defaultPreset.bpm,
    slotsA: defaultPreset.slotsA.slice(),
    slotsB: defaultPreset.slotsB.slice(),
    timbreA: defaultPreset.timbreA,
    timbreB: defaultPreset.timbreB,
    driftPct: defaultPreset.driftPct,
    breathing: defaultPreset.breathing,
    editTarget: 'A', // 'A' | 'B'
    cursorA: 0,
    cursorB: 0,
    angleA: 0, // 0 = 12 o'clock meridian, clockwise positive
    angleB: 0,
    resonantCount: 0,
    consecConsonance: 0,
    wasOffsetForQuest: false,
    breathTime: 0,
    seals: loadSeals(),
  };

  // Visual trails, string-art chords, and harmonic blooms
  const wovenChords = []; // { ax, ay, bx, by, kind, age, maxAge } normalized to unit radius
  const blooms = [];      // { x, y, r, maxR, alpha, color, petals } normalized to unit radius
  const hitFlashesA = new Float32Array(12);
  const hitFlashesB = new Float32Array(12);

  let lastHitA = null; // { note, t }
  let lastHitB = null; // { note, t }
  let lastTrailAngle = 0;
  let rafId = 0;
  let lastT = performance.now();
  let lastUiEmit = 0;
  let harmonicCooldown = 0;

  // Stage geometry (updated by ResizeObserver)
  const geom = {
    w: 800,
    h: 560,
    cx: 400,
    cy: 264,
    ringA: 158,
    ringB: 198,
    drumVisualR: 128,
    drumScale: 0.54,
  };

  // Dragging state for manual Orbit B scrubbing
  let scrubPointerId = null;
  let scrubLastAngle = 0;
  let lastSnapTarget = -1;

  function computeGeometry() {
    if (!canvas || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(240, rect.width);
    const h = Math.max(240, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
    }
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isMobile = w <= 720;
    const topSafe = isMobile ? 52 : 34;
    const bottomSafe = isMobile ? 124 : 88;
    const sideSafe = isMobile ? 18 : 34;
    const availW = Math.max(180, w - sideSafe * 2);
    const availH = Math.max(180, h - topSafe - bottomSafe);
    const ringB = Math.max(112, Math.min(availW * 0.45, availH * 0.45, 224));
    const ringA = ringB * 0.805;
    const drumVisualR = ringB * 0.625;

    geom.w = w;
    geom.h = h;
    geom.cx = w / 2;
    geom.cy = topSafe + availH / 2;
    geom.ringA = ringA;
    geom.ringB = ringB;
    geom.drumVisualR = drumVisualR;

    // Position the drum wrap cleanly centered on (cx, cy) & compute exact SVG scale
    if (drumSvgEl) {
      const baseDiam = Math.max(120, Math.min(h - (isMobile ? 66 : 66), w - (isMobile ? 8 : 24), 680));
      const desiredSvgSize = (drumVisualR / 0.459); // brass outer rim r=294 / half=320 => 0.91875 => diam*0.459
      const scale = clamp(desiredSvgSize / baseDiam, 0.36, 0.68);
      geom.drumScale = scale;
      stageEl.style.setProperty('--ed-astro-scale', scale.toFixed(3));
      const shiftY = geom.cy - h / 2;
      stageEl.style.setProperty('--ed-astro-shift-y', `${Math.round(shiftY)}px`);
    }
  }

  function getPhaseDeg() {
    return Math.round(wrapDeg(((astro.angleB - astro.angleA) * 180) / Math.PI));
  }

  function emitState(force = false) {
    const now = performance.now();
    if (!force && now - lastUiEmit < 90) return;
    lastUiEmit = now;
    onStateChange?.(getSnapshot());
  }

  function unlockSeal(id) {
    if (astro.seals[id]) return;
    astro.seals[id] = true;
    saveSeals(astro.seals);
    const meta = ASTRO_QUESTS.find((q) => q.id === id);
    onQuestComplete?.(id, meta);
    onStagePulse?.(0.75, 'gold');
    blooms.push({
      x: 0,
      y: 0,
      r: 0.25,
      maxR: 1.18,
      alpha: 0.95,
      color: '#f7deb0',
      petals: 12,
    });
    emitState(true);
  }

  function pushChord(angA, angB, kind = 'trail', maxAge = 18) {
    const rA = 0.805;
    const ax = Math.sin(angA) * rA;
    const ay = -Math.cos(angA) * rA;
    const bx = Math.sin(angB);
    const by = -Math.cos(angB);
    wovenChords.push({ ax, ay, bx, by, kind, age: 0, maxAge });
    if (wovenChords.length > 136) wovenChords.shift();
  }

  function seedPreviewWeb() {
    wovenChords.length = 0;
    const nA = Math.max(3, astro.slotsA.length);
    const nB = Math.max(3, astro.slotsB.length);
    const total = Math.max(nA, nB) * 5;
    const offRad = astro.angleB - astro.angleA;
    const ratio = nB / nA;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * TAU;
      const b = a * ratio + offRad + (astro.driftPct !== 0 ? (i / total) * 0.55 * Math.sign(astro.driftPct) : 0);
      pushChord(a, b, i % 4 === 0 ? 'harmonic' : i % 7 === 0 ? 'consonant' : 'trail', 999);
    }
  }

  function slotAngle(index, len) {
    return (index / Math.max(1, len)) * TAU;
  }

  function checkConsonance(nowMs) {
    if (!lastHitA || !lastHitB) return;
    if (Math.abs(lastHitA.t - lastHitB.t) > 165) return;
    const diff = Math.abs(lastHitA.note.midi - lastHitB.note.midi) % 12;
    if (diff === 0 || diff === 5 || diff === 7) {
      astro.resonantCount++;
      astro.consecConsonance++;
      const highNote = lastHitB.note.midi >= lastHitA.note.midi ? lastHitB.note : lastHitA.note;
      // Soft high-octave glass harmonic chime (quiet, guarded by voice cap in app)
      playNote?.(highNote, {
        timbre: 'crystal',
        velocity: 0.2,
        decayMul: 0.65,
        pan: 0,
        harmonicShimmer: true,
      });
      blooms.push({
        x: 0,
        y: -0.9,
        r: 0.08,
        maxR: 0.48,
        alpha: 0.92,
        color: '#f7deb0',
        petals: 6,
      });
      blooms.push({
        x: 0,
        y: 0,
        r: 0.62,
        maxR: 1.08,
        alpha: 0.46,
        color: getThemeAccent?.() || '#89dfd6',
        petals: 0,
      });
      onStagePulse?.(0.62, 'gold');
      pushChord(astro.angleA, astro.angleB, 'consonant', 24);
      if (astro.consecConsonance >= 3) unlockSeal('fifth3');
      // Prevent double-counting the same pair
      lastHitA = null;
      lastHitB = null;
      emitState(true);
    } else if (Math.abs(lastHitA.t - lastHitB.t) < 90) {
      astro.consecConsonance = 0;
      lastHitA = null;
      lastHitB = null;
    }
  }

  function triggerOrbitSlot(orbit, slotIdx, velocity = 0.72) {
    const slots = orbit === 'A' ? astro.slotsA : astro.slotsB;
    const noteId = slots[slotIdx % slots.length];
    if (!noteId) return;
    const note = noteById.get(noteId);
    if (!note) return;

    const nowMs = performance.now();
    const timbre = orbit === 'A' ? astro.timbreA : astro.timbreB;
    const bpmScale = clamp(104 / Math.max(48, astro.bpm), 0.62, 1.05);
    const decayMul = clamp(bpmScale * (orbit === 'A' ? 0.78 : 0.72), 0.56, 0.92);
    const pan = orbit === 'A' ? -0.34 : 0.34;

    playNote?.(note, { timbre, velocity, decayMul, pan });
    onDrumPulse?.(note.id, velocity, orbit === 'A' ? (getThemeAccent?.() || '#89dfd6') : '#f7deb0');

    if (orbit === 'A') {
      hitFlashesA[slotIdx] = 1;
      lastHitA = { note, t: nowMs };
    } else {
      hitFlashesB[slotIdx] = 1;
      lastHitB = { note, t: nowMs };
    }

    pushChord(astro.angleA, astro.angleB, 'strike', 16);
    checkConsonance(nowMs);
  }

  function detectCrossings(prevAngle, nextAngle, len, orbit) {
    if (nextAngle === prevAngle || len <= 0) return;
    const step = TAU / len;
    const forward = nextAngle > prevAngle;
    const p = wrapRad(prevAngle);
    const n = wrapRad(nextAngle);
    for (let i = 0; i < len; i++) {
      const target = wrapRad(i * step);
      let crossed = false;
      if (forward) {
        if (n >= p) crossed = target > p && target <= n;
        else crossed = target > p || target <= n;
      } else {
        if (n <= p) crossed = target < p && target >= n;
        else crossed = target < p || target >= n;
      }
      if (crossed) {
        triggerOrbitSlot(orbit, i, orbit === 'A' ? 0.74 : 0.64);
      }
    }
  }

  function update(dt) {
    astro.breathTime = (astro.breathTime + dt) % 19;
    harmonicCooldown = Math.max(0, harmonicCooldown - dt);

    for (let i = 0; i < 12; i++) {
      if (hitFlashesA[i] > 0) hitFlashesA[i] = Math.max(0, hitFlashesA[i] - dt * 2.8);
      if (hitFlashesB[i] > 0) hitFlashesB[i] = Math.max(0, hitFlashesB[i] - dt * 2.8);
    }

    // Age woven string-art chords gracefully
    for (let i = wovenChords.length - 1; i >= 0; i--) {
      const c = wovenChords[i];
      if (c.maxAge < 900) {
        c.age += dt;
        if (c.age >= c.maxAge) wovenChords.splice(i, 1);
      }
    }
    for (let i = blooms.length - 1; i >= 0; i--) {
      const b = blooms[i];
      b.r += (b.maxR - b.r) * Math.min(1, dt * 3.8);
      b.alpha -= dt * 0.9;
      if (b.alpha <= 0.01) blooms.splice(i, 1);
    }

    if (astro.running) {
      // Base angular velocity: 1 revolution = slotsA.length eighth-note steps
      const revSecA = Math.max(1.2, (astro.slotsA.length * 60) / (astro.bpm * 2));
      const baseOmega = TAU / revSecA;
      const driftRatio = astro.driftPct / 100;
      const prevA = astro.angleA;
      const prevB = astro.angleB;

      astro.angleA = wrapRad(astro.angleA + baseOmega * dt);
      if (scrubPointerId === null) {
        astro.angleB = wrapRad(astro.angleB + baseOmega * (1 + driftRatio) * dt);
      }

      detectCrossings(prevA, astro.angleA, astro.slotsA.length, 'A');
      if (scrubPointerId === null) {
        detectCrossings(prevB, astro.angleB, astro.slotsB.length, 'B');
      }

      // Draw continuous silky phase-mandala guilloché threads
      if (Math.abs(astro.angleA - lastTrailAngle) >= 0.24 || (astro.angleA < lastTrailAngle)) {
        lastTrailAngle = astro.angleA;
        pushChord(astro.angleA, astro.angleB, 'trail', 22);
      }

      const diffDeg = getPhaseDeg();
      const harm = isHarmonicAngle(diffDeg);
      if (diffDeg >= 25 && diffDeg <= 335) astro.wasOffsetForQuest = true;

      if (harm >= 0 && harmonicCooldown <= 0) {
        harmonicCooldown = 1.6;
        pushChord(astro.angleA, astro.angleB, 'harmonic', 26);
        if ((harm === 120 || harm === 240) && Math.abs(astro.driftPct) >= 0.15) {
          unlockSeal('tri120');
        }
      }
      emitState(false);
    }
  }

  function drawMandalaLayer(targetCtx, cx, cy, R, accentHex, { exportMode = false } = {}) {
    const rA = R * 0.805;
    const rB = R;
    const goldHex = '#f7deb0';

    // Subtle concentric celestial aura
    const aura = targetCtx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.18);
    aura.addColorStop(0, 'rgba(137, 223, 214, 0)');
    aura.addColorStop(0.7, exportMode ? 'rgba(226, 192, 130, 0.08)' : 'rgba(137, 223, 214, 0.045)');
    aura.addColorStop(1, 'rgba(4, 13, 20, 0)');
    targetCtx.fillStyle = aura;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, R * 1.18, 0, TAU);
    targetCtx.fill();

    // 4-7-8 Breathing halo guide (Preset 05)
    if (astro.breathing && !exportMode) {
      const bt = astro.breathTime;
      let p = 0;
      let phaseAlpha = 0.25;
      if (bt < 4) {
        p = bt / 4; // Inhale
        phaseAlpha = 0.18 + p * 0.34;
      } else if (bt < 11) {
        p = 1; // Hold
        phaseAlpha = 0.52;
      } else {
        p = 1 - (bt - 11) / 8; // Exhale
        phaseAlpha = 0.16 + p * 0.34;
      }
      targetCtx.save();
      targetCtx.strokeStyle = `rgba(137, 223, 214, ${phaseAlpha.toFixed(2)})`;
      targetCtx.lineWidth = 2 + p * 5;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, R * (1.03 + p * 0.11), 0, TAU);
      targetCtx.stroke();
      targetCtx.restore();
    }

    // Woven string-art interference chords
    targetCtx.save();
    targetCtx.lineCap = 'round';
    for (let i = 0; i < wovenChords.length; i++) {
      const c = wovenChords[i];
      const life = c.maxAge >= 900 ? 0.65 : clamp(1 - c.age / c.maxAge, 0, 1);
      const ax = cx + c.ax * R;
      const ay = cy + c.ay * R;
      const bx = cx + c.bx * R;
      const by = cy + c.by * R;

      if (c.kind === 'consonant') {
        targetCtx.strokeStyle = `rgba(247, 222, 176, ${(life * (exportMode ? 0.85 : 0.72)).toFixed(3)})`;
        targetCtx.lineWidth = exportMode ? 2.2 : 1.9;
      } else if (c.kind === 'harmonic') {
        targetCtx.strokeStyle = `rgba(137, 223, 214, ${(life * (exportMode ? 0.62 : 0.52)).toFixed(3)})`;
        targetCtx.lineWidth = exportMode ? 1.6 : 1.3;
      } else if (c.kind === 'strike') {
        targetCtx.strokeStyle = `rgba(247, 222, 176, ${(life * (exportMode ? 0.45 : 0.36)).toFixed(3)})`;
        targetCtx.lineWidth = exportMode ? 1.3 : 1.05;
      } else {
        targetCtx.strokeStyle = `rgba(137, 223, 214, ${(life * (exportMode ? 0.38 : 0.16)).toFixed(3)})`;
        targetCtx.lineWidth = exportMode ? 1.1 : 0.85;
      }
      targetCtx.beginPath();
      targetCtx.moveTo(ax, ay);
      targetCtx.lineTo(bx, by);
      targetCtx.stroke();
    }
    targetCtx.restore();

    // Engraved degree ticks around outer bezel
    targetCtx.save();
    for (let d = 0; d < 360; d += 15) {
      const rad = (d * Math.PI) / 180 - HALF_PI;
      const major = d % 90 === 0 || d % 120 === 0;
      const r0 = R + (major ? 4 : 5);
      const r1 = R + (major ? 14 : 9);
      targetCtx.strokeStyle = major ? 'rgba(247, 222, 176, 0.58)' : 'rgba(226, 192, 130, 0.2)';
      targetCtx.lineWidth = major ? 1.4 : 0.9;
      targetCtx.beginPath();
      targetCtx.moveTo(cx + Math.cos(rad) * r0, cy + Math.sin(rad) * r0);
      targetCtx.lineTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
      targetCtx.stroke();
    }
    targetCtx.restore();

    // Orbit A track (Jade · Inner Anchor)
    targetCtx.save();
    targetCtx.strokeStyle = astro.editTarget === 'A'
      ? accentHex
      : 'rgba(137, 223, 214, 0.42)';
    targetCtx.lineWidth = astro.editTarget === 'A' ? 2.2 : 1.3;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, rA, 0, TAU);
    targetCtx.stroke();

    // Orbit B track (Gold · Outer Drifter — draggable wheel!)
    targetCtx.strokeStyle = astro.editTarget === 'B'
      ? goldHex
      : 'rgba(247, 222, 176, 0.48)';
    targetCtx.lineWidth = astro.editTarget === 'B' ? 2.4 : 1.6;
    targetCtx.setLineDash([7, 5]);
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, rB, 0, TAU);
    targetCtx.stroke();
    targetCtx.setLineDash([]);
    targetCtx.restore();

    // Live tether chord between current cursors
    const cax = cx + Math.sin(astro.angleA) * rA;
    const cay = cy - Math.cos(astro.angleA) * rA;
    const cbx = cx + Math.sin(astro.angleB) * rB;
    const cby = cy - Math.cos(astro.angleB) * rB;
    const diffDeg = getPhaseDeg();
    const locked = isHarmonicAngle(diffDeg) >= 0;

    targetCtx.save();
    targetCtx.strokeStyle = locked ? 'rgba(247, 222, 176, 0.85)' : 'rgba(226, 192, 130, 0.42)';
    targetCtx.lineWidth = locked ? 2.2 : 1.3;
    targetCtx.beginPath();
    targetCtx.moveTo(cax, cay);
    targetCtx.lineTo(cbx, cby);
    targetCtx.stroke();
    targetCtx.restore();

    // 12 o'clock Meridian Resonance Needle
    targetCtx.save();
    const nGrad = targetCtx.createLinearGradient(cx, cy - rB - 18, cx, cy - R * 0.62);
    nGrad.addColorStop(0, '#f7deb0');
    nGrad.addColorStop(0.5, accentHex);
    nGrad.addColorStop(1, 'rgba(137, 223, 214, 0.15)');
    targetCtx.strokeStyle = nGrad;
    targetCtx.lineWidth = exportMode ? 2.4 : 2;
    targetCtx.beginPath();
    targetCtx.moveTo(cx, cy - rB - 14);
    targetCtx.lineTo(cx, cy - R * 0.63);
    targetCtx.stroke();
    // Diamond crest at top of meridian
    const dy = cy - rB - 16;
    targetCtx.fillStyle = goldHex;
    targetCtx.beginPath();
    targetCtx.moveTo(cx, dy - 7);
    targetCtx.lineTo(cx + 6, dy);
    targetCtx.lineTo(cx, dy + 7);
    targetCtx.lineTo(cx - 6, dy);
    targetCtx.closePath();
    targetCtx.fill();
    targetCtx.restore();

    // Draw pearl slot nodes for Orbit A & B (rotated so slot i crosses 12 o'clock at angle = i*step)
    const drawSlots = (slots, radius, phaseAngle, color, flashes, isEditing, cursorIdx) => {
      const len = slots.length;
      for (let i = 0; i < len; i++) {
        // Slot i sits at angular offset (phaseAngle - i*step) so it passes 12 o'clock when phaseAngle === i*step
        const theta = wrapRad(phaseAngle - slotAngle(i, len));
        const sx = cx + Math.sin(theta) * radius;
        const sy = cy - Math.cos(theta) * radius;
        const nid = slots[i];
        const note = nid ? noteById.get(nid) : null;
        const flash = flashes[i] || 0;
        const isCursor = isEditing && i === cursorIdx && !exportMode;

        const baseR = exportMode ? 9 : (isCursor ? 11.5 : 9.5);
        const nodeR = baseR + flash * 5;

        if (flash > 0.05) {
          targetCtx.save();
          targetCtx.strokeStyle = color;
          targetCtx.globalAlpha = flash * 0.72;
          targetCtx.lineWidth = 2;
          targetCtx.beginPath();
          targetCtx.arc(sx, sy, nodeR + 6 + (1 - flash) * 14, 0, TAU);
          targetCtx.stroke();
          targetCtx.restore();
        }

        targetCtx.save();
        if (isCursor) {
          targetCtx.strokeStyle = '#ffffff';
          targetCtx.lineWidth = 1.6;
          targetCtx.beginPath();
          targetCtx.arc(sx, sy, nodeR + 4, 0, TAU);
          targetCtx.stroke();
        }

        if (note) {
          targetCtx.fillStyle = '#071723';
          targetCtx.strokeStyle = color;
          targetCtx.lineWidth = flash > 0.15 ? 2.8 : 1.8;
          targetCtx.beginPath();
          targetCtx.arc(sx, sy, nodeR, 0, TAU);
          targetCtx.fill();
          targetCtx.stroke();

          targetCtx.fillStyle = '#f8f2e4';
          targetCtx.font = `700 ${exportMode ? 10 : 10.5}px "JetBrains Mono", "Plus Jakarta Sans", sans-serif`;
          targetCtx.textAlign = 'center';
          targetCtx.textBaseline = 'middle';
          targetCtx.fillText(note.label, sx, sy + 0.5);
        } else {
          // Rest slot (hollow bead)
          targetCtx.fillStyle = 'rgba(5, 16, 25, 0.75)';
          targetCtx.strokeStyle = 'rgba(226, 192, 130, 0.34)';
          targetCtx.lineWidth = 1.2;
          targetCtx.beginPath();
          targetCtx.arc(sx, sy, exportMode ? 5 : 6, 0, TAU);
          targetCtx.fill();
          targetCtx.stroke();
        }
        targetCtx.restore();
      }
    };

    drawSlots(astro.slotsA, rA, astro.angleA, accentHex, hitFlashesA, astro.editTarget === 'A', astro.cursorA);
    drawSlots(astro.slotsB, rB, astro.angleB, goldHex, hitFlashesB, astro.editTarget === 'B', astro.cursorB);

    // Subtle brass scrub grip dot on Orbit B opposite the meridian for intuitive drag affordance
    if (!exportMode) {
      const gx = cx + Math.sin(astro.angleB + Math.PI) * rB;
      const gy = cy - Math.cos(astro.angleB + Math.PI) * rB;
      targetCtx.save();
      targetCtx.fillStyle = 'rgba(247, 222, 176, 0.25)';
      targetCtx.strokeStyle = 'rgba(247, 222, 176, 0.72)';
      targetCtx.lineWidth = 1.2;
      targetCtx.beginPath();
      targetCtx.arc(gx, gy, 5.5, 0, TAU);
      targetCtx.fill();
      targetCtx.stroke();
      targetCtx.restore();
    }

    // Consonance Blooms (Electroplankton-style expanding lotus petals)
    for (let i = 0; i < blooms.length; i++) {
      const b = blooms[i];
      const bx = cx + b.x * R;
      const by = cy + b.y * R;
      const br = b.r * R;
      targetCtx.save();
      targetCtx.globalAlpha = clamp(b.alpha, 0, 1);
      targetCtx.strokeStyle = b.color;
      targetCtx.lineWidth = b.petals > 0 ? 2 : 1.4;
      targetCtx.beginPath();
      targetCtx.arc(bx, by, br, 0, TAU);
      targetCtx.stroke();
      if (b.petals > 0) {
        for (let p = 0; p < b.petals; p++) {
          const pa = (p / b.petals) * TAU + b.r * 0.6;
          targetCtx.beginPath();
          targetCtx.arc(bx + Math.cos(pa) * br * 0.48, by + Math.sin(pa) * br * 0.48, br * 0.28, 0, TAU);
          targetCtx.stroke();
        }
      }
      targetCtx.restore();
    }
  }

  function render() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, geom.w, geom.h);
    if (!astro.active) return;
    const accentHex = getThemeAccent?.() || '#89dfd6';
    drawMandalaLayer(ctx, geom.cx, geom.cy, geom.ringB, accentHex, { exportMode: false });
  }

  function tick(now) {
    if (!astro.active || document.hidden) {
      rafId = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (astro.active && !document.hidden && !rafId) {
      lastT = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  // Pointer scrubbing on outer Orbit B band attached to stageEl so #drumSvg remains 100% native
  function pointerAngle(e) {
    const r = stageEl.getBoundingClientRect();
    const x = e.clientX - r.left - geom.cx;
    const y = e.clientY - r.top - geom.cy;
    return { dist: Math.hypot(x, y), angle: wrapRad(Math.atan2(x, -y)) };
  }

  function findSlotHit(x, y) {
    const check = (slots, radius, phaseAngle, orbit) => {
      for (let i = 0; i < slots.length; i++) {
        const theta = wrapRad(phaseAngle - slotAngle(i, slots.length));
        const sx = geom.cx + Math.sin(theta) * radius;
        const sy = geom.cy - Math.cos(theta) * radius;
        if (Math.hypot(x - sx, y - sy) <= 18) return { orbit, index: i };
      }
      return null;
    };
    return check(astro.slotsB, geom.ringB, astro.angleB, 'B')
      || check(astro.slotsA, geom.ringA, astro.angleA, 'A');
  }

  function onStagePointerDown(e) {
    if (!astro.active) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest?.('.ed-tongue, button, input, select, aside, .ed-stage-dock, .relic-wrap, .ed-hud-left, .ed-summary-modal')) {
      return;
    }
    const r = stageEl.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;

    // 1. Direct tap on an orbit slot selects it as the active seed cursor
    const hit = findSlotHit(px, py);
    if (hit) {
      e.preventDefault();
      astro.editTarget = hit.orbit;
      if (hit.orbit === 'A') astro.cursorA = hit.index;
      else astro.cursorB = hit.index;
      emitState(true);
      return;
    }

    // 2. Grab anywhere near outer Orbit B ring to manually scrub phase angle!
    const { dist, angle } = pointerAngle(e);
    if (dist >= geom.ringB - 28 && dist <= geom.ringB + 36) {
      e.preventDefault();
      scrubPointerId = e.pointerId;
      scrubLastAngle = angle;
      lastSnapTarget = -1;
      stageEl.setPointerCapture?.(e.pointerId);
      stageEl.classList.add('is-scrubbing-orbit');
    }
  }

  function onStagePointerMove(e) {
    if (!astro.active || scrubPointerId !== e.pointerId) return;
    const { angle } = pointerAngle(e);
    let delta = angle - scrubLastAngle;
    if (delta > Math.PI) delta -= TAU;
    if (delta < -Math.PI) delta += TAU;
    scrubLastAngle = angle;

    const prevB = astro.angleB;
    astro.angleB = wrapRad(astro.angleB + delta);
    detectCrossings(prevB, astro.angleB, astro.slotsB.length, 'B');
    pushChord(astro.angleA, astro.angleB, 'trail', 20);

    const diffDeg = getPhaseDeg();
    if (diffDeg >= 25 && diffDeg <= 335) astro.wasOffsetForQuest = true;

    const harm = isHarmonicAngle(diffDeg);
    if (harm >= 0 && harm !== lastSnapTarget) {
      lastSnapTarget = harm;
      blooms.push({ x: 0, y: 0, r: 0.96, maxR: 1.07, alpha: 0.55, color: '#f7deb0', petals: 0 });
      onStagePulse?.(0.38, 'gold');
      if (harm === 0 && astro.wasOffsetForQuest) unlockSeal('unison0');
    } else if (harm < 0) {
      lastSnapTarget = -1;
    }
    emitState(false);
  }

  function onStagePointerUp(e) {
    if (scrubPointerId !== e.pointerId) return;
    scrubPointerId = null;
    stageEl.classList.remove('is-scrubbing-orbit');
    // Gentle magnetic snap to integer harmonic alignment if released nearby
    const diffDeg = getPhaseDeg();
    for (const target of [0, 90, 120, 180, 240, 270]) {
      if (angularDistDeg(diffDeg, target) <= 5) {
        astro.angleB = wrapRad(astro.angleA + (target * Math.PI) / 180);
        if (target === 0 && astro.wasOffsetForQuest) unlockSeal('unison0');
        break;
      }
    }
    emitState(true);
  }

  const ro = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => {
        if (astro.active) {
          computeGeometry();
          render();
        }
      })
    : null;
  if (ro && stageEl) ro.observe(stageEl);

  stageEl?.addEventListener('pointerdown', onStagePointerDown);
  stageEl?.addEventListener('pointermove', onStagePointerMove);
  stageEl?.addEventListener('pointerup', onStagePointerUp);
  stageEl?.addEventListener('pointercancel', onStagePointerUp);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && astro.active) {
      ensureLoop();
    }
  });
  window.addEventListener('pagehide', () => {
    astro.running = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
  });

  // Public API
  function setActive(on) {
    astro.active = Boolean(on);
    if (astro.active) {
      computeGeometry();
      if (!wovenChords.length) seedPreviewWeb();
      ensureLoop();
      emitState(true);
    } else {
      astro.running = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (ctx) ctx.clearRect(0, 0, geom.w, geom.h);
      stageEl?.style.removeProperty('--ed-astro-scale');
      stageEl?.style.removeProperty('--ed-astro-shift-y');
    }
  }

  function setRunning(run) {
    astro.running = Boolean(run);
    if (astro.running) {
      if (!astro.active) setActive(true);
      ensureLoop();
    }
    emitState(true);
  }

  function applyPreset(presetId) {
    const p = ASTRO_PRESETS.find((x) => x.id === presetId) || ASTRO_PRESETS[0];
    astro.presetId = p.id;
    astro.slotsA = p.slotsA.slice();
    astro.slotsB = p.slotsB.slice();
    astro.driftPct = p.driftPct;
    astro.bpm = p.bpm;
    astro.angleA = 0;
    astro.angleB = wrapRad((p.phaseDeg * Math.PI) / 180);
    astro.timbreA = p.timbreA;
    astro.timbreB = p.timbreB;
    astro.breathing = Boolean(p.breathing);
    astro.cursorA = 0;
    astro.cursorB = 0;
    astro.consecConsonance = 0;
    astro.wasOffsetForQuest = p.phaseDeg >= 25 && p.phaseDeg <= 335;
    seedPreviewWeb();
    emitState(true);
  }

  function seedNote(noteId) {
    const valid = noteId === 0 || noteById.has(noteId);
    if (!valid) return;
    if (astro.editTarget === 'A') {
      astro.slotsA[astro.cursorA] = noteId;
      hitFlashesA[astro.cursorA] = 1;
      astro.cursorA = (astro.cursorA + 1) % astro.slotsA.length;
    } else {
      astro.slotsB[astro.cursorB] = noteId;
      hitFlashesB[astro.cursorB] = 1;
      astro.cursorB = (astro.cursorB + 1) % astro.slotsB.length;
    }
    emitState(true);
  }

  function stepPhase(steps = 1) {
    const prevDiff = getPhaseDeg();
    if (prevDiff >= 25 && prevDiff <= 335) astro.wasOffsetForQuest = true;
    const stepRad = (TAU / Math.max(1, astro.slotsB.length)) * steps;
    const prevB = astro.angleB;
    astro.angleB = wrapRad(astro.angleB + stepRad);
    detectCrossings(prevB, astro.angleB, astro.slotsB.length, 'B');
    pushChord(astro.angleA, astro.angleB, 'harmonic', 22);
    const nextDiff = getPhaseDeg();
    if (nextDiff >= 25 && nextDiff <= 335) astro.wasOffsetForQuest = true;
    if (nextDiff <= 8 || nextDiff >= 352) {
      if (astro.wasOffsetForQuest) unlockSeal('unison0');
    }
    blooms.push({ x: 0, y: 0, r: 0.94, maxR: 1.06, alpha: 0.5, color: '#f7deb0', petals: 0 });
    emitState(true);
  }

  function syncZero() {
    const prevDiff = getPhaseDeg();
    if (prevDiff >= 25 && prevDiff <= 335) astro.wasOffsetForQuest = true;
    astro.angleB = astro.angleA;
    astro.driftPct = 0;
    blooms.push({ x: 0, y: 0, r: 0.55, maxR: 1.12, alpha: 0.65, color: '#f7deb0', petals: 8 });
    pushChord(astro.angleA, astro.angleB, 'consonant', 20);
    if (astro.wasOffsetForQuest) unlockSeal('unison0');
    emitState(true);
  }

  function importFromHits(hits) {
    if (!Array.isArray(hits) || !hits.length) return 0;
    const valid = hits.filter((h) => h && noteById.has(Number(h.id)));
    if (!valid.length) return 0;
    const count = Math.min(8, Math.max(3, valid.length));
    const sampled = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.min(valid.length - 1, Math.floor((i * valid.length) / count));
      sampled.push(Number(valid[idx].id));
    }
    if (astro.editTarget === 'A') {
      astro.slotsA = sampled;
      astro.cursorA = 0;
    } else {
      astro.slotsB = sampled;
      astro.cursorB = 0;
    }
    seedPreviewWeb();
    emitState(true);
    return count;
  }

  function getSnapshot() {
    return {
      preset: astro.presetId,
      bpm: astro.bpm,
      slotsA: astro.slotsA.slice(),
      slotsB: astro.slotsB.slice(),
      timbreA: astro.timbreA,
      timbreB: astro.timbreB,
      drift: Number(astro.driftPct.toFixed(1)),
      phaseDeg: getPhaseDeg(),
      editTarget: astro.editTarget,
      cursorA: astro.cursorA,
      cursorB: astro.cursorB,
      running: astro.running,
      breathing: astro.breathing,
      breathTime: astro.breathTime,
      resonantCount: astro.resonantCount,
      seals: { ...astro.seals },
      sealCount: Object.values(astro.seals).filter(Boolean).length,
    };
  }

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return false;
    const sanitizeSlots = (arr, fallback) => {
      if (!Array.isArray(arr)) return fallback.slice();
      const cleaned = arr.slice(0, 8).map((v) => {
        const n = Math.round(Number(v));
        return n === 0 || noteById.has(n) ? n : 0;
      });
      return cleaned.length >= 3 ? cleaned : fallback.slice();
    };
    if (ASTRO_PRESETS.some((p) => p.id === cfg.preset)) {
      astro.presetId = cfg.preset;
      const pm = ASTRO_PRESETS.find((p) => p.id === cfg.preset);
      astro.breathing = Boolean(pm?.breathing);
    }
    if (typeof cfg.bpm === 'number' && Number.isFinite(cfg.bpm)) astro.bpm = Math.round(clamp(cfg.bpm, 48, 160));
    astro.slotsA = sanitizeSlots(cfg.slotsA, astro.slotsA);
    astro.slotsB = sanitizeSlots(cfg.slotsB, astro.slotsB);
    if (['steel', 'bowl', 'crystal'].includes(cfg.timbreA)) astro.timbreA = cfg.timbreA;
    if (['steel', 'bowl', 'crystal'].includes(cfg.timbreB)) astro.timbreB = cfg.timbreB;
    if (typeof cfg.drift === 'number' && Number.isFinite(cfg.drift)) astro.driftPct = Math.round(clamp(cfg.drift, -3, 3) * 10) / 10;
    if (typeof cfg.phaseDeg === 'number' && Number.isFinite(cfg.phaseDeg)) {
      astro.angleA = 0;
      astro.angleB = wrapRad((wrapDeg(cfg.phaseDeg) * Math.PI) / 180);
    }
    seedPreviewWeb();
    emitState(true);
    return true;
  }

  function renderMandalaToCanvas(targetCtx, cx, cy, radius) {
    if (!wovenChords.length) seedPreviewWeb();
    drawMandalaLayer(targetCtx, cx, cy, radius, getThemeAccent?.() || '#89dfd6', { exportMode: true });
  }

  return {
    setActive,
    setRunning,
    applyPreset,
    seedNote,
    setEditTarget(t) {
      if (t === 'A' || t === 'B') { astro.editTarget = t; emitState(true); }
    },
    setDrift(v) {
      const n = Math.round(clamp(Number(v) || 0, -3, 3) * 10) / 10;
      astro.driftPct = Math.abs(n) <= 0.05 ? 0 : n;
      emitState(true);
    },
    setBpm(v) {
      astro.bpm = Math.round(clamp(Number(v) || 104, 48, 160));
      emitState(true);
    },
    setTimbreB(t) {
      if (['steel', 'bowl', 'crystal'].includes(t)) { astro.timbreB = t; emitState(true); }
    },
    stepPhase,
    syncZero,
    importFromHits,
    getSnapshot,
    applyConfig,
    refreshGeometry: computeGeometry,
    renderMandalaToCanvas,
    destroy() {
      astro.active = false;
      astro.running = false;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      stageEl?.removeEventListener('pointerdown', onStagePointerDown);
      stageEl?.removeEventListener('pointermove', onStagePointerMove);
      stageEl?.removeEventListener('pointerup', onStagePointerUp);
      stageEl?.removeEventListener('pointercancel', onStagePointerUp);
    },
  };
}

/**
 * Generates a 1200×680 SkyWolf Conservatory Mandala Phase Art PNG
 * featuring the player's actual woven geometric string-art mandala.
 */
export function exportAstrolabeCardPng({
  presetName = 'Phase I',
  phaseDeg = 0,
  driftPct = 0,
  bpm = 112,
  timbreA = 'STEEL',
  timbreB = 'CRYSTAL',
  resonantCount = 0,
  sealCount = 0,
  accent = '#89dfd6',
  renderMandala,
  filename = 'skywolf-phase-mandala.png',
} = {}) {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 680;
  const ctx = c.getContext('2d');
  if (!ctx) return false;

  // Deep celestial Aetheria radial backdrop
  const bg = ctx.createRadialGradient(870, 340, 20, 620, 340, 820);
  bg.addColorStop(0, '#14394e');
  bg.addColorStop(0.55, '#071622');
  bg.addColorStop(1, '#030a11');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 680);

  // Delicate star specks
  ctx.fillStyle = 'rgba(247, 222, 176, 0.36)';
  for (let i = 0; i < 42; i++) {
    const x = ((i * 223) % 1120) + 40;
    const y = ((i * 157) % 600) + 40;
    const r = i % 4 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  // Double brass museum frame
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.62)';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 1140, 620);
  ctx.strokeStyle = 'rgba(137, 223, 214, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, 1120, 600);

  // Right medallion: live player-woven Phase Astrolabe Mandala!
  const mx = 875;
  const my = 340;
  const mr = 212;
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.26)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(mx, my, mr + 28, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = 'rgba(4, 13, 20, 0.56)';
  ctx.beginPath();
  ctx.arc(mx, my, mr + 22, 0, TAU);
  ctx.fill();
  // Inner drum emblem core — antique engraved 12-petal brass lotus rosette
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(mx, my, mr * 0.56, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(137, 223, 214, 0.22)';
  ctx.lineWidth = 1;
  for (let p = 0; p < 12; p++) {
    const pa = (p / 12) * TAU;
    ctx.beginPath();
    ctx.arc(mx + Math.cos(pa) * mr * 0.25, my + Math.sin(pa) * mr * 0.25, mr * 0.16, 0, TAU);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(247, 222, 176, 0.48)';
  ctx.lineWidth = 1.1;
  ctx.fillStyle = 'rgba(226, 192, 130, 0.14)';
  ctx.beginPath();
  ctx.arc(mx, my, mr * 0.14, 0, TAU);
  ctx.fill();
  ctx.stroke();
  renderMandala?.(ctx, mx, my, mr);
  ctx.restore();

  // Left typographic dossier
  ctx.fillStyle = accent;
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('SKYWOLF ACADEMY · PHASE ASTROLABE', 76, 108);

  ctx.fillStyle = '#f5ecd9';
  ctx.font = '600 54px "Cormorant Garamond", "Noto Serif TC", Georgia, serif';
  ctx.fillText('星瀾相位曼陀羅', 76, 186);

  ctx.fillStyle = '#e2c082';
  ctx.font = '500 24px "Noto Serif TC", "Plus Jakarta Sans", serif';
  ctx.fillText(String(presetName).slice(0, 26), 76, 236);

  ctx.fillStyle = '#9eb7bf';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(`${timbreA.toUpperCase()} × ${timbreB.toUpperCase()} · ${bpm} BPM`, 76, 276);

  ctx.strokeStyle = 'rgba(226, 192, 130, 0.36)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(76, 308);
  ctx.lineTo(580, 308);
  ctx.stroke();

  const stats = [
    ['PHASE ANGLE', `${phaseDeg}°`],
    ['DRIFT RATE Δ', `${driftPct >= 0 ? '+' : ''}${driftPct.toFixed(1)}%`],
    ['RESONANCE ✦', `${resonantCount}`],
    ['SEALS', `${sealCount} / 3`],
  ];
  stats.forEach(([lbl, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 76 + col * 260;
    const by = 336 + row * 116;
    ctx.fillStyle = 'rgba(13, 35, 50, 0.72)';
    ctx.strokeStyle = 'rgba(226, 192, 130, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(bx, by, 240, 96);
    ctx.strokeRect(bx, by, 240, 96);
    ctx.fillStyle = '#9eb7bf';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(lbl, bx + 18, by + 32);
    ctx.fillStyle = idx === 0 ? accent : '#f7deb0';
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.fillText(val, bx + 18, by + 70);
  });

  const dateStr = new Date().toISOString().slice(0, 10);
  ctx.fillStyle = '#6f8a94';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(`HUNT FOR TRUTH · ${dateStr}`, 76, 598);
  ctx.fillStyle = 'rgba(226, 192, 130, 0.76)';
  ctx.fillText('Navisk Skywoofer · SkyWolf Academy', 76, 622);

  try {
    const a = document.createElement('a');
    a.download = filename;
    a.href = c.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  }
}
