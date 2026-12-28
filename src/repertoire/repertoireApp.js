import '../styles/repertoire.css';
import { RepertoireAudio } from './repertoireAudio.js';
import { REPERTOIRE_I18N, SUPPORTED_LANGS } from './repertoireI18n.js';

const repAudio = new RepertoireAudio();
let currentLang = 'zh-Hant';
try {
  const savedLang = localStorage.getItem('skywolf-lang');
  if (SUPPORTED_LANGS.includes(savedLang)) currentLang = savedLang;
} catch {}
const tr = () => REPERTOIRE_I18N[currentLang] || REPERTOIRE_I18N['zh-Hant'];
  /* ========== 1. 樂器 SVG 圖示與核心字典（已依 IMSLP 真實排序修正） ========== */
  const mkSvg = d => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  const INST_ICONS = {
    violin:      mkSvg(`<path d="M21 5l6 6M22 10L12 20c-2 2-5 2-6 1s-1-4 1-6l10-10"/><circle cx="11" cy="21" r="1.2"/><path d="M6 26l4-4"/>`),
    viola:       mkSvg(`<path d="M20 4l8 8M22 10L11 21c-2.3 2.3-5.2 2.3-6.4 1.1S3.5 18 5.8 15.7L16.8 4.7"/><path d="M12 18l2 2M5 27l4.5-4.5"/>`),
    cello:       mkSvg(`<ellipse cx="16" cy="20" rx="6.5" ry="7.5"/><path d="M16 4v25M13 6h6M13 18c1.5 1 4.5 1 6 0"/>`),
    double_bass: mkSvg(`<ellipse cx="16" cy="20.5" rx="7.5" ry="8"/><path d="M16 3v27M12.5 5h7M11.5 16.5h9"/>`),
    flute:       mkSvg(`<path d="M4 21L27 10"/><circle cx="11" cy="17.6" r="1.1"/><circle cx="15" cy="15.7" r="1.1"/><circle cx="19" cy="13.8" r="1.1"/><circle cx="23" cy="11.9" r="1.1"/>`),
    oboe:        mkSvg(`<path d="M16 4v24M14 25h4l1.5 3h-7L14 25z"/><circle cx="16" cy="11" r="1"/><circle cx="16" cy="15" r="1"/><circle cx="16" cy="19" r="1"/>`),
    clarinet:    mkSvg(`<path d="M15 4h2v20l2.5 4h-7L15 24V4z"/><circle cx="16" cy="10" r="1"/><circle cx="16" cy="14" r="1"/><circle cx="16" cy="18" r="1"/>`),
    bassoon:     mkSvg(`<path d="M13 5v22a3 3 0 0 0 6 0V9"/><path d="M19 11c2.5-1 4-2 5-3"/><circle cx="13" cy="13" r="1"/><circle cx="13" cy="18" r="1"/>`),
    horn:        mkSvg(`<circle cx="16" cy="17" r="7.5"/><circle cx="16" cy="17" r="3.5"/><path d="M23.5 17H28l-2-5M8.5 17H5"/>`),
    piano:       mkSvg(`<rect x="5" y="8" width="22" height="16" rx="2"/><path d="M10 8v16M16 8v16M22 8v16M8.5 8v8h3V8M14.5 8v8h3V8M20.5 8v8h3V8"/>`),
    harpsichord: mkSvg(`<path d="M6 24V8h11c5 0 9 3 9 7v9H6z"/><path d="M6 19h20M10 19v5M14 19v5M18 19v5M22 19v5"/>`),
    harp:        mkSvg(`<path d="M9 5v22h14L9 27M9 5c6 0 11 4 14 22"/><path d="M12 10v17M15 13v14M18 17v10"/>`),
    guitar:      mkSvg(`<circle cx="12" cy="20" r="6"/><circle cx="12" cy="20" r="1.8"/><path d="M16.5 15.5L25 7M23 5l4 4"/>`),
    tin_whistle: mkSvg(`<path d="M7 25L25 7"/><path d="M22 6l4 4"/><circle cx="12" cy="20" r="1"/><circle cx="15" cy="17" r="1"/><circle cx="18" cy="14" r="1"/>`),
    guzheng:     mkSvg(`<path d="M4 13l24-3v10L4 22V13z"/><path d="M4 15.5h24M4 18.5h24M11 12v9M17 11.5v9.5M23 10.5v10"/>`),
    lyre:        mkSvg(`<path d="M10 26h12M11 26c-4-4-5-12-2-18h14c3 6 2 14-2 18"/><path d="M13 8v18M16 8v18M19 8v18"/>`),
    hulusi:      mkSvg(`<circle cx="16" cy="13" r="4.5"/><path d="M16 5v3.5M16 17.5V28M12 16v9M20 16v9"/>`)
  };

  // ord 已對齊 IMSLP 真實 Category:For_... 排序：
  // woodwinds (flute → recorder → oboe → clarinet → bassoon) → brass (horn) → plucked (guitar → harp → zheng → lyre) → strings (violin → viola → cello → double_bass) → keyboards (harpsichord → piano)
  const INST_META = {
    flute:       { name: "長笛", sub: "C調", group: "管樂", ord: 10, imslp: "flute", imslpPl: "flutes", solo: "For_flute", feat: "Scores_featuring_the_flute", aliases: ["flutes", "flute", "alto flute", "fl", "長笛"] },
    oboe:        { name: "雙簧管", sub: "C調", group: "管樂", ord: 20, imslp: "oboe", imslpPl: "oboes", solo: "For_oboe", feat: "Scores_featuring_the_oboe", aliases: ["oboes", "oboe", "ob", "雙簧管"] },
    clarinet:    { name: "單簧管", sub: "Bb/A", group: "管樂", ord: 30, imslp: "clarinet", imslpPl: "clarinets", solo: "For_clarinet", feat: "Scores_featuring_the_clarinet", transposing: true, aliases: ["clarinets", "clarinet", "cl", "單簧管", "豎笛", "黑管"] },
    bassoon:     { name: "低音管", sub: "C調", group: "管樂", ord: 40, imslp: "bassoon", imslpPl: "bassoons", solo: "For_bassoon", feat: "Scores_featuring_the_bassoon", aliases: ["bassoons", "bassoon", "bsn", "fg", "低音管", "巴松管"] },
    horn:        { name: "法國號", sub: "F調", group: "管樂", ord: 50, imslp: "horn", imslpPl: "horns", solo: "For_horn", feat: "Scores_featuring_the_horn", transposing: true, aliases: ["french horns", "french horn", "horns", "horn", "hn", "法國號", "圓號"] },
    guitar:      { name: "吉他/魯特", sub: "撥弦", group: "鍵盤與撥弦", ord: 60, imslp: "guitar", imslpPl: "guitars", solo: "For_guitar", feat: "Scores_featuring_the_guitar", aliases: ["guitars", "guitar", "lute", "gt", "gtr", "吉他", "魯特琴"] },
    harp:        { name: "豎琴", sub: "踏板/槓桿", group: "鍵盤與撥弦", ord: 65, imslp: "harp", imslpPl: "harps", solo: "For_harp", feat: "Scores_featuring_the_harp", aliases: ["harps", "harp", "hp", "豎琴"] },
    violin:      { name: "小提琴", sub: "高音弦", group: "弦樂", ord: 70, imslp: "violin", imslpPl: "violins", solo: "For_violin", feat: "Scores_featuring_the_violin", aliases: ["violins", "violin", "vn", "vln", "小提琴", "小提"] },
    viola:       { name: "中提琴", sub: "中音弦", group: "弦樂", ord: 75, imslp: "viola", imslpPl: "violas", solo: "For_viola", feat: "Scores_featuring_the_viola", aliases: ["violas", "viola", "va", "vla", "中提琴", "中提"] },
    cello:       { name: "大提琴", sub: "低音弦", group: "弦樂", ord: 80, imslp: "cello", imslpPl: "cellos", solo: "For_cello", feat: "Scores_featuring_the_cello", aliases: ["violoncellos", "violoncello", "cellos", "cello", "vc", "大提琴", "大提"] },
    double_bass: { name: "低音提琴", sub: "超低音", group: "弦樂", ord: 85, imslp: "double_bass", imslpPl: "double_basses", solo: "For_double_bass", feat: "Scores_featuring_the_double_bass", aliases: ["double basses", "double bass", "contrabass", "upright bass", "cb", "db", "低音提琴", "倍大提琴"] },
    harpsichord: { name: "大鍵琴", sub: "數字低音", group: "鍵盤與撥弦", ord: 90, imslp: "harpsichord", imslpPl: "harpsichords", solo: "For_harpsichord", feat: "Scores_featuring_the_harpsichord", aliases: ["harpsichords", "harpsichord", "basso continuo", "continuo", "cembalo", "大鍵琴", "數字低音"] },
    piano:       { name: "鋼琴", sub: "鍵盤", group: "鍵盤與撥弦", ord: 95, imslp: "piano", imslpPl: "pianos", solo: "For_piano", feat: "Scores_featuring_the_piano", aliases: ["pianos", "piano", "pf", "pno", "鋼琴"] },
    tin_whistle: { name: "愛爾蘭哨笛", sub: "D調→直笛", group: "民俗延伸", ord: 15, imslp: "", imslpPl: "", solo: "For_recorder", feat: "Scores_featuring_the_recorder", approx: "直笛", aliases: ["irish whistle", "tin whistles", "tin whistle", "penny whistle", "whistles", "whistle", "愛爾蘭哨笛", "哨笛"] },
    guzheng:     { name: "古箏", sub: "五聲定弦", group: "民俗延伸", ord: 68, imslp: "zheng", imslpPl: "zhengs", solo: "For_zheng", feat: "Scores_featuring_the_zheng", aliases: ["guzheng", "zheng", "古箏"] },
    lyre:        { name: "里拉琴", sub: "自然音階", group: "民俗延伸", ord: 69, imslp: "lyre", imslpPl: "lyres", solo: "For_lyre", feat: "Scores_featuring_the_lyre", aliases: ["lyres", "lyre", "里拉琴"] },
    hulusi:      { name: "葫蘆絲", sub: "五聲→長笛", group: "民俗延伸", ord: 18, imslp: "", imslpPl: "", solo: "For_flute", feat: "Scores_featuring_the_flute", approx: "長笛", aliases: ["hulusi", "葫蘆絲"] }
  };

  /* ========== 1.5 IMSLP 官方完整 883 分類字典（已去重） ========== */
  const RAW_IMSLP_CATS = {"meta": "Manuscripts=📜 手稿 (Manuscripts)|Urtext=📖 原典版 (Urtext)|Pages_with_First_Editions=🏛️ 初版樂譜 (First Editions)|Pages_with_IMSLP_First_Editions=⭐ IMSLP 獨家初版|Pages_with_parts=📄 附獨立分譜 (Parts)|Pages_with_arrangements=🔀 附改編/移調版|Pages_with_excerpts=🎯 樂團考題/片段 (Excerpts)|Collections=📚 合集/曲集 (Collections)|Recordings=🎧 站內免費錄音|Work_pages_with_links_to_recordings=🔗 附外部錄音連結|Pages_with_commercial_recordings=💿 附商業錄音|Pages_with_commercial_recordings_(Naxos_collection)=💿 Naxos 錄音收錄|Pages_with_commercial_recordings_(BnF_collection)=💿 法國國圖黑膠錄音 (BnF)|Works_with_Braille_scores=⠿ 點字樂譜 (Braille)|Pages_with_missing_scores=⚠️ 缺譜空頁 (點排除避雷!)|Doubtful_or_Spurious_works=❓ 存疑/偽託作品|Unfinished_works=🧩 未完成作品|Creative_Commons_licenses=©️ 創用CC授權作品|Works_not_in_public_domain=🔒 非公版作品 (配合排除＝純公版)|WorkNonPD-US=🔒 美國非公版作品|WorkNonPD-EU=🔒 歐盟非公版作品 (70年)|WorkNonPD-USandEU=🔒 美歐皆非公版 (僅加拿大PD)|WorkPD-USonly=🇺🇸 僅美國公版作品|Work-PD-US-notrenewed=🇺🇸 美國未續約公版|FilePD-USonly=🇺🇸 僅美國公版檔案|Files_PD_in_the_EU_due_to_RoST=🇪🇺 依短期原則歐盟公版|Composers'_holographs_from_the_1500s=✍️ 1500s 作曲家親筆手稿|Composers'_holographs_from_the_1600s=✍️ 1600s 作曲家親筆手稿|Composers'_holographs_from_the_1700s=✍️ 1700s 作曲家親筆手稿|Composers'_holographs_from_the_1800s=✍️ 1800s 作曲家親筆手稿|Composers'_holographs_from_the_1900s=✍️ 1900s 作曲家親筆手稿|Composers'_holographs_from_the_2000s=✍️ 2000s 作曲家親筆手稿|Manuscripts_from_the_1500s=📜 1500s 手稿|Manuscripts_from_the_1600s=📜 1600s 手稿|Manuscripts_from_the_1700s=📜 1700s 手稿|Manuscripts_from_the_1800s=📜 1800s 手稿|Manuscripts_from_the_1900s=📜 1900s 手稿|Manuscripts_from_the_2000s=📜 2000s 手稿|Scores_published_in_the_15th_century=📅 15 世紀出版|Scores_published_in_the_16th_century=📅 16 世紀出版|Scores_published_in_the_17th_century=📅 17 世紀出版|Scores_published_in_the_18th_century=📅 18 世紀出版|Scores_published_in_the_19th_century=📅 19 世紀出版|Scores_published_in_the_20th_century=📅 20 世紀出版|Scores_published_in_the_21st_century=📅 21 世紀出版|Scores_with_unknown_publication_dates=📅 出版年代不詳", "archive": "WIMA_files=💻 WIMA 數位打譜 (1.3萬+)|Pages_with_Mutopia_scores=💻 Mutopia 向量打譜|Pages_with_scores_from_CCARH=💻 CCARH 數位打譜|Pages_with_scores_from_Levande_Musikarv=🇸🇪 瑞典北歐譜庫 (Levande Musikarv)|Pages_with_scores_from_the_Digital_Mozart_Edition=🇦🇹 數位莫札特全集 (NMA)|Works_from_the_Schrank_II_Collection=🎻 德勒斯登 Schrank II 巴洛克手稿 (1,400+)|Sibley_Mirroring_Project=🏛️ Sibley 音樂圖書館 (1.7萬+)|Scores_from_Bibliothèque_nationale_de_France=🇫🇷 法國國家圖書館 BnF (1.7萬+)|Scores_from_the_Internet_Archive=🌐 Internet Archive 館藏 (1萬+)|Scores_from_Bayerische_Staatsbibliothek=🇩🇪 巴伐利亞邦立圖書館 BSB (9,900+)|Scores_from_the_Library_of_Congress=🇺🇸 美國國會圖書館 LOC (7,400+)|Scores_from_Staatsbibliothek_zu_Berlin=🇩🇪 柏林國立圖書館 SBB (4,800+)|Scores_from_the_Curtis_Institute_of_Music=🎼 寇蒂斯音樂學院館藏|Scores_published_by_Breitkopf_und_Härtel=🏢 Breitkopf & Härtel 出版|Scores_published_by_Bärenreiter=🏢 Bärenreiter 騎熊士出版|Scores_published_by_Dover_Publications=🏢 Dover 出版|Scores_published_by_Billaudot=🏢 Billaudot 出版|Scores_published_by_Carus=🏢 Carus 出版|Scores_published_by_Artaria=🏢 Artaria 出版|Scores_published_by_Bote_&_Bock=🏢 Bote & Bock 出版", "feat": "accordion|alto clarinet|alto flute|alto saxophone|alto trombone|arpeggione|bagpipe|balalaika|bandurria|banjo|baritone saxophone|baryton|bass accordion|bass clarinet|bass flute|bass guitar|bass oboe|bass saxophone|bass trombone|basset clarinet|basset horn|bassoon|=Scores featuring orchestral bells|=Scores featuring brass ensemble|=Scores featuring brass band|bugle|cavaquinho|celesta|cello|cellone|=Scores featuring childrens chorus|chalumeau|=Scores featuring Chinese instruments|=Scores featuring Chinese orchestra|erhu|pipa|xiao|cimbalom|cittern|clarinet|clavichord|concertina|=Scores featuring consort ensemble|contrabass clarinet|contrabass tuba|contrabassoon|cornet|cornett|crumhorn|domra|double bass|duduk|dulcian|dulcimer|electric guitar|electric piano|electric violin|=Scores featuring electronic sounds|=Scores featuring recorded sounds|English horn|euphonium|=Scores featuring female chorus|fife|flageolet|flugelhorn|flute|flute damore|glass harmonica|glockenspiel|guitalele|guitar|harmonica|harmonichord|harmonium|harpsichord|harpsichord 3 hands|harpsichord 4 hands|harpsichord 6 hands|harp|harp 4 hands|harp left hand|heckelphone|horn|=Scores featuring jazz ensemble|kalimba|kantele|kemenche|koto|=Scores featuring keyboard soloists|keyboard 3 hands|keyboard 4 hands|khene|lautenwerck|lute|lyre|=Scores featuring male chorus|mandocello|mandola|mandolin|marimba|=Scores featuring a mechanical instrument|melodica|melodion|mirliton|=Scores featuring mixed chorus|musette|oboe|oboe damore|oboe da caccia|ocarina|ondes martenot|ophicleide|orchestra|organ|organ 4 hands|organ left hand|organ right hand|oud|pan flute|pedal piano|=Scores featuring percussion soloists|physharmonica|piano|piano left hand|piano right hand|piano 3 hands|piano 4 hands|piano 5 hands|piano 6 hands|piano 8 hands|=Scores featuring 2 pianos 5 hands|=Scores featuring 2 pianos 8 hands|=Scores featuring 4 pianos 16 hands|piccolo|piccolo clarinet|piccolo trumpet|rebec|recorder|sackbut|sarrusophone|saxhorn|saxophone|serpent|shakuhachi|shamisen|shawm|sitar|slide trumpet|sopranino saxophone|soprano saxophone|sousaphone|=Scores featuring string ensemble|synthesizer|tambura|tamburica|tanpura|tenor horn|tenor saxophone|theremin|timpani|=Scores featuring toy instruments|toy piano|tromba marina|trombone|trumpet|tuba|ukulele|=Scores featuring unison chorus|vibraphone|vielle|vihuela|viol|viola|viola alta|viola damore|viola pomposa|viola profonda|violin|violoncello piccolo|violone|violotta|voice|alto voice|baritone voice|bass voice|bass-baritone voice|=Scores featuring childrens voices|mezzo-soprano voice|=Scores featuring a narrator|soprano voice|tenor voice|vuvuzela|Wagner tuba|=Scores featuring wind band|=Scores featuring wind ensemble|xylophone|zheng|zither", "worktype": "Adagiettos|Adagios|Agitatos|Agnus Dei|Airs|Allegrettos|Allegros|Allemandes|Andantes|Andantinos|Anglaises|Anthems|Antiphons|Arabesques|Arias|Ariettas|Ariosos|Aubades|Ave Maria|Bagatelles|Ballad operas|Ballades|Ballads|Ballatas|Balletti|Ballets|Ballets heroiques|Balletts|Barcarolles|Basse danses|Beguines|Benedictus|Berceuses|Bicinia|Blues|Boleros|Bossa novas|Bourrees|Boutades|Burlesques|Cadenzas|Cakewalks|Canaries|Canciones|Canons|Cantabiles|Canticles|Cantigas|Cantilenas|Canzonas|Canzonets|Canzonettas|Canzoni|Caprices|Capriccios|Carminas|Carols|Cassations|Catches|Cavatinas|Chaconnes|Chansons|Chants|Character pieces|Choralbearbeitungen|Chorinhos|Chorales|Chorale preludes|Comic operas|Communions|Concertantes|Concertinos|Concertos|Concerti grossi|Conductus|Congas|Corteges|Country dances|Courantes|Credo|Czardas|Dances|Danzas|Danzon|Decets|Descants|Dies irae|Dirges|Divertimentos|Divertissements|Divisions|Double canons|Double fugues|Dramma giocoso|Duets|Duettinos|Dumkas|Eclogues|Ecossaises|Elegies|Epithalamia|Equali|Estampies|Exercises|Fairy operas|Fancies|Fandangos|Fanfares|Fantasias|Farces|Film scores|Finales|Flourishes|Folk operas|Folksongs|Forlanes|Foxtrots|Frottolas|Fugatos|Fughettas|Fugues|Funeral marches|Funeral music|Furiants|Galliards|Galops|Gavottes|Gigues|Glees|Gloria|Graduals|Grand operas|Grounds|Guajiras|Habaneras|Harmonies|Hornpipes|Humoresques|Sacred hymns|Impromptus|Improperia|Improvisations|In nomines|Incidental music|Interludes|Intonations|Intermedes|Intermezzos|Intradas|Introductions|Introits|Inventions|Jacaras|Jotas|Krakowiaks|Kritis|Kujawiaks|Kyrie|Lamentations|Landler|Larghettos|Largos|Lentos|Lessons|Lieder|Litanies|Liturgies|Lullabies|Lyric comedies|Lyric dramas|Lyric operas|Lyric tragedies|Madrigals|Magnificats|Malaguenas|Marches|Masques|Masses|Mazurkas|Meditations|Medleys|Melodies|Melodramas|Methods|Milongas|Minuets|Miserere|Moderatos|Modinhas|Monodramas|Motets|Movements|Musettes|Musicals|National anthems|Nonets|Nocturnes|Octets|Odes|Offertories|Opera-ballets|Opera buffa|Opera semiseria|Opera seria|Operas|Operas bouffes|Operas comiques|Operettas|Orchestration|Ostinatos|Overtures|Pantomimes|Paraphrases|Partimenti|Partitas|Paseos|Pasodobles|Passacaglias|Passamezzos|Passepieds|Passions|Pasticcios|Pastoral operas|Pastorales|Pavans|Pieces|Plainchant|Polkas|Polonaises|Postludes|Potpourris|Praeambula|Preludes|Prestos|Processionals|Prologues|Psalms|Quadrilles|Quartets|Quicksteps|Quintettinos|Quintets|Quodlibets|Rags|Recessionals|Recitatives|Recits|Religious works|Requiems|Responsories|Revues|Rhapsodies|Ricercars|Rigaudons|Ritournelles|Rondeaux|Rondinos|Rondolettos|Rondos|Rounds|Romances|Rumbas|Scherzos|Sacred cantatas|Sacred choruses|Sacred concertos|Sacred oratorios|Sacred songs|Saltarellos|Salve Regina|Sambas|Sanctus|Sarabandes|Sardanas|Savoy operas|Scales and patterns|Secular cantatas|Secular choruses|Secular hymns|Secular oratorios|Seguidillas|Septets|Sequences|Serenades|Serenatas|Services|Sevillanas|Sextets|Sicilianas|Sinfonias|Sinfoniettas|Singspiele|Sketches|Solfeggios|Sonatas|Sonatinas|Sones|Songs|Sousedsky|Spirituals|Stabat Mater|Studies|Suites|Symphonic poems|Symphonies|Symphonies concertantes|Tambourins|Tangos|Tarantellas|Te Deum|Terzettinos|Theatrical Works|Threnodies|Tientos|Toccatas|Tombeaux|Tonadillas|Tragedies en musique|Trios|Tyroliennes|Varnams|Variations|Vaudevilles|Verismo operas|Versets|Vespers|Villancicos|Villanelle|Villanelles|Vivaces|Vocalises|Volte|Voluntaries|Waltzes|Wedding marches|Wedding music|Writings|Zapateados|Zarzuelas|Zortzicos|Zwiefache", "lang": "Afrikaans|Albanian|Anglo-Saxon|Apache|Arabic|Aragonese|Aramaic|Arapaho|Armenian|Australian aboriginal|Azerbaijani|Bashkir|Basque|Belarusian|Bengali|Breton|Bulgarian|Catalan|Cebuano|Cherokee|Cheyenne|Chinese|Literary Chinese|Mandarin|Min Nan|Yue|Chippewa|Church Slavonic|Corsican|Croatian|Czech|Dakota|Danish|Dutch|English|Middle English|Esperanto|Estonian|Farsi|Filipino|Finnish|French|Friulian|Frysian|Gaelic|Irish|Scottish Gaelic|Galician|Georgian|German|Greek|Ancient Greek|Guarani|Haitian Creole|Hausa|Hawaiian|Hebrew|Hindi|Hittite|Hungarian|Icelandic|Indonesian|Italian|Japanese|Kazakh|Korean|Ladino|Latin|Latvian|Lithuanian|Luxembourgish|Macedonian|Malayalam|Maltese|Manchu|Maori|Mayan|Navajo|Neapolitan|Norwegian|Occitan|Polish|Quechua|Portuguese|Romanian|Romansh|Russian|Samoan|Sanskrit|Sardinian|Scots|Serbian|Sicilian|Slovak|Slovene|Spanish|Swahili|Swedish|Syriac|Tagalog|Tamil|Tartar|Telugu|Turkish|Turkmen|Ukrainian|Vietnamese|Welsh|Venetian|Yiddish|Yoruba|Zulu", "nation": "Afghan|Albanian|Algerian|American|Argentinian|Armenian|Australian|Austrian|Azerbaijani|Basque|Belarusian|Belgian|Bohemian|Bolivian|Bosnian|Brazilian|British|Bulgarian|Canadian|Catalan|Chilean|Chinese|Colombian|Congolese (Democratic Republic of the Congo)|Corsican|Costa Rican|Croatian|Cuban|Curaçolean|Cypriot|Czech|Danish|Dominican|Dutch|Ecuadorian|Egyptian|English|Estonian|Filipino|Finnish|Flemish|French|Friulian|Galician|Gascon|Georgian|German|Ghanaian|Greek|Guatemalan|Haitian|Hawaiian|Honduran|Hong Konger|Hungarian|Icelandic|Indian|Indonesian|Iranian|Irish|Israeli|Italian|Jamaican|Japanese|Kazakhstani|Korean|Latvian|Lebanese|Liechtensteinian|Lithuanian|Luxembourgish|Macedonian|Malaysian|Maltese|Manx|Mauritian|Mexican|Moldovan|Mongolian|Montenegrin|Monégasque|Neapolitan|New Zealander|Nigerian|North Korean|Norwegian|Other nationality|Palestinian|Panamanian|Paraguayan|Peruvian|Polish|Portuguese|Prussian|Puerto Rican|Roman|Romanian|Russian|Salvadoran|Sammarinese|Scottish|Serbian|Sierra Leonian|Singaporean|Slovakian|Slovenian|Slovincian|Sorbian|South African|South Korean|Soviet|Spanish|Swedish|Swiss|Syrian|Taiwanese|Thai|Transnistrian|Tunisian|Turkish|Turkmenistani|Ukrainian|Unaffiliated|Uruguayan|Uzbekistani|Venezuelan|Vietnamese|Walloon|Welsh|Zambian", "period": "Ancient|Medieval|Renaissance|Baroque|Classical|Romantic|Early 20th century|Modern|Carnatic", "special": "For 1 player|For 2 players|For 3 players|For 4 players|For 5 players|For 6 players|For 7 players|For 8 players|For 9 players|For 10 players|For orchestra|For string orchestra|For chamber orchestra|For wind band|For brass band|For mixed chorus|For unaccompanied chorus|For unaccompanied voices|For voice, piano|For piano 4 hands|For 2 pianos|For 2 violins, viola, cello|For violin, cello, piano|For flute, oboe, clarinet, horn, bassoon|Scores with basso continuo|Scores with open instrumentation|Works with undetermined instrumentation"};

  const toImslpSlug = s => s.trim().replace(/\s+/g, "_");
  const mapKv = (str, kind = "work") => str.split("|").map(raw => { const [cat, label] = raw.split("="); return { cat, label, kind }; });
  const IMSLP_TAXONOMY = {
    meta: mapKv(RAW_IMSLP_CATS.meta),
    archive: mapKv(RAW_IMSLP_CATS.archive),
    feat: RAW_IMSLP_CATS.feat.split("|").map(raw => {
      const full = raw.startsWith("=") ? raw.slice(1) : `Scores featuring the ${raw}`;
      const label = raw.startsWith("=") ? raw.slice(1).replace(/^Scores (?:featuring |with )(?:the |a )?/i, "") : raw;
      return { cat: toImslpSlug(full), label, kind: "work" };
    }),
    worktype: RAW_IMSLP_CATS.worktype.split("|").map(x => ({ cat: toImslpSlug(x), label: x, kind: "work" })),
    lang: RAW_IMSLP_CATS.lang.split("|").map(x => ({ cat: toImslpSlug(`${x} language`), label: x, kind: "work" })),
    nation: [
      { cat: "Female_people", label: "♀ 女性作曲家 (Female)", kind: "person" },
      ...RAW_IMSLP_CATS.nation.split("|").map(x => ({ cat: toImslpSlug(`${x} people`), label: x, kind: "person" }))
    ],
    period: RAW_IMSLP_CATS.period.split("|").map(x => ({ cat: toImslpSlug(x), label: x, kind: "work" })),
    special: RAW_IMSLP_CATS.special.split("|").map(x => ({ cat: toImslpSlug(x), label: x, kind: "work" }))
  };
  const IMSLP_LABEL_MAP = Object.fromEntries(Object.values(IMSLP_TAXONOMY).flat().map(x => [x.cat, x.label]));

  const PD_PRESETS = {
    global: { label: "全球安全公版", ex: ["Works_not_in_public_domain", "WorkNonPD-US", "WorkNonPD-EU", "WorkNonPD-USandEU", "WorkPD-USonly", "FilePD-USonly"] },
    us:     { label: "美國公版 (PD-US)", ex: ["Works_not_in_public_domain", "WorkNonPD-US", "WorkNonPD-USandEU"] },
    eu:     { label: "歐盟公版 (PD-EU)", ex: ["Works_not_in_public_domain", "WorkNonPD-EU", "WorkNonPD-USandEU", "WorkPD-USonly", "FilePD-USonly"] }
  };

  const ERA_META = {
    Ancient:     { label: "古代", years: "500 前", cat: "Ancient", color: "#9c9180" },
    Medieval:    { label: "中世紀", years: "500–1400", cat: "Medieval", color: "#b68e4d" },
    Renaissance: { label: "文藝復興", years: "1400–1600", cat: "Renaissance", color: "#c9745a" },
    Baroque:     { label: "巴洛克", years: "1600–1750", cat: "Baroque", color: "#d89c4a" },
    Classical:   { label: "古典", years: "1750–1820", cat: "Classical", color: "#5e9eb8" },
    Romantic:    { label: "浪漫", years: "1820–1900", cat: "Romantic", color: "#a46a7a" },
    Early20th:   { label: "20 世紀初", years: "1900–1945", cat: "Early_20th_century", color: "#4e9f89" },
    Modern:      { label: "現代/授權", years: "1930–當代", cat: "Modern", color: "#78859a" },
    Carnatic:    { label: "卡納提克", years: "南印度古典", cat: "Carnatic", color: "#b87c5d" }
  };

  const COUNTRY_META = {
    DE: { flag: "🇩🇪", name: "德國", en: "German", cat: "German_people", aliases: ["germany", "german", "德國", "德奧"] },
    AT: { flag: "🇦🇹", name: "奧地利", en: "Austrian", cat: "Austrian_people", aliases: ["austria", "austrian", "奧地利"] },
    FR: { flag: "🇫🇷", name: "法國", en: "French", cat: "French_people", aliases: ["france", "french", "法國", "法式"] },
    IT: { flag: "🇮🇹", name: "義大利", en: "Italian", cat: "Italian_people", aliases: ["italy", "italian", "義大利", "意大利"] },
    RU: { flag: "🇷🇺", name: "俄國", en: "Russian", cat: "Russian_people", aliases: ["russia", "russian", "俄國", "俄羅斯"] },
    CZ: { flag: "🇨🇿", name: "捷克", en: "Czech", cat: "Czech_people", aliases: ["czech", "bohemian", "捷克", "波希米亞"] },
    PL: { flag: "🇵🇱", name: "波蘭", en: "Polish", cat: "Polish_people", aliases: ["poland", "polish", "波蘭"] },
    GB: { flag: "🇬🇧", name: "英國", en: "British", cat: "British_people", aliases: ["britain", "british", "england", "english", "uk", "英國"] },
    IE: { flag: "🇮🇪", name: "愛爾蘭", en: "Irish", cat: "Irish_people", aliases: ["ireland", "irish", "celtic", "愛爾蘭", "凱爾特"] },
    BE: { flag: "🇧🇪", name: "比利時", en: "Belgian", cat: "Belgian_people", aliases: ["belgium", "belgian", "flemish", "比利時"] },
    NO: { flag: "🇳🇴", name: "挪威", en: "Norwegian", cat: "Norwegian_people", aliases: ["norway", "norwegian", "挪威"] },
    DK: { flag: "🇩🇰", name: "丹麥", en: "Danish", cat: "Danish_people", aliases: ["denmark", "danish", "丹麥"] },
    FI: { flag: "🇫🇮", name: "芬蘭", en: "Finnish", cat: "Finnish_people", aliases: ["finland", "finnish", "芬蘭"] },
    SE: { flag: "🇸🇪", name: "瑞典", en: "Swedish", cat: "Swedish_people", aliases: ["sweden", "swedish", "瑞典"] },
    ES: { flag: "🇪🇸", name: "西班牙", en: "Spanish", cat: "Spanish_people", aliases: ["spain", "spanish", "西班牙"] },
    HU: { flag: "🇭🇺", name: "匈牙利", en: "Hungarian", cat: "Hungarian_people", aliases: ["hungary", "hungarian", "匈牙利"] },
    US: { flag: "🇺🇸", name: "美國", en: "American", cat: "American_people", aliases: ["usa", "american", "america", "美國"] },
    AR: { flag: "🇦🇷", name: "阿根廷", en: "Argentinian", cat: "Argentinian_people", aliases: ["argentina", "argentinian", "tango", "阿根廷"] },
    CN: { flag: "🇨🇳", name: "中國/華語", en: "Chinese", cat: "Chinese_people", aliases: ["chinese", "china", "中國", "華語"] },
    JP: { flag: "🇯🇵", name: "日本", en: "Japanese", cat: "Japanese_people", aliases: ["japan", "japanese", "日本"] },
    TW: { flag: "🇹🇼", name: "台灣", en: "Taiwanese", cat: "Taiwanese_people", aliases: ["taiwan", "taiwanese", "台灣", "臺灣"] },
    MY: { flag: "🇲🇾", name: "馬來西亞", en: "Malaysian", cat: "Malaysian_people", aliases: ["malaysia", "malaysian", "malay", "馬來西亞", "大馬", "馬來"] },
    IN: { flag: "🇮🇳", name: "印度", en: "Indian", cat: "Indian_people", aliases: ["india", "indian", "印度"] }
  };

  const GENRE_META = {
    sonata:      { icon: "🎼", name: "奏鳴曲", en: "Sonata", cat: "Sonatas", aliases: ["sonatas", "sonata", "sonatina", "奏鳴曲", "小奏鳴曲"] },
    chamber_ens: { icon: "🎻", name: "室內重奏", en: "Chamber", cat: "Chamber_music", aliases: ["chamber music", "chamber", "terzetto", "室內樂", "室内樂", "重奏"] },
    serenade:    { icon: "🌙", name: "小夜曲", en: "Serenade", cat: "Serenades", aliases: ["serenades", "serenade", "serenata", "divertimento", "小夜曲", "嬉遊曲"] },
    fantasia:    { icon: "✦", name: "幻想曲", en: "Fantasia", cat: "Fantasias", aliases: ["fantasias", "fantasia", "fantaisie", "fantasiestucke", "fantasy", "幻想曲"] },
    suite:       { icon: "🏛", name: "組曲/舞曲", en: "Suite", cat: "Suites", aliases: ["suites", "suite", "partitas", "partita", "組曲", "帕蒂塔"] },
    concerto:    { icon: "🎺", name: "協奏曲", en: "Concerto", cat: "Concertos", aliases: ["concertos", "concerto", "concertino", "協奏曲"] },
    variations:  { icon: "◈", name: "變奏曲", en: "Variations", cat: "Variations", aliases: ["variations", "variation", "folia", "chaconne", "passacaglia", "變奏曲", "夏康舞曲"] },
    character:   { icon: "♪", name: "小品/獨奏", en: "Piece", cat: "Pieces", aliases: ["sicilienne", "nocturne", "canon", "waltz", "dance", "piece", "character piece", "小品", "舞曲", "夜曲", "卡農"] },
    folk:        { icon: "☘", name: "民俗/傳統", en: "Folk", cat: "Folksongs", aliases: ["folk", "celtic", "nordic", "irish", "traditional", "jig", "民俗", "民謠", "凱爾特", "北歐", "傳統"] }
  };

  const KEY_CATALOG = {
    C:     { label: "C 大調", short: "C", mode: "major", cat: "C_major", notes: [60, 64, 67, 72] },
    G:     { label: "G 大調", short: "G", mode: "major", cat: "G_major", notes: [67, 71, 74, 79] },
    D:     { label: "D 大調", short: "D", mode: "major", cat: "D_major", notes: [62, 66, 69, 74] },
    A:     { label: "A 大調", short: "A", mode: "major", cat: "A_major", notes: [57, 61, 64, 69] },
    E:     { label: "E 大調", short: "E", mode: "major", cat: "E_major", notes: [64, 68, 71, 76] },
    B:     { label: "B 大調", short: "B", mode: "major", cat: "B_major", notes: [59, 63, 66, 71] },
    Gb:    { label: "F#/Gb 大調", short: "Gb", mode: "major", cat: "G-flat_major", notes: [66, 70, 73, 78] },
    Db:    { label: "Db 大調", short: "Db", mode: "major", cat: "D-flat_major", notes: [61, 65, 68, 73] },
    Ab:    { label: "Ab 大調", short: "Ab", mode: "major", cat: "A-flat_major", notes: [56, 60, 63, 68] },
    Eb:    { label: "Eb 大調", short: "Eb", mode: "major", cat: "E-flat_major", notes: [63, 67, 70, 75] },
    Bb:    { label: "Bb 大調", short: "Bb", mode: "major", cat: "B-flat_major", notes: [58, 62, 65, 70] },
    F:     { label: "F 大調", short: "F", mode: "major", cat: "F_major", notes: [65, 69, 72, 77] },
    Am:    { label: "A 小調", short: "Am", mode: "minor", cat: "A_minor", notes: [57, 60, 64, 69] },
    Em:    { label: "E 小調", short: "Em", mode: "minor", cat: "E_minor", notes: [64, 67, 71, 76] },
    Bm:    { label: "B 小調", short: "Bm", mode: "minor", cat: "B_minor", notes: [59, 62, 66, 71] },
    "F#m": { label: "F# 小調", short: "F#m", mode: "minor", cat: "F-sharp_minor", notes: [66, 69, 73, 78] },
    "C#m": { label: "C# 小調", short: "C#m", mode: "minor", cat: "C-sharp_minor", notes: [61, 64, 68, 73] },
    "G#m": { label: "G# 小調", short: "G#m", mode: "minor", cat: "G-sharp_minor", notes: [56, 59, 63, 68] },
    Ebm:   { label: "Eb 小調", short: "Ebm", mode: "minor", cat: "E-flat_minor", notes: [63, 66, 70, 75] },
    Bbm:   { label: "Bb 小調", short: "Bbm", mode: "minor", cat: "B-flat_minor", notes: [58, 61, 65, 70] },
    Fm:    { label: "F 小調", short: "Fm", mode: "minor", cat: "F_minor", notes: [65, 68, 72, 77] },
    Cm:    { label: "C 小調", short: "Cm", mode: "minor", cat: "C_minor", notes: [60, 63, 67, 72] },
    Gm:    { label: "G 小調", short: "Gm", mode: "minor", cat: "G_minor", notes: [67, 70, 74, 79] },
    Dm:    { label: "D 小調", short: "Dm", mode: "minor", cat: "D_minor", notes: [62, 65, 69, 74] },
    Modal: { label: "多調式 / 無固定調", short: "調式", mode: "modal", cat: "", notes: [62, 65, 69, 72] }
  };

  const COF_ORDER = [
    ["C", "Am"], ["G", "Em"], ["D", "Bm"], ["A", "F#m"],
    ["E", "C#m"], ["B", "G#m"], ["Gb", "Ebm"], ["Db", "Bbm"],
    ["Ab", "Fm"], ["Eb", "Cm"], ["Bb", "Gm"], ["F", "Dm"]
  ];

  const DARK_KEYS = new Set(["Fm", "F#m", "Dm", "Em"]);
  const WHISTLE_GOOD = new Set(["D", "G", "A", "Bm", "Em"]);
  const WHISTLE_MID = new Set(["C", "Am", "Dm", "F#m"]);
  const GUZHENG_OK = new Set(["D", "G", "A", "C", "F", "Em", "Bm", "Dm", "Am"]);

  const LIC_META = {
    pd:       { label: "全球公版", cls: "tag-pd", short: "PD" },
    regional: { label: "區域公版／注意年限", cls: "tag-reg", short: "區域PD" },
    cc:       { label: "創用 CC 開放", cls: "tag-cc", short: "CC" },
    licensed: { label: "授權／需購租譜", cls: "tag-lic", short: "授權譜" }
  };
  const DIFF_META = { 1: "初階社團", 2: "中階愛樂", 3: "進階專業" };

  /* ========== 2. 雙向樂器頂替與救火規則 ========== */
  const SUB_RULES = {
    flute:       { violin: [10, "音域接近，重排弓法與連音即可"], oboe: [12, "氣息較緊，留意低音區 (B3–C4)"], clarinet: [14, "Bb 管需向上移大二度"], tin_whistle: [14, "D 調友善曲可直接吹，留意半音"], hulusi: [22, "適合五聲音階與慢板旋律"] },
    oboe:        { flute: [10, "大多段落可直接接吹"], violin: [12, "以換弓代換氣，保持歌唱性"], clarinet: [12, "Bb 管向上移大二度"], tin_whistle: [18, "僅適合調性友善段落"] },
    clarinet:    { viola: [12, "中音色溫潤極相近，讀實音譜"], flute: [14, "低於 C4 翻高八度"], violin: [14, "極低音段翻高八度"], oboe: [16, "低音域略窄"], cello: [18, "高音需換把位"] },
    bassoon:     { cello: [8, "音域高度重疊，無痛代打"], double_bass: [16, "實音低八度，強化低音根基"], horn: [16, "留意 F 調移調與低音區"] },
    horn:        { viola: [12, "原 F 調譜轉看實音"], cello: [12, "原 F 調譜轉看實音"], bassoon: [14, "轉 C 調低音譜號"] },
    violin:      { flute: [10, "雙音改單音，低於 C4 翻高八度"], oboe: [12, "雙音改單音"], viola: [14, "極高把位略費力"], clarinet: [14, "Bb 管向上移大二度"], tin_whistle: [18, "僅適合無雙音主旋律"], hulusi: [24, "建議簡化五聲旋律"] },
    viola:       { cello: [12, "高音句視情況翻低八度"], clarinet: [12, "Bb 管留意移調，音色極搭"], horn: [14, "換算 F 調移調"], violin: [15, "低於 G3 翻高八度"] },
    cello:       { bassoon: [8, "低音角色非常契合"], double_bass: [13, "實音低八度，可補低音支撐"], viola: [16, "低於 C3 翻高八度"] },
    double_bass: { cello: [9, "實音高八度即可完整覆蓋低音線"], bassoon: [12, "木管低音溫暖清晰"] },
    harpsichord: { piano: [5, "踏板收乾、顆粒清楚即可"], harp: [12, "分解和弦與數字低音極美"], guitar: [14, "厚和弦需精簡聲部"], guzheng: [20, "半音與複調需簡化"], lyre: [24, "僅適合簡化伴奏"] },
    piano:       { harpsichord: [10, "無延音踏板，浪漫派需調整"], harp: [16, "簡化密集和聲與轉調半音"], guitar: [18, "重排和弦與低音聲部"], guzheng: [24, "抓出主旋律或簡化伴奏"] },
    harp:        { piano: [9, "維持輕透觸鍵與節制踏板"], guitar: [15, "依把位重排分解和弦"], guzheng: [16, "半音轉換需取捨"], lyre: [22, "適合自然音階分解伴奏"] },
    guitar:      { harp: [10, "撥弦氛圍高度合拍"], piano: [10, "保持輕巧顆粒感"], guzheng: [18, "快速轉調段需簡化"], lyre: [22, "適合單旋律或簡單分解"] },
    tin_whistle: { flute: [6, "音色接近，完全無半音壓力"], violin: [10, "齊奏或獨奏皆可"], hulusi: [18, "留意五聲音階音域"] },
    guzheng:     { harp: [10, "音域更廣，半音不受限"], lyre: [18, "適合簡化五聲旋律"], piano: [12, "保持撥弦透亮感"] },
    lyre:        { harp: [6, "豎琴完全覆蓋里拉琴音域"], guitar: [12, "撥弦替代自然順手"], guzheng: [12, "五聲旋律極好聽"] },
    hulusi:      { flute: [8, "無痛升級"], tin_whistle: [10, "D 調五聲曲目相通"] }
  };

  /* ========== 2.5 今晚真實場景一鍵預設 ========== */
  const SCENARIOS = [
    { label: "今晚怪編制：長笛+哨笛+豎琴+2小提+大提 (沒中提)", sel: { flute: 1, tin_whistle: 1, harp: 1, violin: 2, cello: 1 }, opt: ["viola"], exc: [], dur: 0, lic: "all" },
    { label: "缺大提琴的弦樂組 (2小提+中提)", sel: { violin: 2, viola: 1 }, opt: ["cello"], exc: [], dur: 0, lic: "all" },
    { label: "木管缺人救火 (長笛+雙簧+單簧)", sel: { flute: 1, oboe: 1, clarinet: 1 }, opt: ["horn", "bassoon"], exc: [], dur: 20, lic: "all" },
    { label: "巴洛克古樂小組 (長笛+小提+大鍵琴)", sel: { flute: 1, violin: 1, harpsichord: 1 }, opt: ["cello"], exc: [], dur: 15, lic: "pd" },
    { label: "社團跨界混編 (古箏+長笛+小提+吉他)", sel: { guzheng: 1, flute: 1, violin: 1, guitar: 1 }, opt: ["cello", "tin_whistle"], exc: [], dur: 10, lic: "pd" },
    { label: "找免費 XML/MIDI 5 分鐘安可", sel: {}, opt: [], exc: [], dur: 5, lic: "xml" }
  ];

  /* ========== 3. 擴充精選曲庫 (104 首真實作品) ========== */
  const RAW_SEEDS = [
  // ---- ANCIENT / MEDIEVAL / RENAISSANCE (fills previously empty eras!) ----
  ["seikilos","Seikilos Epitaph（塞基洛斯墓誌銘）","Anonymous (Ancient Greece)",100,"Ancient","","character","D",2,1,{tin_whistle:1},{opt:{lyre:1,harp:1,flute:1,violin:1},lic:"pd",src:"mutopia",xml:1,diff:1,note:"現存最古老完整記譜樂曲，五聲音階旋律極搭里拉琴、哨笛或長笛。"}],
  ["hildegard-ovirtus","O virtus sapientiae","Hildegard von Bingen",1150,"Medieval","DE","character","Modal",4,1,{flute:1},{opt:{harp:1,lyre:1,violin:1,cello:1},lic:"pd",src:"imslp",xml:0,diff:1,note:"單聲部中世紀聖詠，適合任意旋律樂器搭配豎琴或大提琴長音（drone）。"}],
  ["estampie-royal","Estampie Royale（皇家踏舞曲）","Anonymous (13th c. France)",1280,"Medieval","FR","character","D",3,1,{tin_whistle:1,lyre:1},{opt:{guitar:1,harp:1,violin:1,flute:1},lic:"pd",src:"imslp",xml:0,diff:1,note:"D 調中世紀舞曲，用哨笛加里拉琴／吉他就能立刻開演，也適合彈性編制。"}],
  ["susato-danserye","Danserye（舞曲集選粹）","Tielman Susato",1551,"Renaissance","BE","suite","D",6,4,{flute:1,violin:1,viola:1,cello:1},{alt:[["flute","tin_whistle","D 調舞曲極適合哨笛"],["viola","clarinet","Bb 管移調演奏"],["violin","oboe","文藝復興雙簧管音色極搭"]],lic:"pd",src:"mutopia",xml:1,diff:1,note:"文藝復興開放編制（open instrumentation），任何四件高-高-中-低樂器皆可演奏，社團神器！"}],
  ["greensleeves","Greensleeves（綠袖子）","Traditional English (c.1580)",1580,"Renaissance","GB","folk","Em",3,1,{tin_whistle:1,harp:1},{opt:{violin:1,flute:1,guitar:1,lyre:1,cello:1},alt:[["tin_whistle","flute","長笛可原調演奏"],["harp","guitar","吉他分解和弦極道地"],["harp","lyre","里拉琴可彈簡化伴奏"]],lic:"pd",src:"mutopia",xml:1,diff:1,note:"E 小調 D 哨笛友善經典，里拉琴／豎琴／吉他／弦樂隨時湊一桌就能演。"}],
  ["dowland-lachrimae","Flow, my tears (Lachrimae Pavan)","John Dowland",1600,"Renaissance","GB","character","Am",5,1,{violin:1,guitar:1},{opt:{harp:1,cello:1,flute:1,lyre:1},alt:[["violin","flute","高音聲部長笛可直吹"],["guitar","harp","豎琴可替代魯特琴伴奏"]],lic:"pd",src:"mutopia",xml:1,diff:2,note:"英國魯特琴黃金時期代表作，旋律線條沉靜優美。"}],
  ["praetorius-terpsichore","Terpsichore（舞神組曲選粹）","Michael Praetorius",1612,"Renaissance","DE","suite","G",8,4,{flute:1,violin:1,viola:1,cello:1},{opt:{double_bass:1,harp:1,guitar:1,tin_whistle:1},alt:[["flute","tin_whistle","G 大調非常適合 D 哨笛"]],lic:"pd",src:"mutopia",xml:1,diff:1,note:"原譜刻意不指定樂器（312 首法式舞曲），G 大調對哨笛、豎琴、弦樂、管樂都極友善。"}],

  // ---- BAROQUE ----
  ["pachelbel-p37","Canon in D major, P.37","Johann Pachelbel",1680,"Baroque","DE","character","D",5,1,{violin:3,harpsichord:1},{opt:{cello:1,harp:1,double_bass:1},alt:[["harpsichord","harp","豎琴彈頑固低音與分解和弦效果極佳"]],lic:"pd",src:"openscore",xml:1,diff:2,note:"三把小提琴加數字低音卡農；低音可交給大提琴／低音提琴，和聲交給豎琴或鋼琴。"}],
  ["corelli-op5-12","Violin Sonata in D minor, Op.5 No.12 \"La Folia\"","Arcangelo Corelli",1700,"Baroque","IT","variations","Dm",11,1,{violin:1,harpsichord:1},{opt:{cello:1,guitar:1},lic:"pd",src:"mutopia",xml:1,diff:3,note:"經典 La Folia 變奏曲。"}],
  ["vivaldi-rv63","Trio Sonata in D minor, RV 63 \"La Folia\"","Antonio Vivaldi",1705,"Baroque","IT","variations","Dm",10,1,{violin:2,harpsichord:1},{opt:{cello:1},lic:"pd",src:"mutopia",xml:1,diff:2,note:"雙小提琴互飆的 La Folia，數字低音可由豎琴或鋼琴擔綱。"}],
  ["bach-bwv1007","Cello Suite No.1 in G major, BWV 1007 (Prelude)","Johann Sebastian Bach",1720,"Baroque","DE","suite","G",3,1,{cello:1},{alt:[["cello","double_bass","低音提琴經典改編曲目"],["cello","viola","中提琴高五度移調常見版"]],lic:"pd",src:"openscore",xml:1,diff:2,note:"全宇宙最受歡迎的獨奏救火安可，低音提琴與中提琴也常演。"}],
  ["bach-bwv1039","Trio Sonata in G major, BWV 1039","Johann Sebastian Bach",1720,"Baroque","DE","sonata","G",12,4,{flute:2,harpsichord:1},{opt:{cello:1,double_bass:1},alt:[["flute","violin","第二長笛也可由小提琴擔任"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"雙長笛加數字低音，加一把大提琴或豎琴更厚實。"}],
  ["bach-bwv1013","Partita in A minor for Solo Flute, BWV 1013","Johann Sebastian Bach",1722,"Baroque","DE","suite","Am",12,4,{flute:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"無伴奏長笛必備經典。"}],
  ["bach-bwv1034","Flute Sonata in E minor, BWV 1034","Johann Sebastian Bach",1724,"Baroque","DE","sonata","Em",14,4,{flute:1,harpsichord:1},{opt:{cello:1},lic:"pd",src:"mutopia",xml:1,diff:3,note:"E 小調深沉歌唱性強，配豎琴伴奏也很有古意。"}],
  ["handel-hwv359b","Flute Sonata in E minor, HWV 359b","George Frideric Handel",1724,"Baroque","DE","sonata","Em",8,4,{flute:1,harpsichord:1},{opt:{cello:1},lic:"pd",src:"mutopia",xml:1,diff:2,note:"篇幅精巧的 E 小調四樂章奏鳴曲，D 哨笛也能嘗試慢樂章。"}],
  ["handel-hwv369","Recorder Sonata in F major, HWV 369","George Frideric Handel",1724,"Baroque","DE","sonata","F",9,4,{flute:1,harpsichord:1},{opt:{cello:1},alt:[["flute","tin_whistle","高音直笛原曲，可用 C 調哨笛吹奏"]],lic:"pd",src:"mutopia",xml:1,diff:2,note:"韓德爾 Op.1 No.11，短小俐落好上手。"}],
  ["bach-bwv1018","Violin Sonata in F minor, BWV 1018","Johann Sebastian Bach",1725,"Baroque","DE","sonata","Fm",16,4,{violin:1,harpsichord:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"巴洛克 F 小調代表作，開場張力極強。"}],
  ["bach-bwv1068-air","Air on the G String (Orchestral Suite No.3, BWV 1068)","Johann Sebastian Bach",1730,"Baroque","DE","suite","D",5,1,{violin:2,viola:1,cello:1,harpsichord:1},{opt:{double_bass:1,flute:1,harp:1},alt:[["viola","cello","中提琴可簡化並入大提琴或第二小提琴"],["harpsichord","harp","豎琴演奏極具詩意"]],lic:"pd",src:"openscore",xml:1,diff:1,note:"5 分鐘婚禮與音樂會必演名曲，改編版本遍布所有樂器。"}],
  ["telemann-twv41-f1","Sonata in F minor, TWV 41:f1","Georg Philipp Telemann",1728,"Baroque","DE","sonata","Fm",9,4,{bassoon:1,harpsichord:1},{opt:{cello:1},alt:[["bassoon","cello","大提琴也是此曲常見演出聲部"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"深暗 F 小調低音旋律極迷人。"}],
  ["vivaldi-rv93","Lute Concerto in D major, RV 93","Antonio Vivaldi",1730,"Baroque","IT","concerto","D",10,3,{guitar:1,violin:2,harpsichord:1},{opt:{cello:1,harp:1},alt:[["guitar","harp","豎琴演獨奏極適合"],["guitar","guzheng","慢樂章改編古箏氣氛絕佳"]],lic:"pd",src:"mutopia",xml:1,diff:2,note:"中間慢板如星空般透亮，D 大調極搭豎琴、吉他、古箏與哨笛。"}],
  ["telemann-twv40-7","Fantasia No.6 in D minor, TWV 40:7","Georg Philipp Telemann",1732,"Baroque","DE","fantasia","Dm",5,3,{flute:1},{lic:"pd",src:"mutopia",xml:1,diff:2,note:"無伴奏長笛幻想曲，歌唱與舞曲並存。"}],
  ["telemann-twv40-9","Fantasia No.8 in E minor, TWV 40:9","Georg Philipp Telemann",1732,"Baroque","DE","fantasia","Em",5,3,{flute:1},{alt:[["flute","tin_whistle","E 小調指法順手，哨笛可挑戰"]],lic:"pd",src:"mutopia",xml:1,diff:2,note:"E 小調短小精彩，無伴奏救場好選擇。"}],
  ["telemann-twv40-11","Fantasia No.10 in F-sharp minor, TWV 40:11","Georg Philipp Telemann",1732,"Baroque","DE","fantasia","F#m",4,3,{flute:1},{lic:"pd",src:"mutopia",xml:1,diff:2,note:"短小精悍的 F# 小調無伴奏長笛獨奏。"}],
  ["telemann-twv42-d10","Trio Sonata in D minor, TWV 42:d10","Georg Philipp Telemann",1733,"Baroque","DE","sonata","Dm",8,4,{flute:1,violin:1,harpsichord:1},{opt:{cello:1,oboe:1},alt:[["flute","oboe","原譜亦可由雙簧管擔任"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"典型的巴洛克三重奏鳴曲，少中提琴一樣音響飽滿。"}],
  ["bach-bwv1030","Flute Sonata in B minor, BWV 1030","Johann Sebastian Bach",1736,"Baroque","DE","sonata","Bm",18,3,{flute:1,harpsichord:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"鍵盤右手寫成完整對位聲部。"}],
  ["vivaldi-rv40","Cello Sonata in E minor, RV 40","Antonio Vivaldi",1740,"Baroque","IT","sonata","Em",12,4,{cello:1,harpsichord:1},{lic:"pd",src:"mutopia",xml:1,diff:2,note:"大提琴巴洛克必拉經典。"}],
  ["roman-ber5","Drottningholmsmusiken（選曲）","Johan Helmich Roman",1744,"Baroque","SE","suite","D",7,3,{flute:1,oboe:1,violin:2,cello:1,harpsichord:1},{alt:[["oboe","violin","雙簧管可用小提琴代打"],["harpsichord","harp","數字低音可配豎琴或鋼琴"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"「瑞典音樂之父」皇室慶典組曲，活潑典雅。"}],
  ["cpebach-wq132","Sonata in A minor for Solo Flute, Wq.132","Carl Philipp Emanuel Bach",1747,"Baroque","DE","sonata","Am",12,3,{flute:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"無伴奏也能聽出豐富和聲色彩。"}],
  ["scarlatti-k141","Keyboard Sonata in D minor, K.141","Domenico Scarlatti",1749,"Baroque","IT","sonata","Dm",4,1,{harpsichord:1},{alt:[["harpsichord","piano","現代鋼琴演奏極具爆發力"]],lic:"pd",src:"openscore",xml:1,diff:3,note:"爆發力十足的 D 小調同音反覆名曲。"}],
  ["scarlatti-k466","Keyboard Sonata in F minor, K.466","Domenico Scarlatti",1756,"Classical","IT","sonata","Fm",6,1,{harpsichord:1},{alt:[["harpsichord","piano","鋼琴演奏音色層次極細膩"]],lic:"pd",src:"mutopia",xml:1,diff:2,note:"晚期史卡拉第前古典風格，極度憂鬱細膩的 F 小調慢板。"}],

  // ---- CLASSICAL ----
  ["mozart-k285","Flute Quartet in D major, K.285","Wolfgang Amadeus Mozart",1777,"Classical","AT","chamber_ens","D",14,3,{flute:1,violin:1,viola:1,cello:1},{alt:[["viola","violin","缺中提琴時第二小提琴可翻八度或讀簡譜救火"],["viola","clarinet","Bb 管移調溫潤可代打"]],lic:"pd",src:"openscore",xml:1,diff:2,note:"長笛四重奏經典入門曲，第二樂章撥弦如夜曲般迷人。"}],
  ["mozart-k299","Concerto for Flute and Harp in C major, K.299 (Andantino)","Wolfgang Amadeus Mozart",1778,"Classical","AT","concerto","F",8,1,{flute:1,harp:1,violin:2,viola:1,cello:1},{alt:[["viola","cello","第二樂章可簡化由低音/小提琴承接內聲部"]],lic:"pd",src:"imslp",xml:0,diff:3,note:"長笛與豎琴的傳奇搭配，單演第二樂章約 8 分鐘極受歡迎。"}],
  ["mozart-k304","Violin Sonata in E minor, K.304","Wolfgang Amadeus Mozart",1778,"Classical","AT","sonata","Em",13,2,{violin:1,piano:1},{lic:"pd",src:"mutopia",xml:1,diff:2,note:"莫札特唯一一首 E 小調小提琴奏鳴曲。"}],
  ["mozart-k370","Oboe Quartet in F major, K.370","Wolfgang Amadeus Mozart",1781,"Classical","AT","chamber_ens","F",14,3,{oboe:1,violin:1,viola:1,cello:1},{alt:[["oboe","flute","長笛可吹奏大多段落，但高音區較亮"]],lic:"pd",src:"imslp",xml:0,diff:3,note:"雙簧管與弦樂活躍對話。"}],
  ["mozart-k407","Horn Quintet in E-flat major, K.407","Wolfgang Amadeus Mozart",1782,"Classical","AT","chamber_ens","Eb",17,3,{horn:1,violin:1,viola:2,cello:1},{tr:"原譜 Eb 自然號（現代多見 F 調分譜）",lic:"pd",src:"imslp",xml:0,diff:3,note:"雙中提琴配置，法國號像協奏曲般搶眼。"}],
  ["mozart-k423","Duo for Violin and Viola in G major, K.423","Wolfgang Amadeus Mozart",1783,"Classical","AT","chamber_ens","G",15,3,{violin:1,viola:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"兩把弦樂和聲卻超滿，缺人救火首選。"}],
  ["mozart-k478","Piano Quartet No.1 in G minor, K.478","Wolfgang Amadeus Mozart",1785,"Classical","AT","chamber_ens","Gm",25,3,{violin:1,viola:1,cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"戲劇張力極強的 G 小調鋼琴四重奏。"}],
  ["mozart-k498","Trio in E-flat major, K.498 \"Kegelstatt\"","Wolfgang Amadeus Mozart",1786,"Classical","AT","chamber_ens","Eb",20,3,{clarinet:1,viola:1,piano:1},{tr:"原譜為 Bb 調單簧管",lic:"pd",src:"imslp",xml:0,diff:2,note:"單簧管＋中提琴＋鋼琴的溫潤編制。"}],
  ["beethoven-woo37","Trio in G major, WoO 37","Ludwig van Beethoven",1786,"Classical","DE","chamber_ens","G",22,3,{flute:1,bassoon:1,piano:1},{alt:[["bassoon","cello","低音管換大提琴也能無痛順拉"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"低音管換大提琴也能無痛順拉。"}],
  ["mozart-k525","Eine kleine Nachtmusik, K.525","Wolfgang Amadeus Mozart",1787,"Classical","AT","serenade","G",16,4,{violin:2,viola:1,cello:1,double_bass:1},{opt:{flute:1},alt:[["double_bass","cello","常省略低音提琴直接由四重奏演出"]],lic:"pd",src:"openscore",xml:1,diff:2,note:"低音提琴在室內樂的必備名曲，單演第一樂章僅 5 分鐘。"}],
  ["haydn-op50-4","String Quartet in F-sharp minor, Op.50 No.4","Joseph Haydn",1787,"Classical","AT","chamber_ens","F#m",22,4,{violin:2,viola:1,cello:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"少見的古典時期 F# 小調四重奏。"}],
  ["mozart-k581","Clarinet Quintet in A major, K.581","Wolfgang Amadeus Mozart",1789,"Classical","AT","chamber_ens","A",32,4,{clarinet:1,violin:2,viola:1,cello:1},{tr:"原譜為 A 調單簧管",lic:"pd",src:"openscore",xml:1,diff:3,note:"室內樂必演五重奏，慢板線條極美。"}],
  ["haydn-hob4-1","London Trio No.1 in C major, Hob.IV:1","Joseph Haydn",1794,"Classical","AT","chamber_ens","C",10,3,{flute:2,cello:1},{alt:[["flute","violin","第二長笛常由小提琴完美代打"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"雙長笛加大提琴，無鍵盤也清爽完整；小提琴代打第二長笛超自然。"}],
  ["beethoven-op1-3","Piano Trio in C minor, Op.1 No.3","Ludwig van Beethoven",1795,"Classical","DE","chamber_ens","Cm",28,4,{violin:1,cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"早期最狂放的 C 小調室內樂。"}],
  ["beethoven-op9-3","String Trio in C minor, Op.9 No.3","Ludwig van Beethoven",1798,"Classical","DE","chamber_ens","Cm",23,4,{violin:1,viola:1,cello:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"少第二小提琴時撐場的超強三重奏。"}],
  ["boccherini-g448","Guitar Quintet No.4 in D major, G.448 \"Fandango\"","Luigi Boccherini",1798,"Classical","IT","chamber_ens","D",18,3,{guitar:1,violin:2,viola:1,cello:1},{alt:[["guitar","harp","豎琴可替代吉他分解和弦（方當戈除外需改寫）"]],lic:"pd",src:"imslp",xml:0,diff:3,note:"末樂章方當戈舞曲氣氛超炸。"}],
  ["beethoven-op25","Serenade in D major, Op.25","Ludwig van Beethoven",1801,"Classical","DE","serenade","D",22,6,{flute:1,violin:1,viola:1},{alt:[["viola","cello","中提琴部分樂段可用大提琴移八度代打"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"六樂章長笛小夜曲，沒大提琴完全成立。"}],
  ["beethoven-op95","String Quartet No.11 in F minor, Op.95 \"Serioso\"","Ludwig van Beethoven",1810,"Classical","DE","chamber_ens","Fm",21,4,{violin:2,viola:1,cello:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"緊湊尖銳的暗色 F 小調四重奏。"}],
  ["kreutzer-trio-fl-vn-gtr","Trio for Flute, Violin and Guitar, Op.9 No.3","Joseph Kreutzer",1815,"Classical","DE","chamber_ens","A",12,3,{flute:1,violin:1,guitar:1},{alt:[["guitar","harp","豎琴改編伴奏非常流暢"]],lic:"pd",src:"imslp",xml:0,diff:2,note:"少見的原編長笛＋小提琴＋吉他三重奏，沒中提琴沒大提琴也能演出！"}],
  ["schubert-d667","Piano Quintet in A major, D.667 \"Trout\"","Franz Schubert",1819,"Classical","AT","chamber_ens","A",38,5,{violin:1,viola:1,cello:1,double_bass:1,piano:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"低音提琴室内樂天花板，第四樂章《鱒魚》變奏觀眾最愛。"}],

  // ---- CARNATIC (fills previously empty era!) ----
  ["dikshitar-vatapi","Vatapi Ganapatim Bhaje（Hamsadhwani 調式）","Muthuswami Dikshitar",1820,"Carnatic","IN","character","C",6,1,{flute:1},{opt:{violin:1,guzheng:1,harp:1,lyre:1},lic:"pd",src:"imslp",xml:0,diff:2,note:"南印度卡納提克古典經典（Hamsadhwani 五聲音階 C-D-E-G-B），長笛、小提琴與古箏皆能合鳴。"}],

  // ---- ROMANTIC ----
  ["danzi-op56-1","Wind Quintet in B-flat major, Op.56 No.1","Franz Danzi",1821,"Romantic","DE","chamber_ens","Bb",15,4,{flute:1,oboe:1,clarinet:1,horn:1,bassoon:1},{tr:"含 Bb 單簧管與 F 調法國號",lic:"pd",src:"imslp",xml:0,diff:2,note:"木管五重奏經典入門。"}],
  ["schubert-d810","String Quartet No.14 in D minor, D.810 \"Death and the Maiden\"","Franz Schubert",1824,"Romantic","AT","chamber_ens","Dm",40,4,{violin:2,viola:1,cello:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"《死神與少女》浪漫派戲劇張力巔峰。"}],
  ["schubert-d821","Arpeggione Sonata in A minor, D.821","Franz Schubert",1824,"Romantic","AT","sonata","Am",25,3,{cello:1,piano:1},{alt:[["cello","viola","中提琴為常見官方替代聲部"],["cello","double_bass","低音提琴獨奏家常演改編"]],lic:"pd",src:"mutopia",xml:1,diff:3,note:"大提琴與中提琴必拉浪漫名曲。"}],
  ["schubert-d956","String Quintet in C major, D.956","Franz Schubert",1828,"Romantic","AT","chamber_ens","C",50,4,{violin:2,viola:1,cello:2},{lic:"pd",src:"imslp",xml:0,diff:3,note:"雙大提琴超厚實室內樂巨作。"}],
  ["mendelssohn-op49","Piano Trio No.1 in D minor, Op.49","Felix Mendelssohn",1839,"Romantic","DE","chamber_ens","Dm",29,4,{violin:1,cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"大提琴主題一進場就極抓耳。"}],
  ["chopin-op65","Cello Sonata in G minor, Op.65","Frédéric Chopin",1846,"Romantic","PL","sonata","Gm",28,4,{cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"鋼琴與大提琴份量勢均力敵。"}],
  ["mendelssohn-op80","String Quartet No.6 in F minor, Op.80","Felix Mendelssohn",1847,"Romantic","DE","chamber_ens","Fm",26,4,{violin:2,viola:1,cello:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"撕裂感滿點的 F 小調四重奏。"}],
  ["schumann-op73","Fantasiestücke, Op.73","Robert Schumann",1849,"Romantic","DE","fantasia","Am",11,3,{clarinet:1,piano:1},{alt:[["clarinet","violin","舒曼核准小提琴版"],["clarinet","cello","舒曼核准大提琴版"]],tr:"原譜 A 調單簧管",lic:"pd",src:"imslp",xml:0,diff:2,note:"三首連貫的夢幻短曲。"}],
  ["bottesini-elegia","Elegia No.1 in D major","Giovanni Bottesini",1870,"Romantic","IT","character","D",6,1,{double_bass:1,piano:1},{alt:[["double_bass","cello","大提琴也可高八度演奏"]],lic:"pd",src:"imslp",xml:0,diff:3,note:"「低音提琴帕格尼尼」最動人的歌唱性小品。"}],
  ["brahms-op34","Piano Quintet in F minor, Op.34","Johannes Brahms",1864,"Romantic","DE","chamber_ens","Fm",40,4,{violin:2,viola:1,cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"交響曲氣勢的 F 小調五重奏。"}],
  ["brahms-op40","Horn Trio in E-flat major, Op.40","Johannes Brahms",1865,"Romantic","DE","chamber_ens","Eb",28,4,{violin:1,horn:1,piano:1},{alt:[["horn","cello","布拉姆斯官方大提琴替代版"],["horn","viola","常見中提琴替代分譜"]],tr:"原譜 Eb 自然號",lic:"pd",src:"imslp",xml:0,diff:3,note:"沒法國號時大提琴或中提琴都能接。"}],
  ["tchaikovsky-op11","String Quartet No.1 in D major, Op.11","Pyotr Ilyich Tchaikovsky",1871,"Romantic","RU","chamber_ens","D",28,4,{violin:2,viola:1,cello:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"第二樂章《如歌的行板》觀眾接受度極高。"}],
  ["dvorak-op77","String Quintet No.2 in G major, Op.77","Antonín Dvořák",1875,"Romantic","CZ","chamber_ens","G",34,4,{violin:2,viola:1,cello:1,double_bass:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"標準弦樂四重奏再加一把低音提琴的黃金組合！"}],
  ["franck-pq-fm","Piano Quintet in F minor","César Franck",1879,"Romantic","BE","chamber_ens","Fm",36,3,{violin:2,viola:1,cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"循環曲式暗黑浪漫派五重奏。"}],
  ["faure-op15","Piano Quartet No.1 in C minor, Op.15","Gabriel Fauré",1879,"Romantic","FR","chamber_ens","Cm",31,4,{violin:1,viola:1,cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"法式優雅與 C 小調張力並存。"}],
  ["borodin-sq2","String Quartet No.2 in D major","Alexander Borodin",1881,"Romantic","RU","chamber_ens","D",28,4,{violin:2,viola:1,cello:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"第三樂章夜曲家喻戶曉。"}],
  ["reinecke-op167","Flute Sonata \"Undine\" in E minor, Op.167","Carl Reinecke",1882,"Romantic","DE","sonata","Em",19,4,{flute:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"浪漫派長笛最具代表性的《水精靈》奏鳴曲。"}],
  ["saintsaens-swan","Le Cygne（天鵝，選自《動物狂歡節》）","Camille Saint-Saëns",1886,"Romantic","FR","character","G",3,1,{cello:1,piano:1},{alt:[["piano","harp","豎琴伴奏版極為常見且夢幻"],["cello","violin","小提琴高八度版也很動人"],["cello","flute","長笛可演主旋律"]],lic:"pd",src:"openscore",xml:1,diff:1,note:"3 分鐘萬用安可！大提琴＋豎琴或鋼琴，幾乎所有場合都零失誤。"}],
  ["franck-sonata-a","Violin Sonata in A major","César Franck",1886,"Romantic","BE","sonata","A",28,4,{violin:1,piano:1},{alt:[["violin","cello","法朗克認可大提琴改編版"],["violin","flute","長笛界經典改編大曲"]],lic:"pd",src:"imslp",xml:0,diff:3,note:"小提琴、大提琴、長笛都超愛演。"}],
  ["dvorak-op74","Terzetto in C major, Op.74","Antonín Dvořák",1887,"Romantic","CZ","chamber_ens","C",20,4,{violin:2,viola:1},{lic:"pd",src:"openscore",xml:1,diff:3,note:"大提琴請假救星！兩把小提琴加中提琴音響超滿。"}],
  ["grieg-op45","Violin Sonata No.3 in C minor, Op.45","Edvard Grieg",1887,"Romantic","NO","sonata","Cm",24,3,{violin:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"北歐冷冽氣場滿點的 C 小調。"}],
  ["elgar-op12","Salut d'Amour, Op.12","Edward Elgar",1888,"Romantic","GB","character","E",3,1,{violin:1,piano:1},{alt:[["violin","cello","艾爾加正式大提琴版"],["piano","harp","豎琴伴奏氛圍浪漫"]],lic:"pd",src:"openscore",xml:1,diff:1,note:"3 分鐘溫柔安可小品。"}],
  ["brahms-op114","Clarinet Trio in A minor, Op.114","Johannes Brahms",1891,"Romantic","DE","chamber_ens","Am",24,4,{clarinet:1,cello:1,piano:1},{alt:[["clarinet","viola","布拉姆斯官方中提琴替代分譜"]],tr:"原譜 A 調單簧管",lic:"pd",src:"imslp",xml:0,diff:3,note:"晚期布拉姆斯，換中提琴一樣超道地。"}],
  ["albeniz-asturias","Asturias (Leyenda), Op.47 No.5","Isaac Albéniz",1892,"Romantic","ES","character","Em",6,1,{guitar:1},{alt:[["guitar","piano","原譜為鋼琴 Suite española"]],lic:"pd",src:"mutopia",xml:1,diff:3,note:"西班牙經典吉他／鋼琴獨奏名曲。"}],
  ["dvorak-op96","String Quartet No.12 in F major, Op.96 \"American\"","Antonín Dvořák",1893,"Romantic","CZ","chamber_ens","F",26,4,{violin:2,viola:1,cello:1},{lic:"pd",src:"openscore",xml:1,diff:2,note:"五聲音階旋律討喜，四個聲部都過癮。"}],
  ["beach-op23","Romance, Op.23","Amy Beach",1893,"Romantic","US","character","A",7,1,{violin:1,piano:1},{lic:"pd",src:"openscore",xml:1,diff:2,note:"美國浪漫派女性作曲家代表作，極適合音樂會抒情段落。"}],
  ["brahms-op120-1","Clarinet Sonata No.1 in F minor, Op.120 No.1","Johannes Brahms",1894,"Romantic","DE","sonata","Fm",23,4,{clarinet:1,piano:1},{alt:[["clarinet","viola","布拉姆斯官方中提琴版"]],tr:"原譜 Bb 調單簧管",lic:"pd",src:"imslp",xml:0,diff:3,note:"濃郁深暗的 F 小調二重奏。"}],
  ["tarrega-recuerdos","Recuerdos de la Alhambra（阿爾罕布拉宮的回憶）","Francisco Tárrega",1896,"Romantic","ES","character","Am",4,1,{guitar:1},{lic:"pd",src:"mutopia",xml:1,diff:3,note:"古典吉他輪指巔峰名作。"}],
  ["faure-op78","Sicilienne, Op.78","Gabriel Fauré",1898,"Romantic","FR","character","Gm",4,1,{cello:1,piano:1},{alt:[["cello","flute","長笛＋豎琴/鋼琴經典版"],["cello","violin","常見小提琴版"],["piano","harp","豎琴伴奏版極受歡迎"]],lic:"pd",src:"openscore",xml:1,diff:1,note:"4 分鐘 G 小調西西里舞曲，長笛＋豎琴也超搭。"}],

  // ---- FOLK / TRADITIONAL (Taiwan / Malaysia / Japan / China / Ireland!) ----
  ["irish-kesh","The Kesh Jig（愛爾蘭吉格舞曲）","Traditional Irish",1880,"Romantic","IE","folk","G",3,1,{tin_whistle:1},{opt:{violin:1,harp:1,guitar:1,flute:1,cello:1},alt:[["tin_whistle","violin","小提琴手可直接齊奏"]],lic:"pd",src:"mutopia",xml:1,diff:1,note:"D 哨笛入門必吹 G 大調吉格！小提琴、豎琴、吉他加入立即變凱爾特樂團。"}],
  ["irish-scarborough","Scarborough Fair（史卡波羅市集）","Traditional English/Celtic",1750,"Baroque","GB","folk","Dm",4,1,{tin_whistle:1,harp:1},{opt:{flute:1,violin:1,guitar:1,lyre:1,cello:1},lic:"pd",src:"mutopia",xml:1,diff:1,note:"D 多利安調式民謠，哨笛＋豎琴＋雙小提琴＋大提琴氣氛絕美。"}],
  ["irish-londonderry","Londonderry Air (Danny Boy)","Traditional Irish",1855,"Romantic","IE","folk","D",4,1,{tin_whistle:1,harp:1},{opt:{flute:1,violin:1,cello:1,guitar:1},lic:"pd",src:"openscore",xml:1,diff:1,note:"D 大調哨笛極度友善，抒情線條讓弦樂與豎琴都能發揮。"}],
  ["cn-molihua","茉莉花 (Jasmine Flower)","Traditional Chinese",1800,"Classical","CN","folk","D",3,1,{guzheng:1,flute:1},{opt:{hulusi:1,tin_whistle:1,violin:1,harp:1,cello:1,lyre:1},alt:[["flute","hulusi","五聲音階極適合葫蘆絲"],["flute","tin_whistle","D 大調五聲音階零半音超順手"]],lic:"pd",src:"openscore",xml:1,diff:1,note:"經典五聲音階，古箏、長笛、葫蘆絲、哨笛、豎琴、弦樂跨界零阻力！"}],
  ["jp-sakura","さくら さくら (Sakura Sakura)","Traditional Japanese",1888,"Romantic","JP","folk","Am",3,1,{guzheng:1,flute:1},{opt:{harp:1,lyre:1,violin:1,cello:1},lic:"pd",src:"openscore",xml:1,diff:1,note:"日本陰旋法傳統名謠，古箏或豎琴配長笛／小提琴即刻到位。"}],
  ["tw-tiutiu","丟丟銅仔 (Tiū-tiū-tâng-á)","台灣宜蘭傳統民謠",1895,"Romantic","TW","folk","D",3,1,{flute:1,violin:2},{opt:{guzheng:1,cello:1,double_bass:1,tin_whistle:1,harp:1,hulusi:1},lic:"pd",src:"imslp",xml:0,diff:1,note:"台灣傳統五聲音階名謠，D 大調哨笛、古箏、弦樂社團聯演超熱鬧。"}],
  ["tw-bangchhunhong","望春風 (Bāng Chhun-hong)","鄧雨賢 (Deng Yu-hsien)",1933,"Early20th","TW","folk","F",4,1,{violin:1,flute:1,harp:1},{opt:{cello:1,guzheng:1,piano:1,double_bass:1,hulusi:1},alt:[["harp","piano","鋼琴或吉他伴奏皆可"],["flute","hulusi","C/F 調葫蘆絲也能溫潤演繹"]],lic:"regional",licNote:"鄧雨賢逝世於 1944 年，台灣／亞洲多數地區（死後50年）及歐盟（死後70年）曲譜原著已進入公版；美國因出版後95年規則須留意至 2029 年，且現代編曲版仍有改編著作權。",src:"imslp",xml:0,diff:1,note:"台灣歌謠之父經典作品；若用現代改編總譜請確認編曲者授權。"}],
  ["my-rasasayang","Rasa Sayang（愛的情感）","Traditional Malay",1900,"Romantic","MY","folk","G",3,1,{violin:1,flute:1,guitar:1},{opt:{tin_whistle:1,cello:1,double_bass:1,harp:1,guzheng:1,piano:1},lic:"pd",src:"imslp",xml:0,diff:1,note:"馬來西亞家喻戶曉傳統民謠，輕快三拍/四拍改編皆宜，G 大調非常適合學校社團混編。"}],
  ["my-chanmalichan","Chan Mali Chan","Traditional Malay",1900,"Romantic","MY","folk","D",3,1,{flute:1,tin_whistle:1,guitar:1},{opt:{violin:1,cello:1,piano:1,harp:1},lic:"pd",src:"imslp",xml:0,diff:1,note:"新馬經典互動民謠，D 大調 D 哨笛與吉他／弦樂無痛配合。"}],

  // ---- EARLY 20TH CENTURY (PD Global + Regional PD!) ----
  ["joplin-entertainer","The Entertainer","Scott Joplin",1902,"Early20th","US","character","C",4,1,{piano:1},{opt:{violin:1,flute:1,clarinet:1,double_bass:1},lic:"pd",src:"openscore",xml:1,diff:2,note:"美國拉格泰姆經典，OpenScore / Mutopia 有超完整免費 XML 與 MIDI。"}],
  ["reger-op77a","Serenade in D major, Op.77a","Max Reger",1904,"Early20th","DE","serenade","D",20,3,{flute:1,violin:1,viola:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"浪漫晚期三樂章長笛、小提琴與中提琴小夜曲。"}],
  ["ravel-intro-allegro","Introduction and Allegro, M.46","Maurice Ravel",1905,"Early20th","FR","chamber_ens","Gb",11,1,{harp:1,flute:1,clarinet:1,violin:2,viola:1,cello:1},{tr:"含 A 調單簧管分譜",lic:"pd",src:"imslp",xml:0,diff:3,note:"豎琴＋長笛＋單簧管＋弦樂四重奏夢幻七重奏。"}],
  ["saintsaens-op124","Fantaisie in A major, Op.124","Camille Saint-Saëns",1907,"Early20th","FR","fantasia","A",14,1,{violin:1,harp:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"小提琴加豎琴的華麗幻想曲。"}],
  ["debussy-l129","Syrinx, L.129","Claude Debussy",1913,"Early20th","FR","character","Bbm",3,1,{flute:1},{lic:"pd",src:"openscore",xml:1,diff:2,note:"3 分鐘無伴奏長笛獨奏經典，神秘感十足。"}],
  ["debussy-l137","Sonata for Flute, Viola and Harp, L.137","Claude Debussy",1915,"Early20th","FR","sonata","Modal",17,3,{flute:1,viola:1,harp:1},{alt:[["viola","cello","實務上大提琴可暫代部分低中音段落（需調整音域）"]],lic:"pd",src:"imslp",xml:0,diff:3,note:"德布西開創的夢幻三重奏編制。"}],
  ["bartok-sz56","Romanian Folk Dances, Sz.56","Béla Bartók",1915,"Early20th","HU","folk","Am",6,6,{violin:1,piano:1},{alt:[["violin","flute","長笛改編版極受歡迎"],["piano","guitar","也有吉他伴奏改編版"]],lic:"regional",licNote:"巴爾托克逝世於 1945 年，歐盟／台灣／多數地區原版已公版；美國出版品及 Universal Edition 現代校訂版仍須確認版權。",pub:"Universal Edition",src:"imslp",xml:0,diff:2,note:"六首節奏奔放的匈牙利／羅馬尼亞民間舞曲。"}],
  ["bax-elegiac-trio","Elegiac Trio, GP 178","Arnold Bax",1916,"Early20th","GB","chamber_ens","Modal",10,1,{flute:1,viola:1,harp:1},{alt:[["harp","piano","原版亦註明可由鋼琴替代豎琴"]],lic:"regional",licNote:"Bax 逝世於 1953 年，歐盟自 2024 起進入公版；美國及 Chester Music 現行印譜請再確認。",pub:"Chester Music (Wise)",src:"imslp",xml:0,diff:2,note:"和德布西 L.137 同編制的夢幻英國輓歌三重奏！"}],
  ["nielsen-op43","Wind Quintet, Op.43","Carl Nielsen",1922,"Early20th","DK","chamber_ens","A",25,3,{flute:1,oboe:1,clarinet:1,horn:1,bassoon:1},{tr:"含 A 調單簧管與 F 調法國號",lic:"pd",src:"imslp",xml:0,diff:3,note:"北歐性格鮮明的木管五重奏。"}],
  ["sibelius-js34","Andante festivo, JS 34","Jean Sibelius",1922,"Early20th","FI","chamber_ens","G",5,1,{violin:2,viola:1,cello:1},{opt:{double_bass:1},lic:"regional",licNote:"Sibelius 逝世於 1957 年，多數地區仍受著作權保護（歐盟預定 2028 年到期），演出請確認出版分譜授權。",pub:"Breitkopf / Fennica Gehrman",src:"pub",xml:0,diff:1,note:"5 分鐘莊嚴溫暖的北歐弦樂名作，學校與愛樂團極好上手。"}],
  ["faure-op120","Piano Trio in D minor, Op.120","Gabriel Fauré",1923,"Early20th","FR","chamber_ens","Dm",21,3,{violin:1,cello:1,piano:1},{lic:"pd",src:"imslp",xml:0,diff:3,note:"佛瑞晚期精煉之作，線條乾淨韻味深厚。"}],

  // ---- MODERN / LICENSED / RENTAL REPERTOIRE (solves David Daniels / copyright lookup gap!) ----
  ["ibert-entracte","Entr'acte（幕間曲）","Jacques Ibert",1935,"Modern","FR","character","Am",4,1,{flute:1,harp:1},{alt:[["flute","violin","官方授權亦標記可由小提琴演奏"],["harp","guitar","官方吉他版極受歡迎"]],lic:"licensed",licNote:"版權保護中（Ibert 卒於 1962，歐盟預計 2033 到期）。需向出版社購買正式分譜，不可自由複印。",pub:"Alphonse Leduc (AL21397)",src:"pub",xml:0,diff:2,note:"4 分鐘佛朗明哥風驚艷小品，完全命中長笛/小提琴 + 豎琴/吉他！"}],
  ["ibert-deux-interludes","Deux Interludes（兩首間奏曲）","Jacques Ibert",1946,"Modern","FR","chamber_ens","Modal",8,2,{flute:1,violin:1,harp:1},{alt:[["harp","harpsichord","原譜為大鍵琴或豎琴（皆為官方版本）"]],lic:"licensed",licNote:"版權保護中（Alphonse Leduc）。演出請購買正式總譜與分譜。",pub:"Alphonse Leduc",src:"pub",xml:0,diff:2,note:"長笛＋小提琴＋豎琴（或大鍵琴）的絕版寶藏編制，中提琴缺席完全沒差！"}],
  ["arnold-op37","Divertimento, Op.37","Malcolm Arnold",1952,"Modern","GB","serenade","F",10,6,{flute:1,oboe:1,clarinet:1},{tr:"含 Bb 調單簧管",lic:"licensed",licNote:"版權保護中（Arnold 卒於 2006）。請向 Wise Music / Paterson's 購買或詢問授權。",pub:"Wise Music / Paterson's",src:"pub",xml:0,diff:2,note:"輕快幽默的木管三重奏，少了法國號與低音管仍超有畫面。"}],
  ["barber-op31","Summer Music, Op.31","Samuel Barber",1956,"Modern","US","chamber_ens","Modal",12,1,{flute:1,oboe:1,clarinet:1,horn:1,bassoon:1},{tr:"含 Bb 單簧管與 F 調法國號",lic:"licensed",licNote:"版權保護中（Barber 卒於 1981）。向 G. Schirmer / Hal Leonard 購買正式分譜。",pub:"G. Schirmer",src:"pub",xml:0,diff:3,note:"20 世紀最受歡迎的美國木管五重奏之一。"}],
  ["poulenc-fp164","Flute Sonata, FP 164","Francis Poulenc",1957,"Modern","FR","sonata","Em",12,3,{flute:1,piano:1},{lic:"licensed",licNote:"版權保護中（Poulenc 卒於 1963，歐盟預計 2034 到期）。正式分譜由 Chester Music 發行。",pub:"Chester Music (Wise)",src:"pub",xml:0,diff:3,note:"20 世紀長笛與鋼琴第一名作，苦甜交織法式優雅。"}],
  ["takemitsu-sea","Toward the Sea（海へ）","Tōru Takemitsu（武滿徹）",1981,"Modern","JP","chamber_ens","Modal",12,3,{flute:1,guitar:1},{alt:[["guitar","harp","武滿徹另寫有正式豎琴版 Toward the Sea III (1989)"]],tr:"原譜為 G 調中音長笛 (Alto Flute)",lic:"licensed",licNote:"版權保護中（武滿徹卒於 1996）。由 Schott Japan 出版；若演出樂團版需租譜。",pub:"Schott Japan (SJ1007)",src:"pub",xml:0,diff:3,note:"S-E-A (Eb-E-A) 動機貫穿全曲，另有豎琴無樂團版 Toward the Sea III。"}],
  ["piazzolla-tango","Histoire du Tango（探戈歷史）","Astor Piazzolla",1986,"Modern","AR","suite","Am",18,4,{flute:1,guitar:1},{alt:[["flute","violin","官方授權亦常見小提琴版"],["guitar","piano","Lemoine 另有鋼琴/豎琴改編版本"]],lic:"licensed",licNote:"版權保護中（Piazzolla 卒於 1992）。由 Editions Henry Lemoine 出版，須購譜及申報公開演出。",pub:"Editions Henry Lemoine (HL24810)",src:"pub",xml:0,diff:2,note:"四樂章音樂會票房保證！從 Bordel 1900 到 Nightclub 1960 氣氛超燃。"}]
];

  const norm = s => String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const buildHay = w => {
    const gm = GENRE_META[w.genre], cm = COUNTRY_META[w.country], em = ERA_META[w.era], km = KEY_CATALOG[w.keyId];
    return norm([
      w.title, w.composer, w.year, w.keyId,
      km ? km.label : "", em ? em.label : "",
      cm ? `${cm.name} ${cm.en}` : "",
      gm ? `${gm.name} ${gm.en} ${gm.aliases.join(" ")}` : "",
      w.pub || "", w.licNote || "", w.note || ""
    ].join(" "));
  };

  const SEED_WORKS = RAW_SEEDS.map(([id, title, composer, year, era, country, genre, keyId, dur, mvts, parts, extra = {}]) => {
    const w = {
      id, title, composer, year, era, country, genre, keyId, dur, mvts, parts,
      optional: extra.opt,
      alternates: extra.alt ? extra.alt.map(([from, to, note]) => ({ from, to, note })) : undefined,
      transpositionNote: extra.tr,
      lic: extra.lic || "pd",
      licNote: extra.licNote || "",
      pub: extra.pub || "",
      src: extra.src || "imslp",
      xml: Boolean(extra.xml),
      diff: extra.diff || 2,
      imslpUrl: extra.url,
      note: extra.note || "",
      _source: "seed"
    };
    w._hay = buildHay(w);
    return w;
  });

  /* ========== 4. 狀態管理與工具 ========== */
  const LS_CUSTOM = "misol_tonight_custom_v5";
  const LS_SETLIST = "misol_tonight_setlist_v5";
  const LS_THEME = "misol_tonight_theme_v5";
  let customWorks = [], setlistIds = [], latestParsed = null, lastFocusedEl = null;

  const state = {
    theme: "dark",
    smartQuery: "",
    studioTab: "wheel",
    studioOpen: false,
    bridgeOpen: false,
    visibleCount: 12,
    siriusTier: "free",
    drawerTab: "rules",
    instFamily: "all",
    tapMode: "include",       // "include" | "optional" | "exclude"
    matchMode: "flex",        // "flex" | "exact"
    maxMissing: 1,
    sizeFilter: "all",
    licFilter: "all",         // "all" | "pd" | "free" | "xml" | "licensed"
    diffFilter: "all",        // "all" | "1" | "2" | "3"
    noTranspose: false,
    officialAltOnly: false,
    softFallback: true,
    selected: {},
    optionalOk: new Set(),
    excluded: new Set(),
    era: "all",
    country: "all",
    genre: "all",
    durMax: 0,
    keyId: "all",
    keyGroup: "all",
    sort: "score",
    pitchRef: 442,
    subFocus: "viola",
    catTree: "meta",
    catTapMode: "inc",
    catFilter: "",
    pdMode: "none",
    imslpCats: [],
    imslpExCats: [],
    imslpNationCat: ""
  };

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const instName = id => (INST_META[id] && INST_META[id].name) || id;
  const keyLabel = id => (KEY_CATALOG[id] && KEY_CATALOG[id].label) || id;
  const keyMode = id => (KEY_CATALOG[id] && KEY_CATALOG[id].mode) || "modal";
  const formatParts = obj => Object.entries(obj || {}).filter(([, c]) => c > 0).map(([k, c]) => c > 1 ? `${instName(k)} ×${c}` : instName(k)).join("・");
  const totalPlayers = obj => Object.values(obj || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const workUsesTransposing = w => Boolean(w.transpositionNote || Object.keys(w.parts || {}).some(k => INST_META[k] && INST_META[k].transposing));

  function sanitizeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    try {
      const u = new URL(s);
      return (u.protocol === "https:" || u.protocol === "http:") ? u.href : "";
    } catch (e) { return ""; }
  }

  function sanitizeParts(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    Object.entries(raw).forEach(([k, v]) => {
      const n = parseInt(v, 10);
      if (INST_META[k] && Number.isFinite(n) && n > 0) out[k] = Math.min(12, n);
    });
    return out;
  }

  function getAllWorks() {
    return [...customWorks.map(w => ({ ...w, _source: "custom", _hay: w._hay || buildHay(w) })), ...SEED_WORKS];
  }
  function getWorkById(id) { return getAllWorks().find(w => w.id === id); }
  function getImslpWorkLink(w) {
    return sanitizeUrl(w.imslpUrl) || `https://imslp.org/index.php?title=Special:Search&search=${encodeURIComponent(`${w.title} ${w.composer}`)}`;
  }
  function getPublisherSearchLink(w) {
    return `https://www.google.com/search?q=${encodeURIComponent(`"${w.composer}" "${w.title.replace(/（.*）/, "").trim()}" ${w.pub || "sheet music"}`)}`;
  }
  function getFreeScoreLink(w) {
    const cleanTitle = w.title.replace(/（.*）/, "").replace(/,.*/, "").trim();
    const q = encodeURIComponent(`${w.composer.split(" ").pop()} ${cleanTitle}`);
    if (w.src === "mutopia") return `https://www.mutopiaproject.org/cgibin/make-table.cgi?searchingfor=${q}`;
    if (w.src === "openscore") return `https://musescore.com/openscore/scores?text=${q}`;
    return `https://www.google.com/search?q=${encodeURIComponent(`"${w.composer}" "${cleanTitle}" (site:mutopiaproject.org OR site:musescore.com/openscore OR site:cpdl.org)`)}`;
  }

  function loadLocal() {
    try { const t = localStorage.getItem(LS_THEME); if (t === "light" || t === "dark") state.theme = t; } catch (e) {}
    try { const c = JSON.parse(localStorage.getItem(LS_CUSTOM) || "[]"); if (Array.isArray(c)) customWorks = c; } catch (e) {}
    try { const s = JSON.parse(localStorage.getItem(LS_SETLIST) || "[]"); if (Array.isArray(s)) setlistIds = s; } catch (e) {}
  }
  function saveCustom() { try { localStorage.setItem(LS_CUSTOM, JSON.stringify(customWorks)); } catch (e) {} }
  function saveSetlist() { try { localStorage.setItem(LS_SETLIST, JSON.stringify(setlistIds)); } catch (e) {} }
  function saveTheme() { try { localStorage.setItem(LS_THEME, state.theme); } catch (e) {} }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(ta);
    ta.select();
    try { showToast(document.execCommand("copy") ? okMsg : "複製失敗"); } catch (e) { showToast("複製失敗"); }
    document.body.removeChild(ta);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  /* ========== 5. Web Audio 離線調性試聽（琉璃泛音 / 可選 VSCO 2 CE 弦樂） ========== */
  function playKeyPreview(keyId) {
    const info = KEY_CATALOG[keyId] || KEY_CATALOG.Modal;
    const ok = repAudio.playChord(info.notes, state.pitchRef);
    if (!ok) {
      showToast("無法啟動音訊播放");
      return;
    }
    const modeTag = repAudio.mode === "vsco" ? "VSCO 2 CE" : "Glass";
    showToast(`${modeTag} · ${info.label}（A=${state.pitchRef}Hz）`);
  }

  /* ========== 6. 智慧多關鍵字解析引擎（已修復中文量詞、沒X沒關係、am 誤判） ========== */
  // 注意：Am 必須區分大小寫以免 "I am looking for flute" 誤判！
  const KEY_PATTERNS = [
    ["F#m", /(?<![a-zA-Z])(?:f\s*#|f[\s-]*sharp|升\s*f)\s*(?:minor|min|m|小調)(?![a-zA-Z])/i, null],
    ["C#m", /(?<![a-zA-Z])(?:c\s*#|c[\s-]*sharp|升\s*c)\s*(?:minor|min|m|小調)(?![a-zA-Z])/i, null],
    ["G#m", /(?<![a-zA-Z])(?:g\s*#|g[\s-]*sharp|升\s*g)\s*(?:minor|min|m|小調)(?![a-zA-Z])/i, null],
    ["Ebm", /(?<![a-zA-Z])(?:eb|e[\s-]*flat|降\s*e|d\s*#|d[\s-]*sharp)\s*(?:minor|min|m|小調)(?![a-zA-Z])/i, null],
    ["Bbm", /(?<![a-zA-Z])(?:bb|b[\s-]*flat|降\s*b|a\s*#|a[\s-]*sharp)\s*(?:minor|min|m|小調)(?![a-zA-Z])/i, null],
    ["Gb",  /(?<![a-zA-Z])(?:f\s*#|f[\s-]*sharp)\s*(?:major|maj|大調)(?![a-zA-Z])/i, "F# 大調 (等音 Gb)"],
    ["Gb",  /(?<![a-zA-Z])(?:(?:gb|g[\s-]*flat|降\s*g)\s*(?:major|maj|大調)|g[\s-]*flat)(?![a-zA-Z])/i, null],
    ["Db",  /(?<![a-zA-Z])(?:(?:db|d[\s-]*flat|降\s*d|c\s*#|c[\s-]*sharp)\s*(?:major|maj|大調)|d[\s-]*flat)(?![a-zA-Z])/i, null],
    ["Eb",  /(?<![a-zA-Z])(?:eb|e[\s-]*flat|降\s*e)\s*(?:major|maj|大調)?(?![a-zA-Z])/i, null],
    ["Ab",  /(?<![a-zA-Z])(?:ab|a[\s-]*flat|降\s*a)\s*(?:major|maj|大調)?(?![a-zA-Z])/i, null],
    ["Bb",  /(?<![a-zA-Z])(?:bb|b[\s-]*flat|降\s*b)\s*(?:major|maj|大調)?(?![a-zA-Z])/i, null],
    ["Cm",  /(?<![a-zA-Z])c\s*(?:minor|min|小調)(?![a-zA-Z])|(?<![a-zA-Z])Cm(?![a-zA-Z])/i, null],
    ["Dm",  /(?<![a-zA-Z])d\s*(?:minor|min|小調)(?![a-zA-Z])|(?<![a-zA-Z])Dm(?![a-zA-Z])/i, null],
    ["Em",  /(?<![a-zA-Z])e\s*(?:minor|min|小調)(?![a-zA-Z])|(?<![a-zA-Z])Em(?![a-zA-Z])/i, null],
    ["Fm",  /(?<![a-zA-Z])f\s*(?:minor|min|小調)(?![a-zA-Z])|(?<![a-zA-Z])Fm(?![a-zA-Z])/i, null],
    ["Gm",  /(?<![a-zA-Z])g\s*(?:minor|min|小調)(?![a-zA-Z])|(?<![a-zA-Z])Gm(?![a-zA-Z])/i, null],
    ["Am",  /(?<![a-zA-Z])a\s*(?:minor|min|小調)(?![a-zA-Z])|(?<![a-zA-Z])Am(?![a-zA-Z])/, null], // case-sensitive for standalone Am!
    ["Bm",  /(?<![a-zA-Z])b\s*(?:minor|min|小調)(?![a-zA-Z])|(?<![a-zA-Z])Bm(?![a-zA-Z])/i, null],
    ["C",   /(?<![a-zA-Z])c\s*(?:major|maj|大調)(?![a-zA-Z])/i, null],
    ["D",   /(?<![a-zA-Z])d\s*(?:major|maj|大調)(?![a-zA-Z])/i, null],
    ["E",   /(?<![a-zA-Z])e\s*(?:major|maj|大調)(?![a-zA-Z])/i, null],
    ["F",   /(?<![a-zA-Z])f\s*(?:major|maj|大調)(?![a-zA-Z])/i, null],
    ["G",   /(?<![a-zA-Z])g\s*(?:major|maj|大調)(?![a-zA-Z])/i, null],
    ["A",   /(?<![a-zA-Z])a\s*(?:major|maj|大調)(?![a-zA-Z])/i, null],
    ["B",   /(?<![a-zA-Z])b\s*(?:major|maj|大調)(?![a-zA-Z])/i, null],
    ["Modal", /(?:(?<![a-zA-Z])modal(?![a-zA-Z])|多調式)/i, null]
  ];

  const ERA_PATTERNS = [
    ["Ancient",     /(?:(?<![a-zA-Z])ancient(?:\s+(?:period|era))?(?![a-zA-Z])|古代(?:時期)?)/i],
    ["Medieval",    /(?:(?<![a-zA-Z])medieval(?:\s+(?:period|era))?(?![a-zA-Z])|中世紀)/i],
    ["Renaissance", /(?:(?<![a-zA-Z])renaissance(?:\s+(?:period|era))?(?![a-zA-Z])|文藝復興)/i],
    ["Baroque",     /(?:(?<![a-zA-Z])baroque(?:\s+(?:period|era))?(?![a-zA-Z])|巴洛克(?:時期)?)/i],
    ["Classical",   /(?:(?<![a-zA-Z])classical(?:\s+(?:period|era))?(?![a-zA-Z])|古典(?:時期|樂派)?)/i],
    ["Romantic",    /(?:(?<![a-zA-Z])(?:late\s+)?romantic(?:\s+(?:period|era))?(?![a-zA-Z])|浪漫(?:時期|派)?)/i],
    ["Early20th",   /(?:(?<![a-zA-Z])(?:early\s*20th|20th\s*century|impressionist)(?![a-zA-Z])|20\s*世紀初?|印象派)/i],
    ["Modern",      /(?:(?<![a-zA-Z])(?:modern|contemporary|original)(?![a-zA-Z])|現代|當代|原創)/i],
    ["Carnatic",    /(?:(?<![a-zA-Z])carnatic(?![a-zA-Z])|卡納提克)/i]
  ];

  const ENSEMBLE_PRESETS = [
    [/(?:string\s+quartet|弦樂四重奏)/i, { violin: 2, viola: 1, cello: 1 }, "弦樂四重奏"],
    [/(?:string\s+trio|弦樂三重奏)/i, { violin: 1, viola: 1, cello: 1 }, "弦樂三重奏"],
    [/(?:piano\s+quintet|鋼琴五重奏)/i, { violin: 2, viola: 1, cello: 1, piano: 1 }, "鋼琴五重奏"],
    [/(?:piano\s+quartet|鋼琴四重奏)/i, { violin: 1, viola: 1, cello: 1, piano: 1 }, "鋼琴四重奏"],
    [/(?:piano\s+trio|鋼琴三重奏)/i, { violin: 1, cello: 1, piano: 1 }, "鋼琴三重奏"],
    [/(?:(?:wood)?wind\s+quintet|木管五重奏)/i, { flute: 1, oboe: 1, clarinet: 1, horn: 1, bassoon: 1 }, "木管五重奏"]
  ];

  const IMSLP_ATTR_PATTERNS = [
    ["Manuscripts", "手稿", /(?:(?<![a-zA-Z])(?:manuscripts?|holographs?|autograph)(?![a-zA-Z])|手稿|親筆譜)/i],
    ["Urtext", "原典版", /(?:(?<![a-zA-Z])urtext(?![a-zA-Z])|原典版?)/i],
    ["Pages_with_First_Editions", "初版", /(?:(?<![a-zA-Z])first\s+editions?(?![a-zA-Z])|初版)/i],
    ["Pages_with_parts", "附分譜", /(?:(?<![a-zA-Z])(?:with\s+)?parts(?![a-zA-Z])|附?分譜)/i],
    ["Pages_with_arrangements", "附改編", /(?:(?<![a-zA-Z])arrangements?(?![a-zA-Z])|附改編|改編版)/i],
    ["Pages_with_excerpts", "樂團片段", /(?:(?<![a-zA-Z])excerpts?(?![a-zA-Z])|片段|考題)/i],
    ["Recordings", "附錄音", /(?:(?<![a-zA-Z])recordings?(?![a-zA-Z])|附?錄音)/i],
    ["Works_with_Braille_scores", "點字樂譜", /(?:(?<![a-zA-Z])braille(?![a-zA-Z])|點字)/i],
    ["WIMA_files", "WIMA打譜", /(?<![a-zA-Z])wima(?![a-zA-Z])/i],
    ["Sibley_Mirroring_Project", "Sibley館藏", /(?<![a-zA-Z])sibley(?![a-zA-Z])/i],
    ["Pages_with_Mutopia_scores", "Mutopia打譜", /(?<![a-zA-Z])mutopia(?![a-zA-Z])/i],
    ["For_piano_4_hands", "四手聯彈", /(?:(?<![a-zA-Z])piano\s*(?:4|four)\s*hands(?![a-zA-Z])|四手聯彈)/i],
    ["Collections", "曲集/合集", /(?:(?<![a-zA-Z])collections?(?![a-zA-Z])|曲集|合集)/i],
    ["Unfinished_works", "未完成作品", /(?:(?<![a-zA-Z])unfinished(?![a-zA-Z])|未完成)/i],
    ["Pages_with_missing_scores", "缺譜頁", /(?:(?<![a-zA-Z])missing\s+scores?(?![a-zA-Z])|缺譜)/i]
  ];

  const sortAliases = obj => Object.entries(obj).flatMap(([id, m]) => m.aliases.map(alias => ({ id, alias }))).sort((a, b) => b.alias.length - a.alias.length);
  const INST_ALIASES = sortAliases(INST_META);
  const COUNTRY_ALIASES = sortAliases(COUNTRY_META);
  const GENRE_ALIASES = sortAliases(GENRE_META);
  const STOP_WORDS = new Set(["period", "era", "in", "for", "with", "and", "the", "a", "an", "of", "by", "piece", "work", "music", "i", "am", "looking", "want", "need", "play", "tonight", "today", "is", "fine", "ok", "okay", "時期", "作品", "曲子", "與", "和", "跟", "加", "的", "今晚", "今天", "只有", "沒關係", "也行", "都可以", "可以"]);
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const aliasPat = a => /^[a-z0-9\s]+$/i.test(a) ? `(?<![a-zA-Z])${escRe(a).replace(/\s+/g, "\\s+")}(?![a-zA-Z])` : escRe(a);
  const ZH_NUM = { "一": 1, "二": 2, "兩": 2, "雙": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8 };

  function parseSmartQuery(rawText) {
    const res = {
      instruments: {}, optionalOk: new Set(), excluded: new Set(),
      era: null, country: null, genre: null, keyId: null, keyGroup: null,
      sizeFilter: null, durMax: 0, noTranspose: false,
      pdMode: null, licFilter: null, diffFilter: null,
      imslpCats: [], imslpExCats: [], keywords: [], tokens: []
    };
    const trimmed = (rawText || "").replace(/♯/g, "#").replace(/♭/g, "b").trim();
    if (!trimmed) return res;

    // 支援括號補充語，例如 "1把大提琴（沒中提琴沒關係）"
    const normalizedSegs = trimmed
      .replace(/[（）()]/g, "，")
      .split(/[,，;；、|\n]+|\s+\+\s+/)
      .map(s => s.trim())
      .filter(Boolean);

    normalizedSegs.forEach(seg => {
      let s = seg;

      // 時長：支援 "5 minutes"、"under 15 mins"、"15分鐘內"、"≤10分"
      const durM =
        s.match(/(?:under|less\s+than|within|max|<=|<|≤)\s*(\d{1,3})\s*(?:minutes?|mins?|m|分(?:鐘)?)?\b/i) ||
        s.match(/(\d{1,3})\s*(?:minutes?|mins?)\b/i) ||
        s.match(/(\d{1,3})\s*(?:分鐘內|分內|分鐘以下|分以下|分鐘|分)/);
      if (durM) {
        res.durMax = Math.max(1, parseInt(durM[1], 10));
        res.tokens.push({ type: "dur", label: `≤ ${res.durMax} 分`, raw: durM[0] });
        s = s.replace(durM[0], " ");
      }

      const ntM = s.match(/(?:no\s+transpos(?:ing|e)|non-transposing|排除移調|不移調)/i);
      if (ntM) { res.noTranspose = true; res.tokens.push({ type: "flag", label: "排除移調", raw: ntM[0] }); s = s.replace(ntM[0], " "); }

      // 難度
      for (const [dv, lb, re] of [
        ["1", "初階社團", /(?:(?<![a-zA-Z])(?:beginner|easy|school|student)(?![a-zA-Z])|初階|簡單|入門|社團)/i],
        ["2", "中階愛樂", /(?:(?<![a-zA-Z])intermediate(?![a-zA-Z])|中階|愛樂)/i],
        ["3", "進階專業", /(?:(?<![a-zA-Z])(?:advanced|pro|professional)(?![a-zA-Z])|進階|專業|困難)/i]
      ]) {
        const m = s.match(re);
        if (m) { res.diffFilter = dv; res.tokens.push({ type: "diff", label: lb, raw: m[0] }); s = s.replace(m[0], " "); break; }
      }

      // 版權 / 免費 XML·MIDI / 授權租譜
      for (const [lf, pm, lb, re] of [
        ["xml", "global", "免費 XML/MIDI", /(?:(?<![a-zA-Z])(?:musicxml|xml|midi|openscore)(?![a-zA-Z])|免費\s*(?:xml|midi)|可重編)/i],
        ["licensed", null, "授權／租譜", /(?:(?<![a-zA-Z])(?:licensed|rental|copyrighted|publisher)(?![a-zA-Z])|授權譜?|租譜|版權譜)/i],
        ["pd", "us", "美國公版 (PD-US)", /(?:(?<![a-zA-Z])(?:pd[\s-]*us|public\s+domain\s+us)(?![a-zA-Z])|美國公版)/i],
        ["pd", "eu", "歐盟公版 (PD-EU)", /(?:(?<![a-zA-Z])(?:pd[\s-]*eu|public\s+domain\s+eu)(?![a-zA-Z])|歐盟公版)/i],
        ["free", "none", "含區域公版", /(?:區域公版|部分公版)/i],
        ["pd", "global", "全球公版 (PD)", /(?:(?<![a-zA-Z])(?:public\s+domain|pd)(?![a-zA-Z])|公版(?:譜|曲)?)/i]
      ]) {
        const m = s.match(re);
        if (m) {
          res.licFilter = lf;
          if (pm && pm !== "none") res.pdMode = pm;
          res.tokens.push({ type: "lic", label: lb, raw: m[0] });
          s = s.replace(m[0], " ");
          break;
        }
      }

      // IMSLP 特殊屬性（含 piano 4 hands 須在單獨抓 piano 前處理！）
      for (const [cat, lb, coreRe] of IMSLP_ATTR_PATTERNS) {
        const exM = s.match(new RegExp(`(?:(?<![a-zA-Z])(?:no|without|exclude)\\s+|(?:不要|排除|無)\\s*|(?:^|\\s)-)(${coreRe.source})`, "i"));
        if (exM) {
          if (!res.imslpExCats.includes(cat)) res.imslpExCats.push(cat);
          res.tokens.push({ type: "imslpEx", label: `排除 ${lb}`, raw: exM[0].trim() });
          s = s.replace(exM[0], " "); continue;
        }
        const inM = s.match(coreRe);
        if (inM) {
          if (!res.imslpCats.includes(cat)) res.imslpCats.push(cat);
          res.tokens.push({ type: "imslpCat", label: lb, raw: inM[0] });
          s = s.replace(inM[0], " ");
        }
      }

      // 調性（修正 Am 誤判與保留 F# 大調標籤）
      let keyHit = false;
      for (const [id, re, customLb] of KEY_PATTERNS) {
        const m = s.match(re);
        if (m) {
          res.keyId = id;
          res.tokens.push({ type: "key", label: customLb || keyLabel(id), raw: m[0] });
          s = s.replace(m[0], " ");
          keyHit = true;
          break;
        }
      }
      if (!keyHit) {
        for (const [id, lb, re] of [
          ["dark", "暗色小調", /(?:dark\s*(?:keys?|minor)|暗色小調|暗調)/i],
          ["whistle", "D 哨笛友善", /(?:whistle\s*friendly|哨笛友善)/i],
          ["minor", "小調", /(?:(?<![a-zA-Z])minor(?:\s+key)?(?![a-zA-Z])|小調)/i],
          ["major", "大調", /(?:(?<![a-zA-Z])major(?:\s+key)?(?![a-zA-Z])|大調)/i]
        ]) {
          const m = s.match(re);
          if (m) { res.keyGroup = id; res.tokens.push({ type: "keyGroup", label: lb, raw: m[0] }); s = s.replace(m[0], " "); break; }
        }
      }

      for (const [era, re] of ERA_PATTERNS) {
        const m = s.match(re);
        if (m) { res.era = era; res.tokens.push({ type: "era", label: ERA_META[era].label, raw: m[0] }); s = s.replace(m[0], " "); break; }
      }

      for (const { id, alias } of COUNTRY_ALIASES) {
        const m = s.match(new RegExp(aliasPat(alias), "i"));
        if (m) { res.country = id; res.tokens.push({ type: "country", label: `${COUNTRY_META[id].flag} ${COUNTRY_META[id].name}`, raw: m[0] }); s = s.replace(m[0], " "); break; }
      }

      for (const { id, alias } of GENRE_ALIASES) {
        const m = s.match(new RegExp(aliasPat(alias), "i"));
        if (m) { res.genre = id; res.tokens.push({ type: "genre", label: `${GENRE_META[id].icon} ${GENRE_META[id].name}`, raw: m[0] }); s = s.replace(m[0], " "); break; }
      }

      // 1) 先抓「寬容缺員：沒中提琴沒關係 / 缺X也行 / no viola is fine / viola optional」
      for (const { id, alias } of INST_ALIASES) {
        const optRe = new RegExp(`(?:(?:沒(?:有)?|無|缺)\\s*(${aliasPat(alias)})\\s*(?:沒關係|也行|可以|ok|無所謂)|(${aliasPat(alias)})\\s*(?:optional|沒關係|可缺)|(?:no|without)\\s+(${aliasPat(alias)})\\s+(?:is\\s+)?(?:fine|ok|okay|needed))`, "i");
        const m = s.match(optRe);
        if (m) {
          res.optionalOk.add(id);
          res.excluded.delete(id);
          delete res.instruments[id];
          res.tokens.push({ type: "opt", instId: id, label: `可缺 ${instName(id)}`, raw: m[0].trim() });
          s = s.replace(m[0], " ");
        }
      }

      // 2) 再抓「硬排除：不要X / 排除X / 沒有X / no X / without X / -X」
      for (const { id, alias } of INST_ALIASES) {
        const exRe = new RegExp(`(?:(?<![a-zA-Z])(?:no|without|exclude|not)\\s+|(?:不要|排除|沒有|沒|無|缺)\\s*|(?:^|\\s)-)(${aliasPat(alias)})`, "i");
        const m = s.match(exRe);
        if (m) {
          res.excluded.add(id);
          res.optionalOk.delete(id);
          delete res.instruments[id];
          res.tokens.push({ type: "exclude", label: `排除 ${instName(id)}`, raw: m[0].trim() });
          s = s.replace(m[0], " ");
        }
      }

      // 3) 預設編制（如 string quartet，若前面已排除 cello 則不重複加回）
      for (const [re, parts, label] of ENSEMBLE_PRESETS) {
        const m = s.match(re);
        if (m) {
          Object.entries(parts).forEach(([k, v]) => {
            if (!res.excluded.has(k) && !res.optionalOk.has(k)) res.instruments[k] = Math.max(res.instruments[k] || 0, v);
          });
          res.tokens.push({ type: "ensemble", label, raw: m[0] });
          s = s.replace(m[0], " ");
          break;
        }
      }

      // 4) 樂器＋中英文量詞（支援 "2把小提琴"、"1支長笛"、"1架豎琴"、"兩台鋼琴"、"flute x2"、"2 violins"）
      const zhUnit = "(?:把|支|枝|架|台|臺|位|個|名|張|組|隻)?";
      for (const { id, alias } of INST_ALIASES) {
        const inRe = new RegExp(`(?:(\\d+|[一二兩雙三四五六七八])\\s*${zhUnit}\\s*|(solo|unaccompanied|無伴奏)\\s+)?(${aliasPat(alias)})(?:\\s*(?:[x×*]\\s*(\\d+)|(solo|獨奏)))?`, "i");
        let guard = 0, m;
        while ((m = s.match(inRe)) && guard++ < 4) {
          const numRaw = m[1] || "", soloPre = (m[2] || "").toLowerCase();
          const postNum = m[4], postSolo = (m[5] || "").toLowerCase();
          let cnt = 1;
          if (/^\d+$/.test(numRaw)) cnt = Math.min(8, Math.max(1, parseInt(numRaw, 10)));
          else if (ZH_NUM[numRaw]) cnt = ZH_NUM[numRaw];
          if (postNum) cnt = Math.min(8, Math.max(1, parseInt(postNum, 10)));

          if (!res.excluded.has(id) && !res.optionalOk.has(id)) {
            res.instruments[id] = Math.min(8, (res.instruments[id] || 0) + cnt);
            res.tokens.push({ type: "inst", instId: id, label: cnt > 1 ? `${instName(id)} ×${cnt}` : instName(id), raw: m[0].trim() });
          }
          if ((soloPre || postSolo) && !res.sizeFilter) {
            res.sizeFilter = "1";
            res.tokens.push({ type: "size", label: "獨奏", raw: soloPre || postSolo });
          }
          s = s.replace(m[0], " ");
        }
      }

      for (const [sz, lb, re] of [
        ["1", "獨奏", /(?:(?<![a-zA-Z])(?:solo|unaccompanied)(?![a-zA-Z])|獨奏|無伴奏)/i],
        ["2", "二重奏", /(?:(?<![a-zA-Z])(?:duo|duet)(?![a-zA-Z])|二重奏)/i],
        ["3", "三重奏", /(?:(?<![a-zA-Z])trio(?![a-zA-Z])|三重奏)/i],
        ["4", "四重奏", /(?:(?<![a-zA-Z])quartet(?![a-zA-Z])|四重奏)/i],
        ["5+", "五重奏+", /(?:(?<![a-zA-Z])(?:quintet|sextet|septet|octet)(?![a-zA-Z])|[五六七八]重奏)/i]
      ]) {
        const m = s.match(re);
        if (m) { if (!res.sizeFilter) { res.sizeFilter = sz; res.tokens.push({ type: "size", label: lb, raw: m[0] }); } s = s.replace(m[0], " "); break; }
      }

      const rest = s.replace(/[^\p{L}\p{N}.#\-'\s]/gu, " ").replace(/\s+/g, " ").trim()
        .split(" ").filter(w => w && !STOP_WORDS.has(w.toLowerCase())).join(" ");
      if (rest) { res.keywords.push(rest); res.tokens.push({ type: "keyword", label: rest, raw: rest }); }
    });
    return res;
  }

  /* ========== 7. IMSLP 經典版交集直通車（已修正 For_... 排序與人數 bug） ========== */
  const encCat = c => encodeURIComponent(c).replace(/'/g, "%27").replace(/%2C/g, ",").replace(/%28/g, "(").replace(/%29/g, ")");

  function buildImslpUrl(posCats, negCats, mode) {
    const cleanPos = [...new Set(posCats.filter(Boolean))];
    const cleanNeg = [...new Set(negCats.filter(Boolean))];
    if (!cleanPos.length && !cleanNeg.length) {
      return mode === "walker" ? "https://imslp.org/wiki/Special:CategoryWalker/Scores/" : "https://imslp.org/wiki/Category:Scores";
    }
    const root = cleanPos[0] || "Scores";
    const restPos = cleanPos.length ? cleanPos.slice(1) : [];
    const tail = [...restPos.map(encCat), ...cleanNeg.map(c => `-${encCat(c)}`)];
    if (mode === "walker") return `https://imslp.org/wiki/Special:CategoryWalker/${[encCat(root), ...tail].join("**")}/`;
    return tail.length
      ? `https://imslp.org/index.php?title=Category:${encCat(root)}&intersect=${tail.join("**")}`
      : `https://imslp.org/wiki/Category:${encCat(root)}`;
  }

  function buildImslpLinks(eff) {
    const cats = [], extraCats = [], negCats = [], qTerms = [];
    const sel = Object.entries(eff.selected).filter(([, c]) => c > 0);
    const total = sel.reduce((a, [, c]) => a + c, 0);

    // 精準原編制 Category（依 IMSLP 實測官方順序：木管→號→撥弦→弦→鍵盤）
    let exactCat = null;
    if (sel.length >= 1 && sel.every(([id]) => INST_META[id] && INST_META[id].imslp)) {
      const ordered = [...sel].sort((a, b) => INST_META[a[0]].ord - INST_META[b[0]].ord);
      const partsStr = ordered.map(([id, c]) => c > 1 ? `${c}_${INST_META[id].imslpPl}` : INST_META[id].imslp).join(",_");
      exactCat = `For_${partsStr}`;
    }

    let singleMultiCat = null;
    if (sel.length === 1 && sel[0][1] === 1 && eff.sizeFilter === "1") {
      const m = INST_META[sel[0][0]];
      if (m) {
        cats.push({ cat: m.solo, display: `${m.name}獨奏` + (m.approx ? `→${m.approx}` : "") });
        qTerms.push(m.aliases[0], "solo");
      }
    } else if (sel.length === 1 && sel[0][1] >= 2) {
      const [id, c] = sel[0];
      const m = INST_META[id];
      const plSlug = m ? (m.imslpPl || (id === "tin_whistle" ? "recorders" : id === "hulusi" ? "flutes" : "")) : "";
      if (m && plSlug) {
        singleMultiCat = `For_${c}_${plSlug}`;
        cats.push({ cat: singleMultiCat, display: `${c}× ${m.name} (For ${c} ${plSlug.replace(/_/g, " ")})` });
        qTerms.push(`${c} ${plSlug.replace(/_/g, " ")}`);
      } else if (m) {
        cats.push({ cat: m.feat, display: m.name + (m.approx ? `→${m.approx}` : "") });
        qTerms.push(`${c} ${m.aliases[0]}`);
      }
    } else {
      sel.forEach(([id, c]) => {
        const m = INST_META[id];
        if (!m) return;
        if (!cats.some(x => x.cat === m.feat)) cats.push({ cat: m.feat, display: m.name + (m.approx ? `→${m.approx}` : "") });
        qTerms.push(c > 1 ? `${c} ${m.aliases[0]}` : m.aliases[0]);
      });
      // 修正：6~10 人對應真實 For_N_players；sizeFilter="5+" 時不硬鎖 For_5_players！
      const effSzNum = ["1", "2", "3", "4"].includes(eff.sizeFilter)
        ? parseInt(eff.sizeFilter, 10)
        : (eff.sizeFilter === "all" && total >= 2 && total <= 10 ? total : 0);
      if (effSzNum >= 1 && effSzNum <= 10) {
        cats.push({ cat: `For_${effSzNum}_player${effSzNum > 1 ? "s" : ""}`, display: effSzNum === 1 ? "1人獨奏" : `${effSzNum}人編制` });
      }
    }

    eff.excluded.forEach(id => {
      const m = INST_META[id];
      if (m && m.feat && !negCats.some(x => x.cat === m.feat)) negCats.push({ cat: m.feat, display: m.name });
    });
    if (eff.era !== "all" && ERA_META[eff.era]) { extraCats.push({ cat: ERA_META[eff.era].cat, display: ERA_META[eff.era].label }); qTerms.push(ERA_META[eff.era].cat.replace(/_/g, " ")); }
    if (eff.keyId !== "all" && KEY_CATALOG[eff.keyId] && KEY_CATALOG[eff.keyId].cat) { extraCats.push({ cat: KEY_CATALOG[eff.keyId].cat, display: keyLabel(eff.keyId) }); qTerms.push(KEY_CATALOG[eff.keyId].cat.replace(/_/g, " ")); }
    if (eff.genre !== "all" && GENRE_META[eff.genre]) { extraCats.push({ cat: GENRE_META[eff.genre].cat, display: GENRE_META[eff.genre].name }); qTerms.push(GENRE_META[eff.genre].en); }

    eff.imslpCats.forEach(cat => {
      if (!cats.some(x => x.cat === cat) && !extraCats.some(x => x.cat === cat)) {
        extraCats.push({ cat, display: IMSLP_LABEL_MAP[cat] || cat.replace(/_/g, " ") });
        qTerms.push(cat.replace(/_/g, " "));
      }
    });
    eff.imslpExCats.forEach(cat => {
      if (!negCats.some(x => x.cat === cat)) negCats.push({ cat, display: IMSLP_LABEL_MAP[cat] || cat.replace(/_/g, " ") });
    });
    eff.keywords.forEach(kw => qTerms.push(kw));

    const allCats = [...cats, ...extraCats];
    const posNames = allCats.map(c => c.cat);
    const pdPreset = eff.pdMode !== "none" ? PD_PRESETS[eff.pdMode] : null;
    const negNames = [...negCats.map(c => c.cat), ...(pdPreset ? pdPreset.ex : [])];
    if (pdPreset) qTerms.push('"Public Domain"');

    const countryInfo = eff.country !== "all" ? COUNTRY_META[eff.country] : null;
    const nationCat = state.imslpNationCat || (countryInfo ? countryInfo.cat : "");
    const nationLabel = state.imslpNationCat ? `${IMSLP_LABEL_MAP[state.imslpNationCat] || state.imslpNationCat} 作曲家` : (countryInfo ? `${countryInfo.flag} ${countryInfo.name}作曲家` : "");
    if (countryInfo) qTerms.unshift(countryInfo.en);
    else if (state.imslpNationCat) qTerms.unshift(IMSLP_LABEL_MAP[state.imslpNationCat] || "");

    const intersectUrl = buildImslpUrl(posNames, negNames, "intersect");
    const walkerUrl = buildImslpUrl(posNames, negNames, "walker");
    const exactUrl = (exactCat && exactCat !== singleMultiCat && (sel.length >= 2 || total >= 2))
      ? buildImslpUrl([exactCat, ...extraCats.map(c => c.cat)], negNames, "intersect")
      : null;
    const relaxedUrl = posNames.length >= 3 ? buildImslpUrl(posNames.slice(0, -1), negNames, "intersect") : null;
    const countryUrl = nationCat ? `https://imslp.org/index.php?title=Category:${encCat(nationCat)}&intersect=Composers` : null;
    const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(`site:imslp.org/wiki ${qTerms.join(" ") || "chamber music"}`)}`;
    const mutopiaUrl = `https://www.mutopiaproject.org/cgibin/make-table.cgi?searchingfor=${encodeURIComponent(qTerms.filter(t => t !== '"Public Domain"').slice(0, 3).join(" "))}`;
    const openscoreUrl = `https://musescore.com/openscore/scores?text=${encodeURIComponent(qTerms.filter(t => t !== '"Public Domain"').slice(0, 3).join(" "))}`;
    return { cats: allCats, negCats, pdPreset, hasNeg: negNames.length > 0, exactCat, hasNation: Boolean(nationCat), intersectUrl, walkerUrl, exactUrl, relaxedUrl, countryUrl, nationLabel, googleUrl, mutopiaUrl, openscoreUrl };
  }

  /* ========== 8. 本地配對引擎、救火建議與拆組輪演演算法 ========== */
  function getEffectiveFilters(parsed) {
    const selected = { ...state.selected };
    Object.entries(parsed.instruments).forEach(([k, v]) => { selected[k] = Math.max(selected[k] || 0, v); });
    const optionalOk = new Set([...state.optionalOk, ...parsed.optionalOk]);
    const excluded = new Set([...state.excluded, ...parsed.excluded]);
    excluded.forEach(k => { delete selected[k]; optionalOk.delete(k); });
    optionalOk.forEach(k => { delete selected[k]; });
    const imslpExCats = [...new Set([...state.imslpExCats, ...parsed.imslpExCats])];
    const imslpCats = [...new Set([...state.imslpCats, ...parsed.imslpCats])].filter(c => !imslpExCats.includes(c));
    const licFilter = parsed.licFilter || state.licFilter;
    const pdMode = parsed.pdMode || (state.pdMode !== "none" ? state.pdMode : (licFilter === "pd" ? "global" : "none"));
    return {
      selected, optionalOk, excluded,
      era: parsed.era || state.era,
      country: parsed.country || state.country,
      genre: parsed.genre || state.genre,
      keyId: parsed.keyId || state.keyId,
      keyGroup: parsed.keyId ? "all" : (parsed.keyGroup || state.keyGroup),
      sizeFilter: parsed.sizeFilter || state.sizeFilter,
      durMax: parsed.durMax > 0 ? (state.durMax > 0 ? Math.min(state.durMax, parsed.durMax) : parsed.durMax) : state.durMax,
      licFilter,
      diffFilter: parsed.diffFilter || state.diffFilter,
      noTranspose: state.noTranspose || parsed.noTranspose,
      officialAltOnly: state.officialAltOnly,
      pdMode, imslpCats, imslpExCats,
      keywords: parsed.keywords
    };
  }

  function keywordMatchesWork(w, kw) {
    const q = norm(kw).trim();
    return !q || (w._hay || buildHay(w)).includes(q);
  }

  function workPassesLicense(w, licFilter) {
    if (!licFilter || licFilter === "all") return true;
    if (licFilter === "pd") return w.lic === "pd";
    if (licFilter === "free") return w.lic === "pd" || w.lic === "regional" || w.lic === "cc";
    if (licFilter === "xml") return Boolean(w.xml);
    if (licFilter === "licensed") return w.lic === "licensed";
    return true;
  }

  function suggestRescueForMissing(work, instId) {
    const picks = [];
    (work.alternates || []).filter(a => a.from === instId).forEach(a => {
      picks.push({ to: a.to, off: true, note: a.note, pen: 0 });
    });
    const ruleMap = SUB_RULES[instId] || {};
    Object.entries(ruleMap).sort((a, b) => a[1][0] - b[1][0]).forEach(([to, [pen, note]]) => {
      if (!picks.some(p => p.to === to)) picks.push({ to, off: false, note, pen });
    });
    return picks.slice(0, 3);
  }

  function computeMatch(work, selectedObj, optionalOkSet, excludedSet, loose) {
    // 硬排除樂器直接淘汰
    if (Object.keys(work.parts || {}).some(i => excludedSet.has(i))) return null;
    const sel = Object.entries(selectedObj).filter(([, c]) => c > 0);
    if (!sel.length) {
      return {
        score: 100, tier: "browse",
        assignments: Object.entries(work.parts || {}).flatMap(([i, c]) => Array.from({ length: c }, () => ({ w: i, u: i, k: "browse" }))),
        swaps: [], missing: [], hardMissing: [], unused: [], matchedOptional: [], rescue: [], warnings: []
      };
    }

    const need = [], have = [];
    Object.entries(work.parts || {}).forEach(([i, c]) => { for (let x = 0; x < c; x++) need.push(i); });
    sel.forEach(([i, c]) => { for (let x = 0; x < c; x++) have.push(i); });

    const nUsed = new Array(need.length).fill(false), hUsed = new Array(have.length).fill(false);
    const assignments = [], swaps = [];

    // 1. 原編制直配
    for (let ni = 0; ni < need.length; ni++) {
      for (let hi = 0; hi < have.length; hi++) {
        if (!hUsed[hi] && need[ni] === have[hi]) {
          nUsed[ni] = hUsed[hi] = true;
          assignments.push({ w: need[ni], u: have[hi], k: "ok" });
          break;
        }
      }
    }

    // 2. 官方替代 & 實戰頂替
    if (state.matchMode === "flex" || loose) {
      const cands = [];
      for (let ni = 0; ni < need.length; ni++) {
        if (nUsed[ni]) continue;
        for (let hi = 0; hi < have.length; hi++) {
          if (hUsed[hi]) continue;
          const alt = (work.alternates || []).find(a => a.from === need[ni] && a.to === have[hi]);
          if (alt) { cands.push({ ni, hi, w: need[ni], u: have[hi], pen: 3, note: alt.note, off: true }); continue; }
          const rule = SUB_RULES[need[ni]] && SUB_RULES[need[ni]][have[hi]];
          if (rule) cands.push({ ni, hi, w: need[ni], u: have[hi], pen: rule[0], note: rule[1], off: false });
        }
      }
      cands.sort((a, b) => a.pen - b.pen);
      for (const c of cands) {
        if (nUsed[c.ni] || hUsed[c.hi]) continue;
        nUsed[c.ni] = hUsed[c.hi] = true;
        assignments.push({ w: c.w, u: c.u, k: c.off ? "alt" : "sub" });
        swaps.push({ from: c.w, to: c.u, note: c.note, off: c.off, pen: c.pen });
      }
    }

    // 3. 吸收多餘人手至 work.optional（選配聲部）
    const optPool = [], matchedOptional = [];
    if (work.optional) {
      Object.entries(work.optional).forEach(([i, c]) => {
        if (!excludedSet.has(i)) for (let x = 0; x < c; x++) optPool.push(i);
      });
    }
    for (let hi = 0; hi < have.length; hi++) {
      if (hUsed[hi]) continue;
      const oi = optPool.indexOf(have[hi]);
      if (oi !== -1) { hUsed[hi] = true; matchedOptional.push(have[hi]); optPool.splice(oi, 1); }
    }

    // 4. 統計缺聲部（區分「已標記可缺」vs「硬缺口」）
    const missing = [], hardMissing = [];
    for (let ni = 0; ni < need.length; ni++) {
      if (!nUsed[ni]) {
        const isOptOk = optionalOkSet.has(need[ni]);
        missing.push(need[ni]);
        if (!isOptOk) hardMissing.push(need[ni]);
        assignments.push({ w: need[ni], u: null, k: "miss", optOk: isOptOk });
      }
    }
    const unused = have.filter((_, i) => !hUsed[i]);
    const matched = need.length - missing.length;
    if (matched === 0) return null;

    if (!loose) {
      if (state.matchMode === "exact" && (missing.length || swaps.length || unused.length)) return null;
      if (state.matchMode === "flex" && (hardMissing.length > state.maxMissing || matched < Math.ceil(need.length * 0.5))) return null;
    }

    // 5. 改善評分：較合理懲罰大量閒置人員、獎勵選配聲部與「可缺」包容
    const swapPen = swaps.reduce((s, x) => s + x.pen, 0);
    const missPen = missing.reduce((s, m) => s + (optionalOkSet.has(m) ? 5 : m === "harpsichord" ? 12 : 19), 0);
    const unusedPen = unused.length === 0 ? 0 : (8 + (unused.length - 1) * 12);
    const optBonus = matchedOptional.length * 4;
    const score = Math.max(20, Math.min(100, Math.round(100 - swapPen - missPen - unusedPen + optBonus)));
    if (!loose && score < 45) return null;

    const tier = missing.length ? "partial" : (swaps.length && swaps.every(s => s.off) && !unused.length) ? "alt" : swaps.length ? "near" : unused.length ? "extra" : "exact";

    // 6. 缺失聲部救火建議（依每種缺樂器去重）
    const rescue = [];
    const rSeen = new Set();
    missing.forEach(m => {
      if (rSeen.has(m)) return;
      rSeen.add(m);
      const picks = suggestRescueForMissing(work, m);
      if (picks.length) rescue.push({ inst: m, picks });
    });

    // 7. 實戰調性／移調／版權提醒
    const warnings = [], seenW = new Set();
    const addW = (lv, tx) => { if (!seenW.has(tx)) { seenW.add(tx); warnings.push({ lv, tx }); } };
    assignments.forEach(a => {
      const lb = keyLabel(work.keyId);
      if (a.u === "tin_whistle") addW(WHISTLE_GOOD.has(work.keyId) ? "good" : WHISTLE_MID.has(work.keyId) ? "warn" : "hard", `哨笛 (D)：${lb}${WHISTLE_GOOD.has(work.keyId) ? " 指法友善" : WHISTLE_MID.has(work.keyId) ? " 需部分半孔" : " 半音偏多，建議換 C/Eb/G 管"}`);
      else if (a.u === "guzheng") addW(GUZHENG_OK.has(work.keyId) ? "good" : "warn", `古箏：${lb}${GUZHENG_OK.has(work.keyId) ? " 五聲定弦順手" : " 升降多，需重定弦或改調"}`);
      else if (a.u === "hulusi") addW("warn", `葫蘆絲：原曲 ${lb}，建議轉調或簡化為五聲旋律`);
    });
    if (work.transpositionNote) addW("info", `移調提醒：${work.transpositionNote}`);
    if (work.lic === "regional" && work.licNote) addW("warn", `區域版權：${work.licNote}`);
    if (work.lic === "licensed" && work.pub) addW("info", `授權／購買：${work.pub}（不可自由複印）`);

    return { score, tier, assignments, swaps, missing, hardMissing, unused, matchedOptional, rescue, warnings };
  }

  function applyCommonMetaFilters(w, eff) {
    if (eff.era !== "all" && w.era !== eff.era) return false;
    if (eff.country !== "all" && w.country !== eff.country) return false;
    if (eff.genre !== "all" && w.genre !== eff.genre) return false;
    if (eff.durMax > 0 && (w.dur || 0) > eff.durMax) return false;
    if (eff.keyId !== "all" && w.keyId !== eff.keyId) return false;
    if (!workPassesLicense(w, eff.licFilter)) return false;
    if (eff.diffFilter !== "all" && String(w.diff) !== String(eff.diffFilter)) return false;
    const md = keyMode(w.keyId);
    if ((eff.keyGroup === "minor" && md !== "minor") || (eff.keyGroup === "major" && md !== "major") || (eff.keyGroup === "dark" && !DARK_KEYS.has(w.keyId)) || (eff.keyGroup === "whistle" && !WHISTLE_GOOD.has(w.keyId))) return false;
    if ((eff.noTranspose && workUsesTransposing(w)) || (eff.officialAltOnly && !(w.alternates && w.alternates.length))) return false;
    const pc = totalPlayers(w.parts);
    if (eff.sizeFilter !== "all" && (eff.sizeFilter === "5+" ? pc < 5 : pc !== parseInt(eff.sizeFilter, 10))) return false;
    if (eff.keywords.length && !eff.keywords.every(kw => keywordMatchesWork(w, kw))) return false;
    // 本地對應部分 IMSLP 快捷標籤（附改編/分譜）
    if (eff.imslpCats.includes("Pages_with_arrangements") && !(w.alternates && w.alternates.length)) return false;
    if (eff.imslpCats.includes("Pages_with_Mutopia_scores") && w.src !== "mutopia") return false;
    return true;
  }

  function runSearch() {
    const parsed = parseSmartQuery(state.smartQuery);
    const eff = getEffectiveFilters(parsed);
    const all = getAllWorks();

    const strict = [];
    for (const w of all) {
      if (!applyCommonMetaFilters(w, eff)) continue;
      const match = computeMatch(w, eff.selected, eff.optionalOk, eff.excluded, false);
      if (match) strict.push({ work: w, match, soft: null });
    }

    if (strict.length || !state.softFallback) {
      strict.sort((a, b) =>
        state.sort === "year_asc" ? a.work.year - b.work.year :
        state.sort === "year_desc" ? b.work.year - a.work.year :
        state.sort === "dur_asc" ? a.work.dur - b.work.dur :
        state.sort === "diff_asc" ? (a.work.diff - b.work.diff) || (b.match.score - a.match.score) :
        state.sort === "composer" ? a.work.composer.localeCompare(b.work.composer) :
        (b.match.score - a.match.score) || (b.match.matchedOptional.length - a.match.matchedOptional.length) || (a.work.year - b.work.year)
      );
      return { parsed, eff, list: strict, isSoft: false };
    }

    const cr = [];
    if (eff.era !== "all" && ERA_META[eff.era]) cr.push([ERA_META[eff.era].label, 22, w => w.era === eff.era]);
    if (eff.country !== "all" && COUNTRY_META[eff.country]) cr.push([`${COUNTRY_META[eff.country].flag} ${COUNTRY_META[eff.country].name}`, 24, w => w.country === eff.country]);
    if (eff.genre !== "all" && GENRE_META[eff.genre]) cr.push([`${GENRE_META[eff.genre].icon} ${GENRE_META[eff.genre].name}`, 24, w => w.genre === eff.genre]);
    if (eff.licFilter !== "all") cr.push([eff.licFilter === "xml" ? "免費 XML/MIDI" : eff.licFilter === "licensed" ? "授權譜" : "公版", 22, w => workPassesLicense(w, eff.licFilter)]);
    if (eff.diffFilter !== "all") cr.push([DIFF_META[eff.diffFilter], 16, w => String(w.diff) === String(eff.diffFilter)]);
    if (eff.keyId !== "all") cr.push([keyLabel(eff.keyId), 26, w => w.keyId === eff.keyId]);
    else if (eff.keyGroup !== "all") {
      const kgMap = { minor: ["小調", w => keyMode(w.keyId) === "minor"], major: ["大調", w => keyMode(w.keyId) === "major"], dark: ["暗色小調", w => DARK_KEYS.has(w.keyId)], whistle: ["D哨笛友善", w => WHISTLE_GOOD.has(w.keyId)] };
      if (kgMap[eff.keyGroup]) cr.push([kgMap[eff.keyGroup][0], 20, kgMap[eff.keyGroup][1]]);
    }
    if (eff.durMax > 0) cr.push([`≤${eff.durMax}分`, 16, w => (w.dur || 999) <= eff.durMax]);
    if (eff.sizeFilter !== "all") cr.push([eff.sizeFilter === "1" ? "獨奏" : `${eff.sizeFilter}人`, 22, w => eff.sizeFilter === "5+" ? totalPlayers(w.parts) >= 5 : totalPlayers(w.parts) === parseInt(eff.sizeFilter, 10)]);
    eff.keywords.forEach(kw => cr.push([`「${kw}」`, 28, w => keywordMatchesWork(w, kw)]));
    Object.entries(eff.selected).filter(([, c]) => c > 0).forEach(([i]) => cr.push([instName(i), 26, w => Boolean((w.parts && w.parts[i]) || (w.optional && w.optional[i]) || (w.alternates || []).some(a => a.to === i) || Object.keys(w.parts || {}).some(k => SUB_RULES[k] && SUB_RULES[k][i]))]));
    if (cr.length < 2) return { parsed, eff, list: [], isSoft: false };

    const softList = [];
    for (const w of all) {
      if (Object.keys(w.parts || {}).some(i => eff.excluded.has(i))) continue;
      let got = 0, tot = 0; const hits = [], misses = [];
      cr.forEach(([lb, wt, fn]) => { tot += wt; if (fn(w)) { got += wt; hits.push(lb); } else misses.push(lb); });
      if (!hits.length) continue;
      const loose = computeMatch(w, eff.selected, eff.optionalOk, eff.excluded, true) || {
        score: 50, tier: "browse",
        assignments: Object.entries(w.parts).flatMap(([i, c]) => Array.from({ length: c }, () => ({ w: i, u: i, k: "browse" }))),
        swaps: [], missing: [], hardMissing: [], unused: [], matchedOptional: [], rescue: [], warnings: []
      };
      softList.push({ work: w, match: { ...loose, score: Math.round((got / tot) * 100), tier: "soft" }, soft: { hits, misses, total: cr.length } });
    }
    softList.sort((a, b) => (b.soft.hits.length - a.soft.hits.length) || (b.match.score - a.match.score));
    return { parsed, eff, list: softList.slice(0, 10), isSoft: softList.length > 0 };
  }

  // 拆組輪演演算法：將到場 ≥ 3 人拆成 A/B 兩組，盡量讓每個人今晚都能上場！
  function computeSplitPlan(eff, strictList) {
    const players = [];
    Object.entries(eff.selected).forEach(([id, c]) => { for (let i = 0; i < c; i++) players.push(id); });
    if (players.length < 3 || players.length > 8) return null;
    // 若已有全員靠「原編必要聲部」（不單靠 optional）即 100% 到齊的曲目，不主動打擾
    if (strictList.some(r => r.match.missing.length === 0 && r.match.unused.length === 0 && totalPlayers(r.work.parts) === players.length && (r.match.tier === "exact" || r.match.tier === "alt"))) return null;

    const candidates = getAllWorks().filter(w => {
      if (eff.durMax > 0 && (w.dur || 0) > eff.durMax) return false;
      if (!workPassesLicense(w, eff.licFilter)) return false;
      if (eff.diffFilter !== "all" && String(w.diff) !== String(eff.diffFilter)) return false;
      if (Object.keys(w.parts || {}).some(i => eff.excluded.has(i))) return false;
      return true;
    });

    const evalGroup = (grpObj, gSize) => {
      const hits = [];
      for (const w of candidates) {
        const wSize = totalPlayers(w.parts);
        if (gSize >= 2 && wSize === 1 && !w.optional) continue; // 避免兩人以上小組卻推薦純獨奏
        const m = computeMatch(w, grpObj, eff.optionalOk, eff.excluded, true);
        if (!m || m.hardMissing.length > 0 || m.score < 68) continue;
        // 讓用滿該組人數且少依賴 optional 的作品優先
        const fitScore = m.score + (m.unused.length === 0 ? 12 : -10) + Math.min(wSize, gSize) * 4;
        hits.push({ work: w, match: m, fitScore });
      }
      hits.sort((a, b) => (b.fitScore - a.fitScore) || (b.match.score - a.match.score) || (a.work.dur - b.work.dur));
      return hits;
    };

    const arrToObj = arr => { const o = {}; arr.forEach(x => { o[x] = (o[x] || 0) + 1; }); return o; };
    const seen = new Set();
    let best = null;
    const totalMasks = 1 << players.length;

    for (let mask = 1; mask < totalMasks - 1; mask++) {
      const a = [], b = [];
      for (let i = 0; i < players.length; i++) (mask & (1 << i) ? a : b).push(players[i]);
      if (a.length === 0 || b.length === 0 || a.length > b.length + 1) continue;
      if (Math.abs(a.length - b.length) > 2) continue;
      const ka = [...a].sort().join(","), kb = [...b].sort().join(",");
      const key = ka <= kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const objA = arrToObj(a), objB = arrToObj(b);
      const hitsA = evalGroup(objA, a.length), hitsB = evalGroup(objB, b.length);
      if (!hitsA.length || !hitsB.length) continue;

      const avgFit = (hitsA[0].fitScore + hitsB[0].fitScore) / 2;
      const rank = avgFit * 2 + Math.min(hitsA.length, 5) * 2 + Math.min(hitsB.length, 5) * 2 - Math.abs(a.length - b.length) * 4;
      if (!best || rank > best.rank) {
        best = { rank, objA, objB, hitsA: hitsA.slice(0, 3), hitsB: hitsB.slice(0, 3) };
      }
    }
    return best;
  }

  /* ========== 9. UI 渲染 ========== */
  const polar = (cx, cy, r, deg) => ({ x: cx + r * Math.cos(deg * Math.PI / 180), y: cy + r * Math.sin(deg * Math.PI / 180) });
  function wedge(cx, cy, r1, r2, a1, a2) {
    const p1 = polar(cx, cy, r2, a1), p2 = polar(cx, cy, r2, a2), p3 = polar(cx, cy, r1, a2), p4 = polar(cx, cy, r1, a1);
    return `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)}A${r2} ${r2} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}L${p3.x.toFixed(1)} ${p3.y.toFixed(1)}A${r1} ${r1} 0 0 0 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)}Z`;
  }

  function renderWheel(activeKey) {
    const cx = 160, cy = 160, out = [];
    COF_ORDER.forEach(([maj, min], i) => {
      const a1 = -105 + i * 30, a2 = a1 + 29, mid = a1 + 14.5;
      const mOn = activeKey === maj, nOn = activeKey === min;
      const pM = polar(cx, cy, 126, mid), pN = polar(cx, cy, 76, mid);
      out.push(`<g data-wheel-key="${maj}" tabindex="0" role="button" aria-label="${esc(keyLabel(maj))}" aria-pressed="${mOn}" style="cursor:pointer"><path d="${wedge(cx,cy,102,150,a1,a2)}" fill="${mOn?"var(--accent)":"var(--wheel-maj)"}" stroke="${mOn?"var(--accent)":"var(--wheel-maj-stroke)"}" stroke-width="${mOn?2:1}"/><text x="${pM.x.toFixed(1)}" y="${pM.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${mOn?"var(--accent-ink)":"var(--wheel-maj-text)"}" font-size="11.5" font-weight="700">${KEY_CATALOG[maj].short}</text></g>`);
      out.push(`<g data-wheel-key="${min}" tabindex="0" role="button" aria-label="${esc(keyLabel(min))}" aria-pressed="${nOn}" style="cursor:pointer"><path d="${wedge(cx,cy,52,99,a1,a2)}" fill="${nOn?"var(--sage)":"var(--wheel-min)"}" stroke="${nOn?"var(--sage)":"var(--wheel-min-stroke)"}" stroke-width="${nOn?2:1}"/><text x="${pN.x.toFixed(1)}" y="${pN.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${nOn?"var(--sage-ink)":"var(--wheel-min-text)"}" font-size="10.5" font-weight="700">${KEY_CATALOG[min].short}</text></g>`);
    });
    out.push(`<g id="cof-center" tabindex="0" role="button" aria-label="重聽目前調性和弦" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="45" fill="var(--surface)" stroke="${activeKey!=="all"?"var(--accent)":"var(--border-strong)"}" stroke-width="2"/><text x="${cx}" y="${cy-5}" text-anchor="middle" dominant-baseline="central" fill="var(--text)" font-size="15" font-weight="800">${activeKey!=="all" && KEY_CATALOG[activeKey] ? esc(KEY_CATALOG[activeKey].short) : "ALL"}</text><text x="${cx}" y="${cy+14}" text-anchor="middle" dominant-baseline="central" fill="var(--text-muted)" font-size="9.5">${activeKey!=="all"?"點擊重聽":"點選調性"}</text></g>`);
    $("circle-of-fifths-svg").innerHTML = out.join("");
  }

  function renderSubMatrix() {
    $("sub-inst-chips").innerHTML = Object.entries(SUB_RULES).map(([id]) => {
      const on = state.subFocus === id;
      return `<button type="button" data-sub-focus="${id}" class="chip ${on ? "is-active" : ""}">${esc(instName(id))}</button>`;
    }).join("");
    const rules = SUB_RULES[state.subFocus] || {};
    const entries = Object.entries(rules).sort((a, b) => a[1][0] - b[1][0]);
    $("sub-matrix-grid").innerHTML = entries.map(([to, [pen, note]]) => {
      const tierCls = pen <= 10 ? "easy" : pen <= 16 ? "mid" : "hard";
      const tierLb = pen <= 10 ? "無痛救火" : pen <= 16 ? "實戰頂替" : "應急簡化";
      return `<div class="sub-card">
        <div class="sub-card-head">
          <span class="sub-card-title">${INST_ICONS[to] || ""}${esc(instName(to))}</span>
          <span class="sub-tier ${tierCls}">${tierLb}</span>
        </div>
        <p>${esc(note)}</p>
      </div>`;
    }).join("");
  }

  function renderVisualPanels(eff) {
    // Instrument Checklist Grid
    $("instrument-tile-grid").innerHTML = Object.entries(INST_META)
      .filter(([, m]) => state.instFamily === "all" || m.group === state.instFamily)
      .map(([id, m]) => {
        const c = eff.selected[id] || 0, opt = eff.optionalOk.has(id), ex = eff.excluded.has(id);
        const cls = c ? "state-inc" : opt ? "state-opt" : ex ? "state-exc" : "";
        return `<div class="inst-wrap">
          <button type="button" data-inst-tile="${id}" class="inst-tile ${cls}" aria-label="${esc(m.name)}${c ? ` ${c} 人` : opt ? " 可缺" : ex ? " 排除" : ""}">
            ${c ? `<span class="tile-badge inc">×${c}</span>` : ""}
            ${opt ? `<span class="tile-badge opt">可缺</span>` : ""}
            ${ex ? `<span class="tile-badge exc">排除</span>` : ""}
            ${INST_ICONS[id] || ""}
            <span class="inst-name">${esc(m.name)}</span>
            <span class="inst-sub">${esc(m.sub)}</span>
          </button>
          ${state.selected[id] > 0 ? `<button type="button" data-dec-inst="${id}" class="tile-dec" aria-label="減少 ${esc(m.name)} 人數">−</button>` : ""}
        </div>`;
      }).join("");

    renderWheel(eff.keyId);
    renderSubMatrix();

    $("era-card-grid").innerHTML = [`<button type="button" data-era-card="all" class="mini-card ${eff.era==="all"?"is-active":""}"><div class="mc-bar" style="background:var(--text-muted)"></div><div class="mc-title">不限時期</div><div class="mc-sub">全部年代</div></button>`]
      .concat(Object.entries(ERA_META).map(([id, m]) => `<button type="button" data-era-card="${id}" class="mini-card ${eff.era===id?"is-active":""}"><div class="mc-bar" style="background:${m.color}"></div><div class="mc-title">${m.label}</div><div class="mc-sub">${m.years}</div></button>`)).join("");

    $("size-card-grid").innerHTML = [["all","不限"],["1","獨奏"],["2","二重"],["3","三重"],["4","四重"],["5+","5人+"]].map(([id, lb]) =>
      `<button type="button" data-size-card="${id}" class="mini-card center ${eff.sizeFilter===id?"is-active":""}"><span class="mc-title">${lb}</span></button>`
    ).join("");

    const all = getAllWorks(), cCnt = {}, gCnt = {};
    all.forEach(w => { if (w.country) cCnt[w.country] = (cCnt[w.country] || 0) + 1; if (w.genre) gCnt[w.genre] = (gCnt[w.genre] || 0) + 1; });

    $("country-card-grid").innerHTML = [`<button type="button" data-country-card="all" class="mini-card center ${eff.country==="all"&&!state.imslpNationCat?"is-active":""}"><span style="font-size:17px">🌍</span><span class="mc-title">不限</span></button>`]
      .concat(Object.entries(COUNTRY_META).map(([id, m]) => `<button type="button" data-country-card="${id}" class="mini-card center ${eff.country===id?"is-active":""}">${cCnt[id]?`<span class="mc-cnt">${cCnt[id]}</span>`:""}<span style="font-size:17px">${m.flag}</span><span class="mc-title">${m.name}</span></button>`)).join("");

    $("genre-card-grid").innerHTML = [`<button type="button" data-genre-card="all" class="mini-card ${eff.genre==="all"?"is-active":""}"><div class="mc-title">♪ 全部曲種</div></button>`]
      .concat(Object.entries(GENRE_META).map(([id, m]) => `<button type="button" data-genre-card="${id}" class="mini-card ${eff.genre===id?"is-active":""}">${gCnt[id]?`<span class="mc-cnt">${gCnt[id]}</span>`:""}<div class="mc-title">${m.icon} ${m.name}</div></button>`)).join("");

    const rawList = IMSLP_TAXONOMY[state.catTree] || [];
    const q = state.catFilter.trim().toLowerCase();
    const filtered = q ? rawList.filter(x => x.label.toLowerCase().includes(q) || x.cat.toLowerCase().includes(q)) : rawList;
    const shown = q ? filtered : filtered.slice(0, 140);
    $("imslp-cat-count").textContent = q ? `符合 ${filtered.length} / ${rawList.length}` : `顯示 ${shown.length} / ${rawList.length}（輸入關鍵字看全部）`;
    $("imslp-all-grid").innerHTML = shown.map(item => {
      const isInc = item.kind === "person" ? state.imslpNationCat === item.cat : state.imslpCats.includes(item.cat);
      const isExc = item.kind !== "person" && state.imslpExCats.includes(item.cat);
      const cls = isInc ? (item.kind === "person" ? "is-active" : "is-info") : isExc ? "is-danger" : "";
      return `<button type="button" data-imslp-cat="${esc(item.cat)}" data-imslp-kind="${item.kind}" class="chip ${cls}">${isExc ? "− " : isInc ? "✓ " : ""}${esc(item.label)}</button>`;
    }).join("") || `<div style="font-size:12px;color:var(--text-muted);padding:10px 0">找不到符合「${esc(state.catFilter)}」的官方標籤。</div>`;
  }

  function renderSummaryAndBridge(parsed, eff) {
    const chips = [];
    Object.entries(state.selected).filter(([, c]) => c > 0).forEach(([id, c]) => {
      chips.push(`<span class="s-chip inc"><span>${esc(instName(id))}</span><button type="button" class="s-step" data-step="-1" data-inst="${id}" aria-label="減少">−</button><strong>${c}</strong><button type="button" class="s-step" data-step="1" data-inst="${id}" aria-label="增加">＋</button></span>`);
    });
    state.optionalOk.forEach(id => chips.push(`<span class="s-chip opt">可缺 ${esc(instName(id))}<button type="button" data-unopt="${id}" aria-label="移除">×</button></span>`));
    state.excluded.forEach(id => chips.push(`<span class="s-chip exc">排除 ${esc(instName(id))}<button type="button" data-unex="${id}" aria-label="移除">×</button></span>`));

    const manualFields = [
      [state.keyId !== "all", "keyId", keyLabel(state.keyId), "accent"],
      [state.keyId === "all" && state.keyGroup !== "all", "keyGroup", { minor:"全部小調", major:"全部大調", dark:"暗色小調", whistle:"D 哨笛友善" }[state.keyGroup], "accent"],
      [state.era !== "all", "era", ERA_META[state.era] && ERA_META[state.era].label, "info"],
      [state.country !== "all", "country", COUNTRY_META[state.country] && `${COUNTRY_META[state.country].flag} ${COUNTRY_META[state.country].name}`, "accent"],
      [state.genre !== "all", "genre", GENRE_META[state.genre] && `${GENRE_META[state.genre].icon} ${GENRE_META[state.genre].name}`, "inc"],
      [state.sizeFilter !== "all", "sizeFilter", state.sizeFilter === "1" ? "獨奏" : `${state.sizeFilter}人`, "info"],
      [state.durMax > 0, "durMax", `≤ ${state.durMax} 分`, "accent"],
      [state.licFilter !== "all", "licFilter", { pd:"全球公版", free:"含區域公版", xml:"免費 XML/MIDI", licensed:"授權／租譜" }[state.licFilter], "inc"],
      [state.diffFilter !== "all", "diffFilter", DIFF_META[state.diffFilter], "accent"]
    ];
    manualFields.forEach(([ok, f, lb, col]) => {
      if (ok && lb) chips.push(`<span class="s-chip ${col}">${esc(lb)}<button type="button" data-clear-field="${f}" aria-label="清除">×</button></span>`);
    });

    let hasStructured = false;
    parsed.tokens.forEach((t, idx) => {
      if (t.type !== "keyword") hasStructured = true;
      if (t.type === "inst" && t.instId && state.selected[t.instId] > 0) return;
      if (t.type === "opt" && t.instId && state.optionalOk.has(t.instId)) return;
      chips.push(`<span class="s-chip">${esc(t.label)}<button type="button" data-remove-token="${idx}" aria-label="移除">×</button></span>`);
    });
    if (hasStructured) chips.push(`<button type="button" data-lock-parsed="1" class="chip is-active">↳ 鎖定至勾選器</button>`);

    state.imslpCats.forEach(cat => chips.push(`<span class="s-chip info">∩ ${esc(IMSLP_LABEL_MAP[cat] || cat)}<button type="button" data-rm-icat="${esc(cat)}">×</button></span>`));
    state.imslpExCats.forEach(cat => chips.push(`<span class="s-chip exc">− ${esc(IMSLP_LABEL_MAP[cat] || cat)}<button type="button" data-rm-ixcat="${esc(cat)}">×</button></span>`));
    if (state.pdMode !== "none" && PD_PRESETS[state.pdMode]) chips.push(`<span class="s-chip inc">${esc(PD_PRESETS[state.pdMode].label)}<button type="button" data-clear-field="pdMode">×</button></span>`);
    if (state.imslpNationCat) chips.push(`<span class="s-chip accent">🌍 ${esc(IMSLP_LABEL_MAP[state.imslpNationCat] || state.imslpNationCat)}<button type="button" data-clear-field="imslpNationCat">×</button></span>`);

    const dock = $("stage-summary-dock");
    dock.classList.toggle("hidden", !chips.length);
    dock.innerHTML = chips.join("");

    // Tab badges
    const setBadge = (id, show, txt) => { const el = $(id); if (!el) return; el.classList.toggle("hidden", !show); el.textContent = String(txt); };
    setBadge("tab-badge-key", eff.keyId !== "all" || eff.keyGroup !== "all", eff.keyId !== "all" && KEY_CATALOG[eff.keyId] ? KEY_CATALOG[eff.keyId].short : "調");
    const eCnt = (eff.era !== "all" ? 1 : 0) + (eff.sizeFilter !== "all" ? 1 : 0);
    setBadge("tab-badge-era", eCnt > 0, eCnt);
    const oCnt = (eff.country !== "all" ? 1 : 0) + (eff.genre !== "all" ? 1 : 0) + (state.imslpNationCat ? 1 : 0);
    setBadge("tab-badge-origin", oCnt > 0, oCnt);
    const aCnt = eff.imslpCats.length + eff.imslpExCats.length + (eff.pdMode !== "none" ? 1 : 0);
    setBadge("tab-badge-all", aCnt > 0, aCnt);

    // Quick IMSLP toggles
    $("imslp-pd-select").value = eff.pdMode;
    document.querySelectorAll(".quick-icat-btn").forEach(b => {
      const cat = b.dataset.quickIcat;
      b.className = `chip quick-icat-btn ${eff.imslpCats.includes(cat) ? "is-info" : eff.imslpExCats.includes(cat) ? "is-danger" : ""}`;
    });

    // Live IMSLP Classic Links
    const lk = buildImslpLinks(eff);
    $("imslp-intersect-link").href = lk.intersectUrl;
    $("imslp-walker-link").href = lk.walkerUrl;
    $("imslp-google-link").href = lk.googleUrl;
    $("imslp-mutopia-link").href = lk.mutopiaUrl;
    $("imslp-openscore-link").href = lk.openscoreUrl;
    $("imslp-syntax-bar").textContent = lk.intersectUrl;

    const exBtn = $("imslp-exact-link");
    exBtn.classList.toggle("hidden", !lk.exactUrl);
    if (lk.exactUrl) exBtn.href = lk.exactUrl;
    $("imslp-ex-note").classList.toggle("hidden", !lk.hasNeg);

    const rel = $("imslp-relaxed-link");
    rel.classList.toggle("hidden", !lk.relaxedUrl);
    if (lk.relaxedUrl) rel.href = lk.relaxedUrl;

    const ctr = $("imslp-country-link");
    ctr.classList.toggle("hidden", !lk.countryUrl);
    if (lk.countryUrl) { ctr.href = lk.countryUrl; ctr.textContent = `${lk.nationLabel} ↗`; }

    $("imslp-nation-warn").classList.toggle("hidden", !lk.hasNation);

    const pillParts = [
      ...lk.cats.map(c => `<span class="s-chip info">${esc(c.display)}</span>`),
      ...(lk.pdPreset ? [`<span class="s-chip inc">${esc(lk.pdPreset.label)}</span>`] : []),
      ...lk.negCats.map(c => `<span class="s-chip exc">− ${esc(c.display)}</span>`)
    ];
    $("imslp-cat-pills").innerHTML = pillParts.length
      ? pillParts.join(`<span style="color:var(--text-muted);font-size:11px">∩</span>`)
      : `<span style="font-size:12px;color:var(--text-muted)">勾選上方樂器或開啟「進階分類庫」組合 IMSLP 官方交集與公版排除。</span>`;
  }

  function renderSplitPanel(eff, strictList) {
    const box = $("split-plan-panel");
    const plan = computeSplitPlan(eff, strictList);
    if (!plan) { box.classList.add("hidden"); return; }
    box.classList.remove("hidden");
    const fmt = obj => Object.entries(obj).map(([k, v]) => v > 1 ? `${instName(k)} ×${v}` : instName(k)).join(" + ");
    const renderGrp = (label, obj, hits) => `
      <div class="split-group">
        <div class="split-group-head">
          <div>
            <div class="split-group-title">${label}</div>
            <div class="split-members">${esc(fmt(obj))}</div>
          </div>
          <button type="button" class="btn btn-sm btn-sage" data-apply-split='${esc(JSON.stringify(obj))}'>套用此組</button>
        </div>
        <div class="split-works">
          ${hits.map(h => `<div class="split-work-item"><span>${esc(h.work.title)}</span><span>${h.match.score}%・${h.work.dur}分</span></div>`).join("")}
        </div>
      </div>`;
    box.innerHTML = `
      <div class="split-head">
        <h3>拆組輪演建議（讓今晚每個人都上得了台）</h3>
        <span style="font-size:11.5px;color:var(--text-muted)">未找到全員完美同台曲目時自動試算最佳二分法</span>
      </div>
      <div class="split-grid">
        ${renderGrp("A 組", plan.objA, plan.hitsA)}
        ${renderGrp("B 組", plan.objB, plan.hitsB)}
      </div>`;
  }

  function renderCard({ work, match, soft }) {
    const inSet = setlistIds.includes(work.id);
    const era = ERA_META[work.era] || ERA_META.Modern;
    const cty = COUNTRY_META[work.country], gnr = GENRE_META[work.genre];
    const lic = LIC_META[work.lic] || LIC_META.pd;

    const partsHtml = match.assignments.map(a => {
      if (a.k === "ok" || a.k === "browse") {
        return `<span class="part-pill ${a.k === "ok" ? "ok" : ""}">${INST_ICONS[a.w] || ""}${esc(instName(a.w))}</span>`;
      }
      if (a.k === "alt" || a.k === "sub") {
        return `<span class="part-pill ${a.k}"><span class="strike">${esc(instName(a.w))}</span>→<strong>${esc(instName(a.u))}</strong></span>`;
      }
      return `<span class="part-pill miss">${a.optOk ? "可缺 " : "缺 "}${esc(instName(a.w))}</span>`;
    }).concat((match.matchedOptional || []).map(i => `<span class="part-pill opt-ok">+選配 ${esc(instName(i))}</span>`)).join("");

    let badge = "";
    if (soft) badge = `<span class="match-badge match-soft">近似 ${soft.hits.length}/${soft.total}</span>`;
    else if (match.tier === "exact") badge = `<span class="match-badge match-exact">100% 原編</span>`;
    else if (match.tier === "alt") badge = `<span class="match-badge match-alt">${match.score}% 官方替代</span>`;
    else if (match.tier !== "browse") badge = `<span class="match-badge match-flex">${match.score}% ${match.missing.length ? `缺 ${match.missing.length}` : "可頂替"}</span>`;

    const callouts = [];
    if (soft) {
      callouts.push(`<div class="parts-row">${soft.hits.map(h => `<span class="s-chip inc" style="font-size:11px;padding:1px 7px">✓ ${esc(h)}</span>`).join("")}${soft.misses.map(m => `<span class="s-chip" style="font-size:11px;padding:1px 7px;text-decoration:line-through;opacity:.6">✗ ${esc(m)}</span>`).join("")}</div>`);
    }
    match.swaps.slice(0, 3).forEach(s => {
      callouts.push(`<div class="callout-line ${s.off ? "info" : "warn"}">↳ ${s.off ? "[官方替代]" : "[頂替]"} ${esc(instName(s.from))} → ${esc(instName(s.to))}：${esc(s.note)}</div>`);
    });
    match.rescue.slice(0, 2).forEach(r => {
      const txt = r.picks.map(p => `${instName(p.to)}${p.off ? "(官方)" : ""}`).join(" / ");
      callouts.push(`<div class="callout-line info">救火補位：缺${esc(instName(r.inst))} → 可找 <strong>${esc(txt)}</strong> 頂替</div>`);
    });
    match.warnings.forEach(w => {
      callouts.push(`<div class="callout-line ${w.lv}">• ${esc(w.tx)}</div>`);
    });

    const primaryScoreLink = work.lic === "licensed"
      ? `<a href="${esc(getPublisherSearchLink(work))}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-info">查出版社/租譜 ↗</a>`
      : `<a href="${esc(getImslpWorkLink(work))}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">IMSLP 經典版 ↗</a>`;

    const xmlBtn = work.xml
      ? `<a href="${esc(getFreeScoreLink(work))}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-sage">免費 XML/MIDI ↗</a>`
      : "";

    return `<article class="work-card">
      <div class="era-rule" style="background:${era.color}"></div>
      <div class="card-head">
        <div style="min-width:0">
          <h3 class="card-title">${esc(work.title)}</h3>
          <p class="card-meta">${cty ? cty.flag + " " : ""}${esc(work.composer)}・<span class="tabular">${work.year || ""}</span>・${era.label}</p>
        </div>
        ${badge}
      </div>
      <div class="parts-row">${partsHtml}</div>
      <div class="facts-row">
        <button type="button" data-play-key="${work.keyId}" class="tag tag-key" title="離線試聽和弦">♪ ${esc(keyLabel(work.keyId))}</button>
        <span class="tag ${lic.cls}">${lic.label}</span>
        ${work.xml ? `<span class="tag tag-xml">XML/MIDI</span>` : ""}
        <span class="tag">${DIFF_META[work.diff] || "中階愛樂"}</span>
        ${gnr ? `<span class="tag">${gnr.name}</span>` : ""}
        <span class="meta-dur">約 ${work.dur || "?"} 分・${work.mvts || 1} 樂章</span>
      </div>
      ${callouts.length ? `<div class="callouts">${callouts.join("")}</div>` : ""}
      ${work.note ? `<p class="card-note">${esc(work.note)}</p>` : ""}
      <div class="card-foot">
        <button type="button" data-toggle-set="${esc(work.id)}" class="btn btn-sm ${inSet ? "btn-primary" : ""}">${inSet ? "✓ 已在排練單" : "+ 加入排練單"}</button>
        <div class="card-links">${xmlBtn}${primaryScoreLink}</div>
      </div>
    </article>`;
  }

  function resetVisibleCount() { state.visibleCount = 12; }

  function renderSiriusDesk(eff) {
    const d = tr();
    const sumEl = $("sirius-inst-summary");
    if (sumEl) {
      const selStr = formatParts(eff ? eff.selected : state.selected);
      sumEl.textContent = selStr
        ? `${d.siriusInstPrefix || "目前編制："}${selStr}`
        : (d.siriusInstEmpty || "目前編制：未指定樂器");
    }
    const grid = $("sirius-tiers-grid");
    if (grid && Array.isArray(d.siriusTiers)) {
      grid.innerHTML = d.siriusTiers.map((t) => {
        const on = state.siriusTier === t.id;
        return `<button type="button" role="radio" aria-checked="${on}" data-sirius-tier="${esc(t.id)}" class="sirius-tier-card ${on ? "is-selected" : ""}">
          <div class="sirius-tier-top">
            <span class="sirius-tier-name">${esc(t.name)}</span>
            <span class="sirius-tier-price">${esc(t.price)}</span>
          </div>
          <div class="sirius-tier-eta">${esc(t.eta)}</div>
          <div class="sirius-tier-desc">${esc(t.desc)}</div>
        </button>`;
      }).join("");
    }
  }

  function renderMain() {
    const { parsed, eff, list, isSoft } = runSearch();
    latestParsed = parsed;
    renderSummaryAndBridge(parsed, eff);
    const dock = $("stage-summary-dock");
    if (dock && !dock.classList.contains("hidden")) {
      const jLabel = (tr().jumpResults || "↓ 查看 {n} 首結果").replace("{n}", String(list.length));
      dock.insertAdjacentHTML("beforeend", `<button type="button" id="btn-jump-results" class="chip is-sage">${esc(jLabel)}</button>`);
    }
    renderVisualPanels(eff);
    renderSplitPanel(eff, isSoft ? [] : list);
    renderSiriusDesk(eff);

    const total = getAllWorks().length;
    const d = tr();
    const jumpSiriusLabel = d.siriusJumpBtn || "✦ 向天狼星許願編曲";
    $("status-pill").textContent = isSoft ? `近似推薦 ${list.length} 首` : `${list.length} / ${total} 首`;
    const banner = $("fallback-banner");
    banner.classList.toggle("hidden", !isSoft);
    if (isSoft) banner.innerHTML = `<strong>本地 ${total} 首精選中沒有完全吻合這組條件的作品</strong> — 已先列出最接近的候選；要查全站 26 萬+ 作品請點上方「<strong>直看經典曲目表 ↗</strong>」，或 <button type="button" id="btn-jump-sirius" class="btn btn-sm btn-tinycert" style="margin-left:6px">${esc(jumpSiriusLabel)}</button>`;

    const shown = list.slice(0, state.visibleCount);
    $("results-area").innerHTML = shown.length
      ? shown.map(renderCard).join("")
      : `<div class="empty-state"><h3>本地精選庫暫時沒有符合的曲目</h3><p>建議調高「容許缺員」、改把缺席樂器設為「≈ 可缺」，或直接點上方 IMSLP 經典版直通車。</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn btn-sage" id="btn-empty-relax">一鍵放寬為最多缺 2 聲部</button><button type="button" class="btn btn-tinycert" id="btn-jump-sirius">${esc(jumpSiriusLabel)}</button></div></div>`;

    const moreBar = $("results-more-bar");
    if (moreBar) {
      const rem = list.length - shown.length;
      if (rem > 0) {
        const d = tr();
        const metaTxt = (d.showingCount || "目前顯示 {shown} / {total} 首").replace("{shown}", String(shown.length)).replace("{total}", String(list.length));
        const moreTxt = (d.loadMore || "顯示更多曲目（尚餘 {n} 首）").replace("{n}", String(rem));
        const allTxt = (d.showAll || "顯示全部（共 {n} 首）").replace("{n}", String(list.length));
        moreBar.innerHTML = `<span class="results-more-meta">${esc(metaTxt)}</span><button type="button" id="btn-load-more" class="btn btn-primary btn-sm">${esc(moreTxt)}</button><button type="button" id="btn-show-all" class="btn btn-sm">${esc(allTxt)}</button>`;
        moreBar.classList.remove("hidden");
      } else {
        moreBar.innerHTML = "";
        moreBar.classList.add("hidden");
      }
    }
  }

  /* ========== 10. 排練單 & 自訂曲庫 ========== */
  function renderSetlist() {
    const works = setlistIds.map(getWorkById).filter(Boolean);
    if (works.length !== setlistIds.length) { setlistIds = works.map(w => w.id); saveSetlist(); }
    $("setlist-badge").textContent = String(works.length);
    if (!works.length) {
      $("setlist-body").innerHTML = `<div class="d-card" style="text-align:center"><p style="color:var(--text-muted)">排練單是空的。點任一曲目卡「+ 加入排練單」，系統會自動統計總時長、最高人力與公版／租譜清單。</p></div>`;
      return;
    }
    const totalMin = works.reduce((s, w) => s + (Number(w.dur) || 0), 0);
    const maxNeed = {};
    let pdCnt = 0, regCnt = 0, licCnt = 0;
    works.forEach(w => {
      Object.entries(w.parts || {}).forEach(([k, v]) => { maxNeed[k] = Math.max(maxNeed[k] || 0, v); });
      if (w.lic === "licensed") licCnt++; else if (w.lic === "regional") regCnt++; else pdCnt++;
    });
    const minP = Object.values(maxNeed).reduce((a, b) => a + b, 0);

    $("setlist-body").innerHTML = `
      <div class="stat-pair">
        <div class="stat-box"><div class="k">曲數 / 預估總長</div><div class="v">${works.length} 首・約 ${totalMin} 分</div></div>
        <div class="stat-box"><div class="k">整場最少人力</div><div class="v">${minP} 人</div></div>
      </div>
      <div class="d-card">
        <h3>整場版權與最高編制</h3>
        <p>版權統計：<strong>${pdCnt} 首全球公版</strong>${regCnt ? `・<strong>${regCnt} 首區域公版</strong>` : ""}${licCnt ? `・<strong style="color:var(--info)">${licCnt} 首授權需購租譜</strong>` : ""}</p>
        <p>最高需求：${esc(Object.entries(maxNeed).map(([k, v]) => `${instName(k)} ×${v}`).join("・"))}</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">${works.map((w, i) => `
        <div class="setlist-item">
          <div class="info">
            <div class="t">${i + 1}. ${esc(w.title)}</div>
            <div class="m">${esc(w.composer)}・${esc(keyLabel(w.keyId))}・${w.dur}分・${(LIC_META[w.lic] || LIC_META.pd).short}</div>
          </div>
          <div class="ops">
            <button type="button" class="btn btn-sm btn-icon" data-move-set="${i}" data-dir="-1" ${i === 0 ? "disabled" : ""} aria-label="上移">↑</button>
            <button type="button" class="btn btn-sm btn-icon" data-move-set="${i}" data-dir="1" ${i === works.length - 1 ? "disabled" : ""} aria-label="下移">↓</button>
            <button type="button" class="btn btn-sm btn-danger" data-del-set="${esc(w.id)}">刪</button>
          </div>
        </div>`).join("")}</div>`;
  }

  function renderCustomList() {
    $("custom-count-label").textContent = `${customWorks.length} 首`;
    $("custom-works-list").innerHTML = customWorks.length
      ? customWorks.map(w => `<div class="setlist-item"><div class="info"><div class="t">${esc(w.title)}</div><div class="m">${esc(w.composer)}・${esc(keyLabel(w.keyId))}・${(LIC_META[w.lic] || LIC_META.pd).short}</div></div><button type="button" class="btn btn-sm btn-danger" data-del-custom="${esc(w.id)}">刪</button></div>`).join("")
      : `<p style="font-size:12px;color:var(--text-muted)">尚未新增自訂曲目。</p>`;
  }

  /* ========== 11. URL Hash 與主題／面板同步 ========== */
  const VALID_KG = new Set(["all", "minor", "major", "dark", "whistle"]);
  const VALID_LIC = new Set(["all", "pd", "free", "xml", "licensed"]);
  const VALID_DIFF = new Set(["all", "1", "2", "3"]);

  function serializeHash() {
    const p = new URLSearchParams();
    if (state.smartQuery.trim()) p.set("sq", state.smartQuery.trim());
    const sel = Object.entries(state.selected).filter(([, c]) => c > 0).map(([k, v]) => `${k}:${v}`);
    if (sel.length) p.set("inst", sel.join(","));
    if (state.optionalOk.size) p.set("opt", [...state.optionalOk].join(","));
    if (state.excluded.size) p.set("ex", [...state.excluded].join(","));
    if (state.era !== "all") p.set("era", state.era);
    if (state.country !== "all") p.set("ctry", state.country);
    if (state.genre !== "all") p.set("gnr", state.genre);
    if (state.keyId !== "all") p.set("key", state.keyId);
    if (state.keyGroup !== "all") p.set("kg", state.keyGroup);
    if (state.sizeFilter !== "all") p.set("sz", state.sizeFilter);
    if (state.durMax > 0) p.set("dur", String(state.durMax));
    if (state.licFilter !== "all") p.set("lic", state.licFilter);
    if (state.diffFilter !== "all") p.set("df", state.diffFilter);
    if (state.imslpCats.length) p.set("ic", state.imslpCats.join(","));
    if (state.imslpExCats.length) p.set("ix", state.imslpExCats.join(","));
    if (state.pdMode !== "none") p.set("pd", state.pdMode);
    if (state.imslpNationCat) p.set("in", state.imslpNationCat);
    const qs = p.toString();
    try { history.replaceState(null, "", qs ? `#${qs}` : location.pathname + location.search); } catch (e) {}
    return qs ? `${location.href.split("#")[0]}#${qs}` : location.href.split("#")[0];
  }

  function loadHash() {
    const raw = location.hash.replace(/^#/, "");
    if (!raw) return;
    const p = new URLSearchParams(raw);
    if (p.get("sq")) state.smartQuery = p.get("sq");
    if (p.get("inst")) p.get("inst").split(",").forEach(s => { const [k, v] = s.split(":"); if (INST_META[k]) state.selected[k] = Math.max(1, Math.min(8, parseInt(v, 10) || 1)); });
    if (p.get("opt")) p.get("opt").split(",").forEach(k => { if (INST_META[k]) { state.optionalOk.add(k); delete state.selected[k]; } });
    if (p.get("ex")) p.get("ex").split(",").forEach(k => { if (INST_META[k]) { state.excluded.add(k); delete state.selected[k]; state.optionalOk.delete(k); } });
    if (ERA_META[p.get("era")]) state.era = p.get("era");
    if (COUNTRY_META[p.get("ctry")]) state.country = p.get("ctry");
    if (GENRE_META[p.get("gnr")]) state.genre = p.get("gnr");
    if (KEY_CATALOG[p.get("key")]) state.keyId = p.get("key");
    if (VALID_KG.has(p.get("kg"))) state.keyGroup = p.get("kg");
    if (["1","2","3","4","5+"].includes(p.get("sz"))) state.sizeFilter = p.get("sz");
    const d = parseInt(p.get("dur"), 10); if (Number.isFinite(d) && d > 0 && d <= 180) state.durMax = d;
    if (VALID_LIC.has(p.get("lic"))) state.licFilter = p.get("lic");
    if (VALID_DIFF.has(p.get("df"))) state.diffFilter = p.get("df");
    if (p.get("ic")) state.imslpCats = p.get("ic").split(",").filter(c => IMSLP_LABEL_MAP[c]);
    if (p.get("ix")) state.imslpExCats = p.get("ix").split(",").filter(c => IMSLP_LABEL_MAP[c]);
    if (PD_PRESETS[p.get("pd")]) state.pdMode = p.get("pd");
    if (p.get("in") && IMSLP_LABEL_MAP[p.get("in")]) state.imslpNationCat = p.get("in");
  }

  function syncChrome() {
    const d = tr();
    document.documentElement.setAttribute("data-theme", state.theme);
    $("btn-theme").textContent = state.theme === "dark" ? "☀" : "☾";
    $("btn-theme").title = state.theme === "dark" ? d.themeToLight : d.themeToDark;
    $("btn-theme").setAttribute("aria-label", $("btn-theme").title);

    document.querySelectorAll(".fam-btn").forEach(b => {
      b.className = `chip fam-btn ${b.dataset.family === state.instFamily ? "is-active" : ""}`;
    });
    $("tap-inc").className = state.tapMode === "include" ? "active-inc" : "";
    $("tap-opt").className = state.tapMode === "optional" ? "active-opt" : "";
    $("tap-exc").className = state.tapMode === "exclude" ? "active-exc" : "";

    document.querySelectorAll(".studio-tab").forEach(b => {
      const on = b.dataset.studioTab === state.studioTab;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    ["wheel", "sub", "era", "origin", "imslp_all"].forEach(t => $(`pane-${t}`).classList.toggle("hidden", state.studioTab !== t));
    $("studio-body").classList.toggle("hidden", !state.studioOpen);
    $("studio-toggle-label").textContent = state.studioOpen ? d.studioClose : d.studioOpen;

    if ($("bridge-extra")) $("bridge-extra").classList.toggle("hidden", !state.bridgeOpen);
    if ($("btn-toggle-bridge")) {
      $("btn-toggle-bridge").textContent = state.bridgeOpen ? d.bridgeMoreClose : d.bridgeMoreOpen;
      $("btn-toggle-bridge").setAttribute("aria-expanded", String(state.bridgeOpen));
    }

    document.querySelectorAll(".kg-card").forEach(b => {
      b.classList.toggle("is-active", state.keyGroup === b.dataset.kg && state.keyId === "all");
    });
    if ($("pitch-442")) $("pitch-442").className = state.pitchRef === 442 ? "active-accent" : "";
    $("pitch-440").className = state.pitchRef === 440 ? "active-accent" : "";
    $("pitch-415").className = state.pitchRef === 415 ? "active-accent" : "";

    if ($("timbre-glass")) $("timbre-glass").className = repAudio.mode === "glass" ? "active-accent" : "";
    if ($("timbre-vsco")) {
      $("timbre-vsco").className = repAudio.mode === "vsco" ? "active-vsco" : (repAudio.vscoState === "loading" ? "is-loading" : "");
      $("timbre-vsco").textContent = repAudio.vscoState === "loading" ? d.timbreLoading : d.timbreVsco;
    }

    document.querySelectorAll(".cat-tree-btn").forEach(b => b.className = `chip cat-tree-btn ${b.dataset.catTree === state.catTree ? "is-info" : ""}`);
    $("cat-mode-inc").className = state.catTapMode === "inc" ? "active-info" : "";
    $("cat-mode-exc").className = state.catTapMode === "exc" ? "active-exc" : "";
    $("imslp-cat-filter").value = state.catFilter;

    document.querySelectorAll("[data-drawer-tab]").forEach(b => {
      b.className = `chip ${b.dataset.drawerTab === state.drawerTab ? "is-active" : ""}`;
    });
    ["rules", "custom", "guide"].forEach(t => $(`dtab-${t}`).classList.toggle("hidden", state.drawerTab !== t));

    $("quick-dur").value = String(state.durMax);
    $("quick-lic").value = state.licFilter;
    $("quick-diff").value = state.diffFilter;
    $("quick-missing").value = state.matchMode === "exact" ? "exact" : String(state.maxMissing);

    $("smart-query-input").value = state.smartQuery;
    $("btn-clear-query").classList.toggle("hidden", !state.smartQuery.trim());
    $("f-match-mode").value = state.matchMode;
    $("f-missing").value = String(state.maxMissing);
    $("f-missing").disabled = state.matchMode === "exact";
    $("f-no-transpose").checked = state.noTranspose;
    $("f-official-alt").checked = state.officialAltOnly;
    $("f-soft-fallback").checked = state.softFallback;
    $("f-sort").value = state.sort;
  }

  function syncAll() { resetVisibleCount(); syncChrome(); renderMain(); renderSetlist(); serializeHash(); }

  function openDrawer(id) {
    closeDrawers(false);
    lastFocusedEl = document.activeElement;
    $("overlay").classList.remove("hidden");
    const el = $(id);
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    const firstBtn = el.querySelector("button, input, select");
    if (firstBtn) setTimeout(() => firstBtn.focus(), 60);
  }

  function closeDrawers(restoreFocus = true) {
    $("overlay").classList.add("hidden");
    ["setlist-drawer", "settings-drawer"].forEach(id => {
      const el = $(id);
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
    });
    document.body.classList.remove("drawer-open");
    if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === "function") lastFocusedEl.focus();
  }

  /* ========== 12. 表單初始化與事件綁定 ========== */
  function initFormOptions() {
    $("cw-key").innerHTML = Object.entries(KEY_CATALOG).map(([id, k]) => `<option value="${id}">${k.label}</option>`).join("");
    $("cw-key").value = "D";
    $("cw-country").innerHTML = `<option value="">國籍（選填）</option>` + Object.entries(COUNTRY_META).map(([id, m]) => `<option value="${id}">${m.flag} ${m.name}</option>`).join("");
    $("cw-genre").innerHTML = Object.entries(GENRE_META).map(([id, m]) => `<option value="${id}">${m.icon} ${m.name}</option>`).join("");
    $("form-part-picker").innerHTML = Object.entries(INST_META).map(([id, m]) =>
      `<label class="form-part-item"><span>${m.name}</span><input type="number" min="0" max="8" value="0" data-form-inst="${id}" /></label>`
    ).join("");
  }

  function bindEvents() {
    $("btn-theme").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveTheme(); syncChrome();
    });

    // Quick Scenario Pills
    $("scenario-row").innerHTML = SCENARIOS.map((sc, i) =>
      `<button type="button" class="scenario-pill" data-scenario="${i}">${esc(sc.label)}</button>`
    ).join("");
    $("scenario-row").addEventListener("click", e => {
      const b = e.target.closest("[data-scenario]");
      if (!b) return;
      const sc = SCENARIOS[parseInt(b.dataset.scenario, 10)];
      state.smartQuery = "";
      state.selected = { ...sc.sel };
      state.optionalOk = new Set(sc.opt || []);
      state.excluded = new Set(sc.exc || []);
      state.durMax = sc.dur || 0;
      state.licFilter = sc.lic || "all";
      state.diffFilter = "all";
      state.era = state.country = state.genre = state.keyId = state.keyGroup = state.sizeFilter = "all";
      state.pdMode = "none"; state.imslpCats = []; state.imslpExCats = []; state.imslpNationCat = "";
      syncAll(); showToast(`已套用：${sc.label}`);
    });

    // Smart query
    let deb = null;
    $("smart-query-input").addEventListener("input", e => {
      state.smartQuery = e.target.value;
      $("btn-clear-query").classList.toggle("hidden", !state.smartQuery.trim());
      clearTimeout(deb);
      deb = setTimeout(() => { resetVisibleCount(); renderMain(); serializeHash(); }, 80);
    });
    $("btn-clear-query").addEventListener("click", () => { state.smartQuery = ""; syncAll(); $("smart-query-input").focus(); });

    // Quick constraints
    $("quick-dur").addEventListener("change", e => { state.durMax = parseInt(e.target.value, 10) || 0; syncAll(); });
    $("quick-lic").addEventListener("change", e => { state.licFilter = e.target.value; if (state.licFilter === "pd") state.pdMode = "global"; else if (state.pdMode === "global" && state.licFilter === "all") state.pdMode = "none"; syncAll(); });
    $("quick-diff").addEventListener("change", e => { state.diffFilter = e.target.value; syncAll(); });
    $("quick-missing").addEventListener("change", e => {
      if (e.target.value === "exact") state.matchMode = "exact";
      else { state.matchMode = "flex"; state.maxMissing = parseInt(e.target.value, 10) || 0; }
      syncAll();
    });

    // Checklist controls
    document.querySelectorAll(".fam-btn").forEach(b => b.addEventListener("click", () => { state.instFamily = b.dataset.family; syncChrome(); renderMain(); }));
    $("tap-inc").addEventListener("click", () => { state.tapMode = "include"; syncChrome(); });
    $("tap-opt").addEventListener("click", () => { state.tapMode = "optional"; syncChrome(); });
    $("tap-exc").addEventListener("click", () => { state.tapMode = "exclude"; syncChrome(); });

    $("instrument-tile-grid").addEventListener("click", e => {
      const dec = e.target.closest("[data-dec-inst]");
      if (dec) { e.stopPropagation(); const id = dec.dataset.decInst; if (--state.selected[id] <= 0) delete state.selected[id]; syncAll(); return; }
      const tile = e.target.closest("[data-inst-tile]");
      if (!tile) return;
      const id = tile.dataset.instTile;
      if (state.tapMode === "exclude") {
        if (state.excluded.has(id)) state.excluded.delete(id);
        else { state.excluded.add(id); state.optionalOk.delete(id); delete state.selected[id]; }
      } else if (state.tapMode === "optional") {
        if (state.optionalOk.has(id)) state.optionalOk.delete(id);
        else { state.optionalOk.add(id); state.excluded.delete(id); delete state.selected[id]; }
      } else {
        state.excluded.delete(id); state.optionalOk.delete(id);
        state.selected[id] = (state.selected[id] || 0) + 1;
        if (state.selected[id] > 6) delete state.selected[id];
      }
      syncAll();
    });

    // Split panel apply
    $("split-plan-panel").addEventListener("click", e => {
      const b = e.target.closest("[data-apply-split]");
      if (!b) return;
      try {
        state.selected = JSON.parse(b.dataset.applySplit);
        syncAll(); showToast("已套用拆組名單！");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {}
    });

    // Secondary Studio tabs
    document.querySelectorAll(".studio-tab").forEach(b => b.addEventListener("click", () => {
      const tab = b.dataset.studioTab;
      if (state.studioOpen && state.studioTab === tab) state.studioOpen = false;
      else { state.studioTab = tab; state.studioOpen = true; }
      syncChrome();
    }));
    $("btn-toggle-studio").addEventListener("click", () => { state.studioOpen = !state.studioOpen; syncChrome(); });
    if ($("btn-toggle-bridge")) $("btn-toggle-bridge").addEventListener("click", () => { state.bridgeOpen = !state.bridgeOpen; syncChrome(); });

    const wheelClick = t => {
      const w = t.closest("[data-wheel-key]");
      if (w) { const k = w.dataset.wheelKey; state.keyId = state.keyId === k ? "all" : k; state.keyGroup = "all"; syncAll(); if (state.keyId !== "all") playKeyPreview(state.keyId); }
      else if (t.closest("#cof-center") && state.keyId !== "all") playKeyPreview(state.keyId);
    };
    $("circle-of-fifths-svg").addEventListener("click", e => wheelClick(e.target));
    $("circle-of-fifths-svg").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); wheelClick(e.target); } });

    document.querySelectorAll(".kg-card").forEach(b => b.addEventListener("click", () => { state.keyGroup = state.keyGroup === b.dataset.kg ? "all" : b.dataset.kg; state.keyId = "all"; syncAll(); }));
    $("btn-clear-key").addEventListener("click", () => { state.keyId = state.keyGroup = "all"; syncAll(); });
    if ($("pitch-442")) $("pitch-442").addEventListener("click", () => { state.pitchRef = 442; syncChrome(); showToast("A=442Hz"); });
    $("pitch-440").addEventListener("click", () => { state.pitchRef = 440; syncChrome(); showToast("A=440Hz"); });
    $("pitch-415").addEventListener("click", () => { state.pitchRef = 415; syncChrome(); showToast("Baroque A=415Hz"); });

    if ($("timbre-glass")) {
      $("timbre-glass").addEventListener("click", async () => {
        await repAudio.setMode("glass", () => syncChrome());
        syncChrome();
        repAudio.playChord([62, 69, 74], state.pitchRef);
        showToast(tr().timbreGlass);
      });
    }
    if ($("timbre-vsco")) {
      $("timbre-vsco").addEventListener("click", async () => {
        const mode = await repAudio.setMode("vsco", () => syncChrome());
        syncChrome();
        if (mode === "vsco") {
          repAudio.playChord([62, 69, 74], state.pitchRef);
          showToast(tr().timbreVsco);
        } else {
          showToast("VSCO 2 CE fallback -> Glass");
        }
      });
    }

    $("sub-inst-chips").addEventListener("click", e => {
      const b = e.target.closest("[data-sub-focus]");
      if (b) { state.subFocus = b.dataset.subFocus; renderSubMatrix(); }
    });

    $("era-card-grid").addEventListener("click", e => { const b = e.target.closest("[data-era-card]"); if (b) { state.era = b.dataset.eraCard; syncAll(); } });
    $("size-card-grid").addEventListener("click", e => { const b = e.target.closest("[data-size-card]"); if (b) { state.sizeFilter = b.dataset.sizeCard; syncAll(); } });
    $("country-card-grid").addEventListener("click", e => {
      const b = e.target.closest("[data-country-card]"); if (!b) return;
      const id = b.dataset.countryCard;
      state.country = (state.country === id && id !== "all") ? "all" : id;
      state.imslpNationCat = ""; // 雙向同步，避免與 Tab 5 衝突
      syncAll();
    });
    $("genre-card-grid").addEventListener("click", e => { const b = e.target.closest("[data-genre-card]"); if (b) { const id = b.dataset.genreCard; state.genre = (state.genre === id && id !== "all") ? "all" : id; syncAll(); } });

    $("imslp-tree-tabs").addEventListener("click", e => {
      const b = e.target.closest("[data-cat-tree]"); if (!b) return;
      state.catTree = b.dataset.catTree; state.catFilter = ""; syncChrome(); renderMain();
    });
    $("cat-mode-inc").addEventListener("click", () => { state.catTapMode = "inc"; syncChrome(); });
    $("cat-mode-exc").addEventListener("click", () => { state.catTapMode = "exc"; syncChrome(); });
    $("imslp-cat-filter").addEventListener("input", e => { state.catFilter = e.target.value; renderMain(); });
    $("imslp-all-grid").addEventListener("click", e => {
      const b = e.target.closest("[data-imslp-cat]"); if (!b) return;
      const cat = b.dataset.imslpCat, kind = b.dataset.imslpKind;
      if (kind === "person") {
        state.imslpNationCat = state.imslpNationCat === cat ? "" : cat;
        state.country = "all"; // 雙向同步，避免 Tab 4 與 Tab 5 顯示不一致
        syncAll(); return;
      }
      if (state.catTapMode === "exc") {
        state.imslpCats = state.imslpCats.filter(x => x !== cat);
        state.imslpExCats = state.imslpExCats.includes(cat) ? state.imslpExCats.filter(x => x !== cat) : [...state.imslpExCats, cat];
      } else {
        state.imslpExCats = state.imslpExCats.filter(x => x !== cat);
        state.imslpCats = state.imslpCats.includes(cat) ? state.imslpCats.filter(x => x !== cat) : [...state.imslpCats, cat];
      }
      syncAll();
    });

    $("btn-copy-imslp").addEventListener("click", () => copyText($("imslp-syntax-bar").textContent, "已複製 IMSLP 經典版交集網址"));
    $("imslp-pd-select").addEventListener("change", e => { state.pdMode = PD_PRESETS[e.target.value] ? e.target.value : "none"; syncAll(); });
    document.querySelectorAll(".quick-icat-btn").forEach(b => b.addEventListener("click", () => {
      const cat = b.dataset.quickIcat;
      state.imslpExCats = state.imslpExCats.filter(x => x !== cat);
      state.imslpCats = state.imslpCats.includes(cat) ? state.imslpCats.filter(x => x !== cat) : [...state.imslpCats, cat];
      syncAll();
    }));

    // Summary Dock
    $("stage-summary-dock").addEventListener("click", e => {
      if (e.target.closest("#btn-jump-results")) {
        const sec = $("results-section");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (e.target.closest("[data-lock-parsed]") && latestParsed) {
        Object.entries(latestParsed.instruments).forEach(([k, v]) => { state.selected[k] = Math.max(state.selected[k] || 0, v); });
        latestParsed.optionalOk.forEach(k => { state.optionalOk.add(k); state.excluded.delete(k); delete state.selected[k]; });
        latestParsed.excluded.forEach(k => { state.excluded.add(k); state.optionalOk.delete(k); delete state.selected[k]; });
        if (latestParsed.era) state.era = latestParsed.era;
        if (latestParsed.country) { state.country = latestParsed.country; state.imslpNationCat = ""; }
        if (latestParsed.genre) state.genre = latestParsed.genre;
        if (latestParsed.keyId) { state.keyId = latestParsed.keyId; state.keyGroup = "all"; }
        else if (latestParsed.keyGroup) state.keyGroup = latestParsed.keyGroup;
        if (latestParsed.sizeFilter) state.sizeFilter = latestParsed.sizeFilter;
        if (latestParsed.durMax > 0) state.durMax = latestParsed.durMax;
        if (latestParsed.licFilter) state.licFilter = latestParsed.licFilter;
        if (latestParsed.diffFilter) state.diffFilter = latestParsed.diffFilter;
        if (latestParsed.noTranspose) state.noTranspose = true;
        if (latestParsed.pdMode) state.pdMode = latestParsed.pdMode;
        latestParsed.imslpCats.forEach(c => { if (!state.imslpCats.includes(c)) state.imslpCats.push(c); });
        latestParsed.imslpExCats.forEach(c => { state.imslpCats = state.imslpCats.filter(x => x !== c); if (!state.imslpExCats.includes(c)) state.imslpExCats.push(c); });
        state.smartQuery = latestParsed.keywords.join(" ");
        syncAll(); showToast("已鎖定至勾選器"); return;
      }
      const st = e.target.closest("[data-step]");
      if (st) { const id = st.dataset.inst, n = (state.selected[id] || 0) + parseInt(st.dataset.step, 10); if (n <= 0) delete state.selected[id]; else state.selected[id] = Math.min(8, n); syncAll(); return; }
      const uo = e.target.closest("[data-unopt]"); if (uo) { state.optionalOk.delete(uo.dataset.unopt); syncAll(); return; }
      const ux = e.target.closest("[data-unex]"); if (ux) { state.excluded.delete(ux.dataset.unex); syncAll(); return; }
      const ri = e.target.closest("[data-rm-icat]"); if (ri) { state.imslpCats = state.imslpCats.filter(x => x !== ri.dataset.rmIcat); syncAll(); return; }
      const rx = e.target.closest("[data-rm-ixcat]"); if (rx) { state.imslpExCats = state.imslpExCats.filter(x => x !== rx.dataset.rmIxcat); syncAll(); return; }
      const cf = e.target.closest("[data-clear-field]"); if (cf) { const f = cf.dataset.clearField; state[f] = f === "durMax" ? 0 : f === "imslpNationCat" ? "" : f === "pdMode" ? "none" : "all"; syncAll(); return; }
      const rm = e.target.closest("[data-remove-token]");
      if (rm && latestParsed) {
        const tk = latestParsed.tokens[parseInt(rm.dataset.removeToken, 10)];
        if (tk && tk.raw) {
          const pat = /^[a-z0-9\s]+$/i.test(tk.raw) ? `(?<![a-zA-Z])${escRe(tk.raw)}(?![a-zA-Z])` : escRe(tk.raw);
          state.smartQuery = state.smartQuery.replace(new RegExp(pat, "i"), "").replace(/\s*[,，;；、]\s*[,，;；、]+/g, ", ").replace(/^[\s,，;；、]+|[\s,，;；、]+$/g, "").replace(/\s{2,}/g, " ");
          syncAll();
        }
      }
    });

    // Results actions
    $("results-area").addEventListener("click", e => {
      if (e.target.closest("#btn-empty-relax")) { state.matchMode = "flex"; state.maxMissing = 2; syncAll(); return; }
      if (e.target.closest("#btn-jump-sirius")) {
        const sp = $("sirius-wish-panel");
        if (sp) sp.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const pb = e.target.closest("[data-play-key]"); if (pb) { playKeyPreview(pb.dataset.playKey); return; }
      const sb = e.target.closest("[data-toggle-set]");
      if (sb) { const id = sb.dataset.toggleSet, i = setlistIds.indexOf(id); if (i === -1) { setlistIds.push(id); showToast("已加入排練單"); } else { setlistIds.splice(i, 1); showToast("已移出排練單"); } saveSetlist(); renderSetlist(); renderMain(); }
    });
    if ($("fallback-banner")) {
      $("fallback-banner").addEventListener("click", e => {
        if (e.target.closest("#btn-jump-sirius")) {
          const sp = $("sirius-wish-panel");
          if (sp) sp.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }
    if ($("sirius-tiers-grid")) {
      $("sirius-tiers-grid").addEventListener("click", e => {
        const b = e.target.closest("[data-sirius-tier]");
        if (!b) return;
        state.siriusTier = b.dataset.siriusTier;
        renderSiriusDesk();
      });
    }
    if ($("btn-copy-sirius-wish")) {
      $("btn-copy-sirius-wish").addEventListener("click", () => {
        const d = tr();
        const tier = (d.siriusTiers || []).find(t => t.id === state.siriusTier) || (d.siriusTiers && d.siriusTiers[0]);
        const selStr = formatParts(state.selected) || "(未指定 / TBD)";
        const note = ($("sirius-wish-input") && $("sirius-wish-input").value.trim()) || "(曲名／需求待補充)";
        const lines = [
          "【天狼學院 · 天狼星編曲許願 / Sirius Arrangement Request】",
          `編制 / Instrumentation: ${selStr}`,
          `方案 / Tier: ${tier ? `${tier.name} (${tier.price} · ${tier.eta})` : state.siriusTier}`,
          `需求備註 / Notes: ${note}`,
          "聯絡方式 / Contact: ＿＿",
        ];
        copyText(lines.join("\n"), d.siriusCopied || "已複製天狼星編曲許願草稿");
      });
    }
    if ($("results-more-bar")) {
      $("results-more-bar").addEventListener("click", e => {
        if (e.target.closest("#btn-load-more")) { state.visibleCount += 18; renderMain(); return; }
        if (e.target.closest("#btn-show-all")) { state.visibleCount = 9999; renderMain(); }
      });
    }

    $("f-sort").addEventListener("change", e => { state.sort = e.target.value; resetVisibleCount(); renderMain(); });
    $("btn-open-setlist").addEventListener("click", () => { renderSetlist(); openDrawer("setlist-drawer"); });
    $("btn-open-settings").addEventListener("click", () => { state.drawerTab = "rules"; syncChrome(); renderCustomList(); openDrawer("settings-drawer"); });
    $("btn-open-guide").addEventListener("click", () => { state.drawerTab = "guide"; syncChrome(); openDrawer("settings-drawer"); });
    $("btn-close-setlist").addEventListener("click", () => closeDrawers());
    $("btn-close-settings").addEventListener("click", () => closeDrawers());
    $("overlay").addEventListener("click", () => closeDrawers());
    document.querySelectorAll("[data-drawer-tab]").forEach(b => b.addEventListener("click", () => { state.drawerTab = b.dataset.drawerTab; syncChrome(); if (state.drawerTab === "custom") renderCustomList(); }));

    $("btn-reset").addEventListener("click", () => {
      Object.assign(state, { smartQuery:"", tapMode:"include", matchMode:"flex", maxMissing:1, sizeFilter:"all", licFilter:"all", diffFilter:"all", noTranspose:false, officialAltOnly:false, softFallback:true, selected:{}, era:"all", country:"all", genre:"all", durMax:0, keyId:"all", keyGroup:"all", sort:"score", pdMode:"none", imslpCats:[], imslpExCats:[], imslpNationCat:"", catFilter:"" });
      state.optionalOk.clear(); state.excluded.clear(); syncAll(); showToast("已重設所有條件");
    });

    // Rules
    $("f-match-mode").addEventListener("change", e => { state.matchMode = e.target.value; syncAll(); });
    $("f-missing").addEventListener("change", e => { state.maxMissing = parseInt(e.target.value, 10) || 0; syncAll(); });
    $("f-no-transpose").addEventListener("change", e => { state.noTranspose = e.target.checked; syncAll(); });
    $("f-official-alt").addEventListener("change", e => { state.officialAltOnly = e.target.checked; syncAll(); });
    $("f-soft-fallback").addEventListener("change", e => { state.softFallback = e.target.checked; syncAll(); });
    $("btn-share").addEventListener("click", () => copyText(serializeHash(), "已複製可分享的條件網址"));

    // Setlist
    $("setlist-body").addEventListener("click", e => {
      const mv = e.target.closest("[data-move-set]");
      if (mv) { const i = parseInt(mv.dataset.moveSet, 10), t = i + parseInt(mv.dataset.dir, 10); if (t >= 0 && t < setlistIds.length) { [setlistIds[i], setlistIds[t]] = [setlistIds[t], setlistIds[i]]; saveSetlist(); renderSetlist(); } return; }
      const dl = e.target.closest("[data-del-set]");
      if (dl) { setlistIds = setlistIds.filter(x => x !== dl.dataset.delSet); saveSetlist(); renderSetlist(); renderMain(); }
    });
    $("btn-copy-md").addEventListener("click", () => {
      const ws = setlistIds.map(getWorkById).filter(Boolean);
      if (!ws.length) { showToast("排練單是空的"); return; }
      const mins = ws.reduce((s, w) => s + (Number(w.dur) || 0), 0);
      copyText([`# 排練／演出曲單（${ws.length} 首・約 ${mins} 分）`, "", ...ws.map((w, i) => `${i + 1}. **${w.title}** — ${w.composer}（${keyLabel(w.keyId)}，${formatParts(w.parts)}，${(LIC_META[w.lic] || LIC_META.pd).label}${w.pub ? ` / ${w.pub}` : ""}）`)].join("\n"), "已複製 Markdown 曲單");
    });
    if ($("btn-copy-tinycert")) {
      $("btn-copy-tinycert").addEventListener("click", () => {
        const ws = setlistIds.map(getWorkById).filter(Boolean);
        if (!ws.length) { showToast("排練單是空的"); return; }
        const mins = ws.reduce((s, w) => s + (Number(w.dur) || 0), 0);
        const lines = [
          "迷獸室內樂團好！我想提出《迷你獸樂會》(TinyCert) 演出曲單構想：",
          `預估曲數：${ws.length} 首（總長約 ${mins} 分鐘）`,
          "",
          ...ws.map((w, i) => `${i + 1}. ${w.title} — ${w.composer}（${formatParts(w.parts)}，約 ${w.dur} 分鐘）`),
          "",
          "我的樂器／聯絡方式是＿＿。",
        ];
        copyText(lines.join("\n"), tr().tinycertCopied);
      });
    }
    const doPrint = () => {
      const ws = setlistIds.map(getWorkById).filter(Boolean);
      const list = ws.length ? ws : runSearch().list.map(r => r.work);
      const mins = list.reduce((s, w) => s + (Number(w.dur) || 0), 0);
      $("print-sheet").innerHTML = `<h1>天狼學院 · 排練／音樂會曲單</h1><p>共 ${list.length} 首・預估總長約 ${mins} 分鐘・列印日期：${new Date().toLocaleDateString("zh-Hant")}</p><table><thead><tr><th>#</th><th>曲名 / 作曲家</th><th>調性</th><th>原編制</th><th>版權 / 出版社</th><th>時長</th></tr></thead><tbody>${list.map((w, i) => `<tr><td>${i + 1}</td><td><strong>${esc(w.title)}</strong><br/>${esc(w.composer)} (${w.year})</td><td>${esc(keyLabel(w.keyId))}</td><td>${esc(formatParts(w.parts))}</td><td>${esc((LIC_META[w.lic] || LIC_META.pd).label)}${w.pub ? `<br/>${esc(w.pub)}` : ""}</td><td>${w.dur} 分</td></tr>`).join("")}</tbody></table>`;
      window.print();
    };
    $("btn-print-setlist").addEventListener("click", doPrint);
    $("btn-quick-print").addEventListener("click", doPrint);
    $("btn-clear-setlist").addEventListener("click", () => { if (!setlistIds.length) return; setlistIds = []; saveSetlist(); renderSetlist(); renderMain(); showToast("已清空排練單"); });

    // Custom works
    $("custom-work-form").addEventListener("submit", e => {
      e.preventDefault();
      const parts = {};
      document.querySelectorAll("[data-form-inst]").forEach(i => { const v = parseInt(i.value, 10) || 0; if (v > 0) parts[i.dataset.formInst] = Math.min(8, v); });
      const title = $("cw-title").value.trim(), composer = $("cw-composer").value.trim();
      if (!title || !composer || !Object.keys(parts).length) { showToast("曲名、作曲家與至少一種樂器必填"); return; }
      customWorks.unshift({
        id: `custom-${Date.now()}`, title, composer, year: 2026,
        era: $("cw-era").value, country: $("cw-country").value, genre: $("cw-genre").value,
        keyId: $("cw-key").value, dur: Math.max(1, Math.min(300, parseInt($("cw-dur").value, 10) || 5)),
        mvts: 1, parts,
        lic: $("cw-lic").value, diff: parseInt($("cw-diff").value, 10) || 2,
        xml: $("cw-xml").checked, src: $("cw-xml").checked ? "openscore" : ($("cw-lic").value === "licensed" ? "pub" : "imslp"),
        pub: $("cw-pub").value.trim(),
        imslpUrl: sanitizeUrl($("cw-url").value) || undefined, note: $("cw-note").value.trim()
      });
      saveCustom(); e.target.reset(); $("cw-key").value = "D"; renderCustomList(); renderMain(); showToast("已加入自訂曲庫");
    });
    $("custom-works-list").addEventListener("click", e => {
      const dl = e.target.closest("[data-del-custom]"); if (!dl) return;
      customWorks = customWorks.filter(w => w.id !== dl.dataset.delCustom);
      setlistIds = setlistIds.filter(x => x !== dl.dataset.delCustom);
      saveCustom(); saveSetlist(); renderCustomList(); renderSetlist(); renderMain(); showToast("已刪除自訂曲目");
    });

    // Import / Export JSON
    $("btn-export-all").addEventListener("click", () => {
      const data = getAllWorks().map(({ _source, _hay, ...r }) => r);
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const a = document.createElement("a"); a.href = url; a.download = "misol-tonight-works.json"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`已匯出 ${data.length} 首曲目 JSON`);
    });
    $("input-import-json").addEventListener("change", e => {
      const file = e.target.files && e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const raw = JSON.parse(String(reader.result || "[]"));
          const arr = Array.isArray(raw) ? raw : raw.works;
          if (!Array.isArray(arr)) throw new Error("Invalid JSON");
          const ids = new Set(getAllWorks().map(w => w.id));
          let added = 0;
          arr.forEach((it, i) => {
            const p = sanitizeParts(it && it.parts);
            if (!it || !it.title || !Object.keys(p).length) return;
            const id = it.id && !ids.has(it.id) ? String(it.id) : `imp-${Date.now()}-${i}`;
            ids.add(id);
            customWorks.unshift({
              id, title: String(it.title).slice(0, 180), composer: String(it.composer || "Unknown").slice(0, 120),
              year: Math.max(50, Math.min(2100, Number(it.year) || 1900)),
              era: ERA_META[it.era] ? it.era : "Modern", country: COUNTRY_META[it.country] ? it.country : "",
              genre: GENRE_META[it.genre] ? it.genre : "chamber_ens", keyId: KEY_CATALOG[it.keyId] ? it.keyId : "Modal",
              dur: Math.max(1, Math.min(300, Number(it.dur) || 10)), mvts: Math.max(1, Math.min(40, Number(it.mvts) || 1)),
              parts: p, optional: sanitizeParts(it.optional), alternates: Array.isArray(it.alternates) ? it.alternates : undefined,
              lic: LIC_META[it.lic] ? it.lic : "pd", diff: [1,2,3].includes(Number(it.diff)) ? Number(it.diff) : 2,
              xml: Boolean(it.xml), pub: it.pub ? String(it.pub).slice(0, 120) : "",
              src: ["imslp","mutopia","openscore","pub"].includes(it.src) ? it.src : "imslp",
              transpositionNote: it.transpositionNote ? String(it.transpositionNote).slice(0, 160) : undefined,
              imslpUrl: sanitizeUrl(it.imslpUrl) || undefined, note: String(it.note || "").slice(0, 300)
            });
            added++;
          });
          saveCustom(); renderCustomList(); renderMain(); showToast(`成功匯入 ${added} 首`);
        } catch (err) { showToast("JSON 格式無法讀取"); }
        e.target.value = "";
      };
      reader.readAsText(file, "utf-8");
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") closeDrawers();
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) { e.preventDefault(); $("smart-query-input").focus(); }
    });
  }

  function applyLanguage(lang) {
    currentLang = SUPPORTED_LANGS.includes(lang) ? lang : "zh-Hant";
    document.documentElement.lang = currentLang;
    try { localStorage.setItem("skywolf-lang", currentLang); } catch {}
    const d = tr();
    document.title = d.metaTitle;
    const setText = (id, val) => { const el = $(id); if (el && val !== undefined) el.textContent = val; };
    const setSel = (sel, val) => { const el = document.querySelector(sel); if (el && val !== undefined) el.textContent = val; };

    const sel = $("langSelect");
    if (sel) sel.value = currentLang;

    setSel(".brand-title", d.brandTitle);
    setSel(".brand-sub", d.brandSub);
    setText("back-main-link", d.backMain);
    setText("to-intonation-link", d.toIntonation);
    setText("footer-intonation-link", d.footerIntonation);
    setSel("#btn-open-setlist > span:first-child", d.setlistBtn);
    setText("btn-open-guide", d.guideBtn);
    setText("btn-open-settings", d.settingsBtn);
    setText("btn-reset", d.resetBtn);

    setSel(".hero-kicker", d.heroKicker);
    setText("hero-heading", d.heroTitle);
    setSel(".hero-lead", d.heroLead);

    setSel(".checklist-title-wrap .section-label", d.step1Title);
    setSel(".checklist-title-wrap .section-hint", d.step1Hint);
    setText("tap-inc", d.tapInc);
    setText("tap-opt", d.tapOpt);
    setText("tap-exc", d.tapExc);

    document.querySelectorAll(".fam-btn").forEach((b, i) => { if (d.families[i]) b.textContent = d.families[i]; });

    setSel('label[for="quick-dur"]', d.lblDur);
    setSel('label[for="quick-lic"]', d.lblLic);
    setSel('label[for="quick-diff"]', d.lblDiff);
    setSel('label[for="quick-missing"]', d.lblMissing);

    const setOpts = (id, arr) => {
      const el = $(id);
      if (!el || !Array.isArray(arr)) return;
      Array.from(el.options).forEach((o, i) => { if (arr[i]) o.textContent = arr[i]; });
    };
    setOpts("quick-dur", d.durOpts);
    setOpts("quick-lic", d.licOpts);
    setOpts("quick-diff", d.diffOpts);
    setOpts("quick-missing", d.missingOpts);
    setOpts("f-sort", d.sortOpts);

    const sq = $("smart-query-input");
    if (sq && d.searchPlaceholder) sq.placeholder = d.searchPlaceholder;

    setSel(".results-title > span:first-child", d.resultsTitle);
    setSel(".results-sub", d.resultsSub);
    setText("btn-quick-print", d.printBtn);

    document.querySelectorAll(".studio-tab > span:first-child").forEach((sp, i) => {
      if (d.studioTabs[i]) sp.textContent = d.studioTabs[i];
    });
    setText("wheel-title-txt", d.wheelTitle);
    setText("wheel-sub-txt", d.wheelSub);
    setText("timbre-glass", d.timbreGlass);
    setText("timbre-vsco", repAudio.vscoState === "loading" ? d.timbreLoading : d.timbreVsco);
    setText("btn-clear-key", d.clearKey);

    setSel(".bridge-title > span:first-child", d.bridgeTitle);
    setText("imslp-intersect-link", d.btnIntersect);
    setText("imslp-exact-link", d.btnExact);
    setText("imslp-walker-link", d.btnWalker);
    setText("imslp-relaxed-link", d.btnRelaxed);
    setText("imslp-country-link", d.btnCountry);
    setText("imslp-google-link", d.btnGoogle);
    setText("btn-copy-imslp", d.btnCopyUrl);

    setSel("#setlist-drawer .drawer-head h2", d.drawerSetlistTitle);
    setSel("#settings-drawer .drawer-head h2", d.drawerSettingsTitle);
    setText("btn-close-setlist", d.drawerClose);
    setText("btn-close-settings", d.drawerClose);
    setText("btn-copy-tinycert", d.copyTinycertBtn);
    setText("btn-copy-md", d.copyMdBtn);
    setText("btn-print-setlist", d.printSetlistBtn);
    setText("btn-clear-setlist", d.clearSetlistBtn);
    setText("sirius-kicker", d.siriusKicker);
    setText("sirius-title", d.siriusTitle);
    setText("sirius-lead", d.siriusLead);
    const swInput = $("sirius-wish-input");
    if (swInput && d.siriusInputPlaceholder) swInput.placeholder = d.siriusInputPlaceholder;
    setText("btn-copy-sirius-wish", d.siriusCopyBtn);
    setText("btn-sirius-contact", d.siriusContactBtn);
    setText("footer-note-text", d.footerNote);

    syncChrome();
    renderMain();
  }

  try {
    loadLocal();
    initFormOptions();
    loadHash();
    bindEvents();
    if ($("langSelect")) {
      $("langSelect").addEventListener("change", (e) => {
        applyLanguage(e.target.value);
        showToast(e.target.options[e.target.selectedIndex]?.textContent || currentLang);
      });
    }
    syncAll();
    applyLanguage(currentLang);
  } catch (err) {
    console.error("MISOL Atrium Silentii init error:", err);
  }
