/**
 * Grade 1-8 MYR/TWD Tuition Calculator, Commission Estimator,
 * Clean Clipboard Copy (no accidental text-selection leak!), and Global Ctrl+K Search Dialog.
 */

import { SITE_CONFIG } from '../config/siteConfig.js';
import { ENCYCLOPEDIA_TERMS } from '../data/encyclopediaData.js';

export function showToast(message) {
  let el = document.getElementById('skywolf-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'skywolf-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = message;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = window.setTimeout(() => { el.hidden = true; }, 3200);
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    window.getSelection?.()?.removeAllRanges();
    return ok;
  } catch {
    return false;
  }
}

export function initCalculatorsAndSearch({ getDict, getLang, onSelectTab }) {
  const $ = (s) => document.querySelector(s);

  const tbody = $('#tuition-tbody');
  function buildTuitionTable() {
    if (!tbody) return;
    tbody.replaceChildren();
    SITE_CONFIG.tuitionRates.forEach((row) => {
      const tr = document.createElement('tr');
      tr.dataset.grade = String(row.grade);
      tr.innerHTML = `<th scope="row">${row.grade}</th><td>RM${row.myr30}</td><td>RM${row.myr60}</td><td>NT$${row.twd30.toLocaleString()}</td><td>NT$${row.twd60.toLocaleString()}</td>`;
      tbody.append(tr);
    });
  }
  buildTuitionTable();

  const gradeSel = $('#grade');
  const minsSel = $('#mins');
  const regionSel = $('#region');
  const priceOut = $('#price');
  const msgPreview = $('#msg');
  const draftBtn = $('#draft');

  function calcTuition() {
    if (!gradeSel || !minsSel || !regionSel || !priceOut) return '';
    const idx = gradeSel.selectedIndex;
    const is60 = minsSel.value === '60';
    const isMY = regionSel.value === 'my';
    const row = SITE_CONFIG.tuitionRates[idx] || SITE_CONFIG.tuitionRates[0];
    const amt = isMY ? `RM${is60 ? row.myr60 : row.myr30}` : `NT$${(is60 ? row.twd60 : row.twd30).toLocaleString()}`;
    const d = getDict();
    const label = `Grade ${row.grade} · ${is60 ? d.opt60 : d.opt30} · ${amt}`;
    priceOut.textContent = label;
    if (tbody) [...tbody.rows].forEach((tr, i) => tr.classList.toggle('is-picked', i === idx));
    if (msgPreview) msgPreview.hidden = true;
    return label;
  }

  [gradeSel, minsSel, regionSel].forEach((el) => el?.addEventListener('change', calcTuition));
  draftBtn?.addEventListener('click', async () => {
    const summary = calcTuition();
    const draft = getDict().draftTemplate(summary);
    if (msgPreview) {
      msgPreview.textContent = draft;
      msgPreview.hidden = false;
    }
    const ok = await copyText(draft);
    showToast(ok ? getDict().copiedToast : draft.slice(0, 48) + '…');
  });

  // Commission Estimator
  const kindSel = $('#comm-kind');
  const secsInput = $('#comm-secs');
  const estOut = $('#comm-estimate');
  const commCopyBtn = $('#comm-copy');

  function calcCommission() {
    if (!kindSel || !secsInput || !estOut) return '';
    const n = parseInt(secsInput.value, 10);
    const valid = Number.isInteger(n) && n >= 1 && n <= 7200;
    if (!valid) {
      estOut.textContent = getDict().commInvalid;
      return '';
    }
    const tier = SITE_CONFIG.commissionRates[kindSel.selectedIndex] || SITE_CONFIG.commissionRates[0];
    const blocks = Math.max(0, Math.ceil((n - 60) / 30));
    const myr = tier.myrBase + blocks * tier.myrStep;
    const twd = tier.twdBase + blocks * tier.twdStep;
    const txt = `RM${myr.toLocaleString()} ／ NT$${twd.toLocaleString()}`;
    estOut.textContent = txt;
    return txt;
  }

  kindSel?.addEventListener('change', calcCommission);
  secsInput?.addEventListener('input', calcCommission);
  commCopyBtn?.addEventListener('click', async () => {
    const est = calcCommission();
    if (!est) return;
    const kindText = getDict().commKinds[kindSel.selectedIndex] || '';
    const draft = getDict().commTemplate(kindText, secsInput.value, est);
    const ok = await copyText(draft);
    if (ok) showToast(getDict().copiedToast);
  });

  // Contact Placeholder Channels
  const channelsWrap = $('#placeholder-channels');
  if (channelsWrap) {
    channelsWrap.replaceChildren();
    SITE_CONFIG.contactPlaceholder.channels.forEach((ch) => {
      const box = document.createElement('div');
      box.className = 'channel-item';
      const strong = document.createElement('strong');
      strong.textContent = ch.label;
      const span = document.createElement('span');
      span.textContent = ch.value;
      box.append(strong, span);
      channelsWrap.append(box);
    });
  }

  // Global Ctrl+K / Search Dialog
  const dlg = $('#sa-find');
  const qInput = $('#sa-q');
  const hitsWrap = $('#sa-hits');
  const openBtn = $('#sa-open');

  const SEARCH_ICONS = {
    lab: '<path d="M8 3h4M9 3v5l-4.5 7.5A1.5 1.5 0 0 0 5.8 18h8.4a1.5 1.5 0 0 0 1.3-2.5L11 8V3" />',
    piano: '<rect x="3" y="4" width="14" height="12" rx="1.5" /><path d="M7.5 4v7M12.5 4v7M6 11h1.5M12.5 11H14" />',
    metro: '<path d="M10 3L4.5 17h11L10 3ZM10 13l4-6" />',
    circle: '<circle cx="10" cy="10" r="7" /><circle cx="10" cy="10" r="2.2" />',
    ear: '<path d="M6 10a4 4 0 1 1 7.6 1.7c-.8 1.5-2.1 2-2.4 3.5-.3 1.2-1.2 2-2.5 1.8" />',
    cap: '<path d="M2.5 8.5L10 5l7.5 3.5L10 12 2.5 8.5ZM5.5 10.2V14c0 1.2 2 2 4.5 2s4.5-.8 4.5-2v-3.8" />',
    star: '<path d="M10 2.5L12 8l5.5 2-5.5 2-2 5.5L8 12l-5.5-2L8 8l2-5.5Z" />',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H16v13H5.5A1.5 1.5 0 0 0 4 17.5v-13ZM4 14.5h12" />',
    inst: '<path d="M10 3l6.5 7-6.5 7-6.5-7L10 3Z" />',
    note: '<path d="M8 15V5l8-1.5V13.5" /><circle cx="6.2" cy="15.2" r="1.8" /><circle cx="14.2" cy="13.7" r="1.8" />',
    scale: '<path d="M10 3v14M4 7h12M6 7l-2 5h4L6 7ZM14 7l-2 5h4l-2-5Z" />',
  };

  function makeIconSvg(kind) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('search-hit-icon');
    svg.innerHTML = SEARCH_ICONS[kind] || SEARCH_ICONS.star;
    return svg;
  }

  function getSearchItems() {
    const d = getDict();
    const lang = getLang();
    const base = [
      { icon: 'lab', label: d.workshopTabs[0], keys: 'lab beat 440 拍頻 声学 akustik', run: () => { onSelectTab(0); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { icon: 'piano', label: d.workshopTabs[1], keys: 'piano chord 鋼琴 和弦 kord', run: () => { onSelectTab(1); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { icon: 'metro', label: d.workshopTabs[2], keys: 'metronome bpm 節拍器 节拍器', run: () => { onSelectTab(2); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { icon: 'circle', label: d.workshopTabs[3], keys: 'circle fifths 五度圈 kwint kelima', run: () => { onSelectTab(3); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { icon: 'ear', label: d.workshopTabs[4], keys: 'ear quiz 聽力 听力 telinga', run: () => { onSelectTab(4); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { icon: 'cap', label: d.courseTitle, keys: 'grade tuition myr twd 學費 简谱 jianpu', run: () => $('#act-course')?.scrollIntoView({ behavior: 'smooth' }) },
      { icon: 'star', label: d.landmarks.repertoire[0], keys: 'repertoire imslp 曲目星圖 靜影書殿', run: () => { location.href = './repertoire.html'; } },
      { icon: 'circle', label: d.landmarks.intonation[0], keys: 'intonation drone 442 音準冰鏡 北音雪原', run: () => { location.href = './intonation.html'; } },
      { icon: 'book', label: d.landmarks.dict[0], keys: 'encyclopedia 百科 ensiklopedia', run: () => { location.href = './encyclopedia.html'; } },
      { icon: 'inst', label: d.navDulcimer || '揚琴 402', keys: 'dulcimer yangqin 402 揚琴 扬琴 擊弦琴 hammered', run: () => { location.href = './dulcimer.html'; } },
      { icon: 'inst', label: d.navSheng || '鳳凰笙', keys: 'sheng sho 鳳凰笙 凤凰笙 自由簧 free reed', run: () => { location.href = './sheng.html'; } },
      { icon: 'inst', label: d.navKalimba || '拇指琴', keys: 'kalimba 21 拇指琴 卡林巴 thumb piano roll', run: () => { location.href = './kalimba.html'; } },
      { icon: 'inst', label: d.navDrum || '空靈鼓', keys: 'ethereal drum tongue 空靈鼓 空灵鼓 鋼舌鼓 piano phase zen 15', run: () => { location.href = './ethereal-drum.html'; } },
      { icon: 'inst', label: d.navPaigu || '排鼓', keys: 'paigu drum 排鼓 五鼓 赤雷 滾奏 急急風 7/8 percussion', run: () => { location.href = './paigu.html'; } },
      { icon: 'inst', label: d.navWhistle || '愛爾蘭哨笛', keys: 'tin whistle irish celtic flute 哨笛 錫口笛 翠風 超吹 overblow abc', run: () => { location.href = './tin-whistle.html'; } },
      { icon: 'star', label: d.navChordStrike || '和弦遠征', keys: 'chord strike 和弦遠征 鋼琴 遊戲 piano game ratatan voicings', run: () => { location.href = './chord-strike.html'; } },
      { icon: 'lab', label: d.navStem || '格物院 · STEM', keys: 'stem physics math chladni harmonograph lissajous 格物院 克拉尼 諧振擺 物理 數學', run: () => { location.href = './stem.html'; } },
      { icon: 'scale', label: d.navEconomy || '經緯閣 · 商管會計', keys: 'economy business accounting ledger supply demand break-even runway 經緯閣 會計 複式記帳 供需 損益平衡 現金流', run: () => { location.href = './economy.html'; } },
      { icon: 'star', label: d.navParty || '星夜遊藝場', keys: 'party game wavelength 派對 遊藝場 波長星盤 盲數星鐘 臥底', run: () => { location.href = './party.html'; } },
      { icon: 'note', label: d.ensembleTitle, keys: 'misol 迷獸 furry orchestra 70', run: () => $('#act-legacy')?.scrollIntoView({ behavior: 'smooth' }) },
    ];
    const terms = ENCYCLOPEDIA_TERMS.map((t) => ({
      icon: 'note',
      label: `${t.n[lang] || t.n['zh-Hant']} (${t.n.en})`,
      keys: `${t.n['zh-Hant']} ${t.n['zh-Hans']} ${t.n.en} ${t.n.ms} ${t.n.id} ${t.d[lang] || ''}`,
      run: () => { location.href = `./encyclopedia.html#term=${encodeURIComponent(t.id)}`; },
    }));
    return [...base, ...terms];
  }

  function renderHits() {
    if (!hitsWrap || !qInput) return;
    const kw = qInput.value.trim().toLowerCase();
    hitsWrap.replaceChildren();
    const list = getSearchItems().filter((item) => !kw || `${item.label} ${item.keys}`.toLowerCase().includes(kw)).slice(0, 14);
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'hint';
      empty.textContent = getDict().searchEmpty;
      hitsWrap.append(empty);
      return;
    }
    list.forEach((item) => {
      const b = document.createElement('button');
      b.type = 'button';
      const span = document.createElement('span');
      span.textContent = item.label;
      b.append(makeIconSvg(item.icon), span);
      b.onclick = () => { dlg?.close(); item.run(); };
      hitsWrap.append(b);
    });
  }

  function openSearch() {
    if (!dlg || dlg.open) return;
    dlg.showModal();
    qInput.value = '';
    renderHits();
    qInput.focus();
  }

  openBtn?.addEventListener('click', openSearch);
  $('#sa-find-close')?.addEventListener('click', () => dlg?.close());
  qInput?.addEventListener('input', renderHits);
  qInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') hitsWrap?.querySelector('button')?.click();
  });
  dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); dlg.close(); return; }
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const btns = [...(hitsWrap?.querySelectorAll('button') || [])];
    const idx = btns.indexOf(document.activeElement) + step;
    (idx < 0 ? qInput : btns[Math.min(idx, btns.length - 1)])?.focus();
  });
  window.addEventListener('keydown', (e) => {
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !e.target.closest('input,textarea,select'))) {
      e.preventDefault();
      openSearch();
    }
  });

  function updateLabels() {
    const d = getDict();
    if (minsSel) { minsSel.options[0].text = d.opt30; minsSel.options[1].text = d.opt60; }
    if (regionSel) { regionSel.options[0].text = d.optMY; regionSel.options[1].text = d.optTW; }
    if (kindSel) [...kindSel.options].forEach((o, i) => { o.text = d.commKinds[i] || o.text; });
    if (qInput) qInput.placeholder = d.searchPlaceholder;
    calcTuition();
    calcCommission();
  }

  updateLabels();
  return { updateLabels };
}
