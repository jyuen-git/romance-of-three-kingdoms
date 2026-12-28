/* file:// fallback for ROTK Localization. Keep in sync with locales/*.json. */
window.ROTK_I18N_FALLBACK = {
  "registry": {
    "defaultLocale": "en",
    "storageKey": "rotk.locale",
    "fallbackLocale": "en",
    "locales": [
      {
        "code": "en",
        "name": "English",
        "nativeName": "English",
        "file": "locales/en.json"
      },
      {
        "code": "zh-TW",
        "name": "Traditional Chinese",
        "nativeName": "繁體中文",
        "file": "locales/zh-TW.json"
      }
    ]
  },
  "dictionaries": {
    "en": {
      "meta": {
        "code": "en",
        "name": "English",
        "nativeName": "English"
      },
      "app": {
        "title": "Romance of the Three Kingdoms",
        "subtitle": "A mid-90s style strategy prototype — 5 warlords, 50 officers, 20 cities",
        "documentTitle": "Romance of the Three Kingdoms"
      },
      "menu": {
        "language": "Language",
        "help": "Help",
        "reset": "New Game",
        "close": "Close"
      },
      "hud": {
        "year": "Year",
        "turn": "Turn",
        "gold": "Gold",
        "faction": "Faction",
        "ruler": "Ruler",
        "cities": "Cities",
        "officers": "Officers"
      },
      "panel": {
        "map": "The Realm",
        "city": "City",
        "officer": "Officer",
        "commands": "Commands",
        "yourCities": "Your Cities",
        "yourOfficers": "Your Officers",
        "log": "Chronicle",
        "legend": "Map Legend",
        "noCity": "Select a city on the map.",
        "noOfficer": "Select an officer from the list."
      },
      "stats": {
        "population": "Population",
        "agriculture": "Agriculture",
        "commerce": "Commerce",
        "gold": "Treasury",
        "troops": "Troops",
        "owner": "Ruler",
        "neighbors": "Routes",
        "leadership": "Leadership",
        "force": "Force",
        "intelligence": "Intelligence",
        "loyalty": "Loyalty",
        "location": "Location",
        "role": "Role",
        "tier": "Scale"
      },
      "actions": {
        "developAgri": "Develop Agriculture (−100 gold)",
        "developCommerce": "Develop Commerce (−100 gold)",
        "endTurn": "End Turn",
        "selectCity": "Command city"
      },
      "city": {
        "unowned": "Unclaimed",
        "tier": {
          "small": "County seat",
          "medium": "Commandery",
          "large": "Provincial capital"
        }
      },
      "role": {
        "ruler": "Ruler",
        "warrior": "Warrior",
        "strategist": "Strategist",
        "civil": "Civil officer"
      },
      "legend": {
        "yellowRiver": "Yellow River",
        "yangtze": "Yangtze River",
        "roads": "Roads",
        "cao": "Cao Cao",
        "liu": "Liu Bei",
        "sun": "Sun Quan",
        "yuan": "Yuan Shao",
        "biao": "Liu Biao",
        "none": "Unclaimed"
      },
      "help": {
        "title": "How to play",
        "body": "Click a city on the map to inspect it. If you rule that city, you may develop agriculture or commerce. Each development order spends 100 gold and advances the turn. End Turn advances time without spending gold. Switch language at any time; the campaign state is preserved."
      },
      "log": {
        "welcome": "Welcome to the Romance of the Three Kingdoms prototype.",
        "playAs": "You play as {ruler}. Develop your cities to grow stronger.",
        "selectOwned": "Select a city you control.",
        "notEnoughGold": "Not enough gold (need {cost}).",
        "developedAgri": "Developed agriculture in {city}. Agriculture +{gain}, population grew slightly. Gold −{cost}.",
        "developedCommerce": "Developed commerce in {city}. Commerce +{gain}. Gold −{cost}.",
        "turnEnded": "Turn {turn} begins in year {year}.",
        "language": "Language set to {language}.",
        "reset": "A new campaign begins in year {year}.",
        "inspectedCity": "Inspecting {city}.",
        "inspectedOfficer": "Summoned {officer}."
      },
      "factions": {
        "cao": "Cao Cao",
        "liu": "Liu Bei",
        "sun": "Sun Quan",
        "yuan": "Yuan Shao",
        "biao": "Liu Biao"
      },
      "cities": {
        "luoyang": "Luoyang",
        "changan": "Chang'an",
        "xuchang": "Xuchang",
        "ye": "Ye",
        "xiangyang": "Xiangyang",
        "chengdu": "Chengdu",
        "jianye": "Jianye",
        "xiapi": "Xiapi",
        "hanzhong": "Hanzhong",
        "jiangling": "Jiangling",
        "xinye": "Xinye",
        "beiping": "Beiping",
        "tianshui": "Tianshui",
        "hefei": "Hefei",
        "changsha": "Changsha",
        "nanyang": "Nanyang",
        "shouchun": "Shouchun",
        "wuwei": "Wuwei",
        "jianning": "Jianning",
        "jiangzhou": "Jiangzhou"
      },
      "officers": {
        "cc": "Cao Cao",
        "xhd": "Xiahou Dun",
        "xhy": "Xiahou Yuan",
        "cr": "Cao Ren",
        "zl": "Zhang Liao",
        "xc": "Xu Chu",
        "gj": "Guo Jia",
        "xy": "Xun Yu",
        "dw": "Dian Wei",
        "yj": "Yue Jin",
        "lb": "Liu Bei",
        "gy": "Guan Yu",
        "zf": "Zhang Fei",
        "zy": "Zhao Yun",
        "zgl": "Zhuge Liang",
        "pt": "Pang Tong",
        "hz": "Huang Zhong",
        "mc": "Ma Chao",
        "wy": "Wei Yan",
        "jw": "Jiang Wei",
        "sq": "Sun Quan",
        "zyu": "Zhou Yu",
        "lx": "Lu Xun",
        "hd": "Huang Gai",
        "td": "Taishi Ci",
        "gn": "Gan Ning",
        "ls": "Lu Su",
        "sc": "Sun Ce",
        "zm": "Zhang Zhao",
        "zs": "Zhou Tai",
        "ys": "Yuan Shao",
        "yl": "Yan Liang",
        "wc": "Wen Chou",
        "ty": "Tian Feng",
        "js": "Ju Shou",
        "yt": "Yuan Tan",
        "yxi": "Yuan Xi",
        "ysh": "Yuan Shang",
        "sqiong": "Chunyu Qiong",
        "ga": "Gao Lan",
        "lbiao": "Liu Biao",
        "cm": "Cai Mao",
        "kz": "Kuai Liang",
        "ky": "Kuai Yue",
        "lqi": "Liu Qi",
        "lc": "Liu Cong",
        "wl": "Wang Wei",
        "hzb": "Huang Zu",
        "cx": "Chen Sheng",
        "zyue": "Zhang Yun"
      }
    },
    "zh-TW": {
      "meta": {
        "code": "zh-TW",
        "name": "Traditional Chinese",
        "nativeName": "繁體中文"
      },
      "app": {
        "title": "三國志",
        "subtitle": "仿九十年代中期風格的策略試作 — 五位君主、五十名武將、二十座城池",
        "documentTitle": "三國志"
      },
      "menu": {
        "language": "語言",
        "help": "說明",
        "reset": "新遊戲",
        "close": "關閉"
      },
      "hud": {
        "year": "年",
        "turn": "回合",
        "gold": "金",
        "faction": "勢力",
        "ruler": "君主",
        "cities": "城池",
        "officers": "武將"
      },
      "panel": {
        "map": "天下",
        "city": "城池",
        "officer": "武將",
        "commands": "指令",
        "yourCities": "所屬城池",
        "yourOfficers": "所屬武將",
        "log": "紀事",
        "legend": "地圖圖例",
        "noCity": "請在地圖上選擇一座城池。",
        "noOfficer": "請從列表中選擇一名武將。"
      },
      "stats": {
        "population": "人口",
        "agriculture": "農業",
        "commerce": "商業",
        "gold": "庫金",
        "troops": "兵力",
        "owner": "君主",
        "neighbors": "通路",
        "leadership": "統率",
        "force": "武力",
        "intelligence": "智力",
        "loyalty": "忠誠",
        "location": "所在",
        "role": "職分",
        "tier": "規模"
      },
      "actions": {
        "developAgri": "開發農業（−100 金）",
        "developCommerce": "開發商業（−100 金）",
        "endTurn": "結束回合",
        "selectCity": "下令城池"
      },
      "city": {
        "unowned": "無主",
        "tier": {
          "small": "縣城",
          "medium": "郡治",
          "large": "州府"
        }
      },
      "role": {
        "ruler": "君主",
        "warrior": "武將",
        "strategist": "謀士",
        "civil": "文官"
      },
      "legend": {
        "yellowRiver": "黃河",
        "yangtze": "長江",
        "roads": "官道",
        "cao": "曹操",
        "liu": "劉備",
        "sun": "孫權",
        "yuan": "袁紹",
        "biao": "劉表",
        "none": "無主"
      },
      "help": {
        "title": "玩法說明",
        "body": "點選地圖上的城池即可查看詳情。若該城屬於你，便可開發農業或商業。每道開發令耗費一百金，並推進一回合。結束回合則只推進時間、不耗庫金。可隨時切換語言，戰局進度會保留。"
      },
      "log": {
        "welcome": "歡迎來到三國志試作版。",
        "playAs": "你扮演{ruler}。請開發城池，壯大勢力。",
        "selectOwned": "請選擇你所統治的城池。",
        "notEnoughGold": "庫金不足（需要 {cost}）。",
        "developedAgri": "已開發{city}的農業。農業 +{gain}，人口略增。庫金 −{cost}。",
        "developedCommerce": "已開發{city}的商業。商業 +{gain}。庫金 −{cost}。",
        "turnEnded": "第 {turn} 回合開始，時為{year}年。",
        "language": "語言已切換為{language}。",
        "reset": "新的戰局自{year}年展開。",
        "inspectedCity": "正在查看{city}。",
        "inspectedOfficer": "召見{officer}。"
      },
      "factions": {
        "cao": "曹操",
        "liu": "劉備",
        "sun": "孫權",
        "yuan": "袁紹",
        "biao": "劉表"
      },
      "cities": {
        "luoyang": "洛陽",
        "changan": "長安",
        "xuchang": "許昌",
        "ye": "鄴",
        "xiangyang": "襄陽",
        "chengdu": "成都",
        "jianye": "建業",
        "xiapi": "下邳",
        "hanzhong": "漢中",
        "jiangling": "江陵",
        "xinye": "新野",
        "beiping": "北平",
        "tianshui": "天水",
        "hefei": "合肥",
        "changsha": "長沙",
        "nanyang": "南陽",
        "shouchun": "壽春",
        "wuwei": "武威",
        "jianning": "建寧",
        "jiangzhou": "江州"
      },
      "officers": {
        "cc": "曹操",
        "xhd": "夏侯惇",
        "xhy": "夏侯淵",
        "cr": "曹仁",
        "zl": "張遼",
        "xc": "許褚",
        "gj": "郭嘉",
        "xy": "荀彧",
        "dw": "典韋",
        "yj": "樂進",
        "lb": "劉備",
        "gy": "關羽",
        "zf": "張飛",
        "zy": "趙雲",
        "zgl": "諸葛亮",
        "pt": "龐統",
        "hz": "黃忠",
        "mc": "馬超",
        "wy": "魏延",
        "jw": "姜維",
        "sq": "孫權",
        "zyu": "周瑜",
        "lx": "陸遜",
        "hd": "黃蓋",
        "td": "太史慈",
        "gn": "甘寧",
        "ls": "魯肅",
        "sc": "孫策",
        "zm": "張昭",
        "zs": "周泰",
        "ys": "袁紹",
        "yl": "顏良",
        "wc": "文醜",
        "ty": "田豐",
        "js": "沮授",
        "yt": "袁譚",
        "yxi": "袁熙",
        "ysh": "袁尚",
        "sqiong": "淳于瓊",
        "ga": "高覽",
        "lbiao": "劉表",
        "cm": "蔡瑁",
        "kz": "蒯良",
        "ky": "蒯越",
        "lqi": "劉琦",
        "lc": "劉琮",
        "wl": "王威",
        "hzb": "黃祖",
        "cx": "陳生",
        "zyue": "張允"
      }
    }
  }
};
