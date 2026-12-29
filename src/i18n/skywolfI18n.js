/**
 * 5-Language Dictionary for SkyWolf Academy V2 (index.html & encyclopedia.html)
 * Syncs across all 4 pages via localStorage key 'skywolf-lang'.
 */

export const SUPPORTED_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ms', 'id'];
export const LANG_STORAGE_KEY = 'skywolf-lang';

export function getSavedLang() {
  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param && SUPPORTED_LANGS.includes(param)) return param;
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {}
  return 'zh-Hant';
}

export function setSavedLang(lang) {
  const safe = SUPPORTED_LANGS.includes(lang) ? lang : 'zh-Hant';
  try { localStorage.setItem(LANG_STORAGE_KEY, safe); } catch {}
  document.documentElement.lang = safe;
  return safe;
}

export const SKYWOLF_I18N = {
  'zh-Hant': {
  "metaTitle": "天狼學院 SkyWolf Academy｜互動樂理、聲學實驗、曲目星圖與音準冰鏡",
  "brandTitle": "天狼學院",
  "brandSub": "SKYWOLF ACADEMY",
  "navExplore": "探索",
  "navCampus": "校園",
  "navStudio": "練習室",
  "navEncyclopedia": "百科",
  "navRepertoire": "曲目星圖",
  "navIntonation": "音準冰鏡",
  "navCourse": "一對一課程",
  "navSearch": "搜尋",
  "modeAuto": "自動",
  "modeHigh": "完整動效",
  "modeLow": "輕量靜態",
  "heroKicker": "天狼學院　/　樂理教學與互動聲學工坊",
  "heroTitle": "狩獵真理",
  "heroSubEn": "HUNT FOR TRUTH",
  "heroLead": "兩個聲音，能讓你聽見第三種節奏嗎？\n走進 Aetheria，用耳朵驗證你的猜想。",
  "heroCta": "開始探索 ↓",
  "heroGuide": "第一次來？",
  "heroTimeLabel": "時刻",
  "timePeriods": [
    "晨曦",
    "白晝",
    "黃昏",
    "星夜"
  ],
  "orbLabel": "轉動琉璃核心並演奏和弦",
  "quickLabel": "快速入口",
  "quickPiano": "鋼琴與和弦",
  "quickMetro": "節拍器",
  "quickFifths": "五度圈",
  "quickEar": "聽力測驗",
  "quickRep": "曲目星圖 ↗",
  "quickInt": "音準冰鏡 ↗",
  "campusKicker": "AETHERIA CAMPUS　/　十座建築",
  "campusTitle": "天狼校園",
  "campusLead": "拖曳旋轉浮空群島，點擊任一建築前往對應的課程、實驗或駐院樂團。",
  "campusTourBtn": "▶ 校園導覽",
  "campusDayNightBtn": "◐ 切換晝夜",
  "campusHintDefault": "移到或點擊建築，看看裡面有什麼。",
  "landmarks": {
    "dict": [
      "百科圖書館",
      "30 則五線譜與琴鍵互動名詞百科"
    ],
    "piano": [
      "鋼琴塔",
      "琉璃泛音 25 鍵和弦合奏與分解"
    ],
    "metro": [
      "節拍鐘樓",
      "2/4・3/4・4/4・6/8 拍號與點按測速"
    ],
    "ear": [
      "聽音館",
      "大小三和弦聽辨與即時成績紀錄"
    ],
    "fifth": [
      "五度天文台",
      "互動五度圈與順階七和弦"
    ],
    "lab": [
      "聲學實驗室",
      "440 Hz 與拍頻波形實測"
    ],
    "course": [
      "導師院",
      "Grade 1–8 一對一課程與馬／台學費"
    ],
    "repertoire": [
      "靜影藏譜殿",
      "曲目星圖：反向編制配對與 IMSLP 直通"
    ],
    "intonation": [
      "北音冰鏡塔",
      "音準冰鏡：無指針盲測與 442Hz 純律台"
    ],
    "misol": [
      "迷獸音樂廳",
      "駐院樂團：十年 70 人常駐之 MISOL 室內樂團"
    ]
  },
  "labKicker": "AETHERIA　/　聲學實驗 01",
  "labTitle": "兩個長音，怎麼有了心跳？",
  "labLead": "先聽 440 Hz，再加入 442 Hz。兩個聲波時而互相加強，時而抵消。你聽見的忽大忽小，叫做「拍頻」。",
  "labSingle": "只聽 440 Hz",
  "labBoth": "▶ 加入第二個音",
  "labStop": "停止",
  "labStateIdle": "先調低音量。每次試聽 6 秒，播放中也能即時拖曳滑桿改變拍頻。",
  "labStateSingle": "正在播放 440 Hz 單音，聽聽它的音量是否穩定。",
  "labStateBoth": "正在播放雙音，左右拖曳滑桿感受拍頻加速與消失。",
  "labStateStopped": "試聽已停止。試著把兩個音調到相同頻率。",
  "labScopeTitle": "兩音合成振幅包絡 ／ 1 秒",
  "labBeatNone": "無拍頻",
  "labBeatUnit": "Hz 拍頻",
  "labSecondTone": "第二個音",
  "labSameTone": "440 Hz 同音",
  "guideKicker": "START HERE　/　初次訪客",
  "guideTitle": "你想先弄懂什麼？",
  "guideLinks": [
    [
      "為什麼同一個和弦，改一個音就變了？",
      "和弦入門與試聽 ↗"
    ],
    [
      "怎麼知道一個調有哪些和弦？",
      "轉動五度圈 ↗"
    ],
    [
      "三拍子跟六拍子怎麼數？",
      "重音與節拍 ↗"
    ],
    [
      "會簡譜，怎麼跨到五線譜？",
      "識譜與一對一教學 ↗"
    ]
  ],
  "studioKicker": "PRACTICE STUDIO　/　琉璃泛音引擎",
  "studioTitle": "音樂練習室",
  "tabs": [
    "鋼琴與和弦",
    "節拍器",
    "聽力測驗",
    "五度圈"
  ],
  "qualities": [
    "大三和弦",
    "小三和弦",
    "減三和弦",
    "增三和弦",
    "屬七和弦"
  ],
  "btnArp": "分解和弦",
  "btnBlock": "▶ 合奏",
  "pianoHint": "青色為和弦音，點任一琴鍵可單獨試聽琉璃泛音。",
  "btnStart": "開始",
  "btnStop": "停止",
  "btnTap": "點按測速",
  "meterHintNormal": "BPM 以四分音符計。選 3/4 數三拍，再切換 6/8 感受兩組各三個八分音符。",
  "meterHint68": "BPM 以附點四分音符計。六個燈顯示八分音符，第 1、4 下為兩個大拍。",
  "earTitle": "聽辨大小三和弦",
  "earLead": "先聽和弦，再選擇種類。每題可以重聽，只有第一次作答會計分。",
  "earAsk": "▶ 出題",
  "earNext": "下一題",
  "earReplay": "重聽",
  "earPointsPrefix": "答對",
  "earRight": "答對了！",
  "earWrong": "再聽一次。",
  "circleMajorSuffix": "大調",
  "circleNoAcc": "無升降記號",
  "circleSharp": "個升記號",
  "circleFlat": "個降記號",
  "circleRelMinor": "關係小調",
  "circleDesc": "從 C 大調順時針走一步到 G 大調多一個升記號；逆時針到 F 大調多一個降記號。點選七個順階三和弦聽聽張力。",
  "circleHint": "點選和弦試聽，找出最有結束感的那一個。",
  "circleCadence": "▶ 比較屬和弦與主和弦（V → I）",
  "lessonsKicker": "MINI LESSONS　/　三分鐘上手",
  "lessonsTitle": "音樂小課",
  "lessonsLead": "每課只弄懂一件事，按下後會直接連動練習室示範。",
  "lessonCards": [
    [
      "01　和聲",
      "找到和弦的三音",
      "試聽 C 與 Cm ↗"
    ],
    [
      "02　節奏",
      "找出三拍子的重拍",
      "跟著節拍器拍手 ↗"
    ],
    [
      "03　聽力",
      "換個根音，還聽得出來嗎？",
      "挑戰大小三和弦 ↗"
    ]
  ],
  "lessonExplains": [
    "先聽 C–E–G，再聽 C–E♭–G。留意中間的音往下移了一個琴鍵。自己換到 F 大三和弦，再試著把三音降半音。",
    "每小節數「一、二、三」，只在第一拍拍手。穩定後，第一拍拍手，第二和第三拍輕點膝蓋。",
    "留意根音到三音的距離。大三度有四個半音，小三度有三個。試著連續答對五題。"
  ],
  "thirdKicker": "01　/　HARMONY",
  "thirdTitle": "大三和弦與小三和弦差在哪裡？",
  "thirdLead": "固定根音和五音，把大三和弦的三音降低半音，就得到同根音的小三和弦。以 C 為根音，C、E、G 變成 C、E♭、G。從 C 到三音的距離，由四個半音縮短為三個。",
  "thirdDemoC": "▶ C 大三和弦",
  "thirdDemoCm": "▶ C 小三和弦",
  "thirdTryTitle": "試著把規則搬到 F 上",
  "thirdTryLead": "F 大三和弦由 F、A、C 組成。如果只能移動一個音，哪一個音要移去哪裡？",
  "thirdTrySummary": "對答案，再用鋼琴驗證",
  "thirdTryAns": "將 A 降為 A♭，保留 F 與 C。先唱出 A 到 A♭ 的變化，再回到琴鍵比較。",
  "thirdDemoF": "▶ 比較 F 和 Fm",
  "thirdCredit": "課程講師 ／ 天狼納維斯 · 天狼學院\n示範採用琉璃泛音即時合成。",
  "toolsShowcaseKicker": "FLAGSHIP TOOLS　/　學院實驗與典藏工具",
  "toolsShowcaseTitle": "三座跨頁互動殿堂",
  "toolsShowcaseLead": "除了首頁實驗室，我們把最常被排練與教學使用的工具獨立成三大殿堂，與 5 語系即時同步。",
  "toolCards": [
    {
      "href": "./encyclopedia.html",
      "badge": "ENCYCLOPEDIA",
      "title": "音樂百科與學習導覽",
      "desc": "30 則互動名詞，自動繪製五線譜與可點擊琴鍵，內建智慧學習路徑與本機紀錄。",
      "cta": "進入百科圖書館 →"
    },
    {
      "href": "./repertoire.html",
      "badge": "ATRIUM SILENTII",
      "title": "靜影書殿 · 曲目星圖",
      "desc": "勾選今晚到場樂器與時長，即時配對 107 首精選曲目、缺聲部頂替與 IMSLP 經典直通。",
      "cta": "開啟曲目星圖 →"
    },
    {
      "href": "./intonation.html",
      "badge": "SPECULUM BOREALE",
      "title": "北音雪原 · 音準冰鏡",
      "desc": "無指針盲測停弓顯影、410–448 Hz 自由基準純律雙音台、遠距譜架模式與報告圖卡。",
      "cta": "開啟音準冰鏡 →"
    }
  ],
  "courseKicker": "02　/　PRIVATE LESSONS",
  "courseTitle": "一對一樂理課程",
  "courseLead": "天狼納維斯為兒童、青少年與成人提供 Grade 1–8 樂理教學。你可以帶著考級目標來，也可以只為了解決讀譜、節奏或和聲上的困難。",
  "bridgeTitle": "會讀簡譜，想開始看五線譜？",
  "bridgeLead": "從熟悉的旋律開始。以 1=C 為例，先把 1、3、5 對到 C、E、G，再換成 1=F，看看同一組數字怎麼變成 F、A、C。接著把每個音放進五線譜。",
  "bridgeBtnC": "▶ 聽 1=C（C–E–G）",
  "bridgeBtnF": "▶ 聽 1=F（F–A–C）",
  "calcTitle": "試算單堂費用",
  "lblGrade": "級別",
  "lblMins": "時長",
  "lblRegion": "地區",
  "opt30": "30 分鐘",
  "opt60": "60 分鐘",
  "optMY": "馬來西亞 (MYR)",
  "optTW": "台灣 (TWD)",
  "btnCopyDraft": "複製詢課訊息草稿",
  "copiedToast": "已複製到剪貼簿，待官方聯絡管道啟用後即可直接貼上發送！",
  "tableTitle": "Grade 1–8 每堂學費",
  "thGrade": "級別",
  "thMY": "馬來西亞 · MYR",
  "thTW": "台灣 · TWD",
  "th30": "30 分",
  "th60": "60 分",
  "tableNote": "兩地採獨立定價，教材及考試報名費另計。簡譜銜接課的時長與費用請另洽老師。",
  "tableSource": "依天狼納維斯個人網站價目整理 · 印尼與國際學員歡迎另洽",
  "placeholderTitle": "聯絡與報名管道（Placeholder 預留）",
  "placeholderBadge": "即將開放",
  "placeholderDesc": "目前正在整合學院正式網域與統一客服入口。下方為預留欄位，啟用後將可一鍵聯繫報名；現階段可先使用「複製詢課草稿」保存內容，或前往老師的公開社群。",
  "placeholderX": "前往老師的 X 帳號 ↗",
  "ensembleKicker": "RESIDENT ENSEMBLE　/　駐院樂團實績",
  "ensembleTitle": "迷獸室內樂團 · MISOL Chamber Orchestra",
  "ensembleLead": "有趣的是，天狼學院（2023 年創立）其實比它的駐院樂團「年輕了七歲」。迷獸室內樂團創立於 2016 年 6 月 28 日，是全球第一個擁有完整常設組織、連續運作十年的 Furry Fandom 室內樂團，擁有 70 位常駐成員，跨足獸迷圈內與圈外舞台。",
  "ensembleStats": [
    [
      "2016",
      "樂團創立年份（比學院早 7 年）"
    ],
    [
      "70+",
      "全年常駐編制成員"
    ],
    [
      "10 年",
      "連續完整組織運作（2016–2026）"
    ]
  ],
  "ensembleCta": "造訪迷獸室內樂團官網 ↗",
  "ensembleNote": "天狼學院負責教學、聲學實驗與音樂工具研發；迷獸室內樂團則專注跨界演出與原創音樂會。雙品牌獨立運作、彼此滋養。",
  "directorKicker": "03　/　NAVISK SKYWOOFER",
  "directorTitle": "天狼納維斯",
  "directorLead": "作曲家、音樂教育者、迷獸室內樂團創辦人暨指揮。課堂上，我喜歡先改動一個音，請學生說說自己聽見了什麼。等耳朵有了答案，再一起找出譜面上的原因。",
  "directorSite": "個人作品與委託條款 ↗",
  "directorYt": "YouTube 影音 ↗",
  "originTitle": "天狼學院從哪裡開始？",
  "originLead": "2022 年，幾個人聚在一起上音樂課。2023 年，天狼學院正式成立。第一次公開講座來了比預期更多的人，今天我們把能親手試的小實驗、百科與排練工具全部搬到了線上。",
  "originQuote": "狩獵真理\n「知識不是讀出來的，是玩出來的。」",
  "commSummary": "創作工坊 ／ 音樂委託估價",
  "commLead": "60 秒內，鋼琴或獨奏 RM100／NT$700 起、電子音樂 RM120／NT$900 起、室內樂 RM160／NT$1,200 起、管弦樂 RM240／NT$1,800 起。",
  "commKinds": [
    "鋼琴或獨奏",
    "電子音樂",
    "室內樂",
    "管弦樂"
  ],
  "commLblKind": "編制",
  "commLblSecs": "總秒數",
  "commNote": "試算假設超出 60 秒後每開始 30 秒計一段。商用、急件與特殊編制另議，實際費用由創作者確認。",
  "commCopyBtn": "複製委託需求草稿",
  "commInvalid": "請填 1 至 7200 的整數秒數",
  "faqKicker": "FAQ　/　常見問題",
  "faqTitle": "上課與工具常見問題",
  "faqs": [
    [
      "完全零基礎可以開始嗎？只會簡譜怎麼辦？",
      "可以。我們會先從你熟悉的旋律切入，用「1=C / 1=F」對照耳朵與琴鍵，再一步步銜接五線譜與 Grade 1–8 樂理。"
    ],
    [
      "馬來西亞、台灣與印尼學員可以上線上課嗎？",
      "可以。目前支援繁中、簡中、英文、馬來文與印尼文介面，一對一課程可依你的時區彈性安排線上時段。"
    ],
    [
      "天狼學院跟迷獸室內樂團是什麼關係？",
      "天狼學院（2023）是負責教學、知識百科與工具研發的母品牌；迷獸室內樂團 MISOL（2016，70 位常駐成員）是旗下歷史更悠久的駐院演出樂團。"
    ],
    [
      "網站上的工具（曲目星圖、音準冰鏡）需要付費嗎？",
      "完全免費。麥克風音準分析 100% 在你的瀏覽器本機運算，不會上傳任何錄音。"
    ],
    [
      "學費表已包含教材與考試報名費嗎？",
      "不包含。表格為單堂授課參考費用，馬來西亞（MYR）與台灣（TWD）採獨立定價；教材與考級報名費另計。"
    ],
    [
      "為什麼聯絡區暫時顯示 Placeholder？",
      "因為我們正在整合全新的學院專屬網域與統一客服信箱／通訊軟體，避免日後更換網址造成斷連。現在可以先一鍵複製詢課草稿。"
    ]
  ],
  "footerBrand": "天狼學院 · SkyWolf Academy",
  "navStem": "格物院",
  "navEconomy": "經緯閣",
  "navParty": "遊藝場",
  "wingsKicker": "跨界外院　/　OPEN WINGS",
  "wingsTitle": "從聲學延伸出去的互動分館",
  "wingOpen": "開放體驗 ↗",
  "wingSoon": "籌備中",
  "wingStemTitle": "格物院 · STEM 實驗室",
  "wingStemDesc": "克拉尼共振沙盤與黃銅諧振擺——親手撥動駐波節線與音程拍頻。",
  "wingEconTitle": "經緯閣 · 商管與會計",
  "wingEconDesc": "複式記帳黃銅天平、供需彈性市場與創作者現金流沙盒。",
  "wingPartyTitle": "星夜遊藝場 · 派對互動",
  "wingPartyDesc": "零伺服器同樂：波長星盤猜頻、默契詞庫與 30 秒極速挑戰。",
  "footerBackTop": "回到頂部 ↑",
  "searchPlaceholder": "搜尋知識、課程、工具與 30 則百科…",
  "searchEmpty": "找不到結果，換個詞試試。",
  "encMetaTitle": "音樂百科與智慧學習導覽｜天狼學院 SkyWolf Academy",
  "encBackHome": "← 返回天狼學院",
  "encKicker": "AETHERIA LIBRARY　/　百科圖書館",
  "encTitle": "音樂百科與智慧學習導覽",
  "encLead": "挑一個學習目標勾選進度，或點擊任一術語自動生成五線譜、可演奏 17 白鍵鍵盤與琉璃泛音示範。",
  "encPathKicker": "SMART PATH",
  "encPathTitle": "智慧學習導覽",
  "encLblLevel": "程度",
  "encLblGoal": "目標",
  "encLevels": [
    "入門",
    "進階",
    "考級準備"
  ],
  "encGoals": {
    "reading": "讀譜",
    "harmony": "和聲",
    "rhythm": "節奏",
    "ear": "聽力"
  },
  "encDictKicker": "ENCYCLOPEDIA · 30 TERMS",
  "encDictTitle": "互動音樂百科",
  "encFilterPlaceholder": "篩選名詞或說明…",
  "encCats": {
    "all": "全部",
    "intervals": "音程",
    "chords": "和弦",
    "scales": "音階與調式",
    "cadences": "終止與節拍"
  },
  "encKeysHint": "亮起的是本例用到的音，點擊任一琴鍵可單獨試聽琉璃泛音。",
  "encPlay": "▶ 聽聲音",
  "encFav": "☆ 收藏",
  "encFaved": "★ 已收藏",
  "encMineKicker": "MY RECORDS",
  "encMineTitle": "我的學習紀錄",
  "encMineNote": "所有資料僅儲存在這台裝置的瀏覽器本機，不會上傳。",
  "encMineFav": "收藏名詞",
  "encMineRecent": "最近使用",
  "encMineNone": "尚無",
  "encClear": "清除本機紀錄",
  "navWorkshop": "互動工坊",
  "navHalls": "三大殿堂",
  "navGames": "樂理遊戲",
  "navInstruments": "樂器模擬器",
  "navTools": "小工具",
  "clockLive": "實時",
  "clockCycle": "2分鐘循環",
  "clockManual": "手動",
  "railActs": [
    "序幕",
    "校園",
    "工坊",
    "殿堂",
    "課程",
    "傳承"
  ],
  "drawerEnterStudio": "前往工坊操作 ↓",
  "drawerOpenHall": "進入獨立殿堂 ↗",
  "drawerViewCourse": "查看課程與學費 ↓",
  "drawerViewMisol": "查看駐院樂團實績 ↓",
  "drawerClose": "返回全景",
  "visitorPaths": [
    {
      "num": "01",
      "title": "零基礎・考級樂理",
      "desc": "一對一 Grade 1–8，馬／台雙幣透明學費",
      "cta": "查看課程 ↓",
      "target": "#act-course"
    },
    {
      "num": "02",
      "title": "會簡譜・跨五線譜",
      "desc": "原地試聽 1=C／1=F 對照，輕鬆轉軌讀譜",
      "cta": "試玩橋樑 ↓",
      "target": "#jianpu-bridge"
    },
    {
      "num": "03",
      "title": "免費音樂與排練工具",
      "desc": "和弦遠征遊戲、6 大互動樂器模擬器、30 則百科、曲目星圖與音準冰鏡",
      "cta": "開啟工坊 ↓",
      "target": "#act-workshop"
    }
  ],
  "workshopKicker": "ACT III　/　一體化互動工坊",
  "workshopTitle": "用耳朵驗證每一個猜想",
  "workshopLead": "五套核心聲學與樂理工具整合於同一座舞台——原地切換分頁、零跳轉打斷。",
  "workshopTabs": [
    "01 拍頻聲學",
    "02 琉璃鋼琴",
    "03 節拍鐘樓",
    "04 五度星盤",
    "05 聽力挑戰"
  ],
  "miniLessonsLabel": "快速引導示範：",
  "hallsKicker": "殿堂工具　/　小工具",
  "hallsTitle": "如美術館般陳列的實用小工具",
  "hallsLead": "每一座小工具皆獨立運行、支援 5 語系即時同步，並且 100% 免費於瀏覽器本機運算。",
  "courseActKicker": "ACT V　/　課程與透明學費",
  "ladderSteps": [
    [
      "STEP 01",
      "用耳朵先聽懂",
      "不背死規則，先透過和弦與音程對比建立音高直覺。"
    ],
    [
      "STEP 02",
      "簡譜直通五線譜",
      "把熟悉的數字旋律（1=C / 1=F）自然映射到五線譜與琴鍵。"
    ],
    [
      "STEP 03",
      "考級與創作並行",
      "穩定推進 Grade 1–8 樂理，同步強化節奏、和聲與聽辨。"
    ]
  ],
  "bridgeNote": "點擊下方按鈕原地聆聽，觀察音符如何對應（不會拉走頁面）：",
  "legacyKicker": "ACT VI　/　雙品牌傳承與創辦人",
  "timeline": [
    [
      "2016",
      "迷獸室內樂團創立",
      "6 月 28 日啟程，成為全球第一個擁有完整組織的 Furry Fandom 室內樂團。"
    ],
    [
      "2022",
      "創始教學小班",
      "幾位熱愛音樂的學員聚在一起，奠定了「玩出來」的教學方式。"
    ],
    [
      "2023",
      "天狼學院正式成立",
      "以「狩獵真理」為理念，比自家駐院樂團年輕七歲的教學母品牌。"
    ],
    [
      "2026",
      "雙品牌十年新章",
      "MISOL 邁入第十年 70 位常駐成員；天狼學院全面數位化啟航。"
    ]
  ],
  "overtureLabel": "SKYWOLF ACADEMY · AETHERIA",
  "navDulcimer": "揚琴 402",
  "navSheng": "鳳凰笙",
  "navKalimba": "拇指琴",
  "navChordStrike": "和弦遠征",
  "navDrum": "空靈鼓",
  "navPaigu": "排鼓",
  "navWhistle": "哨笛",
    "gameHallsKicker": "ACT IV　/　樂理遊戲",
  "gameHallsTitle": "在星海節拍中內化和聲與音感",
  "gameHallsLead": "透過即時鍵盤、滑鼠滑奏與 MIDI 互動任務，搭配過場劇情與 7+1 關卡遠征，把樂理轉化為肌肉記憶。",
  "gameImages": ["./img/game-chord-strike.jpg"],
  "gameCards": [
    {
      "href": "./chord-strike.html",
      "badge": "THEORY GAME · CHORD STRIKE",
      "title": "天狼星艦：和弦遠征",
      "desc": "以鋼琴為核心的節奏和聲 Roguelite 冒險：7+1 五度圈關卡、3 種結局、10 段互動微教學、即時麥克風／MIDI 辨識、工坊船艦進化與四向和弦圖鑑。",
      "cta": "啟航和弦遠征 →"
    }
  ],
  "instHallsKicker": "天狼器閣　/　樂器模擬器",
  "instHallsTitle": "打開即奏的六大單螢幕樂器",
  "instHallsLead": "零頁面滾動單螢幕設計——離線物理共鳴引擎、MIDI 連接、節奏挑戰與練習圖卡匯出，橫跨彈撥、自由簧、打擊與木管。",
  "instImages": [
    "./img/inst-dulcimer.jpg",
    "./img/inst-sheng.jpg",
    "./img/inst-kalimba.jpg",
    "./img/inst-ethereal-drum.jpg",
    "./img/inst-paigu.jpg",
    "./img/inst-tin-whistle.jpg"
  ],
  "instCards": [
    {
      "href": "./dulcimer.html",
      "badge": "WOLFDULCIMER 402",
      "title": "402 揚琴與擊弦琴工作室",
      "desc": "內建 402 揚琴、16/15 西洋擊弦琴與 5/2 實驗琴，支援滾珠轉調、正竹／反竹／撥弦／悶音、音域圖及 MIDI/WAV 匯出。",
      "cta": "進入揚琴工作室 →"
    },
    {
      "href": "./sheng.html",
      "badge": "WOLFSHENG STUDIO",
      "title": "鳳凰笙自由簧工作室",
      "desc": "傳統 21 簧圓笙、現代 36 簧加鍵方笙與雅樂 17 管和音笙（Shō），支援呼／吸氣流、花舌、氣震與浮動合竹和弦按鍵。",
      "cta": "進入鳳凰笙工作室 →"
    },
    {
      "href": "./kalimba.html",
      "badge": "WOLFKALIMBA 21",
      "title": "21 鍵拇指琴工作室",
      "desc": "12 調 × 大調／自然小調／和聲小調，60fps 瀑布流滾動譜、等待跟彈、簡譜編輯器與錄音轉譜，四種琴體共振材質。",
      "cta": "進入拇指琴工作室 →"
    },
    {
      "href": "./ethereal-drum.html",
      "badge": "ETHEREAL DRUM 15",
      "title": "星瀾空靈鼓 · 十五音共鳴室",
      "desc": "G 大調／E 小調雙環十五音鋼舌物理共振合成，內建 9 首精選曲目、Piano Phase 雙環相位星盤、禪音光環挑戰與四款金屬釉色。",
      "cta": "進入空靈鼓共鳴室 →"
    },
    {
      "href": "./paigu.html",
      "badge": "PAIGU STUDIO 5",
      "title": "赤雷五鼓 · 排鼓演奏室",
      "desc": "立體赤漆銅釘五鼓舞台，鼓心至鼓邊連續物理音色、L/R/齊 鼓譜棒法、長按滾奏與同舞台瀑布流「鼓神挑戰」，收錄 5 首漸進與 7/8 奇數拍曲目。",
      "cta": "進入排鼓演奏室 →"
    },
    {
      "href": "./tin-whistle.html",
      "badge": "TIN WHISTLE 6",
      "title": "翠風六孔 · 愛爾蘭哨笛工作室",
      "desc": "High D / Low D 等 5 種調性與 4 種管材物理建模，完整支援 C♮/C# 交叉指法、Cut/Tap/Roll 裝飾音、免麥克風鍵盤與 YIN 麥克風雙模吹奏及 ABC 記譜。",
      "cta": "進入哨笛工作室 →"
    }
  ],
  "hallImages": [
    "./img/hall-encyclopedia.jpg",
    "./img/hall-repertoire.jpg",
    "./img/hall-intonation.jpg"
  ],
    "draftTemplate": (price) => `老師好，我想了解天狼學院的一對一樂理課程（${price}）。我目前的程度是＿＿，希望能學會＿＿，方便的時段與時區是＿＿。請問還有合適的課時嗎？`,
    "commTemplate": (kind, secs, est) => `老師好，我想洽詢音樂創作／編曲委託：編制「${kind}」、總長約 ${secs} 秒（系統初估 ${est}）。用途與風格參考為＿＿，預計交件時間為＿＿。`,
    "encMineProgress": (n, ear) => `練習進度：已完成 ${n} 個步驟${ear ? '　·　最近聽力成績 ' + ear : ''}`
  },
  'zh-Hans': {
  "metaTitle": "天狼学院 SkyWolf Academy｜互动乐理、声学实验、曲目星图与音准冰镜",
  "brandTitle": "天狼学院",
  "brandSub": "SKYWOLF ACADEMY",
  "navExplore": "探索",
  "navCampus": "校园",
  "navStudio": "练习室",
  "navEncyclopedia": "百科",
  "navRepertoire": "曲目星图",
  "navIntonation": "音准冰镜",
  "navCourse": "一对一课程",
  "navSearch": "搜索",
  "modeAuto": "自动",
  "modeHigh": "完整动效",
  "modeLow": "轻量静态",
  "heroKicker": "天狼学院　/　乐理教学与互动声学工坊",
  "heroTitle": "狩猎真理",
  "heroSubEn": "HUNT FOR TRUTH",
  "heroLead": "两个声音，能让你听见第三种节奏吗？\n走进 Aetheria，用耳朵验证你的猜想。",
  "heroCta": "开始探索 ↓",
  "heroGuide": "第一次来？",
  "heroTimeLabel": "时刻",
  "timePeriods": [
    "晨曦",
    "白昼",
    "黄昏",
    "星夜"
  ],
  "orbLabel": "转动琉璃核心并演奏和弦",
  "quickLabel": "快速入口",
  "quickPiano": "钢琴与和弦",
  "quickMetro": "节拍器",
  "quickFifths": "五度圈",
  "quickEar": "听力测验",
  "quickRep": "曲目星图 ↗",
  "quickInt": "音准冰镜 ↗",
  "campusKicker": "AETHERIA CAMPUS　/　十座建筑",
  "campusTitle": "天狼校园",
  "campusLead": "拖拽旋转浮空群岛，点击任一建筑前往对应的课程、实验或驻院乐团。",
  "campusTourBtn": "▶ 校园导览",
  "campusDayNightBtn": "◐ 切换昼夜",
  "campusHintDefault": "移到或点击建筑，看看里面有什么。",
  "landmarks": {
    "dict": [
      "百科图书馆",
      "30 则五线谱与琴键互动名词百科"
    ],
    "piano": [
      "钢琴塔",
      "琉璃泛音 25 键和弦合奏与分解"
    ],
    "metro": [
      "节拍钟楼",
      "2/4・3/4・4/4・6/8 拍号与点按测速"
    ],
    "ear": [
      "听音馆",
      "大小三和弦听辨与即时成绩记录"
    ],
    "fifth": [
      "五度天文台",
      "互动五度圈与顺阶七和弦"
    ],
    "lab": [
      "声学实验室",
      "440 Hz 与拍频波形实测"
    ],
    "course": [
      "导师院",
      "Grade 1–8 一对一课程与马／台学费"
    ],
    "repertoire": [
      "静影藏谱殿",
      "曲目星图：反向编制配对与 IMSLP 直通"
    ],
    "intonation": [
      "北音冰镜塔",
      "音准冰镜：无指针盲测与 442Hz 纯律台"
    ],
    "misol": [
      "迷兽音乐厅",
      "驻院乐团：十年 70 人常驻之 MISOL 室内乐团"
    ]
  },
  "labKicker": "AETHERIA　/　声学实验 01",
  "labTitle": "两个长音，怎么有了心跳？",
  "labLead": "先听 440 Hz，再加入 442 Hz。两个声波时而互相加强，时而抵消。你听见的忽大忽小，叫做“拍频”。",
  "labSingle": "只听 440 Hz",
  "labBoth": "▶ 加入第二个音",
  "labStop": "停止",
  "labStateIdle": "先调低音量。每次试听 6 秒，播放中也能实时拖拽滑杆改变拍频。",
  "labStateSingle": "正在播放 440 Hz 单音，听听它的音量是否稳定。",
  "labStateBoth": "正在播放双音，左右拖拽滑杆感受拍频加速与消失。",
  "labStateStopped": "试听已停止。试着把两个音调到相同频率。",
  "labScopeTitle": "两音合成振幅包络 ／ 1 秒",
  "labBeatNone": "无拍频",
  "labBeatUnit": "Hz 拍频",
  "labSecondTone": "第二个音",
  "labSameTone": "440 Hz 同音",
  "guideKicker": "START HERE　/　初次访客",
  "guideTitle": "你想先弄懂什么？",
  "guideLinks": [
    [
      "为什么同一个和弦，改一个音就变了？",
      "和弦入门与试听 ↗"
    ],
    [
      "怎么知道一个调有哪些和弦？",
      "转动五度圈 ↗"
    ],
    [
      "三拍子跟六拍子怎么数？",
      "重音与节拍 ↗"
    ],
    [
      "会简谱，怎么跨到五线谱？",
      "识谱与一对一教学 ↗"
    ]
  ],
  "studioKicker": "PRACTICE STUDIO　/　琉璃泛音引擎",
  "studioTitle": "音乐练习室",
  "tabs": [
    "钢琴与和弦",
    "节拍器",
    "听力测验",
    "五度圈"
  ],
  "qualities": [
    "大三和弦",
    "小三和弦",
    "减三和弦",
    "增三和弦",
    "属七和弦"
  ],
  "btnArp": "分解和弦",
  "btnBlock": "▶ 合奏",
  "pianoHint": "青色为和弦音，点任一琴键可单独试听琉璃泛音。",
  "btnStart": "开始",
  "btnStop": "停止",
  "btnTap": "点按测速",
  "meterHintNormal": "BPM 以四分音符计。选 3/4 数三拍，再切换 6/8 感受两组各三个八分音符。",
  "meterHint68": "BPM 以附点四分音符计。六个灯显示八分音符，第 1、4 下为两个大拍。",
  "earTitle": "听辨大小三和弦",
  "earLead": "先听和弦，再选择种类。每题可以重听，只有第一次作答会计分。",
  "earAsk": "▶ 出题",
  "earNext": "下一题",
  "earReplay": "重听",
  "earPointsPrefix": "答对",
  "earRight": "答对了！",
  "earWrong": "再听一次。",
  "circleMajorSuffix": "大调",
  "circleNoAcc": "无升降记号",
  "circleSharp": "个升记号",
  "circleFlat": "个降记号",
  "circleRelMinor": "关系小调",
  "circleDesc": "从 C 大调顺时针走一步到 G 大调多一个升记号；逆时针到 F 大调多一个降记号。点选七个顺阶三和弦听听张力。",
  "circleHint": "点选和弦试听，找出最有结束感的那一个。",
  "circleCadence": "▶ 比较属和弦与主和弦（V → I）",
  "lessonsKicker": "MINI LESSONS　/　三分钟上手",
  "lessonsTitle": "音乐小课",
  "lessonsLead": "每课只弄懂一件事，按下后会直接联动练习室示范。",
  "lessonCards": [
    [
      "01　和声",
      "找到和弦的三音",
      "试听 C 与 Cm ↗"
    ],
    [
      "02　节奏",
      "找出三拍子的重拍",
      "跟着节拍器拍手 ↗"
    ],
    [
      "03　听力",
      "换个根音，还听得出来吗？",
      "挑战大小三和弦 ↗"
    ]
  ],
  "lessonExplains": [
    "先听 C–E–G，再听 C–E♭–G。留意中间的音往下移了一个琴键。自己换到 F 大三和弦，再试着把三音降半音。",
    "每小节数“一、二、三”，只在第一拍拍手。稳定后，第一拍拍手，第二和第三拍轻点膝盖。",
    "留意根音到三音的距离。大三度有四个半音，小三度有三个。试着连续答对五题。"
  ],
  "thirdKicker": "01　/　HARMONY",
  "thirdTitle": "大三和弦与小三和弦差在哪里？",
  "thirdLead": "固定根音和五音，把大三和弦的三音降低半音，就得到同根音的小三和弦。以 C 为根音，C、E、G 变成 C、E♭、G。从 C 到三音的距离，由四个半音缩短为三个。",
  "thirdDemoC": "▶ C 大三和弦",
  "thirdDemoCm": "▶ C 小三和弦",
  "thirdTryTitle": "试着把规则搬到 F 上",
  "thirdTryLead": "F 大三和弦由 F、A、C 组成。如果只能移动一个音，哪一个音要移去哪里？",
  "thirdTrySummary": "对答案，再用钢琴验证",
  "thirdTryAns": "将 A 降为 A♭，保留 F 与 C。先唱出 A 到 A♭ 的变化，再回到琴键比较。",
  "thirdDemoF": "▶ 比较 F 和 Fm",
  "thirdCredit": "课程讲师 ／ 天狼纳维斯 · 天狼学院\n示范采用琉璃泛音实时合成。",
  "toolsShowcaseKicker": "FLAGSHIP TOOLS　/　学院实验与典藏工具",
  "toolsShowcaseTitle": "三座跨页互动殿堂",
  "toolsShowcaseLead": "除了首页实验室，我们把最常被排练与教学使用的工具独立成三大殿堂，与 5 语系实时同步。",
  "toolCards": [
    {
      "href": "./encyclopedia.html",
      "badge": "ENCYCLOPEDIA",
      "title": "音乐百科与学习导览",
      "desc": "30 则互动名词，自动绘制五线谱与可点击琴键，内建智慧学习路径与本机记录。",
      "cta": "进入百科图书馆 →"
    },
    {
      "href": "./repertoire.html",
      "badge": "ATRIUM SILENTII",
      "title": "静影书殿 · 曲目星图",
      "desc": "勾选今晚到场乐器与时长，即时配对 107 首精选曲目、缺声部顶替与 IMSLP 经典直通。",
      "cta": "开启曲目星图 →"
    },
    {
      "href": "./intonation.html",
      "badge": "SPECULUM BOREALE",
      "title": "北音雪原 · 音准冰镜",
      "desc": "无指针盲测停弓显影、410–448 Hz 自由基准纯律双音台、远距谱架模式与报告图卡。",
      "cta": "开启音准冰镜 →"
    }
  ],
  "courseKicker": "02　/　PRIVATE LESSONS",
  "courseTitle": "一对一乐理课程",
  "courseLead": "天狼纳维斯为儿童、青少年与成人提供 Grade 1–8 乐理教学。你可以带着考级目标来，也可以只为了解决读谱、节奏或和声上的困难。",
  "bridgeTitle": "会读简谱，想开始看五线谱？",
  "bridgeLead": "从熟悉的旋律开始。以 1=C 为例，先把 1、3、5 对到 C、E、G，再换成 1=F，看看同一组数字怎么变成 F、A、C。接着把每个音放进五线谱。",
  "bridgeBtnC": "▶ 听 1=C（C–E–G）",
  "bridgeBtnF": "▶ 听 1=F（F–A–C）",
  "calcTitle": "试算单堂费用",
  "lblGrade": "级别",
  "lblMins": "时长",
  "lblRegion": "地区",
  "opt30": "30 分钟",
  "opt60": "60 分钟",
  "optMY": "马来西亚 (MYR)",
  "optTW": "台湾 (TWD)",
  "btnCopyDraft": "复制询课信息草稿",
  "copiedToast": "已复制到剪贴板，待官方联络渠道启用后即可直接粘贴发送！",
  "tableTitle": "Grade 1–8 每堂学费",
  "thGrade": "级别",
  "thMY": "马来西亚 · MYR",
  "thTW": "台湾 · TWD",
  "th30": "30 分",
  "th60": "60 分",
  "tableNote": "两地采独立定价，教材及考试报名费另计。简谱衔接课的时长与费用请另洽老师。",
  "tableSource": "依天狼纳维斯个人网站价目整理 · 印尼与国际学员欢迎另洽",
  "placeholderTitle": "联络与报名渠道（Placeholder 预留）",
  "placeholderBadge": "即将开放",
  "placeholderDesc": "目前正在整合学院正式域名与统一客服入口。下方为预留字段，启用后将可一键联系报名；现阶段可先使用“复制询课草稿”保存内容，或前往老师的公开社群。",
  "placeholderX": "前往老师的 X 账号 ↗",
  "ensembleKicker": "RESIDENT ENSEMBLE　/　驻院乐团实绩",
  "ensembleTitle": "迷兽室内乐团 · MISOL Chamber Orchestra",
  "ensembleLead": "有趣的是，天狼学院（2023 年创立）其实比它的驻院乐团“年轻了七岁”。迷兽室内乐团创立于 2016 年 6 月 28 日，是全球第一个拥有完整常设组织、连续运作十年的 Furry Fandom 室内乐团，拥有 70 位常驻成员，跨足兽迷圈内与圈外舞台。",
  "ensembleStats": [
    [
      "2016",
      "乐团创立年份（比学院早 7 年）"
    ],
    [
      "70+",
      "全年常驻编制成员"
    ],
    [
      "10 年",
      "连续完整组织运作（2016–2026）"
    ]
  ],
  "ensembleCta": "造访迷兽室内乐团官网 ↗",
  "ensembleNote": "天狼学院负责教学、声学实验与音乐工具研发；迷兽室内乐团则专注跨界演出与原创音乐会。双品牌独立运作、彼此滋养。",
  "directorKicker": "03　/　NAVISK SKYWOOFER",
  "directorTitle": "天狼纳维斯",
  "directorLead": "作曲家、音乐教育者、迷兽室内乐团创办人暨指挥。课堂上，我喜欢先改动一个音，请学生说说自己听见了什么。等耳朵有了答案，再一起找出谱面上的原因。",
  "directorSite": "个人作品与委托条款 ↗",
  "directorYt": "YouTube 影音 ↗",
  "originTitle": "天狼学院从哪里开始？",
  "originLead": "2022 年，几个人聚在一起上音乐课。2023 年，天狼学院正式成立。第一次公开讲座来了比预期更多的人，今天我们把能亲手试的小实验、百科与排练工具全部搬到了线上。",
  "originQuote": "狩猎真理\n「知识不是读出来的，是玩出来的。」",
  "commSummary": "创作工坊 ／ 音乐委托估价",
  "commLead": "60 秒内，钢琴或独奏 RM100／NT$700 起、电子音乐 RM120／NT$900 起、室内乐 RM160／NT$1,200 起、管弦乐 RM240／NT$1,800 起。",
  "commKinds": [
    "钢琴或独奏",
    "电子音乐",
    "室内乐",
    "管弦乐"
  ],
  "commLblKind": "编制",
  "commLblSecs": "总秒数",
  "commNote": "试算假设超出 60 秒后每开始 30 秒计一段。商用、急件与特殊编制另议，实际费用由创作者确认。",
  "commCopyBtn": "复制委托需求草稿",
  "commInvalid": "请填 1 至 7200 的整数秒数",
  "faqKicker": "FAQ　/　常见问题",
  "faqTitle": "上课与工具常见问题",
  "faqs": [
    [
      "完全零基础可以开始吗？只会简谱怎么办？",
      "可以。我们会先从你熟悉的旋律切入，用“1=C / 1=F”对照耳朵与琴键，再一步步衔接五线谱与 Grade 1–8 乐理。"
    ],
    [
      "马来西亚、台湾与印尼学员可以上线上课吗？",
      "可以。目前支持繁中、简中、英文、马来文与印尼文界面，一对一课程可依你的时区弹性安排线上时段。"
    ],
    [
      "天狼学院跟迷兽室内乐团是什么关系？",
      "天狼学院（2023）是负责教学、知识百科与工具研发的母品牌；迷兽室内乐团 MISOL（2016，70 位常驻成员）是旗下历史更悠久的驻院演出乐团。"
    ],
    [
      "网站上的工具（曲目星图、音准冰镜）需要付费吗？",
      "完全免费。麦克风音准分析 100% 在你的浏览器本机运算，不会上传任何录音。"
    ],
    [
      "学费表已包含教材与考试报名费吗？",
      "不包含。表格为单堂授课参考费用，马来西亚（MYR）与台湾（TWD）采独立定价；教材与考级报名费另计。"
    ],
    [
      "为什么联络区暂时显示 Placeholder？",
      "因为我们正在整合全新的学院专属域名与统一客服邮箱／通讯软件，避免日后更换网址造成断连。现在可以先一键复制询课草稿。"
    ]
  ],
  "footerBrand": "天狼学院 · SkyWolf Academy",
  "navStem": "格物院",
  "navEconomy": "经纬阁",
  "navParty": "游艺场",
  "wingsKicker": "跨界外院　/　OPEN WINGS",
  "wingsTitle": "从声学延伸出去的互动分馆",
  "wingOpen": "开放体验 ↗",
  "wingSoon": "筹备中",
  "wingStemTitle": "格物院 · STEM 实验室",
  "wingStemDesc": "克拉尼共振沙盘与黄铜谐振摆——亲手拨动驻波节线与音程拍频。",
  "wingEconTitle": "经纬阁 · 商管与会计",
  "wingEconDesc": "复式记账黄铜天平、供需弹性市场与创作者现金流沙盒。",
  "wingPartyTitle": "星夜游艺场 · 派对互动",
  "wingPartyDesc": "零服务器同乐：波长星盘猜频、默契词库与 30 秒极速挑战。",
  "footerBackTop": "回到顶部 ↑",
  "searchPlaceholder": "搜索知识、课程、工具与 30 则百科…",
  "searchEmpty": "找不到结果，换个词试试。",
  "encMetaTitle": "音乐百科与智慧学习导览｜天狼学院 SkyWolf Academy",
  "encBackHome": "← 返回天狼学院",
  "encKicker": "AETHERIA LIBRARY　/　百科图书馆",
  "encTitle": "音乐百科与智慧学习导览",
  "encLead": "挑一个学习目标勾选进度，或点击任一术语自动生成五线谱、可演奏 17 白键键盘与琉璃泛音示范。",
  "encPathKicker": "SMART PATH",
  "encPathTitle": "智慧学习导览",
  "encLblLevel": "程度",
  "encLblGoal": "目标",
  "encLevels": [
    "入门",
    "进阶",
    "考级准备"
  ],
  "encGoals": {
    "reading": "读谱",
    "harmony": "和声",
    "rhythm": "节奏",
    "ear": "听力"
  },
  "encDictKicker": "ENCYCLOPEDIA · 30 TERMS",
  "encDictTitle": "互动音乐百科",
  "encFilterPlaceholder": "筛选名词或说明…",
  "encCats": {
    "all": "全部",
    "intervals": "音程",
    "chords": "和弦",
    "scales": "音阶与调式",
    "cadences": "终止与节拍"
  },
  "encKeysHint": "亮起的是本例用到的音，点击任一琴键可单独试听琉璃泛音。",
  "encPlay": "▶ 听声音",
  "encFav": "☆ 收藏",
  "encFaved": "★ 已收藏",
  "encMineKicker": "MY RECORDS",
  "encMineTitle": "我的学习记录",
  "encMineNote": "所有数据仅保存在这台设备的浏览器本地，不会上传。",
  "encMineFav": "收藏名词",
  "encMineRecent": "最近使用",
  "encMineNone": "暂无",
  "encClear": "清除本地记录",
  "navWorkshop": "互动工坊",
  "navHalls": "三大殿堂",
  "navGames": "乐理游戏",
  "navInstruments": "乐器模拟器",
  "navTools": "小工具",
  "clockLive": "实时",
  "clockCycle": "2分钟循环",
  "clockManual": "手动",
  "railActs": [
    "序幕",
    "校园",
    "工坊",
    "殿堂",
    "课程",
    "传承"
  ],
  "drawerEnterStudio": "前往工坊操作 ↓",
  "drawerOpenHall": "进入独立殿堂 ↗",
  "drawerViewCourse": "查看课程与学费 ↓",
  "drawerViewMisol": "查看驻院乐团实绩 ↓",
  "drawerClose": "返回全景",
  "visitorPaths": [
    {
      "num": "01",
      "title": "零基础・考级乐理",
      "desc": "一对一 Grade 1–8，马／台双币透明学费",
      "cta": "查看课程 ↓",
      "target": "#act-course"
    },
    {
      "num": "02",
      "title": "会简谱・跨五线谱",
      "desc": "原地试听 1=C／1=F 对照，轻松转轨读谱",
      "cta": "试玩桥梁 ↓",
      "target": "#jianpu-bridge"
    },
    {
      "num": "03",
      "title": "免费音乐与排练工具",
      "desc": "和弦远征游戏、6 大互动乐器模拟器、30 则百科、曲目星图与音准冰镜",
      "cta": "开启工坊 ↓",
      "target": "#act-workshop"
    }
  ],
  "workshopKicker": "ACT III　/　一体化互动工坊",
  "workshopTitle": "用耳朵验证每一个猜想",
  "workshopLead": "五套核心声学与乐理工具整合于同一座舞台——原地切换分页、零跳转打断。",
  "workshopTabs": [
    "01 拍频声学",
    "02 琉璃钢琴",
    "03 节拍钟楼",
    "04 五度星盘",
    "05 听力挑战"
  ],
  "miniLessonsLabel": "快速引导示范：",
  "hallsKicker": "殿堂工具　/　小工具",
  "hallsTitle": "如美术馆般陈列的实用小工具",
  "hallsLead": "每一座小工具皆独立运行、支持 5 语系实时同步，并且 100% 免费于浏览器本地运算。",
  "courseActKicker": "ACT V　/　课程与透明学费",
  "ladderSteps": [
    [
      "STEP 01",
      "用耳朵先听懂",
      "不背死规则，先通过和弦与音程对比建立音高直觉。"
    ],
    [
      "STEP 02",
      "简谱直通五线谱",
      "把熟悉的数字旋律（1=C / 1=F）自然映射到五线谱与琴键。"
    ],
    [
      "STEP 03",
      "考级与创作并行",
      "稳定推进 Grade 1–8 乐理，同步强化节奏、和声与听辨。"
    ]
  ],
  "bridgeNote": "点击下方按钮原地聆听，观察音符如何对应（不会拉走页面）：",
  "legacyKicker": "ACT VI　/　双品牌传承与创办人",
  "timeline": [
    [
      "2016",
      "迷兽室内乐团创立",
      "6 月 28 日启程，成为全球第一个拥有完整组织的 Furry Fandom 室内乐团。"
    ],
    [
      "2022",
      "创始教学小班",
      "几位热爱音乐的学员聚在一起，奠定了“玩出来”的教学方式。"
    ],
    [
      "2023",
      "天狼学院正式成立",
      "以“狩猎真理”为理念，比自家驻院乐团年轻七岁的教学母品牌。"
    ],
    [
      "2026",
      "双品牌十年新章",
      "MISOL 迈入第十年 70 位常驻成员；天狼学院全面数字化启航。"
    ]
  ],
  "overtureLabel": "SKYWOLF ACADEMY · AETHERIA",
  "navDulcimer": "扬琴 402",
  "navSheng": "凤凰笙",
  "navKalimba": "拇指琴",
  "navChordStrike": "和弦远征",
  "navDrum": "空灵鼓",
  "navPaigu": "排鼓",
  "navWhistle": "哨笛",
    "gameHallsKicker": "ACT IV　/　乐理游戏",
  "gameHallsTitle": "在星海节拍中内化和声与音感",
  "gameHallsLead": "通过实时键盘、鼠标滑奏与 MIDI 互动任务，搭配过场剧情与 7+1 关卡远征，把乐理转化为肌肉记忆。",
  "gameImages": ["./img/game-chord-strike.jpg"],
  "gameCards": [
    {
      "href": "./chord-strike.html",
      "badge": "THEORY GAME · CHORD STRIKE",
      "title": "天狼星舰：和弦远征",
      "desc": "以钢琴为核心的节奏和声 Roguelite 冒险：7+1 五度圈关卡、3 种结局、10 段互动微教学、实时麦克风／MIDI 辨识、工坊船舰进化与四向和弦图鉴。",
      "cta": "启航和弦远征 →"
    }
  ],
  "instHallsKicker": "天狼器阁　/　乐器模拟器",
  "instHallsTitle": "打开即奏的六大单屏幕乐器",
  "instHallsLead": "零页面滚动单屏幕设计——离线物理共鸣引擎、MIDI 连接、节奏挑战与练习图卡导出，横跨弹拨、自由簧、打击与木管。",
  "instImages": [
    "./img/inst-dulcimer.jpg",
    "./img/inst-sheng.jpg",
    "./img/inst-kalimba.jpg",
    "./img/inst-ethereal-drum.jpg",
    "./img/inst-paigu.jpg",
    "./img/inst-tin-whistle.jpg"
  ],
  "instCards": [
    {
      "href": "./dulcimer.html",
      "badge": "WOLFDULCIMER 402",
      "title": "402 扬琴与击弦琴工作室",
      "desc": "内置 402 扬琴、16/15 西洋击弦琴与 5/2 实验琴，支持滚珠转调、正竹／反竹／拨弦／闷音、音域图及 MIDI/WAV 导出。",
      "cta": "进入扬琴工作室 →"
    },
    {
      "href": "./sheng.html",
      "badge": "WOLFSHENG STUDIO",
      "title": "凤凰笙自由簧工作室",
      "desc": "传统 21 簧圆笙、现代 36 簧加键方笙与雅乐 17 管和音笙（Shō），支持呼／吸气流、花舌、气震与浮动合竹和弦按键。",
      "cta": "进入凤凰笙工作室 →"
    },
    {
      "href": "./kalimba.html",
      "badge": "WOLFKALIMBA 21",
      "title": "21 键拇指琴工作室",
      "desc": "12 调 × 大调／自然小调／和声小调，60fps 瀑布流滚动谱、等待跟弹、简谱编辑器与录音转谱，四种琴体共振材质。",
      "cta": "进入拇指琴工作室 →"
    },
    {
      "href": "./ethereal-drum.html",
      "badge": "ETHEREAL DRUM 15",
      "title": "星澜空灵鼓 · 十五音共鸣室",
      "desc": "G 大调／E 小调双环十五音钢舌物理共振合成，内置 9 首精选曲目、Piano Phase 双环相位星盘、禅音光环挑战与四款金属釉色。",
      "cta": "进入空灵鼓共鸣室 →"
    },
    {
      "href": "./paigu.html",
      "badge": "PAIGU STUDIO 5",
      "title": "赤雷五鼓 · 排鼓演奏室",
      "desc": "立体赤漆铜钉五鼓舞台，鼓心至鼓边连续物理音色、L/R/齐 鼓谱棒法、长按滚奏与同舞台瀑布流「鼓神挑战」，收录 5 首渐进与 7/8 奇数拍曲目。",
      "cta": "进入排鼓演奏室 →"
    },
    {
      "href": "./tin-whistle.html",
      "badge": "TIN WHISTLE 6",
      "title": "翠风六孔 · 爱尔兰哨笛工作室",
      "desc": "High D / Low D 等 5 种调性与 4 种管材物理建模，完整支持 C♮/C# 交叉指法、Cut/Tap/Roll 装饰音、免麦克风键盘与 YIN 麦克风双模吹奏及 ABC 记谱。",
      "cta": "进入哨笛工作室 →"
    }
  ],
  "hallImages": [
    "./img/hall-encyclopedia.jpg",
    "./img/hall-repertoire.jpg",
    "./img/hall-intonation.jpg"
  ],
    "draftTemplate": (price) => `老师好，我想了解天狼学院的一对一乐理课程（${price}）。我目前的程度是＿＿，希望能学会＿＿，方便的时段与时区是＿＿。请问还有合适的课时吗？`,
    "commTemplate": (kind, secs, est) => `老师好，我想洽询音乐创作／编曲委托：编制“${kind}”、总长约 ${secs} 秒（系统初估 ${est}）。用途与风格参考为＿＿，预计交件时间为＿＿。`,
    "encMineProgress": (n, ear) => `练习进度：已完成 ${n} 个步骤${ear ? '　·　最近听力成绩 ' + ear : ''}`
  },
  'en': {
  "metaTitle": "SkyWolf Academy｜Interactive Music Theory, Acoustics Labs & Chamber Tools",
  "brandTitle": "SkyWolf Academy",
  "brandSub": "HUNT FOR TRUTH",
  "navExplore": "Explore",
  "navCampus": "Campus",
  "navStudio": "Studio",
  "navEncyclopedia": "Encyclopedia",
  "navRepertoire": "Repertoire Atlas",
  "navIntonation": "Intonation Mirror",
  "navCourse": "Lessons",
  "navSearch": "Search",
  "modeAuto": "Auto",
  "modeHigh": "Full Motion",
  "modeLow": "Light Static",
  "heroKicker": "SKYWOLF ACADEMY　/　MUSIC THEORY & ACOUSTICS LAB",
  "heroTitle": "Hunt for Truth",
  "heroSubEn": "天狼學院 · SKYWOLF ACADEMY",
  "heroLead": "Can two pure tones reveal a third hidden pulse?\nStep into Aetheria and test every theory with your ears.",
  "heroCta": "Begin Exploring ↓",
  "heroGuide": "New here?",
  "heroTimeLabel": "Hour",
  "timePeriods": [
    "Dawn",
    "Day",
    "Dusk",
    "Starry Night"
  ],
  "orbLabel": "Spin the crystal core and play a chime",
  "quickLabel": "QUICK ACCESS",
  "quickPiano": "Piano & Chords",
  "quickMetro": "Metronome",
  "quickFifths": "Circle of Fifths",
  "quickEar": "Ear Quiz",
  "quickRep": "Repertoire Atlas ↗",
  "quickInt": "Intonation Mirror ↗",
  "campusKicker": "AETHERIA CAMPUS　/　10 LANDMARKS",
  "campusTitle": "The Aetheria Campus",
  "campusLead": "Drag to orbit the floating academy. Select any landmark to enter its lesson, lab, or resident orchestra hall.",
  "campusTourBtn": "▶ Guided Tour",
  "campusDayNightBtn": "◐ Day / Night",
  "campusHintDefault": "Hover or tap a building to inspect what awaits inside.",
  "landmarks": {
    "dict": [
      "Encyclopedia Library",
      "30 interactive staff & keyboard theory entries"
    ],
    "piano": [
      "Piano Tower",
      "25-key Glass Harmonics chord & arpeggio synth"
    ],
    "metro": [
      "Metronome Belfry",
      "2/4, 3/4, 4/4, 6/8 meter & Tap Tempo"
    ],
    "ear": [
      "Listening Pavilion",
      "Major vs minor triad ear quiz with saved score"
    ],
    "fifth": [
      "Fifths Observatory",
      "Interactive Circle of Fifths & diatonic chords"
    ],
    "lab": [
      "Acoustics Lab",
      "440 Hz beat frequency oscilloscope & dual sine"
    ],
    "course": [
      "Mentor Court",
      "Grade 1–8 1-on-1 theory & MYR/TWD tuition"
    ],
    "repertoire": [
      "Atrium Silentii",
      "Reverse instrumentation finder & IMSLP bridge"
    ],
    "intonation": [
      "Speculum Boreale",
      "Blind intonation mirror & 442Hz just drone"
    ],
    "misol": [
      "MISOL Concert Hall",
      "Resident ensemble: 10 years, 70 permanent members"
    ]
  },
  "labKicker": "AETHERIA　/　ACOUSTICS LAB 01",
  "labTitle": "Why do two steady tones gain a heartbeat?",
  "labLead": "Listen to 440 Hz alone, then add 442 Hz. As the two waves drift in and out of phase, you hear a gentle pulsing called a beat frequency.",
  "labSingle": "440 Hz Only",
  "labBoth": "▶ Add Second Tone",
  "labStop": "Stop",
  "labStateIdle": "Keep volume moderate. Each preview lasts 6 seconds; drag the slider while playing.",
  "labStateSingle": "Playing a steady 440 Hz reference tone.",
  "labStateBoth": "Playing dual tones — slide to hear the beats speed up or vanish.",
  "labStateStopped": "Stopped. Try matching both frequencies to eliminate the pulse.",
  "labScopeTitle": "Combined Amplitude Envelope / 1 sec",
  "labBeatNone": "No beating",
  "labBeatUnit": "Hz beat",
  "labSecondTone": "Second tone",
  "labSameTone": "440 Hz unison",
  "guideKicker": "START HERE　/　FIRST VISIT",
  "guideTitle": "What would you like to discover?",
  "guideLinks": [
    [
      "Why does moving one note transform a chord?",
      "Chords & audition ↗"
    ],
    [
      "Which chords belong inside one key?",
      "Spin the Circle of Fifths ↗"
    ],
    [
      "How do 3/4 and 6/8 actually feel?",
      "Accents & rhythm ↗"
    ],
    [
      "Reading Jianpu (numbered notation) and moving to staff?",
      "Bridge & 1-on-1 lessons ↗"
    ]
  ],
  "studioKicker": "PRACTICE STUDIO　/　GLASS HARMONICS ENGINE",
  "studioTitle": "Music Practice Studio",
  "tabs": [
    "Piano & Chords",
    "Metronome",
    "Ear Quiz",
    "Circle of Fifths"
  ],
  "qualities": [
    "Major Triad",
    "Minor Triad",
    "Diminished Triad",
    "Augmented Triad",
    "Dominant 7th"
  ],
  "btnArp": "Arpeggiate",
  "btnBlock": "▶ Play Chord",
  "pianoHint": "Celadon highlights the chord tones. Tap any key to audition individually.",
  "btnStart": "Start",
  "btnStop": "Stop",
  "btnTap": "Tap Tempo",
  "meterHintNormal": "BPM counts quarter notes. Compare 3/4 with 6/8 to hear two compound groups of three.",
  "meterHint68": "BPM counts dotted quarters. Six lamps show eighth notes accented on 1 and 4.",
  "earTitle": "Major vs Minor Triad Quiz",
  "earLead": "Listen first, then choose the quality. You can replay freely; only your first guess scores.",
  "earAsk": "▶ New Question",
  "earNext": "Next Question",
  "earReplay": "Replay",
  "earPointsPrefix": "Score",
  "earRight": "Correct!",
  "earWrong": "Listen again.",
  "circleMajorSuffix": "Major",
  "circleNoAcc": "No sharps or flats",
  "circleSharp": "sharp(s)",
  "circleFlat": "flat(s)",
  "circleRelMinor": "Relative minor",
  "circleDesc": "Move clockwise from C to G to add a sharp, or counter-clockwise to F for a flat. Audition all seven diatonic triads.",
  "circleHint": "Tap chords to feel which one wants to resolve home.",
  "circleCadence": "▶ Compare Dominant to Tonic (V → I)",
  "lessonsKicker": "MINI LESSONS　/　3-MINUTE GUIDES",
  "lessonsTitle": "Mini Lessons",
  "lessonsLead": "One clear idea per lesson — tap to launch a live studio demonstration.",
  "lessonCards": [
    [
      "01　HARMONY",
      "Spot the 3rd of a chord",
      "Compare C & Cm ↗"
    ],
    [
      "02　RHYTHM",
      "Feel the downbeat in 3/4",
      "Clap with metronome ↗"
    ],
    [
      "03　EAR",
      "Can you hear it in any key?",
      "Try the triad quiz ↗"
    ]
  ],
  "lessonExplains": [
    "Hear C–E–G, then C–E♭–G. Notice only the middle note stepped down a semitone. Try doing the same on F major.",
    "Count \"one, two, three\" and clap softly on beat 1. Once steady, tap your knee on beats 2 and 3.",
    "Focus on the distance from root to third: 4 semitones for major, 3 for minor. Aim for five in a row."
  ],
  "thirdKicker": "01　/　HARMONY",
  "thirdTitle": "What separates a major and minor triad?",
  "thirdLead": "Hold the root and fifth steady, then lower the third by one semitone. C–E–G becomes C–E♭–G, narrowing the lower interval from four semitones to three.",
  "thirdDemoC": "▶ C Major",
  "thirdDemoCm": "▶ C Minor",
  "thirdTryTitle": "Apply the same rule to F",
  "thirdTryLead": "F major uses F, A, and C. If only one note moves, which note shifts and where?",
  "thirdTrySummary": "Reveal answer & test on piano",
  "thirdTryAns": "Lower A to A♭ while keeping F and C. Sing the half-step drop before playing.",
  "thirdDemoF": "▶ Compare F & Fm",
  "thirdCredit": "Instructor / Navisk Skywoofer · SkyWolf Academy\nSynthesized live with Glass Harmonics.",
  "toolsShowcaseKicker": "FLAGSHIP TOOLS　/　DEDICATED PAVILIONS",
  "toolsShowcaseTitle": "Three Interactive Halls",
  "toolsShowcaseLead": "Purpose-built theory, repertoire, and intonation utilities synced seamlessly across all 5 languages.",
  "toolCards": [
    {
      "href": "./encyclopedia.html",
      "badge": "ENCYCLOPEDIA",
      "title": "Music Encyclopedia & Path",
      "desc": "30 interactive terms with auto-drawn treble staff SVG, playable 17-white-key keyboard, and local progress tracker.",
      "cta": "Open Encyclopedia →"
    },
    {
      "href": "./repertoire.html",
      "badge": "ATRIUM SILENTII",
      "title": "Repertoire Atlas",
      "desc": "Pick tonight’s instruments and duration to match 107 curated works, rescue missing parts, and bridge straight to IMSLP.",
      "cta": "Open Repertoire Atlas →"
    },
    {
      "href": "./intonation.html",
      "badge": "SPECULUM BOREALE",
      "title": "Blind Intonation Mirror",
      "desc": "Needle-free blind reveal, 410–448 Hz free just-intonation drone, Stand View for distance reading, and PNG report cards.",
      "cta": "Open Intonation Mirror →"
    }
  ],
  "courseKicker": "02　/　PRIVATE LESSONS",
  "courseTitle": "1-on-1 Music Theory Lessons",
  "courseLead": "Navisk Skywoofer teaches Grade 1–8 theory for children, teens, and adults — whether preparing for exams or strengthening reading, rhythm, and harmony.",
  "bridgeTitle": "Know Jianpu (numbered notation)? Bridge to Staff",
  "bridgeLead": "Start from familiar melodies. In 1=C, map 1–3–5 to C–E–G; then shift to 1=F to see the same numbers become F–A–C before placing each note on the staff.",
  "bridgeBtnC": "▶ Hear 1=C (C–E–G)",
  "bridgeBtnF": "▶ Hear 1=F (F–A–C)",
  "calcTitle": "Estimate Single-Lesson Tuition",
  "lblGrade": "Grade",
  "lblMins": "Duration",
  "lblRegion": "Region",
  "opt30": "30 min",
  "opt60": "60 min",
  "optMY": "Malaysia (MYR)",
  "optTW": "Taiwan (TWD)",
  "btnCopyDraft": "Copy Inquiry Draft",
  "copiedToast": "Inquiry draft copied! Paste it once official contact channels open.",
  "tableTitle": "Grade 1–8 Per-Lesson Tuition",
  "thGrade": "Grade",
  "thMY": "Malaysia · MYR",
  "thTW": "Taiwan · TWD",
  "th30": "30 m",
  "th60": "60 m",
  "tableNote": "Malaysia and Taiwan are priced independently. Books and exam fees are separate. Contact for custom Jianpu bridge sessions.",
  "tableSource": "Compiled from Navisk Skywoofer’s rate sheet · Indonesia & global students welcome",
  "placeholderTitle": "Enrollment & Contact Channels (Placeholder)",
  "placeholderBadge": "Opening Soon",
  "placeholderDesc": "Unified academy email and messaging channels are being prepared alongside our upcoming domain. Use \"Copy Inquiry Draft\" to save your lesson request in the meantime.",
  "placeholderX": "Visit Navisk on X ↗",
  "ensembleKicker": "RESIDENT ENSEMBLE　/　PROVEN HERITAGE",
  "ensembleTitle": "MISOL Chamber Orchestra",
  "ensembleLead": "Remarkably, SkyWolf Academy (founded 2023) is seven years younger than its own resident ensemble. Founded June 28, 2016, MISOL Chamber Orchestra is the world’s first permanently organized Furry Fandom chamber orchestra with 10 continuous years and 70 resident members performing inside and outside the fandom.",
  "ensembleStats": [
    [
      "2016",
      "Ensemble Founded (7 yrs older)"
    ],
    [
      "70+",
      "Permanent Resident Members"
    ],
    [
      "10 Yrs",
      "Continuous Organization (2016–2026)"
    ]
  ],
  "ensembleCta": "Visit MISOL Chamber Orchestra ↗",
  "ensembleNote": "SkyWolf Academy leads education, acoustics labs, and music software; MISOL performs crossover and original concerts. Two independent flagship brands, one creative ecosystem.",
  "directorKicker": "03　/　NAVISK SKYWOOFER",
  "directorTitle": "Navisk Skywoofer",
  "directorLead": "Composer, music educator, and founder-conductor of MISOL Chamber Orchestra. In every lesson, we change one note first and listen together — once your ears know the answer, the notation makes effortless sense.",
  "directorSite": "Portfolio & Terms ↗",
  "directorYt": "YouTube Channel ↗",
  "originTitle": "How SkyWolf Academy Began",
  "originLead": "In 2022, a small circle gathered for music lessons. In 2023, SkyWolf Academy officially launched. After our first public lecture exceeded expectations, we brought every hands-on experiment, encyclopedia entry, and rehearsal tool online.",
  "originQuote": "HUNT FOR TRUTH\n\"Knowledge isn’t just read — it’s played.\"",
  "commSummary": "Composition Studio / Commission Estimator",
  "commLead": "First 60s starting at RM100 / NT$700 (Piano/Solo), RM120 / NT$900 (Electronic), RM160 / NT$1,200 (Chamber), RM240 / NT$1,800 (Orchestra).",
  "commKinds": [
    "Piano / Solo",
    "Electronic",
    "Chamber",
    "Orchestra"
  ],
  "commLblKind": "Ensemble",
  "commLblSecs": "Duration (sec)",
  "commNote": "Each started 30s beyond 60s adds one tier increment. Commercial rights, rush fees, and bespoke instrumentation quoted separately.",
  "commCopyBtn": "Copy Commission Brief",
  "commInvalid": "Enter an integer from 1 to 7200 seconds",
  "faqKicker": "FAQ　/　QUESTIONS",
  "faqTitle": "Frequently Asked Questions",
  "faqs": [
    [
      "Can total beginners or Jianpu readers join?",
      "Yes. We bridge directly from familiar melodies (1=C / 1=F) into standard staff notation and Grade 1–8 theory."
    ],
    [
      "Do you teach students across Malaysia, Taiwan, Indonesia, and worldwide?",
      "Yes! Our site supports Traditional Chinese, Simplified Chinese, English, Malay, and Indonesian, with flexible online time zones."
    ],
    [
      "How are SkyWolf Academy and MISOL Chamber Orchestra connected?",
      "SkyWolf Academy (2023) is the parent education & tools brand. MISOL (2016, 70 permanent members) is its older resident performance ensemble."
    ],
    [
      "Are Repertoire Atlas and Blind Intonation Mirror free?",
      "Completely free. Microphone pitch detection runs 100% locally in your browser — nothing is ever uploaded."
    ],
    [
      "Do tuition rates include textbooks or exam fees?",
      "No. Rates reflect single-lesson tuition only, priced independently for Malaysia (MYR) and Taiwan (TWD)."
    ],
    [
      "Why are contact links marked as placeholders?",
      "We are finalizing unified academy email and messaging channels under our upcoming domain. Use the one-click copy draft button anytime."
    ]
  ],
  "footerBrand": "SkyWolf Academy · 天狼學院",
  "navStem": "STEM Lab",
  "navEconomy": "Economy Lab",
  "navParty": "Party Lounge",
  "wingsKicker": "CROSS-DISCIPLINARY WINGS　/　OPEN WINGS",
  "wingsTitle": "Interactive wings extending from acoustics",
  "wingOpen": "Explore ↗",
  "wingSoon": "Coming Soon",
  "wingStemTitle": "STEM Lab",
  "wingStemDesc": "Chladni standing-wave sand plate and brass harmonograph — play with nodal symmetry and acoustic beats.",
  "wingEconTitle": "Economy & Accounting Wing",
  "wingEconDesc": "Double-entry brass balance scale, supply-demand elasticity, and creator cash-flow runway sandbox.",
  "wingPartyTitle": "Starlight Party Lounge",
  "wingPartyDesc": "Zero-server pass-and-play fun: wavelength dial guessing, shared-word prompts, and 30-second duels.",
  "footerBackTop": "Back to Top ↑",
  "searchPlaceholder": "Search tools, lessons, sections & 30 encyclopedia terms…",
  "searchEmpty": "No matches found. Try another keyword.",
  "encMetaTitle": "Music Encyclopedia & Learning Path｜SkyWolf Academy",
  "encBackHome": "← Back to SkyWolf Academy",
  "encKicker": "AETHERIA LIBRARY　/　ENCYCLOPEDIA",
  "encTitle": "Music Encyclopedia & Learning Path",
  "encLead": "Choose a goal to track progress, or tap any term for an auto-rendered treble staff, playable 17-key keyboard, and Glass Harmonics audio.",
  "encPathKicker": "SMART PATH",
  "encPathTitle": "Smart Learning Path",
  "encLblLevel": "Level",
  "encLblGoal": "Goal",
  "encLevels": [
    "Beginner",
    "Intermediate",
    "Exam Prep"
  ],
  "encGoals": {
    "reading": "Reading",
    "harmony": "Harmony",
    "rhythm": "Rhythm",
    "ear": "Ear Training"
  },
  "encDictKicker": "ENCYCLOPEDIA · 30 TERMS",
  "encDictTitle": "Interactive Music Encyclopedia",
  "encFilterPlaceholder": "Filter terms or definitions…",
  "encCats": {
    "all": "All",
    "intervals": "Intervals",
    "chords": "Chords",
    "scales": "Scales & Modes",
    "cadences": "Cadences & Meter"
  },
  "encKeysHint": "Highlighted keys show notes in this example. Click any key to audition.",
  "encPlay": "▶ Listen",
  "encFav": "☆ Bookmark",
  "encFaved": "★ Saved",
  "encMineKicker": "MY RECORDS",
  "encMineTitle": "My Local Records",
  "encMineNote": "Stored exclusively in this device’s browser localStorage. Never uploaded.",
  "encMineFav": "Bookmarks",
  "encMineRecent": "Recent",
  "encMineNone": "None yet",
  "encClear": "Clear Local Records",
  "navWorkshop": "Workshop",
  "navHalls": "Halls",
  "navGames": "Games",
  "navInstruments": "Instruments",
  "navTools": "Tools",
  "clockLive": "Live",
  "clockCycle": "2m Cycle",
  "clockManual": "Manual",
  "railActs": [
    "Overture",
    "Campus",
    "Workshop",
    "Halls",
    "Lessons",
    "Legacy"
  ],
  "drawerEnterStudio": "Open in Workshop ↓",
  "drawerOpenHall": "Enter Hall ↗",
  "drawerViewCourse": "View Lessons & Tuition ↓",
  "drawerViewMisol": "Explore Resident Ensemble ↓",
  "drawerClose": "Overview",
  "visitorPaths": [
    {
      "num": "01",
      "title": "Grade 1–8 Theory",
      "desc": "1-on-1 coaching with transparent MYR / TWD tuition",
      "cta": "View Lessons ↓",
      "target": "#act-course"
    },
    {
      "num": "02",
      "title": "Jianpu → Staff Bridge",
      "desc": "Audition 1=C / 1=F mappings right in place",
      "cta": "Try Bridge ↓",
      "target": "#jianpu-bridge"
    },
    {
      "num": "03",
      "title": "Free Acoustics & Tools",
      "desc": "Chord Strike game, 6 instrument simulators, 30-term encyclopedia, repertoire atlas & tuner",
      "cta": "Open Workshop ↓",
      "target": "#act-workshop"
    }
  ],
  "workshopKicker": "ACT III　/　UNIFIED INTERACTIVE WORKSHOP",
  "workshopTitle": "Test Every Hypothesis With Your Ears",
  "workshopLead": "Five core acoustics & theory engines united inside one seamless stage — switch tabs in place with zero scroll jumps.",
  "workshopTabs": [
    "01 Beat Lab",
    "02 Glass Piano",
    "03 Metronome",
    "04 Circle of 5ths",
    "05 Ear Quiz"
  ],
  "miniLessonsLabel": "Quick guided demos:",
  "hallsKicker": "DEDICATED HALLS　/　TOOLS",
  "hallsTitle": "Curated Conservatory Utilities",
  "hallsLead": "Each tool runs locally in your browser, free of charge, synchronized live across all five languages.",
  "courseActKicker": "ACT V　/　LESSONS & TRANSPARENT TUITION",
  "ladderSteps": [
    [
      "STEP 01",
      "Hear It First",
      "Build intuition through live chord and interval contrasts before memorizing rules."
    ],
    [
      "STEP 02",
      "Bridge Jianpu to Staff",
      "Map familiar numbered melodies (1=C / 1=F) cleanly onto the staff and keyboard."
    ],
    [
      "STEP 03",
      "Exams & Musicianship",
      "Progress steadily through Grade 1–8 theory while sharpening rhythm and ear skills."
    ]
  ],
  "bridgeNote": "Audition right here without scrolling away — watch how numbers map to pitches:",
  "legacyKicker": "ACT VI　/　HERITAGE & FOUNDER",
  "timeline": [
    [
      "2016",
      "MISOL Founded",
      "Launched June 28 as the first permanently organized Furry Fandom chamber orchestra."
    ],
    [
      "2022",
      "Founding Study Group",
      "A small circle gathered for lessons, inspiring our hands-on learning philosophy."
    ],
    [
      "2023",
      "SkyWolf Academy Launches",
      "Born under \"Hunt for Truth\" — 7 years younger than its own resident ensemble."
    ],
    [
      "2026",
      "A New Decade",
      "MISOL celebrates 10 years (70 members); SkyWolf Academy relaunches digitally."
    ]
  ],
  "overtureLabel": "SKYWOLF ACADEMY · AETHERIA",
  "navDulcimer": "Yangqin 402",
  "navSheng": "Sheng",
  "navKalimba": "Kalimba",
  "navChordStrike": "Chord Strike",
  "navDrum": "Ethereal Drum",
  "navPaigu": "Paigu",
  "navWhistle": "Whistle",
    "gameHallsKicker": "ACT IV　/　THEORY GAMES",
  "gameHallsTitle": "Internalize Harmony Through Play",
  "gameHallsLead": "Build chord instincts through real-time keyboard, pointer glissando, and MIDI combat with story cutscenes and a 7+1 campaign.",
  "gameImages": ["./img/game-chord-strike.jpg"],
  "gameCards": [
    {
      "href": "./chord-strike.html",
      "badge": "THEORY GAME · CHORD STRIKE",
      "title": "SkyWolf Chord Strike",
      "desc": "A piano-first rhythm harmony Roguelite: 7+1 Circle-of-Fifths stages, 3 endings, 10 interactive micro-tutorials, live MIDI/mic chord recognition, ship workshop, and 4-way codex.",
      "cta": "Launch Chord Strike →"
    }
  ],
  "instHallsKicker": "CONSERVATORY　/　INSTRUMENT SIMULATORS",
  "instHallsTitle": "Six Single-Screen Interactive Instruments",
  "instHallsLead": "Zero-scroll conservatory studios spanning plucked, free-reed, percussion, and woodwind instruments — with offline physical synthesis, MIDI, challenges, and PNG cards.",
  "instImages": [
    "./img/inst-dulcimer.jpg",
    "./img/inst-sheng.jpg",
    "./img/inst-kalimba.jpg",
    "./img/inst-ethereal-drum.jpg",
    "./img/inst-paigu.jpg",
    "./img/inst-tin-whistle.jpg"
  ],
  "instCards": [
    {
      "href": "./dulcimer.html",
      "badge": "WOLFDULCIMER 402",
      "title": "402 Yangqin & Hammered Dulcimer",
      "desc": "Switch between 402 Yangqin, 16/15 Hammered Dulcimer, and 5/2 Experimental layout with rolling-bead tuning, bamboo mallets, pitch map, and MIDI/WAV export.",
      "cta": "Open Dulcimer Studio →"
    },
    {
      "href": "./sheng.html",
      "badge": "WOLFSHENG STUDIO",
      "title": "Phoenix Sheng Free-Reed Studio",
      "desc": "Play the 21-reed Round Sheng, 36-key Square Sheng, and 17-pipe Gagaku Shō with floating Aitake cluster pads, blow/draw physics, and flutter/vibrato articulations.",
      "cta": "Open Sheng Studio →"
    },
    {
      "href": "./kalimba.html",
      "badge": "WOLFKALIMBA 21",
      "title": "21-Key Kalimba Roll Studio",
      "desc": "12 keys across Major, Natural Minor, and Harmonic Minor, 60fps falling-note Roll canvas, Wait Mode, Jianpu score editor, and 4 body resonances.",
      "cta": "Open Kalimba Studio →"
    },
    {
      "href": "./ethereal-drum.html",
      "badge": "ETHEREAL DRUM 15",
      "title": "Starripple Ethereal Drum Studio",
      "desc": "15-note G-major/E-minor steel tongue physical synthesis with 9 curated pieces, Piano Phase dual-ring visualizer, Zen challenge rings, and 4 metallic glazes.",
      "cta": "Open Ethereal Drum →"
    },
    {
      "href": "./paigu.html",
      "badge": "PAIGU STUDIO 5",
      "title": "Crimson Thunder Paigu Studio",
      "desc": "Five graduated lacquer drums with radial center-to-rim physics, L/R/Both sticking cues, tremolo rolls, same-stage waterfall challenge, and 5 pieces including 7/8 meter.",
      "cta": "Open Paigu Studio →"
    },
    {
      "href": "./tin-whistle.html",
      "badge": "TIN WHISTLE 6",
      "title": "Emerald Gale Tin Whistle Studio",
      "desc": "5 keys (incl. Low D) & 4 tube materials with fipple edge-tone physics, authentic C♮/C# cross-fingering, Cut/Tap/Roll ornaments, mic-free keys or YIN live mic & ABC notation.",
      "cta": "Open Tin Whistle →"
    }
  ],
  "hallImages": [
    "./img/hall-encyclopedia.jpg",
    "./img/hall-repertoire.jpg",
    "./img/hall-intonation.jpg"
  ],
    "draftTemplate": (price) => `Hello Navisk, I would like to inquire about 1-on-1 music theory lessons at SkyWolf Academy (${price}). My current level is __, my goal is __, and my preferred time zone/slots are __.`,
    "commTemplate": (kind, secs, est) => `Hello Navisk, I would like to request a composition/arrangement quote: ${kind}, approx. ${secs}s (estimate ${est}). Intended use/style: __, target deadline: __.`,
    "encMineProgress": (n, ear) => `Progress: ${n} step(s) completed${ear ? ' · Latest Ear Quiz ' + ear : ''}`
  },
  'ms': {
  "metaTitle": "Akademi SkyWolf｜Teori Muzik Interaktif, Makmal Akustik & Alat Orkestra",
  "brandTitle": "SkyWolf Academy",
  "brandSub": "MEMBURU KEBENARAN",
  "navExplore": "Teroka",
  "navCampus": "Kampus",
  "navStudio": "Studio",
  "navEncyclopedia": "Ensiklopedia",
  "navRepertoire": "Atlas Repertoir",
  "navIntonation": "Cermin Intonasi",
  "navCourse": "Kelas 1-ke-1",
  "navSearch": "Cari",
  "modeAuto": "Auto",
  "modeHigh": "Gerakan Penuh",
  "modeLow": "Ringan Statik",
  "heroKicker": "AKADEMI SKYWOLF　/　TEORI MUZIK & MAKMAL AKUSTIK",
  "heroTitle": "Memburu Kebenaran",
  "heroSubEn": "天狼學院 · SKYWOLF ACADEMY",
  "heroLead": "Bolehkah dua bunyi murni melahirkan denyutan ketiga?\nMelangkah ke Aetheria dan uji setiap teori dengan telinga anda.",
  "heroCta": "Mula Meneroka ↓",
  "heroGuide": "Baru di sini?",
  "heroTimeLabel": "Waktu",
  "timePeriods": [
    "Fajar",
    "Siang",
    "Senja",
    "Malam Berbintang"
  ],
  "orbLabel": "Putar teras kristal dan mainkan kord",
  "quickLabel": "AKSES PANTAS",
  "quickPiano": "Piano & Kord",
  "quickMetro": "Metronom",
  "quickFifths": "Bulatan Kelima",
  "quickEar": "Kuiz Telinga",
  "quickRep": "Atlas Repertoir ↗",
  "quickInt": "Cermin Intonasi ↗",
  "campusKicker": "KAMPUS AETHERIA　/　10 MERCUTANDA",
  "campusTitle": "Kampus Aetheria",
  "campusLead": "Seret untuk memutar pulau terapung. Pilih mana-mana bangunan untuk masuk ke kelas, makmal atau dewan orkestra.",
  "campusTourBtn": "▶ Lawatan Kampus",
  "campusDayNightBtn": "◐ Siang / Malam",
  "campusHintDefault": "Arahkan atau ketik bangunan untuk melihat fungsinya.",
  "landmarks": {
    "dict": [
      "Perpustakaan Ensiklopedia",
      "30 istilah muzik interaktif dengan staf & papan kekunci"
    ],
    "piano": [
      "Menara Piano",
      "Piano 25 kekunci dengan sintesis Glass Harmonics"
    ],
    "metro": [
      "Menara Loceng Tempo",
      "Meter 2/4, 3/4, 4/4, 6/8 & Tap Tempo"
    ],
    "ear": [
      "Astaka Pendengaran",
      "Kuiz triad major & minor dengan rekod skor"
    ],
    "fifth": [
      "Balai Cerap Kelima",
      "Bulatan Kelima interaktif & kord diatonik"
    ],
    "lab": [
      "Makmal Akustik",
      "Osiloskop frekuensi rentak 440 Hz & dwiton"
    ],
    "course": [
      "Balai Mentor",
      "Kelas teori Gred 1–8 & yuran MYR/TWD"
    ],
    "repertoire": [
      "Atrium Silentii",
      "Padanan repertoir songsang & pautan IMSLP"
    ],
    "intonation": [
      "Speculum Boreale",
      "Cermin intonasi buta & dron tulen 442Hz"
    ],
    "misol": [
      "Dewan Konsert MISOL",
      "Ensembel residen: 10 tahun, 70 ahli tetap"
    ]
  },
  "labKicker": "AETHERIA　/　MAKMAL AKUSTIK 01",
  "labTitle": "Mengapa dua bunyi panjang mempunyai degupan?",
  "labLead": "Dengar 440 Hz dahulu, kemudian tambah 442 Hz. Apabila dua gelombang saling menguat dan melemah, anda mendengar “frekuensi rentak”.",
  "labSingle": "440 Hz Sahaja",
  "labBoth": "▶ Tambah Nada Kedua",
  "labStop": "Henti",
  "labStateIdle": "Perlahankan kelantangan. Setiap pratonton berlangsung 6 saat; seret peluncur semasa bermain.",
  "labStateSingle": "Memainkan nada rujukan 440 Hz yang stabil.",
  "labStateBoth": "Memainkan dwiton — seret untuk mendengar rentak berubah.",
  "labStateStopped": "Dihentikan. Cuba samakan kedua-dua frekuensi.",
  "labScopeTitle": "Sampul Amplitud Gabungan / 1 saat",
  "labBeatNone": "Tiada rentak",
  "labBeatUnit": "Hz rentak",
  "labSecondTone": "Nada kedua",
  "labSameTone": "440 Hz unison",
  "guideKicker": "MULA DI SINI　/　PELAWAT BAHARU",
  "guideTitle": "Apa yang ingin anda fahami dahulu?",
  "guideLinks": [
    [
      "Mengapa menukar satu not mengubah rasa kord?",
      "Asas kord & pratonton ↗"
    ],
    [
      "Bagaimana mengetahui kord dalam sesuatu nada?",
      "Putar Bulatan Kelima ↗"
    ],
    [
      "Bagaimana mengira 3/4 berbanding 6/8?",
      "Tekanan & irama ↗"
    ],
    [
      "Tahu not angka (Jianpu), ingin beralih ke staf?",
      "Jambatan & kelas 1-ke-1 ↗"
    ]
  ],
  "studioKicker": "STUDIO LATIHAN　/　ENJIN GLASS HARMONICS",
  "studioTitle": "Studio Latihan Muzik",
  "tabs": [
    "Piano & Kord",
    "Metronom",
    "Kuiz Telinga",
    "Bulatan Kelima"
  ],
  "qualities": [
    "Triad Major",
    "Triad Minor",
    "Triad Berkurang",
    "Triad Bertambah",
    "Dominan ke-7"
  ],
  "btnArp": "Arpeggio",
  "btnBlock": "▶ Main Kord",
  "pianoHint": "Warna biru-hijau menandakan not kord. Ketik mana-mana kekunci untuk mendengar.",
  "btnStart": "Mula",
  "btnStop": "Henti",
  "btnTap": "Ketik Tempo",
  "meterHintNormal": "BPM mengikut krocet. Bandingkan 3/4 dengan 6/8 untuk rasa dua kumpulan tigaan.",
  "meterHint68": "BPM mengikut krocet bertitik. Enam lampu menunjukkan kuaver dengan tekanan pada 1 dan 4.",
  "earTitle": "Kuiz Triad Major & Minor",
  "earLead": "Dengar dahulu, kemudian pilih jenisnya. Anda boleh ulang dengar; hanya tekaan pertama dikira.",
  "earAsk": "▶ Soalan Baharu",
  "earNext": "Soalan Seterusnya",
  "earReplay": "Ulang Dengar",
  "earPointsPrefix": "Skor",
  "earRight": "Tepat!",
  "earWrong": "Cuba dengar lagi.",
  "circleMajorSuffix": "Major",
  "circleNoAcc": "Tiada syap atau flet",
  "circleSharp": "syap",
  "circleFlat": "flet",
  "circleRelMinor": "Minor relatif",
  "circleDesc": "Gerak ikut jam dari C ke G untuk tambah syap, atau lawan jam ke F untuk tambah flet. Cuba kesemua tujuh triad diatonik.",
  "circleHint": "Ketik kord untuk merasai kord mana yang terasa selesai.",
  "circleCadence": "▶ Bandingkan Dominan ke Tonik (V → I)",
  "lessonsKicker": "PELAJARAN MINI　/　3 MINIT",
  "lessonsTitle": "Pelajaran Mini",
  "lessonsLead": "Satu idea jelas setiap pelajaran — ketik untuk terus mencuba dalam studio.",
  "lessonCards": [
    [
      "01　HARMONI",
      "Cari not ketiga kord",
      "Banding C & Cm ↗"
    ],
    [
      "02　IRAMA",
      "Rasai tekanan detik 1 dalam 3/4",
      "Tepuk bersama metronom ↗"
    ],
    [
      "03　TELINGA",
      "Masih kenal bila tukar not akar?",
      "Cuba kuiz triad ↗"
    ]
  ],
  "lessonExplains": [
    "Dengar C–E–G, kemudian C–E♭–G. Hanya not tengah turun satu semiton. Cuba juga pada F major.",
    "Kira “satu, dua, tiga” dan tepuk pada detik pertama. Setelah stabil, ketuk lutut pada detik 2 dan 3.",
    "Fokus pada jarak akar ke not ketiga: 4 semiton (major), 3 semiton (minor). Sasarkan 5 jawapan tepat berturut-turut."
  ],
  "thirdKicker": "01　/　HARMONI",
  "thirdTitle": "Apa beza triad major dan minor?",
  "thirdLead": "Kekalkan not akar dan kelima, kemudian turunkan not ketiga sebanyak satu semiton. C–E–G menjadi C–E♭–G.",
  "thirdDemoC": "▶ C Major",
  "thirdDemoCm": "▶ C Minor",
  "thirdTryTitle": "Cuba peraturan ini pada F",
  "thirdTryLead": "F major terdiri daripada F, A dan C. Jika hanya satu not bergerak, not mana yang berubah?",
  "thirdTrySummary": "Lihat jawapan & uji pada piano",
  "thirdTryAns": "Turunkan A ke A♭, kekalkan F dan C. Nyanyikan perubahan separuh ton sebelum bermain.",
  "thirdDemoF": "▶ Banding F & Fm",
  "thirdCredit": "Pengajar / Navisk Skywoofer · Akademi SkyWolf\nSintesis langsung menggunakan Glass Harmonics.",
  "toolsShowcaseKicker": "ALAT UTAMA　/　TIGA BALAI INTERAKTIF",
  "toolsShowcaseTitle": "Tiga Balai Alat Muzik",
  "toolsShowcaseLead": "Alat teori, pencarian repertoir dan intonasi yang disegerakkan dalam semua 5 bahasa.",
  "toolCards": [
    {
      "href": "./encyclopedia.html",
      "badge": "ENSIKLOPEDIA",
      "title": "Ensiklopedia & Laluan Pintar",
      "desc": "30 istilah interaktif dengan staf trebel automatik, papan kekunci 17 kekunci putih & rekod tempatan.",
      "cta": "Buka Ensiklopedia →"
    },
    {
      "href": "./repertoire.html",
      "badge": "ATRIUM SILENTII",
      "title": "Atlas Repertoir",
      "desc": "Pilih instrumen hadir malam ini untuk memadankan 107 karya pilihan, gantian suara & pautan terus IMSLP.",
      "cta": "Buka Atlas Repertoir →"
    },
    {
      "href": "./intonation.html",
      "badge": "SPECULUM BOREALE",
      "title": "Cermin Intonasi Buta",
      "desc": "Pengesanan intonasi tanpa jarum, dron tulen 410–448 Hz, mod jarak jauh & kad laporan PNG.",
      "cta": "Buka Cermin Intonasi →"
    }
  ],
  "courseKicker": "02　/　KELAS PERSENDIRIAN",
  "courseTitle": "Kelas Teori Muzik 1-ke-1",
  "courseLead": "Navisk Skywoofer mengajar teori Gred 1–8 untuk kanak-kanak, remaja dan dewasa — sama ada untuk peperiksaan atau pengukuhan asas.",
  "bridgeTitle": "Biasa dengan not angka (Jianpu)? Beralih ke Staf",
  "bridgeLead": "Mulakan dengan melodi biasa. Dalam 1=C, padankan 1–3–5 ke C–E–G; kemudian tukar ke 1=F untuk melihat F–A–C sebelum memasukkannya ke dalam staf.",
  "bridgeBtnC": "▶ Dengar 1=C (C–E–G)",
  "bridgeBtnF": "▶ Dengar 1=F (F–A–C)",
  "calcTitle": "Anggaran Yuran Sejam / Sesi",
  "lblGrade": "Gred",
  "lblMins": "Tempoh",
  "lblRegion": "Wilayah",
  "opt30": "30 minit",
  "opt60": "60 minit",
  "optMY": "Malaysia (MYR)",
  "optTW": "Taiwan (TWD)",
  "btnCopyDraft": "Salin Draf Pertanyaan",
  "copiedToast": "Draf pertanyaan disalin! Tampal apabila saluran rasmi dibuka.",
  "tableTitle": "Yuran Setiap Sesi Gred 1–8",
  "thGrade": "Gred",
  "thMY": "Malaysia · MYR",
  "thTW": "Taiwan · TWD",
  "th30": "30 m",
  "th60": "60 m",
  "tableNote": "Harga Malaysia dan Taiwan ditetapkan secara berasingan. Buku dan yuran peperiksaan tidak termasuk.",
  "tableSource": "Berdasarkan kadar rasmi Navisk Skywoofer · Pelajar Indonesia & antarabangsa dialu-alukan",
  "placeholderTitle": "Saluran Hubungan & Pendaftaran (Placeholder)",
  "placeholderBadge": "Akan Datang",
  "placeholderDesc": "Saluran e-mel dan pemesejan rasmi sedang disatukan bersama domain baharu. Gunakan butang “Salin Draf Pertanyaan” buat sementara waktu.",
  "placeholderX": "Lawati X Navisk ↗",
  "ensembleKicker": "ENSEMBEL RESIDEN　/　REKOD PRESTASI",
  "ensembleTitle": "MISOL Chamber Orchestra",
  "ensembleLead": "Menariknya, Akademi SkyWolf (ditubuhkan 2023) tujuh tahun lebih muda daripada ensembel residennya sendiri. Ditubuhkan pada 28 Jun 2016, MISOL ialah orkestra kamar Furry Fandom pertama yang beroperasi secara berterusan selama 10 tahun dengan 70 ahli tetap.",
  "ensembleStats": [
    [
      "2016",
      "Tahun Ditubuhkan (7 thn lebih awal)"
    ],
    [
      "70+",
      "Ahli Tetap Sepanjang Tahun"
    ],
    [
      "10 Thn",
      "Organisasi Berterusan (2016–2026)"
    ]
  ],
  "ensembleCta": "Lawati Laman MISOL ↗",
  "ensembleNote": "Akademi SkyWolf memfokuskan pendidikan dan alat muzik; MISOL menumpukan persembahan silang budaya dan konsert asli.",
  "directorKicker": "03　/　NAVISK SKYWOOFER",
  "directorTitle": "Navisk Skywoofer",
  "directorLead": "Komposer, pendidik muzik, serta pengasas dan konduktor MISOL Chamber Orchestra. Dalam setiap kelas, kita ubah satu not dahulu dan dengar bersama-sama.",
  "directorSite": "Portfolio & Syarat ↗",
  "directorYt": "Saluran YouTube ↗",
  "originTitle": "Bagaimana Akademi SkyWolf Bermula",
  "originLead": "Pada 2022, sekumpulan kecil berkumpul belajar muzik. Pada 2023, Akademi SkyWolf dilancarkan secara rasmi. Kini kami membawa semua eksperimen, ensiklopedia dan alat latihan secara dalam talian.",
  "originQuote": "MEMBURU KEBENARAN\n“Ilmu bukan sekadar dibaca — ia dimainkan.”",
  "commSummary": "Studio Gubahan / Anggaran Tempahan Muzik",
  "commLead": "60 saat pertama bermula RM100 / NT$700 (Piano/Solo), RM120 / NT$900 (Elektronik), RM160 / NT$1,200 (Kamar), RM240 / NT$1,800 (Orkestra).",
  "commKinds": [
    "Piano / Solo",
    "Elektronik",
    "Muzik Kamar",
    "Orkestra"
  ],
  "commLblKind": "Ensembel",
  "commLblSecs": "Durasi (saat)",
  "commNote": "Setiap blok 30 saat selepas 60 saat pertama menambah kadar tambahan. Hak komersial dan kerja segera dibincang berasingan.",
  "commCopyBtn": "Salin Draf Tempahan",
  "commInvalid": "Masukkan nombor bulat antara 1 hingga 7200 saat",
  "faqKicker": "FAQ　/　SOALAN LAZIM",
  "faqTitle": "Soalan Lazim",
  "faqs": [
    [
      "Bolehkah pelajar baharu atau pembaca Jianpu menyertai?",
      "Ya. Kami membimbing terus daripada melodi biasa (1=C / 1=F) kepada notasi staf dan teori Gred 1–8."
    ],
    [
      "Adakah kelas dalam talian dibuka untuk Malaysia, Taiwan & Indonesia?",
      "Ya! Laman ini menyokong 5 bahasa termasuk Bahasa Melayu dan Indonesia dengan jadual zon masa fleksibel."
    ],
    [
      "Apakah hubungan Akademi SkyWolf dan MISOL?",
      "Akademi SkyWolf (2023) ialah jenama induk pendidikan & alat muzik; MISOL (2016, 70 ahli tetap) ialah orkestra residen kami."
    ],
    [
      "Adakah Atlas Repertoir & Cermin Intonasi percuma?",
      "Percuma sepenuhnya. Analisis mikrofon diproses 100% dalam pelayar anda tanpa muat naik audio."
    ],
    [
      "Adakah yuran termasuk buku dan peperiksaan?",
      "Tidak. Jadual merujuk yuran sesi pengajaran sahaja bagi Malaysia (MYR) dan Taiwan (TWD)."
    ],
    [
      "Mengapa saluran hubungan bertanda Placeholder?",
      "Kami sedang menyiapkan e-mel dan aplikasi rasmi bagi domain baharu. Anda boleh salin draf pertanyaan dahulu."
    ]
  ],
  "footerBrand": "SkyWolf Academy · 天狼學院",
  "navStem": "Makmal STEM",
  "navEconomy": "Ekonomi & Akaun",
  "navParty": "Ruang Parti",
  "wingsKicker": "SAYAP RENTAS BIDANG　/　OPEN WINGS",
  "wingsTitle": "Ruang interaktif yang berkembang daripada akustik",
  "wingOpen": "Terokai ↗",
  "wingSoon": "Akan Datang",
  "wingStemTitle": "Makmal STEM",
  "wingStemDesc": "Plat pasir gelombang pegun Chladni dan harmonograf loyang — mainkan garis nod dan rentak bunyi.",
  "wingEconTitle": "Ruang Ekonomi & Perakaunan",
  "wingEconDesc": "Neraca loyang catatan bergu, keanjalan penawaran-permintaan dan aliran tunai pencipta.",
  "wingPartyTitle": "Ruang Parti Bintang",
  "wingPartyDesc": "Permainan tanpa pelayan: dail panjang gelombang, teka kata bersama dan cabaran 30 saat.",
  "footerBackTop": "Kembali ke Atas ↑",
  "searchPlaceholder": "Cari alat, kelas, bahagian & 30 istilah…",
  "searchEmpty": "Tiada hasil ditemui. Cuba kata kunci lain.",
  "encMetaTitle": "Ensiklopedia Muzik & Laluan Pintar｜SkyWolf Academy",
  "encBackHome": "← Kembali ke Akademi SkyWolf",
  "encKicker": "PERPUSTAKAAN AETHERIA　/　ENSIKLOPEDIA",
  "encTitle": "Ensiklopedia Muzik & Laluan Pintar",
  "encLead": "Pilih matlamat untuk menjejak kemajuan, atau ketik mana-mana istilah untuk melihat staf trebel, papan kekunci 17 kekunci dan audio Glass Harmonics.",
  "encPathKicker": "LALUAN PINTAR",
  "encPathTitle": "Laluan Pembelajaran Pintar",
  "encLblLevel": "Tahap",
  "encLblGoal": "Matlamat",
  "encLevels": [
    "Asas",
    "Pertengahan",
    "Persediaan Ujian"
  ],
  "encGoals": {
    "reading": "Membaca Skor",
    "harmony": "Harmoni",
    "rhythm": "Irama",
    "ear": "Latihan Telinga"
  },
  "encDictKicker": "ENSIKLOPEDIA · 30 ISTILAH",
  "encDictTitle": "Ensiklopedia Muzik Interaktif",
  "encFilterPlaceholder": "Tapis istilah atau penerangan…",
  "encCats": {
    "all": "Semua",
    "intervals": "Jeda Nada",
    "chords": "Kord",
    "scales": "Skel & Mod",
    "cadences": "Kaden & Meter"
  },
  "encKeysHint": "Kekunci berlorek menunjukkan not contoh. Ketik mana-mana kekunci untuk mendengar.",
  "encPlay": "▶ Dengar",
  "encFav": "☆ Simpan",
  "encFaved": "★ Disimpan",
  "encMineKicker": "REKOD SAYA",
  "encMineTitle": "Rekod Pembelajaran Tempatan",
  "encMineNote": "Semua data disimpan hanya dalam pelayar peranti ini dan tidak pernah dimuat naik.",
  "encMineFav": "Simpanan",
  "encMineRecent": "Terkini",
  "encMineNone": "Belum ada",
  "encClear": "Padam Rekod Tempatan",
  "navWorkshop": "Bengkel",
  "navHalls": "Balai Alat",
  "navGames": "Permainan",
  "navInstruments": "Instrumen",
  "navTools": "Alat Kecil",
  "clockLive": "Langsung",
  "clockCycle": "Kitaran 2m",
  "clockManual": "Manual",
  "railActs": [
    "Pembukaan",
    "Kampus",
    "Bengkel",
    "Balai",
    "Kelas",
    "Warisan"
  ],
  "drawerEnterStudio": "Buka di Bengkel ↓",
  "drawerOpenHall": "Masuk ke Balai ↗",
  "drawerViewCourse": "Lihat Kelas & Yuran ↓",
  "drawerViewMisol": "Lihat Ensembel Residen ↓",
  "drawerClose": "Gambaran",
  "visitorPaths": [
    {
      "num": "01",
      "title": "Teori Gred 1–8",
      "desc": "Kelas 1-ke-1 dengan yuran telus MYR / TWD",
      "cta": "Lihat Kelas ↓",
      "target": "#act-course"
    },
    {
      "num": "02",
      "title": "Jianpu → Staf",
      "desc": "Bandingkan 1=C / 1=F terus di sini",
      "cta": "Cuba Jambatan ↓",
      "target": "#jianpu-bridge"
    },
    {
      "num": "03",
      "title": "Alat Muzik Percuma",
      "desc": "Permainan Chord Strike, 6 simulator instrumen, ensiklopedia, atlas repertoir & penala",
      "cta": "Buka Bengkel ↓",
      "target": "#act-workshop"
    }
  ],
  "workshopKicker": "BABAK III　/　BENGKEL INTERAKTIF BERSEPADU",
  "workshopTitle": "Uji Setiap Teori Dengan Telinga Anda",
  "workshopLead": "Lima enjin akustik & teori disatukan dalam satu pentas — tukar tab tanpa melompat halaman.",
  "workshopTabs": [
    "01 Makmal Rentak",
    "02 Piano Kaca",
    "03 Metronom",
    "04 Bulatan Ke-5",
    "05 Kuiz Telinga"
  ],
  "miniLessonsLabel": "Demo pantas:",
  "hallsKicker": "BALAI KHAS　/　ALAT KECIL",
  "hallsTitle": "Alat Muzik Praktikal Bersepadu",
  "hallsLead": "Setiap alat berjalan terus dalam pelayar secara percuma dan segerak dalam 5 bahasa.",
  "courseActKicker": "BABAK V　/　KELAS & YURAN TELUS",
  "ladderSteps": [
    [
      "LANGKAH 01",
      "Dengar Dahulu",
      "Bina intuisi melalui perbandingan kord sebelum menghafal peraturan."
    ],
    [
      "LANGKAH 02",
      "Jianpu ke Staf",
      "Petakan melodi angka biasa (1=C / 1=F) terus ke atas staf dan kekunci."
    ],
    [
      "LANGKAH 03",
      "Peperiksaan & Praktis",
      "Kemajuan mantap Gred 1–8 sambil mengasah irama dan pendengaran."
    ]
  ],
  "bridgeNote": "Dengar terus di sini tanpa halaman melompat:",
  "legacyKicker": "BABAK VI　/　WARISAN & PENGASAS",
  "timeline": [
    [
      "2016",
      "MISOL Ditubuhkan",
      "Dilancarkan 28 Jun sebagai orkestra kamar Furry Fandom tetap pertama di dunia."
    ],
    [
      "2022",
      "Kumpulan Asas",
      "Beberapa pelajar berkumpul memulakan falsafah pembelajaran praktikal."
    ],
    [
      "2023",
      "Akademi SkyWolf Rasmi",
      "Berteraskan “Memburu Kebenaran” — 7 tahun lebih muda daripada orkestra residennya."
    ],
    [
      "2026",
      "Dekad Baharu",
      "MISOL meraikan 10 tahun (70 ahli tetap); Akademi SkyWolf tampil digital sepenuhnya."
    ]
  ],
  "overtureLabel": "SKYWOLF ACADEMY · AETHERIA",
  "navDulcimer": "Yangqin 402",
  "navSheng": "Sheng",
  "navKalimba": "Kalimba",
  "navChordStrike": "Chord Strike",
  "navDrum": "Gendang Eter",
  "navPaigu": "Paigu",
  "navWhistle": "Suling",
    "gameHallsKicker": "BABAK IV　/　PERMAINAN TEORI",
  "gameHallsTitle": "Kuasai Harmoni Melalui Permainan",
  "gameHallsLead": "Bina naluri kord melalui papan kekunci masa nyata, MIDI, babak cerita dan kempen 7+1 tanpa rasa bosan.",
  "gameImages": ["./img/game-chord-strike.jpg"],
  "gameCards": [
    {
      "href": "./chord-strike.html",
      "badge": "THEORY GAME · CHORD STRIKE",
      "title": "SkyWolf Chord Strike",
      "desc": "Permainan Roguelite harmoni piano: 7+1 tahap Lingkaran Kelima, 3 pengakhiran, 10 tutorial mikro interaktif, pengecaman MIDI/mikrofon dan kodeks 4 arah.",
      "cta": "Mulakan Chord Strike →"
    }
  ],
  "instHallsKicker": "KONSERVATORI　/　SIMULATOR INSTRUMEN",
  "instHallsTitle": "Enam Simulator Instrumen Satu Skrin",
  "instHallsLead": "Studio tanpa tatal merangkumi instrumen petik, lidah bebas, perkusi dan tiup kayu dengan sintesis fizik luar talian, MIDI dan kad laporan PNG.",
  "instImages": [
    "./img/inst-dulcimer.jpg",
    "./img/inst-sheng.jpg",
    "./img/inst-kalimba.jpg",
    "./img/inst-ethereal-drum.jpg",
    "./img/inst-paigu.jpg",
    "./img/inst-tin-whistle.jpg"
  ],
  "instCards": [
    {
      "href": "./dulcimer.html",
      "badge": "WOLFDULCIMER 402",
      "title": "Studio Yangqin 402 & Dulcimer",
      "desc": "Tukar antara Yangqin 402, Dulcimer 16/15 dan Eksperimen 5/2 dengan talaan manik, teknik buluh, peta nada dan eksport MIDI/WAV.",
      "cta": "Buka Studio Yangqin →"
    },
    {
      "href": "./sheng.html",
      "badge": "WOLFSHENG STUDIO",
      "title": "Studio Sheng Phoenix",
      "desc": "Sheng bulat 21-lidah, Sheng persegi 36-kekunci dan Shō 17-paip Gagaku dengan pad kord Aitake terapung, hembus/sedut dan teknik getaran.",
      "cta": "Buka Studio Sheng →"
    },
    {
      "href": "./kalimba.html",
      "badge": "WOLFKALIMBA 21",
      "title": "Studio Kalimba 21 Kekunci",
      "desc": "12 nada × Major / Minor Asli / Minor Harmonik, gulungan nota 60fps, Mod Tunggu, editor Jianpu dan 4 bahan resonans badan.",
      "cta": "Buka Studio Kalimba →"
    },
    {
      "href": "./ethereal-drum.html",
      "badge": "ETHEREAL DRUM 15",
      "title": "Studio Gendang Eter 15 Nada",
      "desc": "Sintesis lidah keluli G major / E minor dengan 9 karya, visualisasi Piano Phase dwi-gelang, cabaran Zen dan 4 kemasan logam.",
      "cta": "Buka Gendang Eter →"
    },
    {
      "href": "./paigu.html",
      "badge": "PAIGU STUDIO 5",
      "title": "Studio Paigu 5 Gendang",
      "desc": "Lima gendang lakuar dengan fizik jejari tengah-ke-rim, panduan tangan L/R/Bersama, roll tremolo, cabaran air terjun di pentas sama dan 5 karya termasuk 7/8.",
      "cta": "Buka Studio Paigu →"
    },
    {
      "href": "./tin-whistle.html",
      "badge": "TIN WHISTLE 6",
      "title": "Studio Suling Tin Ireland 6 Lubang",
      "desc": "5 nada (termasuk Low D) & 4 bahan tiub dengan fizik tiupan, jari silang C♮/C#, hiasan Cut/Tap/Roll, papan kekunci atau mikrofon YIN serta notasi ABC.",
      "cta": "Buka Studio Suling →"
    }
  ],
  "hallImages": [
    "./img/hall-encyclopedia.jpg",
    "./img/hall-repertoire.jpg",
    "./img/hall-intonation.jpg"
  ],
    "draftTemplate": (price) => `Salam Navisk, saya berminat dengan kelas teori muzik 1-ke-1 Akademi SkyWolf (${price}). Tahap semasa saya ialah __, matlamat saya __, dan zon masa/waktu sesuai ialah __.`,
    "commTemplate": (kind, secs, est) => `Salam Navisk, saya ingin meminta sebut harga gubahan/susunan: ${kind}, kira-kira ${secs} saat (anggaran ${est}). Kegunaan/gaya: __, tarikh sasaran: __.`,
    "encMineProgress": (n, ear) => `Kemajuan: ${n} langkah selesai${ear ? ' · Skor Kuiz Telinga terkini ' + ear : ''}`
  },
  'id': {
  "metaTitle": "Akademi SkyWolf｜Teori Musik Interaktif, Lab Akustik & Alat Orkestra",
  "brandTitle": "SkyWolf Academy",
  "brandSub": "MEMBURU KEBENARAN",
  "navExplore": "Jelajahi",
  "navCampus": "Kampus",
  "navStudio": "Studio",
  "navEncyclopedia": "Ensiklopedia",
  "navRepertoire": "Atlas Repertoar",
  "navIntonation": "Cermin Intonasi",
  "navCourse": "Kelas 1-on-1",
  "navSearch": "Cari",
  "modeAuto": "Otomatis",
  "modeHigh": "Animasi Penuh",
  "modeLow": "Ringan Statis",
  "heroKicker": "AKADEMI SKYWOLF　/　TEORI MUSIK & LAB AKUSTIK",
  "heroTitle": "Memburu Kebenaran",
  "heroSubEn": "天狼學院 · SKYWOLF ACADEMY",
  "heroLead": "Bisakah dua nada murni melahirkan detak ketiga?\nMasuki Aetheria dan buktikan setiap teori dengan telingamu.",
  "heroCta": "Mulai Menjelajah ↓",
  "heroGuide": "Baru di sini?",
  "heroTimeLabel": "Waktu",
  "timePeriods": [
    "Fajar",
    "Siang",
    "Senja",
    "Malam Berbintang"
  ],
  "orbLabel": "Putar inti kristal dan mainkan akord",
  "quickLabel": "AKSES CEPAT",
  "quickPiano": "Piano & Akord",
  "quickMetro": "Metronom",
  "quickFifths": "Lingkaran Kwint",
  "quickEar": "Kuis Telinga",
  "quickRep": "Atlas Repertoar ↗",
  "quickInt": "Cermin Intonasi ↗",
  "campusKicker": "KAMPUS AETHERIA　/　10 BANGUNAN",
  "campusTitle": "Kampus Aetheria",
  "campusLead": "Seret untuk memutar pulau melayang. Pilih bangunan mana saja untuk menuju kelas, lab, atau gedung orkestra.",
  "campusTourBtn": "▶ Tur Kampus",
  "campusDayNightBtn": "◐ Siang / Malam",
  "campusHintDefault": "Arahkan atau ketuk bangunan untuk melihat isinya.",
  "landmarks": {
    "dict": [
      "Perpustakaan Ensiklopedia",
      "30 istilah musik interaktif dengan paranada & tuts"
    ],
    "piano": [
      "Menara Piano",
      "Piano 25 tuts dengan sintesis Glass Harmonics"
    ],
    "metro": [
      "Menara Lonceng Tempo",
      "Birama 2/4, 3/4, 4/4, 6/8 & Tap Tempo"
    ],
    "ear": [
      "Paviliun Pendengaran",
      "Kuis triad mayor & minor dengan catatan skor"
    ],
    "fifth": [
      "Observatorium Kwint",
      "Lingkaran Kwint interaktif & akord diatonis"
    ],
    "lab": [
      "Lab Akustik",
      "Osiloskop frekuensi layangan 440 Hz & dua nada"
    ],
    "course": [
      "Balai Mentor",
      "Les teori Grade 1–8 & biaya MYR/TWD"
    ],
    "repertoire": [
      "Atrium Silentii",
      "Pencari repertoar terbalik & tautan IMSLP"
    ],
    "intonation": [
      "Speculum Boreale",
      "Cermin intonasi buta & drone murni 442Hz"
    ],
    "misol": [
      "Gedung Konser MISOL",
      "Ansambel residen: 10 tahun, 70 anggota tetap"
    ]
  },
  "labKicker": "AETHERIA　/　LAB AKUSTIK 01",
  "labTitle": "Mengapa dua nada panjang terasa berdenyut?",
  "labLead": "Dengar 440 Hz dulu, lalu tambahkan 442 Hz. Saat dua gelombang saling menguatkan dan melemah, terdengar “frekuensi layangan” (beat).",
  "labSingle": "Hanya 440 Hz",
  "labBoth": "▶ Tambah Nada Kedua",
  "labStop": "Berhenti",
  "labStateIdle": "Kecilkan volume terlebih dulu. Pratinjau berlangsung 6 detik; geser kontrol saat bermain.",
  "labStateSingle": "Memutar nada referensi 440 Hz yang stabil.",
  "labStateBoth": "Memutar dua nada — geser untuk mendengar perubahan denyut.",
  "labStateStopped": "Berhenti. Coba samakan kedua frekuensi.",
  "labScopeTitle": "Selubung Amplitudo Gabungan / 1 detik",
  "labBeatNone": "Tanpa layangan",
  "labBeatUnit": "Hz layangan",
  "labSecondTone": "Nada kedua",
  "labSameTone": "440 Hz unison",
  "guideKicker": "MULAI DI SINI　/　PENGUNJUNG BARU",
  "guideTitle": "Apa yang ingin kamu pahami dulu?",
  "guideLinks": [
    [
      "Mengapa menggeser satu not mengubah suasana akord?",
      "Dasar akord & audio ↗"
    ],
    [
      "Bagaimana tahu akord apa saja dalam satu tangga nada?",
      "Putar Lingkaran Kwint ↗"
    ],
    [
      "Bagaimana membedakan rasa 3/4 dan 6/8?",
      "Aksen & ritme ↗"
    ],
    [
      "Bisa not angka, ingin beralih ke not balok?",
      "Jembatan & les 1-on-1 ↗"
    ]
  ],
  "studioKicker": "STUDIO LATIHAN　/　MESIN GLASS HARMONICS",
  "studioTitle": "Studio Latihan Musik",
  "tabs": [
    "Piano & Akord",
    "Metronom",
    "Kuis Telinga",
    "Lingkaran Kwint"
  ],
  "qualities": [
    "Triad Mayor",
    "Triad Minor",
    "Triad Diminished",
    "Triad Augmented",
    "Dominan 7"
  ],
  "btnArp": "Arpeggio",
  "btnBlock": "▶ Mainkan Akord",
  "pianoHint": "Warna biru-hijau menandai nada akord. Ketuk tuts mana saja untuk mendengar.",
  "btnStart": "Mulai",
  "btnStop": "Berhenti",
  "btnTap": "Ketuk Tempo",
  "meterHintNormal": "BPM memakai not seperempat. Bandingkan 3/4 dengan 6/8 untuk merasakan dua grup tigaan.",
  "meterHint68": "BPM memakai not seperempat bertitik. Enam lampu menampilkan not seperdelapan beraksen di 1 dan 4.",
  "earTitle": "Kuis Triad Mayor & Minor",
  "earLead": "Dengar dulu lalu pilih jenisnya. Boleh diputar ulang; hanya jawaban pertama yang dihitung.",
  "earAsk": "▶ Soal Baru",
  "earNext": "Soal Berikutnya",
  "earReplay": "Putar Ulang",
  "earPointsPrefix": "Skor",
  "earRight": "Benar!",
  "earWrong": "Dengarkan lagi.",
  "circleMajorSuffix": "Mayor",
  "circleNoAcc": "Tanpa kres atau mol",
  "circleSharp": "kres",
  "circleFlat": "mol",
  "circleRelMinor": "Minor relatif",
  "circleDesc": "Bergerak searah jarum jam dari C ke G menambah kres; berlawanan ke F menambah mol. Coba tujuh triad diatonisnya.",
  "circleHint": "Ketuk akord untuk merasakan mana yang paling terasa selesai.",
  "circleCadence": "▶ Bandingkan Dominan ke Tonika (V → I)",
  "lessonsKicker": "PELAJARAN MINI　/　3 MENIT",
  "lessonsTitle": "Pelajaran Mini",
  "lessonsLead": "Satu konsep per pelajaran — ketuk untuk langsung mendengarkan di studio.",
  "lessonCards": [
    [
      "01　HARMONI",
      "Temukan nada ke-3 akord",
      "Bandingkan C & Cm ↗"
    ],
    [
      "02　RITME",
      "Rasakan ketukan kuat di 3/4",
      "Tepuk bareng metronom ↗"
    ],
    [
      "03　TELINGA",
      "Masih kenal saat nada akar berganti?",
      "Coba kuis triad ↗"
    ]
  ],
  "lessonExplains": [
    "Dengar C–E–G, lalu C–E♭–G. Hanya nada tengah yang turun satu semiton. Coba aturan ini pada F mayor.",
    "Hitung “satu, dua, tiga” dan tepuk di ketukan pertama. Setelah stabil, ketuk lutut di ketukan 2 dan 3.",
    "Perhatikan jarak akar ke nada ketiga: 4 semiton (mayor), 3 semiton (minor). Targetkan 5 benar berturut-turut."
  ],
  "thirdKicker": "01　/　HARMONI",
  "thirdTitle": "Apa bedanya triad mayor dan minor?",
  "thirdLead": "Tahan nada akar dan kwint, lalu turunkan nada ketiganya setengah laras. C–E–G berubah menjadi C–E♭–G.",
  "thirdDemoC": "▶ C Mayor",
  "thirdDemoCm": "▶ C Minor",
  "thirdTryTitle": "Terapkan aturan yang sama pada F",
  "thirdTryLead": "F mayor terdiri dari F, A, dan C. Jika hanya satu nada bergerak, nada mana yang berubah?",
  "thirdTrySummary": "Lihat jawaban & uji di piano",
  "thirdTryAns": "Turunkan A ke A♭, pertahankan F dan C. Nyanyikan dulu sebelum memainkannya.",
  "thirdDemoF": "▶ Bandingkan F & Fm",
  "thirdCredit": "Pengajar / Navisk Skywoofer · Akademi SkyWolf\nSintesis langsung dengan Glass Harmonics.",
  "toolsShowcaseKicker": "ALAT UTAMA　/　TIGA BALAI INTERAKTIF",
  "toolsShowcaseTitle": "Tiga Balai Alat Musik",
  "toolsShowcaseLead": "Alat teori, pencarian repertoar, dan intonasi yang sinkron penuh dalam 5 bahasa.",
  "toolCards": [
    {
      "href": "./encyclopedia.html",
      "badge": "ENSIKLOPEDIA",
      "title": "Ensiklopedia & Jalur Pintar",
      "desc": "30 istilah interaktif dengan paranada otomatis, keyboard 17 tuts putih & catatan lokal.",
      "cta": "Buka Ensiklopedia →"
    },
    {
      "href": "./repertoire.html",
      "badge": "ATRIUM SILENTII",
      "title": "Atlas Repertoar",
      "desc": "Pilih instrumen yang hadir untuk mencocokkan 107 karya pilihan, penggantian suara & tautan IMSLP.",
      "cta": "Buka Atlas Repertoar →"
    },
    {
      "href": "./intonation.html",
      "badge": "SPECULUM BOREALE",
      "title": "Cermin Intonasi Buta",
      "desc": "Latihan intonasi tanpa jarum, drone murni 410–448 Hz, mode jarak jauh & kartu laporan PNG.",
      "cta": "Buka Cermin Intonasi →"
    }
  ],
  "courseKicker": "02　/　LES PRIVAT",
  "courseTitle": "Les Privat Teori Musik",
  "courseLead": "Navisk Skywoofer mengajar teori Grade 1–8 untuk anak, remaja, dan dewasa — baik untuk ujian maupun memperkuat membaca not, ritme, dan harmoni.",
  "bridgeTitle": "Terbiasa not angka (Jianpu)? Beralih ke not balok",
  "bridgeLead": "Mulai dari melodi yang akrab. Di 1=C, cocokkan 1–3–5 ke C–E–G; lalu geser ke 1=F agar terlihat menjadi F–A–C sebelum masuk ke paranada.",
  "bridgeBtnC": "▶ Dengar 1=C (C–E–G)",
  "bridgeBtnF": "▶ Dengar 1=F (F–A–C)",
  "calcTitle": "Hitung Estimasi Biaya Per Sesi",
  "lblGrade": "Grade",
  "lblMins": "Durasi",
  "lblRegion": "Wilayah",
  "opt30": "30 menit",
  "opt60": "60 menit",
  "optMY": "Malaysia (MYR)",
  "optTW": "Taiwan (TWD)",
  "btnCopyDraft": "Salin Draf Pertanyaan",
  "copiedToast": "Draf tersalin! Tempelkan saat kanal resmi sudah dibuka.",
  "tableTitle": "Biaya Per Sesi Grade 1–8",
  "thGrade": "Grade",
  "thMY": "Malaysia · MYR",
  "thTW": "Taiwan · TWD",
  "th30": "30 m",
  "th60": "60 m",
  "tableNote": "Harga Malaysia dan Taiwan independen. Buku dan biaya ujian terpisah. Siswa Indonesia dipersilakan bertanya untuk jadwal daring.",
  "tableSource": "Disusun dari daftar resmi Navisk Skywoofer",
  "placeholderTitle": "Kanal Kontak & Pendaftaran (Placeholder)",
  "placeholderBadge": "Segera Hadir",
  "placeholderDesc": "Email dan kanal pesan resmi sedang disiapkan bersama domain baru. Silakan gunakan tombol “Salin Draf Pertanyaan” terlebih dahulu.",
  "placeholderX": "Kunjungi X Navisk ↗",
  "ensembleKicker": "ANSAMBEL RESIDEN　/　REKAM JEJAK",
  "ensembleTitle": "MISOL Chamber Orchestra",
  "ensembleLead": "Menariknya, Akademi SkyWolf (berdiri 2023) tujuh tahun lebih muda dari ansambel residennya sendiri. Berdiri 28 Juni 2016, MISOL adalah orkestra kamar Furry Fandom pertama yang aktif terus-menerus selama 10 tahun dengan 70 anggota tetap.",
  "ensembleStats": [
    [
      "2016",
      "Tahun Berdiri (7 thn lebih tua)"
    ],
    [
      "70+",
      "Anggota Tetap Sepanjang Tahun"
    ],
    [
      "10 Thn",
      "Organisasi Berkelanjutan (2016–2026)"
    ]
  ],
  "ensembleCta": "Kunjungi Situs MISOL ↗",
  "ensembleNote": "Akademi SkyWolf fokus pada edukasi dan alat musik; MISOL berfokus pada konser lintas genre dan karya orisinal.",
  "directorKicker": "03　/　NAVISK SKYWOOFER",
  "directorTitle": "Navisk Skywoofer",
  "directorLead": "Komposer, pengajar musik, serta pendiri dan konduktor MISOL Chamber Orchestra. Di kelas, kita ubah satu nada dulu dan dengarkan bersama — saat telinga sudah paham, notasi pun terasa mudah.",
  "directorSite": "Portofolio & Ketentuan ↗",
  "directorYt": "Kanal YouTube ↗",
  "originTitle": "Awal Mula Akademi SkyWolf",
  "originLead": "Tahun 2022 beberapa murid berkumpul belajar musik. Tahun 2023 Akademi SkyWolf resmi berdiri. Kini semua eksperimen, ensiklopedia, dan alat latihan hadir daring untuk siapa saja.",
  "originQuote": "MEMBURU KEBENARAN\n“Pengetahuan tidak sekadar dibaca — ia dimainkan.”",
  "commSummary": "Studio Komposisi / Estimasi Pesanan Musik",
  "commLead": "60 detik pertama mulai RM100 / NT$700 (Piano/Solo), RM120 / NT$900 (Elektronik), RM160 / NT$1.200 (Kamar), RM240 / NT$1.800 (Orkestra).",
  "commKinds": [
    "Piano / Solo",
    "Elektronik",
    "Musik Kamar",
    "Orkestra"
  ],
  "commLblKind": "Ansambel",
  "commLblSecs": "Durasi (detik)",
  "commNote": "Setiap kelipatan 30 detik setelah 60 detik pertama menambah satu tingkat biaya. Hak komersial dan tenggat cepat dibahas terpisah.",
  "commCopyBtn": "Salin Draf Pesanan",
  "commInvalid": "Masukkan angka bulat antara 1 hingga 7200 detik",
  "faqKicker": "FAQ　/　PERTANYAAN UMUM",
  "faqTitle": "Pertanyaan Umum",
  "faqs": [
    [
      "Apakah pemula atau pembaca not angka boleh ikut?",
      "Boleh. Kami menjembatani langsung dari melodi akrab (1=C / 1=F) menuju not balok dan teori Grade 1–8."
    ],
    [
      "Apakah tersedia kelas daring untuk Indonesia, Malaysia & Taiwan?",
      "Ya! Situs ini mendukung 5 bahasa termasuk Bahasa Indonesia dan Melayu dengan jadwal zona waktu fleksibel."
    ],
    [
      "Apa hubungan Akademi SkyWolf dengan MISOL?",
      "Akademi SkyWolf (2023) adalah brand induk edukasi & alat musik; MISOL (2016, 70 anggota tetap) adalah orkestra residen kami."
    ],
    [
      "Apakah Atlas Repertoar & Cermin Intonasi gratis?",
      "Gratis sepenuhnya. Analisis mikrofon 100% lokal di browser tanpa mengunggah rekaman."
    ],
    [
      "Apakah biaya termasuk buku dan ujian?",
      "Belum. Tabel menunjukkan biaya per sesi untuk Malaysia (MYR) dan Taiwan (TWD)."
    ],
    [
      "Mengapa kontak masih berlabel Placeholder?",
      "Kami sedang menyiapkan email dan aplikasi resmi di domain baru. Silakan salin draf pertanyaan dulu."
    ]
  ],
  "footerBrand": "SkyWolf Academy · 天狼學院",
  "navStem": "Lab STEM",
  "navEconomy": "Ekonomi & Akun",
  "navParty": "Ruang Pesta",
  "wingsKicker": "SAYAP LINTAS DISIPLIN　/　OPEN WINGS",
  "wingsTitle": "Ruang interaktif yang berkembang dari akustik",
  "wingOpen": "Jelajahi ↗",
  "wingSoon": "Segera Hadir",
  "wingStemTitle": "Lab STEM",
  "wingStemDesc": "Pelat pasir gelombang berdiri Chladni dan harmonograf kuningan — mainkan simetri nodal dan layangan bunyi.",
  "wingEconTitle": "Ruang Ekonomi & Akuntansi",
  "wingEconDesc": "Neraca kuningan pembukuan ganda, elastisitas pasar, dan sandbox arus kas kreator.",
  "wingPartyTitle": "Ruang Pesta Bintang",
  "wingPartyDesc": "Permainan tanpa server: dial panjang gelombang, tebak kata bersama, dan tantangan 30 detik.",
  "footerBackTop": "Kembali ke Atas ↑",
  "searchPlaceholder": "Cari alat, les, bagian & 30 istilah…",
  "searchEmpty": "Tidak ada hasil. Coba kata kunci lain.",
  "encMetaTitle": "Ensiklopedia Musik & Jalur Pintar｜SkyWolf Academy",
  "encBackHome": "← Kembali ke Akademi SkyWolf",
  "encKicker": "PERPUSTAKAAN AETHERIA　/　ENSIKLOPEDIA",
  "encTitle": "Ensiklopedia Musik & Jalur Pintar",
  "encLead": "Pilih tujuan belajar untuk melacak progres, atau ketuk istilah untuk menampilkan paranada, keyboard 17 tuts, dan audio Glass Harmonics.",
  "encPathKicker": "JALUR PINTAR",
  "encPathTitle": "Jalur Belajar Pintar",
  "encLblLevel": "Level",
  "encLblGoal": "Tujuan",
  "encLevels": [
    "Pemula",
    "Menengah",
    "Persiapan Ujian"
  ],
  "encGoals": {
    "reading": "Membaca Not",
    "harmony": "Harmoni",
    "rhythm": "Ritme",
    "ear": "Latihan Telinga"
  },
  "encDictKicker": "ENSIKLOPEDIA · 30 ISTILAH",
  "encDictTitle": "Ensiklopedia Musik Interaktif",
  "encFilterPlaceholder": "Saring istilah atau penjelasan…",
  "encCats": {
    "all": "Semua",
    "intervals": "Interval",
    "chords": "Akord",
    "scales": "Tangga Nada & Modus",
    "cadences": "Kadens & Birama"
  },
  "encKeysHint": "Tuts yang menyala adalah contoh nada. Ketuk tuts mana saja untuk mendengar.",
  "encPlay": "▶ Dengarkan",
  "encFav": "☆ Simpan",
  "encFaved": "★ Tersimpan",
  "encMineKicker": "CATATAN SAYA",
  "encMineTitle": "Catatan Belajar Lokal",
  "encMineNote": "Tersimpan hanya di browser perangkat ini dan tidak pernah diunggah.",
  "encMineFav": "Tersimpan",
  "encMineRecent": "Baru Dibuka",
  "encMineNone": "Belum ada",
  "encClear": "Hapus Catatan Lokal",
  "navWorkshop": "Lokakarya",
  "navHalls": "Balai Alat",
  "navGames": "Game Teori",
  "navInstruments": "Instrumen",
  "navTools": "Alat Bantu",
  "clockLive": "Langsung",
  "clockCycle": "Siklus 2m",
  "clockManual": "Manual",
  "railActs": [
    "Pembuka",
    "Kampus",
    "Lokakarya",
    "Balai",
    "Les",
    "Warisan"
  ],
  "drawerEnterStudio": "Buka di Lokakarya ↓",
  "drawerOpenHall": "Masuk Balai ↗",
  "drawerViewCourse": "Lihat Les & Biaya ↓",
  "drawerViewMisol": "Lihat Ansambel Residen ↓",
  "drawerClose": "Ikhtisar",
  "visitorPaths": [
    {
      "num": "01",
      "title": "Teori Grade 1–8",
      "desc": "Les privat 1-on-1 dengan biaya transparan MYR / TWD",
      "cta": "Lihat Les ↓",
      "target": "#act-course"
    },
    {
      "num": "02",
      "title": "Not Angka → Balok",
      "desc": "Dengarkan perbandingan 1=C / 1=F langsung di tempat",
      "cta": "Coba Jembatan ↓",
      "target": "#jianpu-bridge"
    },
    {
      "num": "03",
      "title": "Alat Musik Gratis",
      "desc": "Game Chord Strike, 6 simulator instrumen, ensiklopedia, atlas repertoar & penala",
      "cta": "Buka Lokakarya ↓",
      "target": "#act-workshop"
    }
  ],
  "workshopKicker": "BABAK III　/　LOKAKARYA INTERAKTIF TERPADU",
  "workshopTitle": "Uji Setiap Teori Dengan Telingamu",
  "workshopLead": "Lima alat akustik & teori dalam satu panggung — ganti tab di tempat tanpa melompat halaman.",
  "workshopTabs": [
    "01 Lab Layangan",
    "02 Piano Kaca",
    "03 Metronom",
    "04 Lingkaran Kwint",
    "05 Kuis Telinga"
  ],
  "miniLessonsLabel": "Demo cepat:",
  "hallsKicker": "BALAI MANDIRI　/　ALAT BANTU",
  "hallsTitle": "Perangkat Konservatorium Praktis",
  "hallsLead": "Setiap alat berjalan langsung di peramban secara gratis dan sinkron dalam 5 bahasa.",
  "courseActKicker": "BABAK V　/　LES & BIAYA TRANSPARAN",
  "ladderSteps": [
    [
      "LANGKAH 01",
      "Dengar Lebih Dulu",
      "Bangun intuisi melalui perbandingan akord sebelum menghafal aturan."
    ],
    [
      "LANGKAH 02",
      "Not Angka ke Balok",
      "Petakan melodi akrab (1=C / 1=F) secara alami ke paranada dan tuts."
    ],
    [
      "LANGKAH 03",
      "Ujian & Musikalitas",
      "Maju terstruktur di Grade 1–8 sambil mengasah ritme dan kepekaan telinga."
    ]
  ],
  "bridgeNote": "Dengarkan langsung di sini tanpa halaman berpindah:",
  "legacyKicker": "BABAK VI　/　WARISAN & PENDIRI",
  "timeline": [
    [
      "2016",
      "MISOL Berdiri",
      "Lahir 28 Juni sebagai orkestra kamar Furry Fandom tetap pertama di dunia."
    ],
    [
      "2022",
      "Kelas Perintis",
      "Beberapa murid berkumpul merintis metode belajar sambil bermain."
    ],
    [
      "2023",
      "Akademi SkyWolf Resmi",
      "Mengusung “Memburu Kebenaran” — 7 tahun lebih muda dari ansambel residennya."
    ],
    [
      "2026",
      "Dekade Baru",
      "MISOL menapaki 10 tahun (70 anggota tetap); Akademi SkyWolf meluncur digital penuh."
    ]
  ],
  "overtureLabel": "SKYWOLF ACADEMY · AETHERIA",
  "navDulcimer": "Yangqin 402",
  "navSheng": "Sheng",
  "navKalimba": "Kalimba",
  "navChordStrike": "Chord Strike",
  "navDrum": "Gendang Eter",
  "navPaigu": "Paigu",
  "navWhistle": "Peluit",
    "gameHallsKicker": "BABAK IV　/　GAME TEORI",
  "gameHallsTitle": "Pahami Harmoni Lewat Permainan",
  "gameHallsLead": "Latih refleks akor lewat keyboard waktu nyata, MIDI, adegan cerita, dan kampanye 7+1 yang progresif.",
  "gameImages": ["./img/game-chord-strike.jpg"],
  "gameCards": [
    {
      "href": "./chord-strike.html",
      "badge": "THEORY GAME · CHORD STRIKE",
      "title": "SkyWolf Chord Strike",
      "desc": "Roguelite ritme harmoni berbasis piano: 7+1 tahap Lingkaran Kelima, 3 akhiran, 10 tutorial mikro interaktif, deteksi MIDI/mikrofon, dan kodeks 4 arah.",
      "cta": "Mulai Chord Strike →"
    }
  ],
  "instHallsKicker": "KONSERVATORIUM　/　SIMULATOR INSTRUMEN",
  "instHallsTitle": "Enam Simulator Instrumen Satu Layar",
  "instHallsLead": "Studio tanpa gulir mencakup instrumen petik, lidah bebas, perkusi, dan tiup kayu dengan sintesis fisik luring, MIDI, dan kartu latihan PNG.",
  "instImages": [
    "./img/inst-dulcimer.jpg",
    "./img/inst-sheng.jpg",
    "./img/inst-kalimba.jpg",
    "./img/inst-ethereal-drum.jpg",
    "./img/inst-paigu.jpg",
    "./img/inst-tin-whistle.jpg"
  ],
  "instCards": [
    {
      "href": "./dulcimer.html",
      "badge": "WOLFDULCIMER 402",
      "title": "Studio Yangqin 402 & Dulcimer",
      "desc": "Beralih antara Yangqin 402, Dulcimer 16/15, dan Eksperimental 5/2 dengan setelan manik, teknik bambu, peta nada, serta ekspor MIDI/WAV.",
      "cta": "Buka Studio Yangqin →"
    },
    {
      "href": "./sheng.html",
      "badge": "WOLFSHENG STUDIO",
      "title": "Studio Sheng Phoenix",
      "desc": "Sheng bulat 21-reed, Sheng kotak 36-tuts, dan Shō 17-pipa Gagaku dengan pad akor Aitake mengambang, tiup/hisap, serta artikulasi getar.",
      "cta": "Buka Studio Sheng →"
    },
    {
      "href": "./kalimba.html",
      "badge": "WOLFKALIMBA 21",
      "title": "Studio Kalimba 21 Tuts",
      "desc": "12 tangga nada × Mayor / Minor Alami / Minor Harmonik, roll not 60fps, Mode Tunggu, editor not angka, dan 4 bahan bodi.",
      "cta": "Buka Studio Kalimba →"
    },
    {
      "href": "./ethereal-drum.html",
      "badge": "ETHEREAL DRUM 15",
      "title": "Studio Gendang Eter 15 Nada",
      "desc": "Sintesis lidah baja G mayor / E minor dengan 9 lagu, visualisasi fase Piano Phase ganda, tantangan Zen, dan 4 glasir logam.",
      "cta": "Buka Gendang Eter →"
    },
    {
      "href": "./paigu.html",
      "badge": "PAIGU STUDIO 5",
      "title": "Studio Paigu 5 Drum",
      "desc": "Lima drum pernis dengan fisika radial tengah-ke-pinggir, panduan stik L/R/Bersama, roll tremolo, tantangan air terjun di panggung sama, dan 5 lagu termasuk 7/8.",
      "cta": "Buka Studio Paigu →"
    },
    {
      "href": "./tin-whistle.html",
      "badge": "TIN WHISTLE 6",
      "title": "Studio Tin Whistle Irlandia 6 Lubang",
      "desc": "5 kunci (termasuk Low D) & 4 bahan tabung dengan fisika tiupan, penjarian silang C♮/C#, ornamen Cut/Tap/Roll, keyboard atau mikrofon YIN, dan notasi ABC.",
      "cta": "Buka Tin Whistle →"
    }
  ],
  "hallImages": [
    "./img/hall-encyclopedia.jpg",
    "./img/hall-repertoire.jpg",
    "./img/hall-intonation.jpg"
  ],
    "draftTemplate": (price) => `Halo Navisk, saya ingin bertanya tentang les privat teori musik Akademi SkyWolf (${price}). Level saya saat ini __, tujuan belajar __, dan zona waktu/jadwal yang nyaman __.`,
    "commTemplate": (kind, secs, est) => `Halo Navisk, saya ingin menanyakan estimasi komposisi/aransemen: ${kind}, sekitar ${secs} detik (estimasi ${est}). Kebutuhan/gaya: __, target selesai: __.`,
    "encMineProgress": (n, ear) => `Progres: ${n} langkah selesai${ear ? ' · Skor Kuis Telinga terakhir ' + ear : ''}`
  },
};
