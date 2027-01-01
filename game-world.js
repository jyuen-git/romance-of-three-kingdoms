// Romance of the Three Kingdoms — Prototype
// 8 warlords, 20 cities, starting in month 7 of 201.
// Display names live in locales/*.json, keyed by id.

const factions = {
  cao: { id: "cao", color: "var(--wei)", capital: "xuchang", ruler: "cc" },
  liu: { id: "liu", color: "var(--shu)", capital: "xinye", ruler: "lb" },
  sun: { id: "sun", color: "var(--wu)", capital: "jianye", ruler: "sq" },
  yuan: { id: "yuan", color: "var(--yuan)", capital: "ye", ruler: "ys" },
  biao: { id: "biao", color: "var(--biao)", capital: "xiangyang", ruler: "lbiao" },
  zhang: { id: "zhang", color: "var(--zhang)", capital: "chengdu", ruler: "lz" },
  lu: { id: "lu", color: "var(--lu)", capital: "hanzhong", ruler: "zlu" },
  ma: { id: "ma", color: "var(--ma)", capital: "tianshui", ruler: "mt" }
};

// The order factions appear in on the title screen and in the map legend.
const FACTION_ORDER = ["liu", "cao", "sun", "yuan", "biao", "zhang", "lu", "ma"];

// periodName: the city details also show the name the city had in 201, from period.<id>.
const cities = [
  { id: "luoyang", owner: "cao", population: 45000, importance: 3, agriculture: 30, commerce: 40, gold: 1000, troops: 6000, periodName: true, neighbors: ["xuchang", "changan", "ye"] },
  { id: "changan", owner: "cao", population: 40000, importance: 3, agriculture: 35, commerce: 35, gold: 900, troops: 5000, neighbors: ["luoyang", "tianshui"] },
  { id: "xuchang", owner: "cao", population: 75000, importance: 3, agriculture: 70, commerce: 60, gold: 2500, troops: 17000, periodName: true, neighbors: ["luoyang", "nanyang"] },
  { id: "ye", owner: "yuan", population: 90000, importance: 3, agriculture: 75, commerce: 55, gold: 2500, troops: 30000, neighbors: ["beiping", "xuchang"] },
  { id: "xiangyang", owner: "biao", population: 65000, importance: 3, agriculture: 60, commerce: 55, gold: 2000, troops: 15000, neighbors: ["xinye", "jiangling"] },
  { id: "chengdu", owner: "zhang", population: 85000, importance: 3, agriculture: 80, commerce: 55, gold: 2000, troops: 15000, neighbors: ["hanzhong", "jiangzhou"] },
  { id: "jianye", owner: "sun", population: 60000, importance: 3, agriculture: 50, commerce: 65, gold: 1800, troops: 14000, periodName: true, neighbors: ["hefei", "jiangling"] },
  { id: "xiapi", owner: "cao", population: 45000, importance: 2, agriculture: 40, commerce: 45, gold: 900, troops: 6000, neighbors: ["xuchang", "jianye"] },
  { id: "hanzhong", owner: "lu", population: 40000, importance: 2, agriculture: 65, commerce: 30, gold: 1200, troops: 7000, neighbors: ["chengdu", "changan", "xiangyang"] },
  { id: "jiangling", owner: "biao", population: 55000, importance: 2, agriculture: 55, commerce: 50, gold: 1500, troops: 10000, neighbors: ["xiangyang", "jianye"] },
  { id: "xinye", owner: "liu", population: 25000, importance: 1, agriculture: 40, commerce: 30, gold: 800, troops: 6000, neighbors: ["xiangyang", "nanyang"] },
  { id: "beiping", owner: "yuan", population: 40000, importance: 2, agriculture: 40, commerce: 35, gold: 900, troops: 8000, neighbors: ["ye"] },
  { id: "tianshui", owner: "ma", population: 25000, importance: 1, agriculture: 30, commerce: 25, gold: 600, troops: 6000, periodName: true, neighbors: ["changan", "hanzhong"] },
  { id: "hefei", owner: "cao", population: 20000, importance: 1, agriculture: 30, commerce: 25, gold: 500, troops: 3000, neighbors: ["jianye", "shouchun"] },
  { id: "changsha", owner: "biao", population: 50000, importance: 2, agriculture: 60, commerce: 35, gold: 1000, troops: 6000, neighbors: ["jiangling"] },
  { id: "nanyang", owner: "cao", population: 40000, importance: 2, agriculture: 35, commerce: 35, gold: 700, troops: 7000, periodName: true, neighbors: ["xuchang", "xinye", "luoyang", "changan"] },
  { id: "shouchun", owner: "cao", population: 30000, importance: 2, agriculture: 30, commerce: 30, gold: 600, troops: 3000, neighbors: ["hefei", "xuchang", "xiapi"] },
  { id: "wuwei", owner: null, population: 15000, importance: 1, agriculture: 25, commerce: 30, gold: 500, troops: 2000, neighbors: ["tianshui"] },
  { id: "jianning", owner: null, population: 20000, importance: 1, agriculture: 30, commerce: 20, gold: 400, troops: 2500, periodName: true, neighbors: ["chengdu", "jiangzhou"] },
  { id: "jiangzhou", owner: "zhang", population: 40000, importance: 2, agriculture: 45, commerce: 40, gold: 900, troops: 6000, neighbors: ["chengdu", "jiangling"] }
];

// faction: null marks a free officer. appears: the year an officer first shows up.
// Stats live in data/officer-stats.json and are applied at startup.
const officers = [
  // Cao Cao
  { id: "cc", faction: "cao", location: "xuchang" },
  { id: "xhd", faction: "cao", location: "luoyang" },
  { id: "xhy", faction: "cao", location: "xuchang" },
  { id: "cr", faction: "cao", location: "nanyang" },
  { id: "zl", faction: "cao", location: "xuchang" },
  { id: "xc", faction: "cao", location: "xuchang" },
  { id: "gj", faction: "cao", location: "xuchang" },
  { id: "xy", faction: "cao", location: "xuchang" },
  { id: "yj", faction: "cao", location: "xuchang" },
  { id: "zyao", faction: "cao", location: "changan" },
  { id: "yjin", faction: "cao", location: "xuchang" },
  { id: "lfu", faction: "cao", location: "hefei" },
  { id: "ga", faction: "cao", location: "xuchang" },

  // Liu Bei
  { id: "lb", faction: "liu", location: "xinye" },
  { id: "gy", faction: "liu", location: "xinye" },
  { id: "zf", faction: "liu", location: "xinye" },
  { id: "zy", faction: "liu", location: "xinye" },
  { id: "mz", faction: "liu", location: "xinye" },
  { id: "mf", faction: "liu", location: "xinye" },
  { id: "sqian", faction: "liu", location: "xinye" },
  { id: "jy", faction: "liu", location: "xinye" },
  { id: "cd", faction: "liu", location: "xinye" },

  // Sun Quan
  { id: "sq", faction: "sun", location: "jianye" },
  { id: "zyu", faction: "sun", location: "jianye" },
  { id: "hd", faction: "sun", location: "jianye" },
  { id: "td", faction: "sun", location: "jianye" },
  { id: "ls", faction: "sun", location: "jianye" },
  { id: "zm", faction: "sun", location: "jianye" },
  { id: "zs", faction: "sun", location: "jianye" },
  { id: "cp", faction: "sun", location: "jianye" },
  { id: "lm", faction: "sun", location: "jianye" },
  { id: "hdang", faction: "sun", location: "jianye" },

  // Yuan Shao
  { id: "ys", faction: "yuan", location: "ye" },
  { id: "yt", faction: "yuan", location: "ye" },
  { id: "yxi", faction: "yuan", location: "beiping" },
  { id: "ysh", faction: "yuan", location: "ye" },
  { id: "sp", faction: "yuan", location: "ye" },
  { id: "fj", faction: "yuan", location: "ye" },
  { id: "gt", faction: "yuan", location: "ye" },
  { id: "xp", faction: "yuan", location: "ye" },
  { id: "ggan", faction: "yuan", location: "ye" },

  // Liu Biao
  { id: "lbiao", faction: "biao", location: "xiangyang" },
  { id: "cm", faction: "biao", location: "xiangyang" },
  { id: "kz", faction: "biao", location: "xiangyang" },
  { id: "ky", faction: "biao", location: "xiangyang" },
  { id: "lqi", faction: "biao", location: "xiangyang" },
  { id: "lc", faction: "biao", location: "xiangyang" },
  { id: "wl", faction: "biao", location: "xiangyang" },
  { id: "zyue", faction: "biao", location: "xiangyang" },
  { id: "hzb", faction: "biao", location: "jiangling" },
  { id: "gn", faction: "biao", location: "jiangling" },
  { id: "wp", faction: "biao", location: "changsha" },
  { id: "hz", faction: "biao", location: "changsha" },

  // Liu Zhang
  { id: "lz", faction: "zhang", location: "chengdu" },
  { id: "px", faction: "zhang", location: "jiangzhou" },
  { id: "dh", faction: "zhang", location: "chengdu" },
  { id: "fz", faction: "zhang", location: "chengdu" },
  { id: "hq", faction: "zhang", location: "chengdu" },
  { id: "zsong", faction: "zhang", location: "chengdu" },
  { id: "yy", faction: "zhang", location: "jiangzhou" },

  // Zhang Lu
  { id: "zlu", faction: "lu", location: "hanzhong" },
  { id: "yp", faction: "lu", location: "hanzhong" },
  { id: "zwei", faction: "lu", location: "hanzhong" },

  // Ma Teng
  { id: "mt", faction: "ma", location: "tianshui" },
  { id: "mc", faction: "ma", location: "tianshui" },
  { id: "pd", faction: "ma", location: "tianshui" },

  // Free officers
  { id: "pt", faction: null, location: "xiangyang" },
  { id: "wy", faction: null, location: "changsha" },
  { id: "lx", faction: null, location: "jianye", appears: 203 },
  { id: "zgl", faction: null, location: "xiangyang", appears: 207 },
  { id: "jw", faction: null, location: "tianshui", appears: 222 }
];

let initialCities = JSON.stringify(cities);
let initialOfficers = JSON.stringify(officers);

let playerFaction = "liu"; // You play as Liu Bei
const START_YEAR = 201;
const START_MONTH = 7;
const START_FOOD = 6000;
let gameState = { year: START_YEAR, month: START_MONTH, turn: 1, gold: 1500, food: START_FOOD, actedCities: [], recruitedCities: [], actedOfficers: [], giftedOfficers: [], rankChangedOfficers: [], seed: 1, weather: "clear", rivals: {}, marchedTroops: {}, activeBattle: null };
let chronicle = []; // newest first: { key, vars, year?, month?, faction?, kind? }
let gameInProgress = false; // true after New Game or Continue, while this page stays open

const SAVE_KEY = "rotk.save";
const SAVE_VERSION = 1;
const CHRONICLE_LIMIT = 1000;
const LOG_KINDS = ["action", "report", "battle", "relation", "other"];
const CITY_IDS = cities.map(c => c.id);
const OFFICER_IDS = officers.map(o => o.id);

const ui = {
  lang: "en",
  screen: "title",
  selectedCityId: "xinye",
  drawerTab: "domestic",
  logOpen: true,
  camera: { x: 0, y: 0, k: 1 },
  pickedFaction: "liu",
  selectedOfficerId: null,
  selectedRecruitOfficerId: null,
  selectedRecruitType: "spearmen",
  recruitAmount: null,
  militaryMode: "recruit",
  marchTarget: null,
  marchTroops: null,
  marchOfficers: [null, "", ""],
  battleResult: null,
  sheet: null,
  saveStatus: null,
  historyOpen: false,
  historyFilter: "all",
  historyFaction: "all",
  dataNotices: [],
  pendingDemoteOfficerId: null
};

const SHEETS = ["city", "domestic", "military", "personnel", "diplomacy", "chronicle"];
let sheetOpener = null;
let menuOpener = null;
let historyOpener = null;
let demoteOpener = null;
let unusedActionsOpenerId = null;
let unusedActionsCloseAfter = false;
let unusedActionsKeepFocusId = null;
let lastLayoutKey = "";

const DEVELOP_COST = 100;
const DEVELOP_GAIN = 3;
const DEVELOP_GAIN_NONE = 2;
const AGRI_MAX = 100;
const COMMERCE_MAX = 100;
const INCOME_PER_COMMERCE = 5;
const ARMY_PAY_PER_HUNDRED = 1;
const FOOD_PER_AGRI = 200;
const FOOD_PER_SOLDIER = 1;
const RECRUIT_STEP = 100;
const RECRUIT_POP_MIN = 5000;
const RECRUIT_COST_HIGH = 18;
const RECRUIT_COST_MID = 20;
const RECRUIT_COST_LOW = 22;
const TABS = ["domestic", "military", "personnel", "diplomacy"];
const STATS = ["leadership", "force", "defense", "intelligence", "charm", "loyalty"];
const STAT_MIN = 0;
const STAT_MAX = 100;
let officerBaseStats = {};
const CITY_SIZE_IDS = ["small", "medium", "large"];
const CITY_SIZE_NEEDS_MIN = 1;
const CITY_SIZE_NEEDS_MAX = 200;
const CITY_SIZE_WALLS_MIN = 1;
const CITY_SIZE_WALLS_MAX = 3;
const DEFAULT_CITY_SIZES = {
  small: { gold: 500, food: 3000, walls: 1.4 },
  medium: { needs: 120, gold: 1000, food: 6000, walls: 1.6 },
  large: { needs: 180, gold: 2000, food: 12000, walls: 1.8 },
  cities: {
    luoyang: "medium", changan: "medium", xuchang: "large", ye: "large", xiangyang: "large",
    chengdu: "large", jianye: "large", xiapi: "medium", hanzhong: "medium", jiangling: "medium",
    xinye: "small", beiping: "medium", tianshui: "small", hefei: "small", changsha: "medium",
    nanyang: "medium", shouchun: "medium", wuwei: "small", jianning: "small", jiangzhou: "medium"
  }
};
let citySizeConfig = JSON.parse(JSON.stringify(DEFAULT_CITY_SIZES));
const RANK_IDS = ["officer", "general", "senior"];
const PROMOTED_RANKS = ["general", "senior"];
const DEFAULT_LOYALTY = {
  charm: { neutral: 75, pointsPerLoyalty: 5 },
  gift: { gold: 100, loyalty: 3 },
  ranks: {
    general: { gold: 300, loyalty: 6, demotion: 9, places: 2, perCities: 1 },
    senior: { gold: 800, loyalty: 12, demotion: 18, places: 1, perCities: 2 }
  }
};
let loyaltyConfig = JSON.parse(JSON.stringify(DEFAULT_LOYALTY));
const TROOP_TYPES = ["spearmen", "cavalry", "archers"];
const DEFAULT_TROOP_TYPES = {
  spearmen: { extraGold: 0 },
  cavalry: { extraGold: 5 },
  archers: { extraGold: 2 },
  cities: {
    luoyang: { spearmen: 30, cavalry: 60, archers: 10 },
    changan: { spearmen: 30, cavalry: 60, archers: 10 },
    xuchang: { spearmen: 30, cavalry: 60, archers: 10 },
    ye: { spearmen: 30, cavalry: 60, archers: 10 },
    xiangyang: { spearmen: 30, cavalry: 10, archers: 60 },
    chengdu: { spearmen: 60, cavalry: 10, archers: 30 },
    jianye: { spearmen: 30, cavalry: 10, archers: 60 },
    xiapi: { spearmen: 30, cavalry: 60, archers: 10 },
    hanzhong: { spearmen: 60, cavalry: 10, archers: 30 },
    jiangling: { spearmen: 30, cavalry: 10, archers: 60 },
    xinye: { spearmen: 60, cavalry: 20, archers: 20 },
    beiping: { spearmen: 30, cavalry: 60, archers: 10 },
    tianshui: { spearmen: 20, cavalry: 70, archers: 10 },
    hefei: { spearmen: 30, cavalry: 10, archers: 60 },
    changsha: { spearmen: 30, cavalry: 10, archers: 60 },
    nanyang: { spearmen: 30, cavalry: 60, archers: 10 },
    shouchun: { spearmen: 30, cavalry: 10, archers: 60 },
    wuwei: { spearmen: 20, cavalry: 70, archers: 10 },
    jianning: { spearmen: 60, cavalry: 10, archers: 30 },
    jiangzhou: { spearmen: 60, cavalry: 10, archers: 30 }
  }
};
let troopTypesConfig = JSON.parse(JSON.stringify(DEFAULT_TROOP_TYPES));

// Roads are two-way: the union of every city's neighbor list.
const roads = (() => {
  const seen = new Set();
  const list = [];
  for (const c of cities) {
    for (const n of c.neighbors) {
      const key = [c.id, n].sort().join("|");
      if (!seen.has(key)) {
        seen.add(key);
        list.push([c.id, n]);
      }
    }
  }
  return list;
})();

function roadKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

const VALID_ROAD_KEYS = new Set(roads.map(([a, b]) => roadKey(a, b)));

const DEFAULT_BATTLE = {
  roads: {
    river: [
      ["luoyang", "ye"],
      ["xuchang", "ye"],
      ["hefei", "jianye"],
      ["jiangling", "jianye"],
      ["jianye", "xiapi"],
      ["xiangyang", "xinye"],
      ["changsha", "jiangling"],
      ["shouchun", "xuchang"],
      ["shouchun", "xiapi"]
    ],
    mountain: [
      ["changan", "hanzhong"],
      ["chengdu", "hanzhong"],
      ["hanzhong", "xiangyang"],
      ["changan", "nanyang"],
      ["hanzhong", "tianshui"],
      ["changan", "tianshui"],
      ["changan", "luoyang"],
      ["chengdu", "jianning"],
      ["jiangzhou", "jianning"],
      ["jiangling", "jiangzhou"],
      ["tianshui", "wuwei"]
    ]
  },
  weather: {
    winter: { rain: 10, snow: 30, wind: 10 },
    spring: { rain: 30, snow: 0, wind: 20 },
    summer: { rain: 40, snow: 0, wind: 10 },
    autumn: { rain: 15, snow: 0, wind: 25 }
  },
  march: { step: 100, minStay: 1000, maxOfficers: 3 },
  generals: {
    leadershipWeight: 35,
    combatWeight: 30,
    intelligenceWeight: 20,
    charmWeight: 15,
    divisor: 50,
    noOfficerScore: 40
  },
  troops: {
    counterBonus: 1.25,
    cavalryAttackOpen: 1.15,
    cavalryAttackMountain: 0.85,
    cavalryDefend: 0.9,
    archersDefend: 1.15
  },
  weatherEffects: {
    rainArchers: 0.8,
    rainCavalry: 0.9,
    snowAttacker: 0.85,
    windIntBonus: 1.1
  },
  roadDefense: { open: 1, river: 1.15, mountain: 1.25 },
  rounds: { lossRate: 0.2, luckMin: 50, luckRange: 101, retreatRatio: 0.6 },
  forecast: { runs: 1000, seed: 1 },
  rivals: { foodPerSoldier: 1 }
};
let battleConfig = {
  roadTypes: {},
  weather: JSON.parse(JSON.stringify(DEFAULT_BATTLE.weather)),
  march: { ...DEFAULT_BATTLE.march },
  generals: { ...DEFAULT_BATTLE.generals },
  troops: { ...DEFAULT_BATTLE.troops },
  weatherEffects: { ...DEFAULT_BATTLE.weatherEffects },
  roadDefense: { ...DEFAULT_BATTLE.roadDefense },
  rounds: { ...DEFAULT_BATTLE.rounds },
  forecast: { ...DEFAULT_BATTLE.forecast },
  rivals: { ...DEFAULT_BATTLE.rivals }
};
const FACTION_START_CAPITALS = Object.fromEntries(FACTION_ORDER.map(id => [id, factions[id].capital]));

const SEED_MIN = 1;
const SEED_MAX = 2147483646;
const SEED_MOD = 2147483647;
const SEED_MULT = 16807;
const WEATHER_IDS = ["clear", "rain", "snow", "wind"];
const WEATHER_SEASONS = ["winter", "spring", "summer", "autumn"];
const WEATHER_ODDS_KEYS = ["rain", "snow", "wind"];

