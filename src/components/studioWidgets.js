/**
 * Unified 5-Mode Interactive Workshop Console (Act III) + In-Place Jianpu Bridge (Act V).
 * Modes: 0 Beat Lab | 1 Piano & Chords | 2 Metronome | 3 Circle of Fifths | 4 Ear Quiz
 * Zero scroll hijacking: mini-lesson pills switch tabs in place; Jianpu 1=C / 1=F plays right in Act V.
 */

import {
  getAudioContext,
  midiToFreq,
  playGlassChord,
  playMetronomeClick,
  scheduleTimer,
  startBeatLab,
  stopAll,
  updateBeatHz,
} from '../audio/skywolfAudio.js';

const NOTE_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const CHORD_INTS = [
  [0, 4, 7],
  [0, 3, 7],
  [0, 3, 6],
  [0, 4, 8],
  [0, 4, 7, 10],
];
const MAJOR_SCALES = [
  'C D E F G A B',
  'G A B C D E F♯',
  'D E F♯ G A B C♯',
  'A B C♯ D E F♯ G♯',
  'E F♯ G♯ A B C♯ D♯',
  'B C♯ D♯ E F♯ G♯ A♯',
  'F♯ G♯ A♯ B C♯ D♯ E♯',
  'D♭ E♭ F G♭ A♭ B♭ C',
  'A♭ B♭ C D♭ E♭ F G',
  'E♭ F G A♭ B♭ C D',
  'B♭ C D E♭ F G A',
  'F G A B♭ C D E',
].map((s) => s.split(' '));

const STORAGE_KEY = 'skywolf-academy';

function saveEarScore(scoreText) {
  try {
    const db = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    db.ear = scoreText;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {}
}

export function initStudioWidgets({ getDict }) {
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];

  // --- Mode 0: Acoustics Beat Lab ---
  const hzInput = $('#hz');
  const envelopePath = $('#envelope');
  const freqEl = $('#freq');
  const rateEl = $('#rate');
  const labStateEl = $('#labstate');

  function plotBeat() {
    if (!hzInput || !envelopePath) return;
    const hz = parseFloat(hzInput.value);
    const d = hz - 440;
    updateBeatHz(hz);
    if (freqEl) freqEl.textContent = `${hz.toFixed(hz % 1 ? 1 : 0)} Hz`;
    if (rateEl) rateEl.textContent = d ? `${d.toFixed(d % 1 ? 1 : 0)} ${getDict().labBeatUnit}` : getDict().labBeatNone;
    const pts = [];
    for (let i = 0; i <= 250; i++) {
      const x = i * 2;
      const y = 58 * Math.abs(Math.cos((Math.PI * d * i) / 250));
      pts.push([x, y]);
    }
    const top = pts.map(([x, y]) => `${x},${(69 - y).toFixed(1)}`).join('L');
    const bot = [...pts].reverse().map(([x, y]) => `${x},${(69 + y).toFixed(1)}`).join('L');
    envelopePath.setAttribute('d', `M${top}L${bot}Z`);
  }

  hzInput?.addEventListener('input', plotBeat);
  $('#single')?.addEventListener('click', () => {
    stopMetro();
    startBeatLab(false, parseFloat(hzInput.value), () => {
      if (labStateEl) labStateEl.textContent = getDict().labStateStopped;
    });
    if (labStateEl) labStateEl.textContent = getDict().labStateSingle;
  });
  $('#both')?.addEventListener('click', () => {
    stopMetro();
    startBeatLab(true, parseFloat(hzInput.value), () => {
      if (labStateEl) labStateEl.textContent = getDict().labStateStopped;
    });
    if (labStateEl) labStateEl.textContent = getDict().labStateBoth;
  });
  $('#silence')?.addEventListener('click', () => {
    stopStudio();
    if (labStateEl) labStateEl.textContent = getDict().labStateStopped;
  });

  // --- Mode 1: Piano & Chords ---
  const rootSel = $('#root');
  const qualSel = $('#quality');
  const keysWrap = $('#keys');
  const statusEl = $('#status');
  const heardEl = $('#heard');
  const keyButtons = [];

  if (rootSel) NOTE_NAMES.forEach((n) => rootSel.add(new Option(n, n)));

  let whiteCount = 0;
  if (keysWrap) {
    for (let i = 0; i < 25; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      const label = NOTE_NAMES[i % 12] + (4 + Math.floor(i / 12));
      b.textContent = label;
      b.setAttribute('aria-label', label);
      if (label.includes('♭')) {
        b.className = 'black';
        b.style.left = `${(whiteCount / 15) * 100 - 2.25}%`;
      } else {
        whiteCount++;
      }
      b.onclick = () => {
        const midi = 60 + i;
        playGlassChord([midi], 0, () => {
          b.classList.add('hit');
          scheduleTimer(() => b.classList.remove('hit'), 380);
        });
        if (heardEl) heardEl.textContent = `${label} · ${midiToFreq(midi).toFixed(2)} Hz`;
      };
      keyButtons.push(b);
      keysWrap.append(b);
    }
  }

  function chordOffsets(r = rootSel?.selectedIndex || 0, q = qualSel?.selectedIndex || 0) {
    return CHORD_INTS[q].map((v) => v + r);
  }

  function spellChord(r, q) {
    const letters = 'CDEFGAB';
    return chordOffsets(r, q)
      .map((k, i) => {
        const j = (letters.indexOf(NOTE_NAMES[r][0]) + 2 * i) % 7;
        const d = ((k - [0, 2, 4, 5, 7, 9, 11][j] + 18) % 12) - 6;
        return letters[j] + (d < 0 ? '♭' : '♯').repeat(Math.abs(d));
      })
      .join(' · ');
  }

  function renderPiano() {
    if (!rootSel || !qualSel) return;
    const active = chordOffsets();
    keyButtons.forEach((b, i) => b.classList.toggle('chord', active.includes(i)));
    if (statusEl) statusEl.textContent = spellChord(rootSel.selectedIndex, qualSel.selectedIndex);
  }

  function auditionPiano(stepSec = 0) {
    stopStudio();
    const active = chordOffsets();
    playGlassChord(
      active.map((k) => 60 + k),
      stepSec,
      (midi) => {
        const idx = midi - 60;
        if (keyButtons[idx]) {
          keyButtons[idx].classList.add('hit');
          scheduleTimer(() => keyButtons[idx].classList.remove('hit'), 420);
        }
      }
    );
  }

  rootSel?.addEventListener('change', () => { stopStudio(); renderPiano(); });
  qualSel?.addEventListener('change', () => { stopStudio(); renderPiano(); });
  $('#arp')?.addEventListener('click', () => auditionPiano(0.32));
  $('#block')?.addEventListener('click', () => auditionPiano(0));

  // In-place Harmony compare inside Piano tab
  $('#demoC')?.addEventListener('click', () => { rootSel.selectedIndex = 0; qualSel.selectedIndex = 0; renderPiano(); auditionPiano(0); });
  $('#demoCm')?.addEventListener('click', () => { rootSel.selectedIndex = 0; qualSel.selectedIndex = 1; renderPiano(); auditionPiano(0); });

  // --- Mode 2: Metronome ---
  const bpmRange = $('#bpm-range');
  const bpmOut = $('#bpm-output');
  const meterSel = $('#meter');
  const runBtn = $('#run');
  const dotsEl = $('.dots');
  const unitEl = $('#unit');
  let metroTimer = null;
  let metroPlaying = false;
  let metroIdx = 0;
  let metroNext = 0;
  let taps = [];

  function stopMetro() {
    if (metroTimer) { clearInterval(metroTimer); metroTimer = null; }
    metroPlaying = false;
    if (runBtn) runBtn.textContent = getDict().btnStart;
    all('.dots i.lit').forEach((d) => d.classList.remove('lit'));
  }

  function stopStudio() {
    stopMetro();
    stopAll();
    keyButtons.forEach((b) => b.classList.remove('hit'));
  }

  function renderDots() {
    if (!meterSel || !dotsEl) return;
    const n = parseInt(meterSel.value, 10);
    dotsEl.innerHTML = '<i></i>'.repeat(n);
    if (unitEl) unitEl.textContent = n === 6 ? getDict().meterHint68 : getDict().meterHintNormal;
  }

  function metroLoop() {
    const ctx = getAudioContext();
    if (!ctx || !meterSel || !bpmRange) return;
    const n = parseInt(meterSel.value, 10);
    while (metroNext < ctx.currentTime + 0.09) {
      const j = metroIdx++ % n;
      const accent = j === 0 ? 2 : n === 6 && j === 3 ? 1 : 0;
      playMetronomeClick(accent, metroNext);
      const delay = Math.max(0, (metroNext - ctx.currentTime) * 1000);
      scheduleTimer(() => {
        all('.dots i').forEach((el, k) => el.classList.toggle('lit', k === j));
      }, delay);
      metroNext += 60 / Number(bpmRange.value) / (n === 6 ? 3 : 1);
    }
  }

  function startMetro() {
    stopStudio();
    const ctx = getAudioContext();
    if (!ctx) return;
    metroPlaying = true;
    metroIdx = 0;
    metroNext = ctx.currentTime + 0.03;
    if (runBtn) runBtn.textContent = getDict().btnStop;
    metroLoop();
    metroTimer = window.setInterval(metroLoop, 24);
  }

  function refreshBpm() {
    if (!bpmRange || !bpmOut) return;
    const v = Math.max(30, Math.min(240, Math.round(Number(bpmRange.value) || 80)));
    bpmRange.value = String(v);
    bpmOut.textContent = String(v);
    renderDots();
    if (metroPlaying) startMetro();
  }

  bpmRange?.addEventListener('input', refreshBpm);
  meterSel?.addEventListener('change', refreshBpm);
  $('#minus')?.addEventListener('click', () => { bpmRange.value = String(Number(bpmRange.value) - 1); refreshBpm(); });
  $('#plus')?.addEventListener('click', () => { bpmRange.value = String(Number(bpmRange.value) + 1); refreshBpm(); });
  runBtn?.addEventListener('click', () => (metroPlaying ? stopStudio() : startMetro()));
  $('#tap')?.addEventListener('click', () => {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2200) taps = [];
    taps.push(now);
    taps = taps.slice(-6);
    if (taps.length > 1) {
      bpmRange.value = String(Math.round((60000 * (taps.length - 1)) / (now - taps[0])));
      refreshBpm();
    }
  });

  // --- Mode 3: Circle of Fifths ---
  const dialEl = $('#dial');
  const centreEl = $('#centre');
  const tonicEl = $('#tonic');
  const scaleEl = $('#scale');
  const diatonicEl = $('#diatonic');
  const nowChordEl = $('#nowChord');
  let keyIdx = 0;

  function playDiatonic(j) {
    const r = (keyIdx * 7 + [0, 2, 4, 5, 7, 9, 11][j]) % 12;
    const q = [0, 1, 1, 0, 0, 1, 2][j];
    playGlassChord(chordOffsets(r, q).map((k) => 60 + k), 0);
    if (nowChordEl) nowChordEl.textContent = [0, 2, 4].map((n) => MAJOR_SCALES[keyIdx][(j + n) % 7]).join(' · ');
    all('#diatonic button').forEach((b, idx) => b.classList.toggle('on', idx === j));
  }

  function renderCircle(i = keyIdx) {
    keyIdx = i;
    const d = getDict();
    const s = MAJOR_SCALES[i];
    if (centreEl) centreEl.textContent = `${s[0]} ${d.circleMajorSuffix}`;
    if (tonicEl) {
      const acc = i === 0 ? d.circleNoAcc : i <= 6 ? `${i} ${d.circleSharp}` : `${12 - i} ${d.circleFlat}`;
      tonicEl.textContent = `${acc}　／　${d.circleRelMinor} ${s[5]}m`;
    }
    if (scaleEl) scaleEl.textContent = s.join('　');
    if (diatonicEl) {
      diatonicEl.replaceChildren();
      const romans = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
      const suf = ['', 'm', 'm', '', '', 'm', 'dim'];
      s.forEach((n, j) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = `${romans[j]} · ${n}${suf[j]}`;
        b.onclick = () => { stopStudio(); playDiatonic(j); };
        diatonicEl.append(b);
      });
    }
    if (nowChordEl) nowChordEl.textContent = d.circleHint;
    all('#dial button').forEach((b, j) => {
      b.classList.toggle('on', j === i);
      b.setAttribute('aria-pressed', String(j === i));
    });
  }

  if (dialEl) {
    MAJOR_SCALES.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = s[0];
      b.style.left = `${50 + 39.5 * Math.sin((i * Math.PI) / 6)}%`;
      b.style.top = `${50 - 39.5 * Math.cos((i * Math.PI) / 6)}%`;
      b.onclick = () => { stopStudio(); renderCircle(i); };
      dialEl.append(b);
    });
  }

  $('#cadence')?.addEventListener('click', () => {
    stopStudio();
    playDiatonic(4);
    scheduleTimer(() => playDiatonic(0), 1050);
  });

  // --- Mode 4: Ear Quiz ---
  let earQ = null;
  let earCorrect = 0;
  let earCount = 0;
  let earOpen = false;
  const askBtn = $('#ask');
  const againBtn = $('#again');
  const feedbackEl = $('#feedback');
  const pointsEl = $('#points');
  const answerBtns = all('#answer button');

  function updatePointsLabel() {
    if (pointsEl) pointsEl.textContent = `${getDict().earPointsPrefix} ${earCorrect} / ${earCount}`;
  }

  function playEarQ() {
    if (!earQ) return;
    stopStudio();
    playGlassChord(chordOffsets(earQ[0], earQ[1]).map((k) => 60 + k), 0);
  }

  askBtn?.addEventListener('click', () => {
    earQ = [Math.floor(Math.random() * 12), Math.floor(Math.random() * 2)];
    earOpen = true;
    if (feedbackEl) feedbackEl.textContent = '';
    askBtn.textContent = getDict().earNext;
    if (againBtn) againBtn.disabled = false;
    answerBtns.forEach((b) => { b.disabled = false; });
    playEarQ();
  });
  againBtn?.addEventListener('click', playEarQ);
  answerBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (!earOpen || !earQ) return;
      earOpen = false;
      const [r, q] = earQ;
      earCount++;
      if (q === i) earCorrect++;
      updatePointsLabel();
      saveEarScore(`${earCorrect} / ${earCount}`);
      const qLabel = getDict().qualities[q];
      if (feedbackEl) {
        feedbackEl.textContent = `${q === i ? getDict().earRight : getDict().earWrong} ${NOTE_NAMES[r]} ${qLabel}　${spellChord(r, q)}`;
      }
      answerBtns.forEach((b) => { b.disabled = true; });
    });
  });

  // --- Unified 5-Mode Tab Control (In-Place, Zero Scroll Jump) ---
  const tabBtns = all('#tabs button');
  const panels = all('[data-studio-panel]');
  const explainEl = $('#explain');
  const hashMap = ['beat', 'keyboard', 'metronome', 'fifths', 'ear'];
  let activeLesson = -1;

  function setTab(i) {
    stopStudio();
    const safeIdx = Math.max(0, Math.min(panels.length - 1, i));
    panels.forEach((p, idx) => { p.hidden = idx !== safeIdx; });
    tabBtns.forEach((b, idx) => {
      const active = idx === safeIdx;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
      b.tabIndex = active ? 0 : -1;
    });
    if (explainEl) explainEl.hidden = activeLesson < 0;
  }

  tabBtns.forEach((b, i) => {
    b.addEventListener('click', () => {
      activeLesson = -1;
      setTab(i);
    });
    b.addEventListener('keydown', (e) => {
      let next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabBtns.length - 1;
      if (next >= 0) {
        e.preventDefault();
        activeLesson = -1;
        setTab(next);
        tabBtns[next].focus();
      }
    });
  });

  function launchLesson(i) {
    activeLesson = i;
    const targetTab = i === 0 ? 1 : i === 1 ? 2 : 4;
    setTab(targetTab);
    if (explainEl) {
      explainEl.textContent = getDict().lessonExplains[i];
      explainEl.hidden = false;
    }
    if (i === 0) {
      rootSel.selectedIndex = 0;
      qualSel.selectedIndex = 0;
      renderPiano();
      auditionPiano(0);
      scheduleTimer(() => {
        qualSel.selectedIndex = 1;
        renderPiano();
        auditionPiano(0);
      }, 1450);
    } else if (i === 1) {
      meterSel.value = '3/4';
      bpmRange.value = '72';
      refreshBpm();
      startMetro();
    } else if (i === 2) {
      askBtn?.click();
    }
  }

  all('[data-lesson]').forEach((btn) => {
    btn.addEventListener('click', () => launchLesson(Number(btn.dataset.lesson)));
  });

  // --- Act V Inline Jianpu-to-Staff Audio Bridge (ZERO Scroll Jump!) ---
  const bridgeVisual = $('#bridge-visual');
  const bridgeBtnC = $('#bridgeC');
  const bridgeBtnF = $('#bridgeF');

  function renderBridgeTiles(key = 'C', litIdx = -1) {
    if (!bridgeVisual) return;
    const mapping = key === 'F'
      ? [['1', 'F'], ['3', 'A'], ['5', 'C']]
      : [['1', 'C'], ['3', 'E'], ['5', 'G']];
    bridgeVisual.replaceChildren();
    mapping.forEach(([num, letter], idx) => {
      const div = document.createElement('div');
      div.className = `bridge-note${idx === litIdx ? ' is-lit' : ''}`;
      div.textContent = `${num} → ${letter}`;
      bridgeVisual.append(div);
    });
  }

  function playBridge(key) {
    stopStudio();
    const notes = key === 'F' ? [65, 69, 72] : [60, 64, 67];
    bridgeBtnC?.classList.toggle('is-active', key === 'C');
    bridgeBtnF?.classList.toggle('is-active', key === 'F');
    renderBridgeTiles(key, -1);
    playGlassChord(notes, 0.36, (_m, i) => {
      renderBridgeTiles(key, i);
      scheduleTimer(() => { if (i === 2) renderBridgeTiles(key, -1); }, 650);
    });
  }

  bridgeBtnC?.addEventListener('click', () => playBridge('C'));
  bridgeBtnF?.addEventListener('click', () => playBridge('F'));
  renderBridgeTiles('C', -1);

  // Hash navigation (only on initial load or explicit hash change from external encyclopedia links)
  function openByHash() {
    const idx = hashMap.indexOf(location.hash.slice(1));
    if (idx >= 0) {
      activeLesson = -1;
      setTab(idx);
      $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' });
    }
  }
  window.addEventListener('hashchange', openByHash);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopStudio(); });

  function updateLabels() {
    const d = getDict();
    if (qualSel) [...qualSel.options].forEach((o, i) => { o.text = d.qualities[i] || o.text; });
    if (runBtn) runBtn.textContent = metroPlaying ? d.btnStop : d.btnStart;
    if (askBtn) askBtn.textContent = earOpen ? d.earNext : d.earAsk;
    answerBtns.forEach((b, i) => { b.textContent = d.qualities[i] || b.textContent; });
    tabBtns.forEach((b, i) => { b.textContent = d.workshopTabs[i] || b.textContent; });
    if (activeLesson >= 0 && explainEl) explainEl.textContent = d.lessonExplains[activeLesson];
    updatePointsLabel();
    renderDots();
    renderPiano();
    renderCircle(keyIdx);
    plotBeat();
  }

  updateLabels();
  setTab(0);
  if (location.hash) requestAnimationFrame(openByHash);

  return { setTab, updateLabels, stopStudio };
}
