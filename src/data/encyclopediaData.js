/**
 * 30 Interactive Music Encyclopedia Terms (exact musical data from SkyWolf v0.8)
 * Localized in 5 languages: zh-Hant, zh-Hans, en, ms, id.
 */

export const ENCYCLOPEDIA_TERMS = [
  {
    id: 'interval', cat: 'intervals', mode: 's', notes: 'C4 G4',
    n: { 'zh-Hant': '音程', 'zh-Hans': '音程', en: 'Interval', ms: 'Jeda Nada', id: 'Interval' },
    d: {
      'zh-Hant': '兩個音之間的距離，以度數與性質表示。',
      'zh-Hans': '两个音之间的距离，以度数与性质表示。',
      en: 'The pitch distance between two notes, named by degree and quality.',
      ms: 'Jarak pic antara dua not, dinamakan mengikut darjah dan kualiti.',
      id: 'Jarak nada antara dua not, dinyatakan dengan tingkat dan sifatnya.',
    },
  },
  {
    id: 'major-third', cat: 'intervals', mode: 's', notes: 'C4 E4',
    n: { 'zh-Hant': '大三度', 'zh-Hans': '大三度', en: 'Major Third', ms: 'Ketiga Major', id: 'Terts Mayor' },
    d: {
      'zh-Hant': '相距四個半音，色彩明亮開闊。',
      'zh-Hans': '相距四个半音，色彩明亮开阔。',
      en: 'Four semitones apart; bright, warm, and open in character.',
      ms: 'Empat semiton jaraknya; cerah, hangat dan terbuka.',
      id: 'Berjarak empat semiton; terdengar cerah, hangat, dan terbuka.',
    },
  },
  {
    id: 'minor-third', cat: 'intervals', mode: 's', notes: 'C4 Eb4',
    n: { 'zh-Hant': '小三度', 'zh-Hans': '小三度', en: 'Minor Third', ms: 'Ketiga Minor', id: 'Terts Minor' },
    d: {
      'zh-Hant': '相距三個半音，色彩較柔暗內斂。',
      'zh-Hans': '相距三个半音，色彩较柔暗内敛。',
      en: 'Three semitones apart; softer, shadowed, and reflective.',
      ms: 'Tiga semiton jaraknya; lebih lembut, redup dan tenang.',
      id: 'Berjarak tiga semiton; terdengar lebih lembut, sendu, dan intim.',
    },
  },
  {
    id: 'perfect-fifth', cat: 'intervals', mode: 'c', notes: 'C4 G4',
    n: { 'zh-Hant': '完全五度', 'zh-Hans': '纯五度', en: 'Perfect Fifth', ms: 'Kelima Sempurna', id: 'Kwint Murni' },
    d: {
      'zh-Hant': '相距七個半音，頻率接近 3:2，極為穩定空靈。',
      'zh-Hans': '相距七个半音，频率接近 3:2，极为稳定空灵。',
      en: 'Seven semitones apart (ratio ~3:2); open, pure, and deeply stable.',
      ms: 'Tujuh semiton jaraknya (nisbah ~3:2); sangat stabil dan jernih.',
      id: 'Berjarak tujuh semiton (rasio ~3:2); sangat stabil, murni, dan lapang.',
    },
  },
  {
    id: 'octave', cat: 'intervals', mode: 's', notes: 'C4 C5',
    n: { 'zh-Hant': '八度', 'zh-Hans': '八度', en: 'Octave', ms: 'Oktaf', id: 'Oktaf' },
    d: {
      'zh-Hant': '頻率成 2:1 的兩個音，音名相同、共鳴融為一體。',
      'zh-Hans': '频率成 2:1 的两个音，音名相同、共鸣融为一体。',
      en: 'Two notes with a 2:1 frequency ratio sharing the same letter name.',
      ms: 'Dua not dengan nisbah frekuensi 2:1 dan nama not yang sama.',
      id: 'Dua not dengan rasio frekuensi 2:1 dan nama nada yang sama.',
    },
  },
  {
    id: 'major-triad', cat: 'chords', mode: 'c', notes: 'C4 E4 G4',
    n: { 'zh-Hant': '大三和弦', 'zh-Hans': '大三和弦', en: 'Major Triad', ms: 'Triad Major', id: 'Triad Mayor' },
    d: {
      'zh-Hant': '根音、大三度、完全五度。',
      'zh-Hans': '根音、大三度、纯五度。',
      en: 'Root, major third, and perfect fifth.',
      ms: 'Not akar, ketiga major dan kelima sempurna.',
      id: 'Nada akar, terts mayor, dan kwint murni.',
    },
  },
  {
    id: 'minor-triad', cat: 'chords', mode: 'c', notes: 'C4 Eb4 G4',
    n: { 'zh-Hant': '小三和弦', 'zh-Hans': '小三和弦', en: 'Minor Triad', ms: 'Triad Minor', id: 'Triad Minor' },
    d: {
      'zh-Hant': '根音、小三度、完全五度。',
      'zh-Hans': '根音、小三度、纯五度。',
      en: 'Root, minor third, and perfect fifth.',
      ms: 'Not akar, ketiga minor dan kelima sempurna.',
      id: 'Nada akar, terts minor, dan kwint murni.',
    },
  },
  {
    id: 'diminished-triad', cat: 'chords', mode: 'c', notes: 'B3 D4 F4',
    n: { 'zh-Hant': '減三和弦', 'zh-Hans': '减三和弦', en: 'Diminished Triad', ms: 'Triad Berkurang', id: 'Triad Diminished' },
    d: {
      'zh-Hant': '兩個小三度相疊，帶有緊張不穩定的收束拉力。',
      'zh-Hans': '两个小三度相叠，带有紧张不稳定的收束拉力。',
      en: 'Two stacked minor thirds, creating strong tension and pull.',
      ms: 'Dua ketiga minor bertindih, menghasilkan ketegangan yang kuat.',
      id: 'Dua terts minor bertumpuk, menciptakan ketegangan yang kuat.',
    },
  },
  {
    id: 'augmented-triad', cat: 'chords', mode: 'c', notes: 'C4 E4 G#4',
    n: { 'zh-Hant': '增三和弦', 'zh-Hans': '增三和弦', en: 'Augmented Triad', ms: 'Triad Bertambah', id: 'Triad Augmented' },
    d: {
      'zh-Hant': '兩個大三度相疊，色彩夢幻且懸浮不定。',
      'zh-Hans': '两个大三度相叠，色彩梦幻且悬浮不定。',
      en: 'Two stacked major thirds, floating and symmetrical in tone.',
      ms: 'Dua ketiga major bertindih, berbunyi terapung dan penuh misteri.',
      id: 'Dua terts mayor bertumpuk, terdengar melayang dan misterius.',
    },
  },
  {
    id: 'dominant-seventh', cat: 'chords', mode: 'c', notes: 'G3 B3 D4 F4',
    n: { 'zh-Hant': '屬七和弦', 'zh-Hans': '属七和弦', en: 'Dominant Seventh', ms: 'Kord Tujuh Dominan', id: 'Akord Dominan Tujuh' },
    d: {
      'zh-Hant': '大三和弦加小七度，強烈傾向解決到主和弦。',
      'zh-Hans': '大三和弦加小七度，强烈倾向解决到主和弦。',
      en: 'Major triad plus a minor seventh; strongly resolves to the tonic.',
      ms: 'Triad major ditambah ketujuh minor; cenderung selesai ke tonik.',
      id: 'Triad mayor ditambah septim minor; kuat menarik ke akord tonika.',
    },
  },
  {
    id: 'major-scale', cat: 'scales', mode: 's', notes: 'C4 D4 E4 F4 G4 A4 B4 C5',
    n: { 'zh-Hant': '大調音階', 'zh-Hans': '大调音阶', en: 'Major Scale', ms: 'Skel Major', id: 'Tangga Nada Mayor' },
    d: {
      'zh-Hant': '全音–全音–半音–全音–全音–全音–半音。',
      'zh-Hans': '全音–全音–半音–全音–全音–全音–半音。',
      en: 'Tone pattern: W–W–H–W–W–W–H.',
      ms: 'Pola jarak: T–T–S–T–T–T–S.',
      id: 'Pola jarak: 1–1–½–1–1–1–½.',
    },
  },
  {
    id: 'natural-minor', cat: 'scales', mode: 's', notes: 'A3 B3 C4 D4 E4 F4 G4 A4',
    n: { 'zh-Hant': '自然小調', 'zh-Hans': '自然小调', en: 'Natural Minor', ms: 'Minor Semula Jadi', id: 'Minor Natural' },
    d: {
      'zh-Hant': '全–半–全–全–半–全–全，與關係大調共用調號。',
      'zh-Hans': '全–半–全–全–半–全–全，与关系大调共用调号。',
      en: 'Pattern W–H–W–W–H–W–W, sharing the key signature of its relative major.',
      ms: 'Pola T–S–T–T–S–T–T, berkongsi tanda nada dengan major relatifnya.',
      id: 'Pola 1–½–1–1–½–1–1, berbagi tanda mula dengan mayor relatifnya.',
    },
  },
  {
    id: 'harmonic-minor', cat: 'scales', mode: 's', notes: 'A3 B3 C4 D4 E4 F4 G#4 A4',
    n: { 'zh-Hant': '和聲小調', 'zh-Hans': '和声小调', en: 'Harmonic Minor', ms: 'Minor Harmonik', id: 'Minor Harmonis' },
    d: {
      'zh-Hant': '自然小調升高第七音，產生明確的導音推力。',
      'zh-Hans': '自然小调升高第七音，产生明确的导音推力。',
      en: 'Natural minor with a raised 7th degree to create a leading tone.',
      ms: 'Minor semula jadi dengan not ke-7 dinaikkan sebagai not pemandu.',
      id: 'Minor natural dengan nada ke-7 dinaikkan untuk membentuk nada pemimpin.',
    },
  },
  {
    id: 'pentatonic', cat: 'scales', mode: 's', notes: 'C4 D4 E4 G4 A4 C5',
    n: { 'zh-Hant': '五聲音階', 'zh-Hans': '五声音阶', en: 'Pentatonic Scale', ms: 'Skel Pentatonik', id: 'Tangga Nada Pentatonis' },
    d: {
      'zh-Hant': '此例為大調五聲音階（宮商角徵羽），省去半音摩擦。',
      'zh-Hans': '此例为大调五声音阶（宫商角徵羽），省去半音摩擦。',
      en: 'Major five-note scale (C–D–E–G–A) without semitone tension.',
      ms: 'Skel lima not major (C–D–E–G–A) tanpa ketegangan semiton.',
      id: 'Tangga nada lima not mayor (C–D–E–G–A) tanpa tegangan semiton.',
    },
  },
  {
    id: 'semitone', cat: 'intervals', mode: 's', notes: 'E4 F4',
    n: { 'zh-Hant': '半音', 'zh-Hans': '半音', en: 'Semitone', ms: 'Semiton', id: 'Semiton' },
    d: {
      'zh-Hant': '鋼琴上相鄰兩鍵的最小音高距離。',
      'zh-Hans': '钢琴上相邻两键的最小音高距离。',
      en: 'The smallest step between two adjacent keys on the piano.',
      ms: 'Jarak terkecil antara dua kekunci bersebelahan pada piano.',
      id: 'Jarak terkecil antara dua tuts bersebelahan pada piano.',
    },
  },
  {
    id: 'perfect-cadence', cat: 'cadences', mode: 'c', notes: 'G3 B3 D4/C4 E4 G4',
    n: { 'zh-Hant': '完全終止', 'zh-Hans': '完全终止', en: 'Perfect Cadence', ms: 'Kaden Sempurna', id: 'Kadens Sempurna' },
    d: {
      'zh-Hant': '屬和弦（V）進行到主和弦（I），如同句號的結束感。',
      'zh-Hans': '属和弦（V）进行到主和弦（I），如同句号的结束感。',
      en: 'V moving to I — musical punctuation with complete finality.',
      ms: 'V ke I — rasa penutup yang lengkap seperti noktah.',
      id: 'V menuju I — rasa akhir yang mantap seperti tanda titik.',
    },
  },
  {
    id: 'triple-time', cat: 'cadences', mode: 's', notes: 'E5 C5 C5',
    n: { 'zh-Hant': '三拍子', 'zh-Hans': '三拍子', en: 'Triple Time', ms: 'Meter Tigaan', id: 'Birama Tiga' },
    d: {
      'zh-Hant': '每小節三拍，第一拍較重：強、弱、弱。',
      'zh-Hans': '每小节三拍，第一拍较重：强、弱、弱。',
      en: 'Three beats per bar with the pulse accenting beat 1: strong–weak–weak.',
      ms: 'Tiga detik setiap bar dengan tekanan pada detik pertama: kuat–lemah–lemah.',
      id: 'Tiga ketuk per birama dengan aksen di ketuk pertama: kuat–lemah–lemah.',
    },
  },
  {
    id: 'whole-tone', cat: 'intervals', mode: 's', notes: 'C4 D4',
    n: { 'zh-Hant': '全音', 'zh-Hans': '全音', en: 'Whole Tone', ms: 'Ton Penuh', id: 'Nada Penuh' },
    d: {
      'zh-Hant': '兩個半音構成的距離。',
      'zh-Hans': '两个半音构成的距离。',
      en: 'An interval equal to two semitones.',
      ms: 'Jarak yang bersamaan dengan dua semiton.',
      id: 'Interval yang setara dengan dua semiton.',
    },
  },
  {
    id: 'perfect-fourth', cat: 'intervals', mode: 'c', notes: 'C4 F4',
    n: { 'zh-Hant': '完全四度', 'zh-Hans': '纯四度', en: 'Perfect Fourth', ms: 'Keempat Sempurna', id: 'Kwart Murni' },
    d: {
      'zh-Hant': '相距五個半音，完全五度的轉位音程。',
      'zh-Hans': '相距五个半音，纯五度的转位音程。',
      en: 'Five semitones apart; the inversion of the perfect fifth.',
      ms: 'Lima semiton jaraknya; songsangan bagi kelima sempurna.',
      id: 'Berjarak lima semiton; balikan dari kwint murni.',
    },
  },
  {
    id: 'major-sixth', cat: 'intervals', mode: 'c', notes: 'C4 A4',
    n: { 'zh-Hant': '大六度', 'zh-Hans': '大六度', en: 'Major Sixth', ms: 'Keenam Major', id: 'Sekst Mayor' },
    d: {
      'zh-Hant': '相距九個半音，溫柔抒情、具歌唱性。',
      'zh-Hans': '相距九个半音，温柔抒情、具歌唱性。',
      en: 'Nine semitones apart; lyrical, warm, and singing.',
      ms: 'Sembilan semiton jaraknya; merdu dan penuh perasaan.',
      id: 'Berjarak sembilan semiton; liris, hangat, dan merdu.',
    },
  },
  {
    id: 'minor-seventh', cat: 'intervals', mode: 'c', notes: 'C4 Bb4',
    n: { 'zh-Hant': '小七度', 'zh-Hans': '小七度', en: 'Minor Seventh', ms: 'Ketujuh Minor', id: 'Septim Minor' },
    d: {
      'zh-Hant': '相距十個半音，常見於屬七與小七和弦。',
      'zh-Hans': '相距十个半音，常见于属七与小七和弦。',
      en: 'Ten semitones apart; signature color of dominant and minor 7th chords.',
      ms: 'Sepuluh semiton jaraknya; ciri khas kord dominan dan minor ketujuh.',
      id: 'Berjarak sepuluh semiton; ciri khas akord dominan dan minor tujuh.',
    },
  },
  {
    id: 'major-seventh-chord', cat: 'chords', mode: 'c', notes: 'C4 E4 G4 B4',
    n: { 'zh-Hant': '大七和弦', 'zh-Hans': '大七和弦', en: 'Major Seventh Chord', ms: 'Kord Tujuh Major', id: 'Akord Mayor Tujuh' },
    d: {
      'zh-Hant': '大三和弦加大七度，氣質清透柔和、微帶朦朧。',
      'zh-Hans': '大三和弦加大七度，气质清透柔和、微带朦胧。',
      en: 'Major triad plus a major seventh; luminous, airy, and wistful.',
      ms: 'Triad major ditambah ketujuh major; lembut dan berkilau.',
      id: 'Triad mayor ditambah septim mayor; lembut, jernih, dan romantis.',
    },
  },
  {
    id: 'minor-seventh-chord', cat: 'chords', mode: 'c', notes: 'D4 F4 A4 C5',
    n: { 'zh-Hant': '小七和弦', 'zh-Hans': '小七和弦', en: 'Minor Seventh Chord', ms: 'Kord Tujuh Minor', id: 'Akord Minor Tujuh' },
    d: {
      'zh-Hant': '小三和弦加小七度，溫潤平滑、富現代感。',
      'zh-Hans': '小三和弦加小七度，温润平滑、富现代感。',
      en: 'Minor triad plus a minor seventh; mellow, smooth, and warm.',
      ms: 'Triad minor ditambah ketujuh minor; halus dan moden.',
      id: 'Triad minor ditambah septim minor; halus, hangat, dan modern.',
    },
  },
  {
    id: 'suspended-fourth', cat: 'chords', mode: 'c', notes: 'C4 F4 G4/C4 E4 G4',
    n: { 'zh-Hant': '掛四和弦', 'zh-Hans': '挂四和弦', en: 'Suspended Fourth', ms: 'Kord Tergantung Keempat', id: 'Akord Sus4' },
    d: {
      'zh-Hant': '以完全四度暫代三音，常溫柔解決回大三和弦。',
      'zh-Hans': '以纯四度暂代三音，常温柔解决回大三和弦。',
      en: 'Replaces the 3rd with a 4th, gently resolving back to the major triad.',
      ms: 'Menggantikan not ke-3 dengan ke-4 sebelum kembali ke triad major.',
      id: 'Mengganti nada ke-3 dengan ke-4 lalu kembali lembut ke triad mayor.',
    },
  },
  {
    id: 'melodic-minor', cat: 'scales', mode: 's', notes: 'A3 B3 C4 D4 E4 F#4 G#4 A4',
    n: { 'zh-Hant': '旋律小調', 'zh-Hans': '旋律小调', en: 'Melodic Minor', ms: 'Minor Melodik', id: 'Minor Melodis' },
    d: {
      'zh-Hant': '此為上行型：升高第六與第七音，讓旋律順暢流動。',
      'zh-Hans': '此为上行型：升高第六与第七音，让旋律顺畅流动。',
      en: 'Ascending form raises the 6th and 7th degrees for smooth singing lines.',
      ms: 'Bentuk menaik menaikkan not ke-6 dan ke-7 supaya melodi lebih lancar.',
      id: 'Bentuk naik menaikkan nada ke-6 dan ke-7 agar melodi mengalir mulus.',
    },
  },
  {
    id: 'dorian', cat: 'scales', mode: 's', notes: 'D4 E4 F4 G4 A4 B4 C5 D5',
    n: { 'zh-Hant': '多利亞調式', 'zh-Hans': '多利亚调式', en: 'Dorian Mode', ms: 'Mod Dorian', id: 'Modus Dorian' },
    d: {
      'zh-Hant': '如同自然小調，但第六音升高，帶出奇幻明亮感。',
      'zh-Hans': '如同自然小调，但第六音升高，带出奇幻明亮感。',
      en: 'Like natural minor with a raised 6th — bittersweet yet bright.',
      ms: 'Seperti minor semula jadi tetapi not ke-6 dinaikkan; sedikit cerah.',
      id: 'Seperti minor natural dengan nada ke-6 naik; manis-pahit dan cerah.',
    },
  },
  {
    id: 'lydian', cat: 'scales', mode: 's', notes: 'F3 G3 A3 B3 C4 D4 E4 F4',
    n: { 'zh-Hant': '利底亞調式', 'zh-Hans': '利底亚调式', en: 'Lydian Mode', ms: 'Mod Lydian', id: 'Modus Lydian' },
    d: {
      'zh-Hant': '如同大調，但第四音升高半音，猶如浮在雲端之上。',
      'zh-Hans': '如同大调，但第四音升高半音，犹如浮在云端之上。',
      en: 'Like major with a raised 4th — wondrous, airy, and celestial.',
      ms: 'Seperti major dengan not ke-4 dinaikkan; megah dan seperti di awan.',
      id: 'Seperti mayor dengan nada ke-4 naik; terasa mengawang dan megah.',
    },
  },
  {
    id: 'plagal-cadence', cat: 'cadences', mode: 'c', notes: 'F3 A3 C4/E3 G3 C4',
    n: { 'zh-Hant': '變格終止', 'zh-Hans': '变格终止', en: 'Plagal Cadence', ms: 'Kaden Plagal', id: 'Kadens Plagal' },
    d: {
      'zh-Hant': '下屬和弦（IV）進行到主和弦（I），溫和莊重（阿門終止）。',
      'zh-Hans': '下属和弦（IV）进行到主和弦（I），温和庄重（阿门终止）。',
      en: 'IV moving to I — warm, solemn "Amen" resolution.',
      ms: 'IV ke I — penutup "Amen" yang tenang dan mulia.',
      id: 'IV menuju I — penutup "Amin" yang hangat dan khidmat.',
    },
  },
  {
    id: 'deceptive-cadence', cat: 'cadences', mode: 'c', notes: 'G3 B3 D4/A3 C4 E4',
    n: { 'zh-Hant': '假終止', 'zh-Hans': '假终止', en: 'Deceptive Cadence', ms: 'Kaden Terpedaya', id: 'Kadens Terputus' },
    d: {
      'zh-Hant': '屬和弦（V）沒有回到主和弦，轉往六級（vi）製造驚喜。',
      'zh-Hans': '属和弦（V）没有回到主和弦，转往六级（vi）制造惊喜。',
      en: 'V resolves unexpectedly to vi instead of I, extending the phrase.',
      ms: 'V beralih ke vi dan bukannya I, memberi kejutan emosi.',
      id: 'V tidak pulang ke I melainkan ke vi, memberi kejutan musikal.',
    },
  },
  {
    id: 'half-cadence', cat: 'cadences', mode: 'c', notes: 'C4 E4 G4/G3 B3 D4',
    n: { 'zh-Hant': '半終止', 'zh-Hans': '半终止', en: 'Half Cadence', ms: 'Kaden Separuh', id: 'Kadens Setengah' },
    d: {
      'zh-Hant': '樂句停在屬和弦（V），像文章裡的逗號等待下文。',
      'zh-Hans': '乐句停在属和弦（V），像文章里的逗号等待下文。',
      en: 'Phrase pauses on the dominant (V), like a musical comma.',
      ms: 'Frasa berhenti pada dominan (V), seperti koma dalam muzik.',
      id: 'Frasa berhenti di akord dominan (V), seperti tanda koma.',
    },
  },
];

export const LEARNING_PATHS = {
  reading: ['course', 'interval', 'piano', 'major-scale', 'fifth'],
  harmony: ['interval', 'major-triad', 'minor-triad', 'third', 'fifth', 'dominant-seventh', 'perfect-cadence'],
  rhythm: ['triple-time', 'metro', 'lesson'],
  ear: ['interval', 'lab', 'major-third', 'minor-third', 'ear'],
};

export function parseTermGroups(term) {
  return term.notes.split(term.mode === 'c' ? '/' : ' ').map((g) => g.split(' '));
}
