/**
 * SkyWolf Conservatory — 《翠風六孔 · 愛爾蘭哨笛》 Data, Fingering Matrix,
 * 5 Whistle Keys, 10 Curated Tunes/Drills & Lightweight ABC Notation Parser/Exporter.
 *
 * Authentic 6-hole Tin Whistle fingering array: [L1, L2, L3, R1, R2, R3]
 * where 1 = closed, 0 = open. Relative to written D-whistle fingerings (transposed
 * by whistle key offset at synthesis/display time).
 */

export const WHISTLE_KEYS = [
  { id: 'D',    label: 'High D', desc: '經典愛爾蘭高音 D (D5–B6)', offset: 0,   rootPc: 2,  low: false },
  { id: 'LowD', label: 'Low D',  desc: '深沉低音哨笛 Low D (D4–B5)', offset: -12, rootPc: 2,  low: true  },
  { id: 'C',    label: 'High C', desc: 'C 調哨笛 (C5–A6)',          offset: -2,  rootPc: 0,  low: false },
  { id: 'Bb',   label: 'B♭',     desc: '降 B 調抒情哨笛 (B♭4–G6)',  offset: -4,  rootPc: 10, low: false },
  { id: 'G',    label: 'Alto G', desc: '中音 G 調哨笛 (G4–E6)',     offset: -7,  rootPc: 7,  low: true  },
];

// 8 chromatic-diatonic tracks spanning the full playable written fingering scale:
// D5(0), E5(1), F#5(2), G5(3), A5(4), B5(5), C6(6, cross-fingered), C#6(7, all open)
export const TRACKS = [
  { idx: 0, midi: 74, name: 'D5',  deg: '1',  solfege: 'Do', color: '#89dfd6', key: 'A', holes: [1, 1, 1, 1, 1, 1] },
  { idx: 1, midi: 76, name: 'E5',  deg: '2',  solfege: 'Re', color: '#9ab4ff', key: 'S', holes: [1, 1, 1, 1, 1, 0] },
  { idx: 2, midi: 78, name: 'F#5', deg: '3',  solfege: 'Mi', color: '#f5be6b', key: 'D', holes: [1, 1, 1, 1, 0, 0] },
  { idx: 3, midi: 79, name: 'G5',  deg: '4',  solfege: 'Fa', color: '#ef7b6c', key: 'F', holes: [1, 1, 1, 0, 0, 0] },
  { idx: 4, midi: 81, name: 'A5',  deg: '5',  solfege: 'Sol', color: '#6ec8f5', key: 'G', holes: [1, 1, 0, 0, 0, 0] },
  { idx: 5, midi: 83, name: 'B5',  deg: '6',  solfege: 'La', color: '#f7deb0', key: 'H', holes: [1, 0, 0, 0, 0, 0] },
  { idx: 6, midi: 84, name: 'C6',  deg: '♭7', solfege: 'Ta', color: '#d4a6ff', key: 'W', holes: [0, 1, 1, 0, 0, 0], cross: true },
  { idx: 7, midi: 85, name: 'C#6', deg: '7',  solfege: 'Ti', color: '#b7f5a6', key: 'J', holes: [0, 0, 0, 0, 0, 0] },
];

// Full written D-whistle fingering chart (16 notes, including vented D6 & cross-fingered C♮)
export const FINGERING_CHART = [
  { name: 'D5',  midi: 74, oct: 1, holes: [1,1,1, 1,1,1], deg: '1',  tip: '六孔全閉，輕氣流吹出溫暖基音' },
  { name: 'E5',  midi: 76, oct: 1, holes: [1,1,1, 1,1,0], deg: '2',  tip: '放開右手無名指 (R3)' },
  { name: 'F#5', midi: 78, oct: 1, holes: [1,1,1, 1,0,0], deg: '3',  tip: '放開 R2, R3' },
  { name: 'G5',  midi: 79, oct: 1, holes: [1,1,1, 0,0,0], deg: '4',  tip: '右手全開，僅留左手三孔' },
  { name: 'A5',  midi: 81, oct: 1, holes: [1,1,0, 0,0,0], deg: '5',  tip: '放開左手無名指 (L3)' },
  { name: 'B5',  midi: 83, oct: 1, holes: [1,0,0, 0,0,0], deg: '6',  tip: '僅按左手食指 (L1)' },
  { name: 'C♮6', midi: 84, oct: 1, holes: [0,1,1, 0,0,0], deg: '♭7', tip: '交叉指法：放開 L1，按住 L2, L3' },
  { name: 'C#6', midi: 85, oct: 1, holes: [0,0,0, 0,0,0], deg: '7',  tip: '六孔全開（靠嘴唇與右手輕托固定笛身）' },
  { name: 'D6',  midi: 86, oct: 2, holes: [0,1,1, 1,1,1], deg: '1̇',  tip: '開 L1 透氣孔吹出乾淨高音 D（亦可用全閉超吹）' },
  { name: 'E6',  midi: 88, oct: 2, holes: [1,1,1, 1,1,0], deg: '2̇',  tip: '加氣超吹進入第二八度' },
  { name: 'F#6', midi: 90, oct: 2, holes: [1,1,1, 1,0,0], deg: '3̇',  tip: '收緊唇口、穩定加速氣流' },
  { name: 'G6',  midi: 91, oct: 2, holes: [1,1,1, 0,0,0], deg: '4̇',  tip: '第二八度 G，音色清亮穿透' },
  { name: 'A6',  midi: 93, oct: 2, holes: [1,1,0, 0,0,0], deg: '5̇',  tip: '穩定氣柱避免吹破' },
  { name: 'B6',  midi: 95, oct: 2, holes: [1,0,0, 0,0,0], deg: '6̇',  tip: '高音 B，常用於愛爾蘭舞曲高潮' },
  { name: 'C♮7', midi: 96, oct: 2, holes: [0,1,1, 0,0,0], deg: '♭7̇', tip: '高八度交叉指法 C 自然音' },
  { name: 'C#7', midi: 97, oct: 2, holes: [0,0,0, 0,0,0], deg: '7̇',  tip: '全開超吹極高音' },
];

export const NOTE_TO_MIDI = {
  D5: 74, E5: 76, 'F#5': 78, G5: 79, A5: 81, B5: 83, C6: 84, 'C#6': 85,
  D6: 86, E6: 88, 'F#6': 90, G6: 91, A6: 93, B6: 95, C7: 96, 'C#7': 97,
};

// Map any written MIDI (74..97) to its trackIdx (0..7) and overblow octave flag
export function midiToTrackInfo(writtenMidi) {
  const isOverblow = writtenMidi >= 86;
  const baseMidi = isOverblow ? writtenMidi - 12 : writtenMidi;
  let track = TRACKS.find((t) => t.midi === baseMidi);
  if (!track) {
    // Fallback to nearest track
    track = TRACKS.reduce((best, cur) =>
      Math.abs(cur.midi - baseMidi) < Math.abs(best.midi - baseMidi) ? cur : best, TRACKS[0]);
  }
  const exact = FINGERING_CHART.find((f) => f.midi === writtenMidi);
  return {
    trackIdx: track.idx,
    track,
    isOverblow,
    holes: exact ? exact.holes : track.holes,
  };
}

// Match physical 6-hole state ([L1,L2,L3,R1,R2,R3]) to written MIDI note
export function holesToWrittenMidi(holes, overblow = false) {
  const key = holes.map((v) => (v ? '1' : '0')).join('');
  // Handle vented D6 specifically (011111)
  if (key === '011111') return 86;
  // Classic cross-fingering C♮ variants (011000 or 011100)
  if (key === '011000' || key === '011100') return overblow ? 96 : 84;
  // Exact lookup in lower octave first
  const exact = FINGERING_CHART.find((f) => f.oct === 1 && f.holes.join('') === key);
  if (exact) return overblow ? exact.midi + 12 : exact.midi;
  // Acoustic approximation: count contiguous closed holes from top (L1 downward)
  let topClosed = 0;
  for (let i = 0; i < 6; i++) {
    if (holes[i]) topClosed++;
    else break;
  }
  const map = [85, 83, 81, 79, 78, 76, 74];
  const base = map[topClosed] ?? 74;
  return overblow ? base + 12 : base;
}

/**
 * Curated 10-piece repertoire (all 4 original tunes + 3 drills preserved & fixed,
 * plus 3 expanded Irish/SkyWolf showcase pieces demonstrating C♮/C#, 6/8 jig & Low D).
 * Sequence entry: [noteName, beats, optionalOrnament ('cut'|'tap'|'roll'|'slide')]
 */
export const WHISTLE_LIBRARY = [
  {
    id: 'mary_d',
    category: 'song',
    title: 'Tavern Lamb · 酒館晨歌',
    meter: '4/4',
    bpm: 102,
    diff: '初階',
    color: '#89dfd6',
    sequence: [
      ['F#5',1],['E5',1],['D5',1],['E5',1],['F#5',1],['F#5',1],['F#5',2],
      ['E5',1],['E5',1],['E5',2],['F#5',1],['A5',1],['A5',2],
      ['F#5',1],['E5',1],['D5',1],['E5',1],['F#5',1],['F#5',1],['F#5',1],['F#5',1],
      ['E5',1],['E5',1],['F#5',1],['E5',1],['D5',4],
    ],
  },
  {
    id: 'bee_d',
    category: 'song',
    title: 'Celtic Swarm · 凱爾特蜂舞',
    meter: '4/4',
    bpm: 112,
    diff: '初階',
    color: '#f5be6b',
    sequence: [
      ['B5',1],['G5',1],['G5',2],['A5',1],['F#5',1],['F#5',2],
      ['E5',1],['F#5',1],['G5',1],['A5',1],['B5',1],['B5',1],['B5',2],
      ['B5',1],['G5',1],['G5',2],['A5',1],['F#5',1],['F#5',2],
      ['E5',1],['G5',1],['B5',1],['A5',1],['G5',4],
    ],
  },
  {
    id: 'jig_d',
    category: 'song',
    title: 'The Drunken Sailor · 醉海員',
    meter: '4/4',
    bpm: 130,
    diff: '中階',
    color: '#f7deb0',
    sequence: [
      ['A5',1,'cut'],['A5',0.5],['A5',0.5],['A5',1],['A5',1],['D5',1],['F#5',1],['A5',2],
      ['G5',1,'cut'],['G5',0.5],['G5',0.5],['G5',1],['G5',1],['C6',1],['E5',1],['G5',2],
      ['A5',1,'cut'],['A5',0.5],['A5',0.5],['A5',1],['A5',1],['B5',1],['C6',1],['D6',2],
      ['C6',1],['A5',1],['G5',1],['E5',1],['D5',2],['D5',2],
    ],
  },
  {
    id: 'wind_howl',
    category: 'song',
    title: "The Wind's Howl · 疾風之歌",
    meter: '4/4',
    bpm: 126,
    diff: '進階',
    color: '#d4a6ff',
    sequence: [
      ['D5',1],['A5',1],['D6',2,'slide'],['D6',1],['E6',1],['F#6',2,'cut'],
      ['A5',1],['F#6',1],['E6',1],['D6',1],['B5',1,'roll'],['G5',1],['D5',2],
      ['D6',2],['C#6',1],['A5',1],['F#6',1],['E6',1],['D6',2,'roll'],
      ['B5',1],['A5',1],['G5',1],['F#5',1],['E5',2],['D5',4],
    ],
  },
  {
    id: 'greensleeves',
    category: 'song',
    title: 'Greensleeves · 綠袖子（C♮ 交叉指法）',
    meter: '3/4',
    bpm: 96,
    diff: '經典',
    color: '#89dfd6',
    sequence: [
      ['E5',1],['G5',2],['A5',1],['B5',1.5],['C6',0.5],['B5',1],
      ['A5',2],['F#5',1],['D5',1.5],['E5',0.5],['F#5',1],
      ['G5',2],['E5',1],['E5',1.5],['D5',0.5],['E5',1],
      ['F#5',2],['E5',1],['D5',2],['E5',1],
      ['G5',2],['A5',1],['B5',1.5],['C6',0.5],['B5',1],
      ['A5',2],['F#5',1],['D5',1.5],['E5',0.5],['F#5',1],
      ['G5',1.5,'cut'],['F#5',0.5],['E5',1],['D5',1.5],['C#6',0.5],['D5',1],['E5',3],
    ],
  },
  {
    id: 'kesh_jig',
    category: 'song',
    title: 'The Kesh Jig · 愛爾蘭吉格舞曲',
    meter: '6/8',
    bpm: 122,
    diff: '名家',
    color: '#f5be6b',
    sequence: [
      ['G5',0.5],['G5',0.5],['G5',0.5],['A5',0.5],['B5',0.5],['G5',0.5],
      ['A5',0.5,'cut'],['B5',0.5],['A5',0.5],['D6',1],['B5',0.5],
      ['G5',0.5],['A5',0.5],['B5',0.5],['D6',1,'roll'],['B5',0.5],
      ['A5',0.5],['B5',0.5],['A5',0.5],['G5',1.5],
      ['G5',0.5],['G5',0.5],['G5',0.5],['A5',0.5],['B5',0.5],['G5',0.5],
      ['C6',0.5],['B5',0.5],['A5',0.5],['G5',0.5],['F#5',0.5],['E5',0.5],
      ['D5',0.5],['E5',0.5],['G5',0.5],['A5',0.5],['B5',0.5],['A5',0.5],
      ['G5',3,'roll'],
    ],
  },
  {
    id: 'aetheria_breeze',
    category: 'song',
    title: 'Aetheria 晨風序曲 · 原創',
    meter: '4/4',
    bpm: 84,
    diff: '原創',
    color: '#9ab4ff',
    sequence: [
      ['D5',2,'slide'],['A5',2],['B5',1.5],['C#6',0.5],['D6',2],
      ['E6',1],['D6',1],['B5',1],['A5',1],['G5',2],['F#5',2],
      ['E5',1],['F#5',1],['G5',1],['A5',1],['B5',2,'roll'],['D6',2],
      ['F#6',1.5],['E6',0.5],['D6',1],['C#6',1],['A5',2],['D5',4],
    ],
  },
  {
    id: 'p_long_d',
    category: 'drill',
    title: 'Lung Capacity · 長氣穩音練習',
    meter: '4/4',
    bpm: 78,
    diff: '基礎',
    color: '#89dfd6',
    sequence: [
      ['D5',4],['E5',4],['F#5',4],['G5',4],['A5',4],['B5',4],['C#6',4],['D6',6],
    ],
  },
  {
    id: 'p_stac_d',
    category: 'drill',
    title: 'Irish Cuts · 斷奏與上倚音',
    meter: '4/4',
    bpm: 132,
    diff: '敏捷',
    color: '#ef7b6c',
    sequence: [
      ['G5',0.5,'cut'],['G5',0.5],['G5',0.5],['G5',0.5],
      ['D5',0.5,'cut'],['D5',0.5],['D5',0.5],['D5',0.5],
      ['B5',0.5,'cut'],['B5',0.5],['B5',0.5],['B5',0.5],
      ['A5',1,'roll'],['G5',1],['F#5',1],['E5',2],
    ],
  },
  {
    id: 'p_overblow',
    category: 'drill',
    title: 'Overblow Awakening · 八度超吹覺醒',
    meter: '4/4',
    bpm: 92,
    diff: '超吹',
    color: '#f7deb0',
    sequence: [
      ['D5',2],['D6',2],['E5',2],['E6',2],['F#5',2],['F#6',2],
      ['G5',2],['G6',2],['A5',2],['A6',2],['B5',2],['B6',2],['D5',4],
    ],
  },
];

/**
 * Lightweight ABC Notation Parser & Exporter (D major standard whistle format).
 * Supports notes D,E,F,G,A,B,c,d,e,f,g,a,b, ^c/C#, =c/C♮, octave apostrophes,
 * lengths like 2, /2, 3/2, rests z, barlines |, and header X:/T:/M:/L:/Q:.
 */
export function parseAbcTune(abcText) {
  const lines = String(abcText || '').split(/\r?\n/);
  let title = 'ABC 自訂曲目';
  let meter = '4/4';
  let bpm = 112;
  let unitBeats = 0.5; // L:1/8 -> 0.5 quarter beats
  const bodyLines = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('%')) continue;
    if (/^[A-Za-z]:/.test(line)) {
      const k = line[0].toUpperCase();
      const v = line.slice(2).trim();
      if (k === 'T') title = v || title;
      if (k === 'M') meter = v || meter;
      if (k === 'L') {
        const m = v.match(/(\d+)\s*\/\s*(\d+)/);
        if (m) unitBeats = (Number(m[1]) / Number(m[2])) * 4;
      }
      if (k === 'Q') {
        const qm = v.match(/(\d+)\s*$/);
        if (qm) bpm = Math.max(40, Math.min(220, Number(qm[1])));
      }
      continue;
    }
    bodyLines.push(line);
  }

  const body = bodyLines.join(' ');
  const tokenRe = /([=^_]?[A-Ga-gz])([,']*)(\d*(?:\/\d*)?)/g;
  const baseMap = {
    D: 'D5', E: 'E5', F: 'F#5', G: 'G5', A: 'A5', B: 'B5', C: 'C#6',
    d: 'D6', e: 'E6', f: 'F#6', g: 'G6', a: 'A6', b: 'B6', c: 'C#6',
  };
  const seq = [];
  let match;
  while ((match = tokenRe.exec(body)) !== null) {
    const [, sym, octMark, lenStr] = match;
    let mul = 1;
    if (lenStr) {
      if (lenStr.includes('/')) {
        const [a, b] = lenStr.split('/');
        mul = (a ? Number(a) : 1) / (b ? Number(b) : 2);
      } else {
        mul = Number(lenStr) || 1;
      }
    }
    const beats = Math.max(0.25, Number((mul * unitBeats).toFixed(3)));
    if (sym === 'z' || sym === 'Z') {
      seq.push(['-', beats]);
      continue;
    }
    const acc = sym.length === 2 ? sym[0] : '';
    const letter = sym.length === 2 ? sym[1] : sym[0];
    let note = baseMap[letter];
    if (!note) continue;
    if (acc === '=' && (letter === 'C' || letter === 'c')) note = letter === 'c' ? 'C6' : 'C6';
    if (acc === '^' && (letter === 'C' || letter === 'c')) note = 'C#6';
    if (octMark.includes("'") && note.endsWith('6') && NOTE_TO_MIDI[note.replace('6', '7')]) {
      note = note.replace('6', '7');
    }
    if (NOTE_TO_MIDI[note]) seq.push([note, beats]);
  }
  if (!seq.length) return null;
  return {
    id: 'abc_custom',
    category: 'song',
    title,
    meter,
    bpm,
    diff: 'ABC',
    color: '#89dfd6',
    sequence: seq,
  };
}

export function exportTuneToAbc(tune) {
  const noteToAbc = {
    D5: 'D', E5: 'E', 'F#5': 'F', G5: 'G', A5: 'A', B5: 'B', C6: '=c', 'C#6': 'c',
    D6: 'd', E6: 'e', 'F#6': 'f', G6: 'g', A6: 'a', B6: 'b', C7: "=c'", 'C#7': "c'",
  };
  const body = tune.sequence.map(([n, b]) => {
    const units = Math.round((b / 0.5) * 10) / 10;
    const len = units === 1 ? '' : Number.isInteger(units) ? String(units) : `${Math.round(units * 2)}/2`;
    if (n === '-') return `z${len}`;
    return `${noteToAbc[n] || 'D'}${len}`;
  }).join(' ');
  return [
    'X:1',
    `T:${tune.title}`,
    `M:${tune.meter || '4/4'}`,
    'L:1/8',
    `Q:1/4=${tune.bpm || 110}`,
    'K:D',
    body + ' |]',
  ].join('\n');
}
