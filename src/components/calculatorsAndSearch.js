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

  function getSearchItems() {
    const d = getDict();
    const lang = getLang();
    const base = [
      { label: `⚗ ${d.workshopTabs[0]}`, keys: 'lab beat 440 拍頻 声学 akustik', run: () => { onSelectTab(0); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { label: `🎹 ${d.workshopTabs[1]}`, keys: 'piano chord 鋼琴 和弦 kord', run: () => { onSelectTab(1); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { label: `⏱ ${d.workshopTabs[2]}`, keys: 'metronome bpm 節拍器 节拍器', run: () => { onSelectTab(2); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { label: `◎ ${d.workshopTabs[3]}`, keys: 'circle fifths 五度圈 kwint kelima', run: () => { onSelectTab(3); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { label: `👂 ${d.workshopTabs[4]}`, keys: 'ear quiz 聽力 听力 telinga', run: () => { onSelectTab(4); $('#act-workshop')?.scrollIntoView({ behavior: 'smooth' }); } },
      { label: `🎓 ${d.courseTitle}`, keys: 'grade tuition myr twd 學費 简谱 jianpu', run: () => $('#act-course')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: `✦ ${d.landmarks.repertoire[0]}`, keys: 'repertoire imslp 曲目星圖 靜影書殿', run: () => { location.href = './repertoire.html'; } },
      { label: `❄ ${d.landmarks.intonation[0]}`, keys: 'intonation drone 442 音準冰鏡 北音雪原', run: () => { location.href = './intonation.html'; } },
      { label: `📖 ${d.landmarks.dict[0]}`, keys: 'encyclopedia 百科 ensiklopedia', run: () => { location.href = './encyclopedia.html'; } },
      { label: `❖ ${d.navDulcimer || '揚琴 402'}`, keys: 'dulcimer yangqin 402 揚琴 扬琴 擊弦琴 hammered', run: () => { location.href = './dulcimer.html'; } },
      { label: `❖ ${d.navSheng || '鳳凰笙'}`, keys: 'sheng sho 鳳凰笙 凤凰笙 自由簧 free reed', run: () => { location.href = './sheng.html'; } },
      { label: `❖ ${d.navKalimba || '拇指琴'}`, keys: 'kalimba 21 拇指琴 卡林巴 thumb piano roll', run: () => { location.href = './kalimba.html'; } },
      { label: `❖ ${d.navDrum || '空靈鼓'}`, keys: 'ethereal drum tongue 空靈鼓 空灵鼓 鋼舌鼓 piano phase zen 15', run: () => { location.href = './ethereal-drum.html'; } },
      { label: `❖ ${d.navPaigu || '排鼓'}`, keys: 'paigu drum 排鼓 五鼓 赤雷 滾奏 急急風 7/8 percussion', run: () => { location.href = './paigu.html'; } },
      { label: `❖ ${d.navWhistle || '愛爾蘭哨笛'}`, keys: 'tin whistle irish celtic flute 哨笛 錫口笛 翠風 超吹 overblow abc', run: () => { location.href = './tin-whistle.html'; } },
      { label: `✦ ${d.navChordStrike || '和弦遠征'}`, keys: 'chord strike 和弦遠征 鋼琴 遊戲 piano game ratatan voicings', run: () => { location.href = './chord-strike.html'; } },
      { label: `◈ ${d.navStem || '格物院 · STEM'}`, keys: 'stem physics math chladni harmonograph lissajous 格物院 克拉尼 諧振擺 物理 數學', run: () => { location.href = './stem.html'; } },
      { label: `⚖ ${d.navEconomy || '經緯閣 · 商管會計'}`, keys: 'economy business accounting ledger supply demand break-even runway 經緯閣 會計 複式記帳 供需 損益平衡 現金流', run: () => { location.href = './economy.html'; } },
      { label: `✦ ${d.navParty || '星夜遊藝場'}`, keys: 'party game wavelength 派對 遊藝場 波長星盤 盲數星鐘 臥底', run: () => { location.href = './party.html'; } },
      { label: `♫ ${d.ensembleTitle}`, keys: 'misol 迷獸 furry orchestra 70', run: () => $('#act-legacy')?.scrollIntoView({ behavior: 'smooth' }) },
    ];
    const terms = ENCYCLOPEDIA_TERMS.map((t) => ({
      label: `♪ ${t.n[lang] || t.n['zh-Hant']} (${t.n.en})`,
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
      b.textContent = item.label;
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
