/**
 * SkyWolf Conservatory Sharing, Practice Report Card (PNG 1200×680)
 * & Safe Text Export Utilities (P3). Zero external dependencies.
 */

export function encodeShareHash(obj) {
  try {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `#cfg=${b64}`;
  } catch {
    return '';
  }
}

export function decodeShareHash() {
  try {
    const h = window.location.hash || '';
    const idx = h.indexOf('cfg=');
    if (idx === -1) return null;
    const raw = h.slice(idx + 4).split('&')[0].replace(/-/g, '+').replace(/_/g, '/');
    const pad = raw.length % 4 ? '='.repeat(4 - (raw.length % 4)) : '';
    const bin = atob(raw + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return (parsed && typeof parsed === 'object') ? parsed : null;
  } catch {
    return null;
  }
}

export async function copyShareUrl(cfgObj) {
  const hash = encodeShareHash(cfgObj);
  if (!hash) return '';
  const url = `${window.location.origin}${window.location.pathname}${window.location.search}${hash}`;
  try {
    window.history.replaceState(null, '', hash);
  } catch {}
  try {
    await navigator.clipboard.writeText(url);
    return url;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      window.getSelection?.()?.removeAllRanges();
      return url;
    } catch {
      return url;
    }
  }
}

export function downloadTextFile(filename, text, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

/**
 * Generates a museum-grade 1200×680 SkyWolf Conservatory Practice Card PNG.
 */
export function exportPracticeCardPng({
  title = 'SkyWolf Conservatory',
  relic = 'Aetheria Studio',
  subtitle = '',
  stats = [], // Array<[label, value]>
  filename = 'skywolf-practice-card.png',
  accent = '#89dfd6',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Background deep celestial teal gradient
  const bg = ctx.createRadialGradient(600, 120, 40, 600, 340, 760);
  bg.addColorStop(0, '#123346');
  bg.addColorStop(0.55, '#071622');
  bg.addColorStop(1, '#040b12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 680);

  // Subtle decorative harmonic rings
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.08)';
  ctx.lineWidth = 1.5;
  [180, 260, 340].forEach((r) => {
    ctx.beginPath();
    ctx.arc(980, 180, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Subtle star specks
  ctx.fillStyle = 'rgba(245, 216, 158, 0.35)';
  for (let i = 0; i < 36; i++) {
    const x = ((i * 197) % 1120) + 40;
    const y = ((i * 131) % 600) + 40;
    const r = (i % 3 === 0) ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Double Antique Brass Frame
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.62)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 1136, 616);
  ctx.strokeStyle = 'rgba(137, 223, 214, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, 1116, 596);

  // Kicker
  ctx.fillStyle = accent;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('SKYWOLF ACADEMY · AETHERIA CONSERVATORY', 78, 108);

  // Title & Relic
  ctx.fillStyle = '#f5ecd9';
  ctx.font = '600 58px "Cormorant Garamond", "Noto Serif TC", Georgia, serif';
  ctx.fillText(title, 78, 196);

  ctx.fillStyle = '#e2c082';
  ctx.font = '500 28px "Noto Serif TC", Georgia, serif';
  ctx.fillText(relic, 78, 248);

  if (subtitle) {
    ctx.fillStyle = '#9eb7bf';
    ctx.font = '400 22px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
    ctx.fillText(subtitle, 78, 294);
  }

  // Brass Divider
  ctx.strokeStyle = 'rgba(226, 192, 130, 0.36)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(78, 338);
  ctx.lineTo(1122, 338);
  ctx.stroke();

  // Stats Grid (up to 4 cards)
  const cols = Math.min(4, Math.max(1, stats.length));
  const gap = 24;
  const totalW = 1044;
  const boxW = (totalW - gap * (cols - 1)) / cols;
  stats.slice(0, 4).forEach(([lbl, val], i) => {
    const bx = 78 + i * (boxW + gap);
    const by = 374;
    ctx.fillStyle = 'rgba(13, 35, 50, 0.72)';
    ctx.strokeStyle = 'rgba(226, 192, 130, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(bx, by, boxW, 148);
    ctx.strokeRect(bx, by, boxW, 148);

    ctx.fillStyle = '#9eb7bf';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText(String(lbl).toUpperCase(), bx + 20, by + 44);

    ctx.fillStyle = i === 0 ? accent : '#f5d89e';
    ctx.font = '700 32px "JetBrains Mono", "Noto Sans TC", monospace';
    const valStr = String(val).slice(0, 14);
    ctx.fillText(valStr, bx + 20, by + 104);
  });

  // Footer Stamp
  const dateStr = new Date().toISOString().slice(0, 10);
  ctx.fillStyle = '#6f8a94';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText(`HUNT FOR TRUTH · ${dateStr}`, 78, 596);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(226, 192, 130, 0.78)';
  ctx.fillText('Navisk Skywoofer · SkyWolf Academy', 1122, 596);

  try {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}

/**
 * Helper to broadcast MIDI Note On/Off to any connected MIDI Output device.
 */
export function sendMidiOutNote(midiAccess, midiNote, velocity = 96, on = true, ch = 0) {
  if (!midiAccess?.outputs) return;
  try {
    const status = (on ? 0x90 : 0x80) | (ch & 0x0f);
    const vel = on ? Math.max(1, Math.min(127, Math.round(velocity))) : 0;
    const note = Math.max(0, Math.min(127, Math.round(midiNote)));
    for (const out of midiAccess.outputs.values()) {
      out.send([status, note, vel]);
    }
  } catch {}
}
