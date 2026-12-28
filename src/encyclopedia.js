import './styles/academy.css';
import { getSavedLang, setSavedLang, SKYWOLF_I18N } from './i18n/skywolfI18n.js';
import { ENCYCLOPEDIA_TERMS, LEARNING_PATHS, parseTermGroups } from './data/encyclopediaData.js';
import { noteNameToMidi, playGlassChord, scheduleTimer, stopAll } from './audio/skywolfAudio.js';

const STORAGE_KEY = 'skywolf-academy';
let currentLang = getSavedLang();
let activeCat = 'all';
let filterKw = '';
let currentTerm = ENCYCLOPEDIA_TERMS.find((t) => t.id === 'major-triad') || ENCYCLOPEDIA_TERMS[0];

const getDict = () => SKYWOLF_I18N[currentLang] || SKYWOLF_I18N['zh-Hant'];

let db = { fav: [], recent: [], done: [], ear: '' };
try {
  db = { ...db, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
} catch {}

function saveDb() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch {}
  renderRecords();
}

function staffStep(note) {
  return parseInt(note.slice(-1), 10) * 7 + 'CDEFGAB'.indexOf(note[0]);
}

function renderStaffSvg(term) {
  const groups = parseTermGroups(term);
  const w = 96 + groups.length * 52;
  let out = '';
  [30, 40, 50, 60, 70].forEach((y) => {
    out += `<path d="M10 ${y}H${w}" stroke="#31414b" stroke-width="1.2"/>`;
  });
  out += '<text x="16" y="70" font-size="52" fill="#182a34">𝄞</text>';
  groups.forEach((group, i) => {
    let shifted = false;
    group.forEach((n, j) => {
      shifted = !!j && !shifted && staffStep(n) - staffStep(group[j - 1]) === 1;
      const base = 84 + i * 52;
      const x = base + (shifted ? 13 : 0);
      const y = 70 - (staffStep(n) - 30) * 5;
      for (let l = 80; l <= y; l += 10) {
        out += `<path d="M${x - 11} ${l}h22" stroke="#31414b" stroke-width="1.2"/>`;
      }
      if (y < 25) {
        for (let l = 20; l >= y; l -= 10) {
          out += `<path d="M${x - 11} ${l}h22" stroke="#31414b" stroke-width="1.2"/>`;
        }
      }
      out += `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="4.5" fill="none" stroke="#132533" stroke-width="2.2"/>`;
      if (n.length > 2) {
        out += `<text x="${base - 21}" y="${y + 5}" font-size="16" fill="#7c4716">${n[1] === '#' ? '♯' : '♭'}</text>`;
      }
    });
  });
  if (term.id === 'triple-time') {
    out += '<text x="79" y="22" font-size="18" fill="#7c4716">&gt;</text>';
  }
  const title = term.n[currentLang] || term.n['zh-Hant'];
  return `<svg class="staff-svg" viewBox="0 0 ${w + 12} 112" role="img" aria-label="${title} staff notation">${out}</svg>`;
}

function renderKeyboardSvg(term) {
  const on = new Set(parseTermGroups(term).flat().map(noteNameToMidi));
  let white = '';
  let black = '';
  for (let i = 0; i < 17; i++) {
    const o = 3 + Math.floor(i / 7);
    const L = 'CDEFGAB'[i % 7];
    const n = L + o;
    const isHit = on.has(noteNameToMidi(n));
    white += `<rect data-n="${n}" x="${i * 26}" width="25" height="96" rx="3" fill="${isHit ? '#89dfd6' : '#f5efe1'}" stroke="#b9b2a1" stroke-width="0.6"/>`;
    if ('CDFGA'.includes(L) && i < 16) {
      const b = `${L}#${o}`;
      const bHit = on.has(noteNameToMidi(b));
      black += `<rect data-n="${b}" x="${i * 26 + 17}" width="17" height="60" rx="2" fill="${bHit ? '#e2c082' : '#0b1925'}"/>`;
    }
  }
  return `<svg class="enc-keys" viewBox="0 0 442 96" role="img" aria-label="17-key keyboard">${white}${black}</svg>`;
}

function playTerm(term) {
  stopAll();
  const groups = parseTermGroups(term);
  groups.forEach((g, i) => {
    scheduleTimer(() => {
      playGlassChord(g.map(noteNameToMidi), 0);
    }, i * (term.mode === 'c' ? 920 : 420));
  });
}

function stepMeta(id) {
  const d = getDict();
  const term = ENCYCLOPEDIA_TERMS.find((t) => t.id === id);
  if (term) return { label: term.n[currentLang] || term.n['zh-Hant'], open: () => selectTerm(term, true) };
  const routeMap = {
    course: { label: d.courseTitle, open: () => { location.href = './#course'; } },
    piano: { label: d.tabs[0], open: () => { location.href = './#keyboard'; } },
    metro: { label: d.tabs[1], open: () => { location.href = './#metronome'; } },
    ear: { label: d.tabs[2], open: () => { location.href = './#ear'; } },
    fifth: { label: d.tabs[3], open: () => { location.href = './#fifths'; } },
    lab: { label: d.landmarks.lab[0], open: () => { location.href = './#lab'; } },
    third: { label: d.thirdTitle, open: () => { location.href = './#third'; } },
    lesson: { label: d.lessonsTitle, open: () => { location.href = './#lessons'; } },
  };
  return routeMap[id] || { label: id, open: () => {} };
}

function renderCategories() {
  const wrap = document.getElementById('sa-cats');
  if (!wrap) return;
  wrap.replaceChildren();
  const cats = getDict().encCats;
  Object.entries(cats).forEach(([key, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `term-chip${activeCat === key ? ' is-active' : ''}`;
    b.textContent = label;
    b.onclick = () => {
      activeCat = key;
      renderCategories();
      renderTermChips();
    };
    wrap.append(b);
  });
}

function renderTermChips() {
  const wrap = document.getElementById('sa-terms');
  if (!wrap) return;
  wrap.replaceChildren();
  const kw = filterKw.trim().toLowerCase();
  const filtered = ENCYCLOPEDIA_TERMS.filter((t) => {
    if (activeCat !== 'all' && t.cat !== activeCat) return false;
    if (!kw) return true;
    const hay = `${t.n['zh-Hant']} ${t.n['zh-Hans']} ${t.n.en} ${t.n.ms} ${t.n.id} ${t.d[currentLang] || ''}`.toLowerCase();
    return hay.includes(kw);
  });
  filtered.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `term-chip${currentTerm?.id === t.id ? ' is-active' : ''}`;
    b.textContent = t.n[currentLang] || t.n['zh-Hant'];
    b.onclick = () => selectTerm(t, true);
    wrap.append(b);
  });
}

function selectTerm(term, pushRecent = false) {
  currentTerm = term;
  if (pushRecent) {
    db.recent = [term.id, ...db.recent.filter((x) => x !== term.id)].slice(0, 6);
    saveDb();
  }
  const box = document.getElementById('sa-entry');
  if (!box) return;
  const d = getDict();
  const isFav = db.fav.includes(term.id);
  const title = term.n[currentLang] || term.n['zh-Hant'];
  const desc = term.d[currentLang] || term.d['zh-Hant'];

  box.innerHTML = `
    <div class="row-between">
      <div>
        <h3 style="font-size:30px;color:var(--parchment);">${title}</h3>
        <span class="kicker" style="margin-top:4px;">${term.n.en}</span>
      </div>
      <div class="row-flex">
        <button type="button" id="enc-play-btn" class="btn btn-primary">${d.encPlay}</button>
        <button type="button" id="enc-fav-btn" class="btn btn-celadon">${isFav ? d.encFaved : d.encFav}</button>
      </div>
    </div>
    <p class="section-lead" style="margin-top:12px;">${desc}</p>
    <div class="enc-svg-wrap">
      ${renderStaffSvg(term)}
      ${renderKeyboardSvg(term)}
    </div>
    <p class="hint" style="margin:4px 0 0;">${d.encKeysHint}</p>
  `;

  box.querySelector('#enc-play-btn').onclick = () => playTerm(term);
  box.querySelector('#enc-fav-btn').onclick = () => {
    db.fav = isFav ? db.fav.filter((x) => x !== term.id) : [...db.fav, term.id];
    saveDb();
    selectTerm(term, false);
  };
  box.querySelectorAll('[data-n]').forEach((rect) => {
    rect.onclick = () => playGlassChord([noteNameToMidi(rect.dataset.n)], 0);
  });

  renderTermChips();
}

function renderPath() {
  const levelSel = document.getElementById('sa-level');
  const goalSel = document.getElementById('sa-goal');
  const list = document.getElementById('sa-path');
  const bar = document.getElementById('sa-bar');
  if (!levelSel || !goalSel || !list || !bar) return;
  const levelIdx = Number(levelSel.value) || 0;
  let steps = [...(LEARNING_PATHS[goalSel.value] || LEARNING_PATHS.reading)];
  if (levelIdx === 1) steps = steps.slice(1);
  if (levelIdx === 2) steps = [...new Set([...steps, 'ear', 'course'])];

  list.replaceChildren();
  steps.forEach((id) => {
    const meta = stepMeta(id);
    const li = document.createElement('li');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = db.done.includes(id);
    cb.onchange = () => {
      db.done = cb.checked ? [...new Set([...db.done, id])] : db.done.filter((x) => x !== id);
      saveDb();
      renderPath();
    };
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-link';
    btn.style.background = 'none';
    btn.style.border = 'none';
    btn.style.padding = '0';
    btn.textContent = meta.label;
    btn.onclick = meta.open;
    li.append(cb, btn);
    list.append(li);
  });
  bar.max = steps.length || 1;
  bar.value = steps.filter((id) => db.done.includes(id)).length;
}

function renderRecords() {
  const wrap = document.getElementById('sa-records');
  if (!wrap) return;
  const d = getDict();
  wrap.replaceChildren();

  [[d.encMineFav, db.fav], [d.encMineRecent, db.recent]].forEach(([label, ids]) => {
    const row = document.createElement('div');
    const head = document.createElement('span');
    head.className = 'kicker';
    head.style.marginBottom = '6px';
    head.textContent = label;
    row.append(head);

    const chips = document.createElement('div');
    chips.className = 'row-flex';
    const valid = ids.filter((id) => ENCYCLOPEDIA_TERMS.some((t) => t.id === id));
    if (!valid.length) {
      const none = document.createElement('span');
      none.className = 'hint';
      none.style.margin = '0';
      none.textContent = d.encMineNone;
      chips.append(none);
    } else {
      valid.forEach((id) => {
        const meta = stepMeta(id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'term-chip';
        b.textContent = meta.label;
        b.onclick = () => {
          meta.open();
          document.getElementById('sa-entry')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        chips.append(b);
      });
    }
    row.append(chips);
    wrap.append(row);
  });

  const prog = document.createElement('p');
  prog.className = 'hint';
  prog.style.margin = '4px 0 0';
  prog.style.color = 'var(--celadon)';
  prog.textContent = d.encMineProgress(db.done.length, db.ear);
  wrap.append(prog);
}

function applyLanguage(lang) {
  currentLang = setSavedLang(lang);
  const d = getDict();
  document.title = d.encMetaTitle;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (typeof d[k] === 'string') el.textContent = d[k];
  });
  const langSel = document.getElementById('langSelect');
  if (langSel) langSel.value = currentLang;
  const filterInput = document.getElementById('sa-filter');
  if (filterInput) filterInput.placeholder = d.encFilterPlaceholder;
  const levelSel = document.getElementById('sa-level');
  if (levelSel) [...levelSel.options].forEach((o, i) => { o.text = d.encLevels[i]; });
  const goalSel = document.getElementById('sa-goal');
  if (goalSel) [...goalSel.options].forEach((o) => { o.text = d.encGoals[o.value] || o.text; });
  renderCategories();
  selectTerm(currentTerm, false);
  renderPath();
  renderRecords();
}

document.getElementById('langSelect')?.addEventListener('change', (e) => applyLanguage(e.target.value));
document.getElementById('sa-filter')?.addEventListener('input', (e) => {
  filterKw = e.target.value;
  renderTermChips();
});
document.getElementById('sa-level')?.addEventListener('change', renderPath);
document.getElementById('sa-goal')?.addEventListener('change', renderPath);
document.getElementById('sa-clear')?.addEventListener('click', () => {
  db = { fav: [], recent: [], done: [], ear: '' };
  saveDb();
  renderPath();
  selectTerm(currentTerm, false);
});

// Deep link support: #term=<id>
const hashMatch = /^#term=(.+)$/.exec(location.hash);
if (hashMatch) {
  const found = ENCYCLOPEDIA_TERMS.find((t) => t.id === decodeURIComponent(hashMatch[1]));
  if (found) currentTerm = found;
}

applyLanguage(currentLang);
