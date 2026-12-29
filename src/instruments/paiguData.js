/**
 * Verbatim 5-drum Paigu geometry & 3 progressive pieces from SkyWolf-Paigu-Studio-v2_1.html,
 * plus 2 new MISOL / Chinese percussion showcase pieces and L/R/齊 sticking annotations.
 */

export const DRUMS = [
  { id: 1, name: '五號鼓', short: '五鼓', key: 'Q', numKey: '1', freq: 261.63, midi: 60, note: 'C4', x: 122, y: 238, scale: 0.79, pan: -0.68 },
  { id: 2, name: '四號鼓', short: '四鼓', key: 'W', numKey: '2', freq: 220.0,  midi: 57, note: 'A3', x: 282, y: 161, scale: 0.94, pan: -0.36 },
  { id: 3, name: '三號鼓', short: '三鼓', key: 'E', numKey: '3', freq: 174.61, midi: 53, note: 'F3', x: 459, y: 126, scale: 1.11, pan:  0.00 },
  { id: 4, name: '二號鼓', short: '二鼓', key: 'R', numKey: '4', freq: 130.81, midi: 48, note: 'C3', x: 661, y: 171, scale: 1.24, pan:  0.36 },
  { id: 5, name: '一號鼓', short: '一鼓', key: 'T', numKey: '5', freq: 87.31,  midi: 41, note: 'F2', x: 865, y: 240, scale: 1.36, pan:  0.68 },
];

export const KEY_MAP = {
  '1': 1, q: 1,
  '2': 2, w: 2,
  '3': 3, e: 3,
  '4': 4, r: 4,
  '5': 5, t: 5,
};

const sequence = (hits, ms, zone) => hits.map((h) => [Array.isArray(h) ? h : [h], ms, zone]);
const repeat = (arr, n) => Array.from({ length: n }, () => arr).flat();

const motif1 = [5, 3, 4, 2, 3, 1, 4, 3];
const motif3 = [
  [[5, 1], 333], [[5], 167], [[2], 167], [[5], 333],
  [[5, 3], 333], [[5], 167], [[4], 167], [[5], 333],
  [[5, 1], 333], [[1], 167], [[4], 167], [[1], 333],
  [[3, 1], 333], [[1], 167], [[2], 167], [[1], 333],
];

// Piece 4: 急急風・十面鑼鼓點 (Chinese opera sprint — rim accents + crescendo roll finale)
const jijifengPhraseA = [
  [[5, 1], 240, 'rim'], [[3], 120, 'center'], [[2], 120, 'center'],
  [[4], 120, 'center'], [[1], 120, 'rim'], [[3], 120, 'center'], [[2], 120, 'center'],
  [[5], 120, 'center'], [[4], 120, 'center'], [[3], 120, 'center'], [[2], 120, 'center'],
  [[1], 120, 'rim'], [[2], 120, 'center'], [[3], 120, 'center'], [[4], 120, 'center'],
];
const jijifengRun = [
  [[5], 105], [[5], 105], [[4], 105], [[4], 105], [[3], 105], [[3], 105], [[2], 105], [[1], 105],
  [[5, 2], 210, 'rim'], [[4], 105], [[3], 105], [[2], 105], [[1], 105], [[2], 105], [[3], 105],
  [[5], 105], [[1], 105], [[5], 105], [[2], 105], [[4], 105], [[1], 105], [[3], 105], [[2], 105],
  [[5, 1], 420, 'center'],
];

// Piece 5: 迷獸序曲・7/8 奇數拍訓練 (2+2+3 asymmetric meter groove)
const misolBar = (lead, mid, tail) => [
  [[lead[0], lead[1] ?? lead[0]].filter((v, i, a) => a.indexOf(v) === i), 210, 'center'],
  [[mid], 210, 'rim'],
  [[tail[0]], 210, 'center'],
  [[tail[1]], 210, 'center'],
  [[tail[2]], 210, 'center'],
  [[tail[3]], 210, 'rim'],
  [[tail[4]], 210, 'center'],
];
const misolSeq = [
  ...misolBar([5], 1, [4, 3, 2, 1, 3]),
  ...misolBar([5, 3], 2, [4, 2, 3, 1, 2]),
  ...misolBar([4], 1, [5, 4, 3, 2, 1]),
  ...misolBar([5, 1], 3, [4, 3, 2, 1, 5]),
  ...misolBar([5], 2, [3, 4, 2, 1, 3]),
  ...misolBar([4, 2], 1, [5, 3, 4, 2, 1]),
  [[5, 3], 210, 'center'], [[4, 2], 210, 'center'], [[3, 1], 210, 'rim'],
  [[5], 140], [[4], 140], [[3], 140], [[2], 140], [[1], 140],
  [[5, 1], 840, 'center'],
];

export const PAIGU_PLAYLIST = [
  {
    id: 'pg_1',
    name: '排鼓練習曲-1',
    desc: '音位跳進・漸進細分',
    difficulty: '初階',
    meter: '4/4',
    baseBpm: 120,
    notes: [
      ...sequence(motif1, 500),
      ...sequence(repeat(motif1, 2), 250),
      ...sequence(repeat(motif1, 4), 125),
      [[5], 1000],
    ],
  },
  {
    id: 'pg_2',
    name: '排鼓練習曲-2',
    desc: '順序移動・交替連擊',
    difficulty: '中階',
    meter: '4/4',
    baseBpm: 120,
    notes: [
      ...sequence([1, 2, 3, 4, 5, 4, 3, 2], 500),
      ...sequence([5, 1, 5, 2, 5, 3, 5, 4, 5, 1, 4, 1, 3, 1, 2, 1], 250),
      ...sequence([5, 1, 1, 1, 5, 2, 2, 2, 5, 3, 3, 3, 5, 4, 4, 4, 5, 1, 1, 1, 4, 1, 1, 1, 3, 1, 1, 1, 2, 1, 1, 1], 125),
      [[5], 1000],
    ],
  },
  {
    id: 'pg_3',
    name: '排鼓練習曲-3',
    desc: '雙鼓・三連音細分',
    difficulty: '進階',
    meter: '3/4',
    baseBpm: 112,
    notes: [
      ...repeat(motif3, 2),
      ...sequence([
        5, 4, 5, 4, 5, 3, 4, 3, 4, 3, 4, 2, 3, 2, 3, 2, 3, 1, 2, 1, 2, 1, 2, 1,
        3, 2, 3, 2, 3, 2, 4, 3, 4, 3, 4, 3, 5, 4, 5, 4, 5, 4, 5, 1, 4, 2, 3, 4,
      ], 167),
      [[5], 1000],
    ],
  },
  {
    id: 'pg_4',
    name: '急急風・十面鑼鼓點',
    desc: '戲曲急奏・鼓邊切分與齊擊',
    difficulty: '名家',
    meter: '2/4',
    baseBpm: 138,
    notes: [
      ...jijifengPhraseA,
      ...jijifengPhraseA.map(([ids, ms, z]) => [ids, Math.round(ms * 0.9), z]),
      ...jijifengRun,
    ],
  },
  {
    id: 'pg_5',
    name: '迷獸序曲・7/8 奇數拍',
    desc: '2+2+3 不對稱拍律・重音遷移',
    difficulty: 'MISOL',
    meter: '7/8',
    baseBpm: 142,
    notes: misolSeq,
  },
];

/**
 * Generates ergonomic Paigu sticking annotations (L, R, 齊).
 * Drum 1 (highest/leftmost) favors L, Drum 5 (lowest/rightmost) favors R,
 * alternating naturally on repeated notes and assigning '齊' to double-stops.
 */
export function assignStickings(events) {
  let lastHand = 'L';
  return events.map((ev) => {
    if (ev.ids.length >= 2) {
      lastHand = 'R';
      return { ...ev, hand: '齊' };
    }
    const id = ev.ids[0];
    let hand;
    if (id === 1 && lastHand !== 'L') hand = 'L';
    else if (id === 5 && lastHand !== 'R') hand = 'R';
    else hand = lastHand === 'R' ? 'L' : 'R';
    lastHand = hand;
    return { ...ev, hand };
  });
}

export function compilePaiguScore(playlistIndex, normalizeTriplet = false) {
  const song = PAIGU_PLAYLIST[playlistIndex] || PAIGU_PLAYLIST[0];
  let t = 0;
  const raw = song.notes.map(([ids, ms, zone], i) => {
    const isTripletSong = song.id === 'pg_3';
    const dur = normalizeTriplet && isTripletSong
      ? (ms === 167 ? 500 / 3 : ms === 333 ? 1000 / 3 : ms)
      : ms;
    const ev = {
      index: i,
      ids: ids.slice().sort((a, b) => a - b),
      t,
      dur,
      zone: zone || 'center',
    };
    t += dur;
    return ev;
  });
  return {
    song,
    events: assignStickings(raw),
    totalMs: t,
  };
}
