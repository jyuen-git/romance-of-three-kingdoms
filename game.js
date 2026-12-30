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

// ---------- Lookups ----------

function getCity(id) {
  return cities.find(c => c.id === id);
}

function getPlayerCities() {
  return cities.filter(c => c.owner === playerFaction);
}

function getPlayerOfficers() {
  return officers.filter(o => o.faction === playerFaction);
}

// Officers present in a city this year. Later officers stay hidden until their appearance year.
function officersAt(cityId) {
  return officers.filter(o => o.location === cityId && (!o.appears || o.appears <= gameState.year));
}

function roadsOf(id) {
  return roads.filter(([a, b]) => a === id || b === id).map(([a, b]) => (a === id ? b : a));
}

function roadType(a, b) {
  const key = roadKey(a, b);
  if (!VALID_ROAD_KEYS.has(key)) return null;
  return battleConfig.roadTypes[key] || "open";
}

function isValidSeed(value) {
  return Number.isInteger(value) && value >= SEED_MIN && value <= SEED_MAX;
}

function isWeatherId(value) {
  return WEATHER_IDS.includes(value);
}

function randomSeed() {
  return Math.floor(Math.random() * SEED_MAX) + 1;
}

function nextRoll() {
  if (!isValidSeed(gameState.seed)) gameState.seed = randomSeed();
  gameState.seed = (gameState.seed * SEED_MULT) % SEED_MOD;
  return gameState.seed % 100;
}

function weatherSeason(month) {
  if (month === 12 || month === 1 || month === 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

function rollWeather(month) {
  const roll = nextRoll();
  const odds = battleConfig.weather[weatherSeason(month)];
  if (roll < odds.rain) return "rain";
  if (roll < odds.rain + odds.snow) return "snow";
  if (roll < odds.rain + odds.snow + odds.wind) return "wind";
  return "clear";
}

function isCitySize(value) {
  return CITY_SIZE_IDS.includes(value);
}

function nextCitySize(size) {
  if (size === "small") return "medium";
  if (size === "medium") return "large";
  return null;
}

function cityGrowthTotal(city) {
  return city.agriculture + city.commerce;
}

function officerRole(officer) {
  if (factions[officer.faction] && factions[officer.faction].ruler === officer.id) return "ruler";
  if (officer.intelligence >= 90 && officer.intelligence > officer.force) return "strategist";
  return "general";
}

function isKing(officer) {
  return Boolean(officer && officer.faction && factions[officer.faction] && factions[officer.faction].ruler === officer.id);
}

function isRankId(value) {
  return RANK_IDS.includes(value);
}

function nextRank(rank) {
  if (rank === "officer") return "general";
  if (rank === "general") return "senior";
  return null;
}

function prevRank(rank) {
  if (rank === "senior") return "general";
  if (rank === "general") return "officer";
  return null;
}

function baseLoyalty(officer) {
  const base = officerBaseStats[officer.id];
  return base && Number.isInteger(base.loyalty) ? base.loyalty : 0;
}

function maxLoyalty(officer) {
  return baseLoyalty(officer) === 100 ? 100 : 99;
}

function startingLoyalty(officer) {
  const base = baseLoyalty(officer);
  if (!officer.faction || isKing(officer) || base === 100) return base;
  const kingId = factions[officer.faction] && factions[officer.faction].ruler;
  const kingStats = kingId ? officerBaseStats[kingId] : null;
  const kingCharm = kingStats && Number.isInteger(kingStats.charm) ? kingStats.charm : loyaltyConfig.charm.neutral;
  const offset = Math.trunc((kingCharm - loyaltyConfig.charm.neutral) / loyaltyConfig.charm.pointsPerLoyalty) || 0;
  return Math.max(0, Math.min(99, base + offset));
}

function canManageOfficer(officer) {
  return Boolean(officer && officer.faction === playerFaction && !isKing(officer));
}

function officerGiftedThisMonth(officerId) {
  return (gameState.giftedOfficers || []).includes(officerId);
}

function officerRankChangedThisMonth(officerId) {
  return (gameState.rankChangedOfficers || []).includes(officerId);
}

function rankPlacesLimit(rank) {
  const cfg = loyaltyConfig.ranks[rank];
  if (!cfg) return 0;
  return Math.floor(getPlayerCities().length / cfg.perCities) * cfg.places;
}

function rankPlacesHeld(rank) {
  return getPlayerOfficers().filter(o => o.rank === rank).length;
}

function giftLoyaltyGain(officer) {
  return Math.max(0, Math.min(loyaltyConfig.gift.loyalty, maxLoyalty(officer) - officer.loyalty));
}

function promoteLoyaltyGain(officer, next) {
  return Math.max(0, Math.min(loyaltyConfig.ranks[next].loyalty, maxLoyalty(officer) - officer.loyalty));
}

function demoteLoyaltyLoss(officer) {
  if (!officer.rank || officer.rank === "officer") return 0;
  return Math.min(officer.loyalty, loyaltyConfig.ranks[officer.rank].demotion);
}

function giftBlock(officer) {
  if (!canManageOfficer(officer)) return "cannotManage";
  if (officer.loyalty >= maxLoyalty(officer)) return "highestLoyalty";
  if (officerGiftedThisMonth(officer.id)) return "doneThisMonth";
  if (gameState.gold < loyaltyConfig.gift.gold) return "notEnoughGold";
  return null;
}

function promoteBlock(officer) {
  if (!canManageOfficer(officer)) return "cannotManage";
  const next = nextRank(officer.rank);
  if (!next) return "highestRank";
  if (officerRankChangedThisMonth(officer.id)) return "doneThisMonth";
  if (rankPlacesHeld(next) >= rankPlacesLimit(next)) return "noFreePlace";
  if (gameState.gold < loyaltyConfig.ranks[next].gold) return "notEnoughGold";
  return null;
}

function demoteBlock(officer) {
  if (!canManageOfficer(officer) || officer.rank === "officer" || !officer.rank) return "notRanked";
  if (officerRankChangedThisMonth(officer.id)) return "doneThisMonth";
  return null;
}

function officerRoleLabel(officer) {
  const role = officerRole(officer);
  if (role === "ruler") return t("role.ruler");
  if (role === "strategist") {
    if (officer.rank === "general" || officer.rank === "senior") {
      return t("officer.roleWithRank", { role: t("role.strategist"), rank: t(`rank.${officer.rank}`) });
    }
    return t("role.strategist");
  }
  return t(`rank.${isRankId(officer.rank) ? officer.rank : "officer"}`);
}

function cityIncome(city) {
  return city.commerce * INCOME_PER_COMMERCE;
}

function cityArmyPay(city) {
  return Math.floor(city.troops / 100) * ARMY_PAY_PER_HUNDRED;
}

function cityFoodGrown(city) {
  return city.agriculture * FOOD_PER_AGRI;
}

function cityFoodEaten(city) {
  return city.troops * FOOD_PER_SOLDIER;
}

function cityActedThisMonth(cityId) {
  return gameState.actedCities.includes(cityId);
}

function cityRecruitedThisMonth(cityId) {
  return (gameState.recruitedCities || []).includes(cityId);
}

function officerActedThisMonth(officerId) {
  return (gameState.actedOfficers || []).includes(officerId);
}

function officerDevelopGain(officer) {
  if (!officer) return DEVELOP_GAIN_NONE;
  if (officer.intelligence >= 80) return 4;
  if (officer.intelligence >= 50) return DEVELOP_GAIN;
  return DEVELOP_GAIN_NONE;
}

function availableCityOfficers(cityId) {
  return officers.filter(o =>
    o.faction === playerFaction &&
    o.location === cityId &&
    (!o.appears || o.appears <= gameState.year) &&
    !officerActedThisMonth(o.id)
  );
}

function availableDevelopOfficers(cityId) {
  return availableCityOfficers(cityId).sort((a, b) => b.intelligence - a.intelligence);
}

function availableRecruitOfficers(cityId) {
  return availableCityOfficers(cityId).sort((a, b) => b.leadership - a.leadership);
}

function officerRecruitCostPer100(officer) {
  if (!officer) return RECRUIT_COST_LOW;
  if (officer.leadership >= 80) return RECRUIT_COST_HIGH;
  if (officer.leadership >= 50) return RECRUIT_COST_MID;
  return RECRUIT_COST_LOW;
}

function troopExtraGold(type) {
  const entry = troopTypesConfig[type];
  return entry && isWholeNumber(entry.extraGold, 0) ? entry.extraGold : DEFAULT_TROOP_TYPES[type].extraGold;
}

function recruitCostPer100(officer, type = "spearmen") {
  return officerRecruitCostPer100(officer) + troopExtraGold(TROOP_TYPES.includes(type) ? type : "spearmen");
}

function resolvedRecruitType() {
  return TROOP_TYPES.includes(ui.selectedRecruitType) ? ui.selectedRecruitType : "spearmen";
}

function cheapestRecruitType() {
  return TROOP_TYPES.reduce((best, type) => troopExtraGold(type) < troopExtraGold(best) ? type : best);
}

function minTroopExtraGold() {
  return Math.min(...TROOP_TYPES.map(troopExtraGold));
}

function splitTroops(total, shares) {
  const safeTotal = Number.isInteger(total) && total > 0 ? total : 0;
  const cavalry = Math.floor((safeTotal * shares.cavalry) / 100);
  const archers = Math.floor((safeTotal * shares.archers) / 100);
  const spearmen = safeTotal - cavalry - archers;
  return { spearmen, cavalry, archers };
}

function cityTroopShares(cityId) {
  const shares = troopTypesConfig.cities && troopTypesConfig.cities[cityId];
  if (isValidTroopShares(shares)) return shares;
  const fallback = DEFAULT_TROOP_TYPES.cities[cityId];
  return fallback || { spearmen: 100, cavalry: 0, archers: 0 };
}

function isValidTroopShares(entry) {
  return isPlainObject(entry) &&
    isWholeNumber(entry.spearmen, 0) &&
    isWholeNumber(entry.cavalry, 0) &&
    isWholeNumber(entry.archers, 0) &&
    entry.spearmen + entry.cavalry + entry.archers === 100;
}

function hasMatchingUnits(city) {
  const u = city && city.units;
  return isPlainObject(u) &&
    isWholeNumber(u.spearmen, 0) &&
    isWholeNumber(u.cavalry, 0) &&
    isWholeNumber(u.archers, 0) &&
    u.spearmen + u.cavalry + u.archers === city.troops;
}

function ensureCityUnits(city) {
  if (!city) return;
  if (!hasMatchingUnits(city)) {
    city.units = splitTroops(city.troops, cityTroopShares(city.id));
  }
}

function ensureAllCityUnits() {
  for (const city of cities) ensureCityUnits(city);
}

function cityRecruitPopCap(city) {
  return Math.floor((city.population * 2) / 10000) * RECRUIT_STEP;
}

function resolvedRecruitOfficerId(cityId) {
  const available = availableRecruitOfficers(cityId);
  if (cityId === ui.selectedCityId) {
    if (ui.selectedRecruitOfficerId === "") return "";
    if (ui.selectedRecruitOfficerId && available.some(o => o.id === ui.selectedRecruitOfficerId)) {
      return ui.selectedRecruitOfficerId;
    }
  }
  return available[0] ? available[0].id : "";
}

function selectedRecruitOfficer(cityId) {
  const officerId = resolvedRecruitOfficerId(cityId);
  return officerId ? officers.find(o => o.id === officerId) : null;
}

function selectedRecruitCostPer100(cityId) {
  return recruitCostPer100(selectedRecruitOfficer(cityId), resolvedRecruitType());
}

function minAvailableRecruitCost(cityId) {
  const available = availableRecruitOfficers(cityId);
  const officerCost = available.length
    ? Math.min(...available.map(officerRecruitCostPer100))
    : RECRUIT_COST_LOW;
  return officerCost + minTroopExtraGold();
}

function cheapestRecruitOfficerId(cityId) {
  const available = availableRecruitOfficers(cityId);
  if (!available.length) return "";
  return available.reduce((best, officer) =>
    officerRecruitCostPer100(officer) < officerRecruitCostPer100(best) ? officer : best
  ).id;
}

function maxRecruitable(city, officerId, troopType) {
  if (!city) return 0;
  const officer = officerId === undefined
    ? selectedRecruitOfficer(city.id)
    : (officerId ? officers.find(o => o.id === officerId) : null);
  const type = troopType === undefined ? resolvedRecruitType() : troopType;
  const cost = recruitCostPer100(officer, type);
  const goldCap = Math.floor(gameState.gold / cost) * RECRUIT_STEP;
  return Math.min(cityRecruitPopCap(city), goldCap);
}

function resolvedRecruitAmount(city) {
  const max = maxRecruitable(city);
  if (max < RECRUIT_STEP) return 0;
  if (ui.recruitAmount === null) return max;
  const stepped = Math.floor(ui.recruitAmount / RECRUIT_STEP) * RECRUIT_STEP;
  return Math.min(max, Math.max(RECRUIT_STEP, stepped));
}

function recruitBlock(city, officerId, troopType) {
  if (!city || city.owner !== playerFaction) return "notOwned";
  if (cityRecruitedThisMonth(city.id)) return "alreadyRecruited";
  if (cityRecruitPopCap(city) < RECRUIT_STEP) return "notEnoughPop";
  const officer = officerId ? officers.find(o => o.id === officerId) : null;
  const type = troopType === undefined ? resolvedRecruitType() : troopType;
  if (gameState.gold < recruitCostPer100(officer, type)) return "notEnoughGold";
  return null;
}

function recruitNoteText(block, city, amount, max, cost, troopType) {
  if (block === "notOwned") return t("action.notOwned");
  if (block === "alreadyRecruited") return t("action.alreadyRecruited");
  if (block === "notEnoughPop") return t("action.recruitLowPop", { pop: formatNumber(RECRUIT_POP_MIN) });
  if (block === "notEnoughGold") return t("action.notEnoughGold", { gold: cost });
  return t("action.recruitCost", {
    gold: cost * (amount / RECRUIT_STEP),
    troops: formatNumber(amount),
    type: troopTypeLowerName(troopType || resolvedRecruitType()),
    max: formatNumber(max)
  });
}

function endTurnPreview() {
  let income = 0;
  let pay = 0;
  let grown = 0;
  let eaten = 0;
  let totalTroops = 0;
  for (const city of getPlayerCities()) {
    income += cityIncome(city);
    pay += cityArmyPay(city);
    grown += cityFoodGrown(city);
    eaten += cityFoodEaten(city);
    totalTroops += city.troops;
  }
  const goldShort = Math.max(0, -(gameState.gold + income - pay));
  const foodShort = Math.max(0, -(gameState.food + grown - eaten));
  const unpaid = goldShort * 100;
  const unfed = foodShort;
  const leaving = Math.min(totalTroops, Math.max(unpaid, unfed));
  const reason = leaving === 0 ? null : unpaid > 0 && unfed > 0 ? "both" : unpaid > 0 ? "pay" : "food";
  return { income, pay, grown, eaten, totalTroops, goldShort, foodShort, unpaid, unfed, leaving, reason };
}

function desertionMessageKey(reason, leaving) {
  if (reason === "both") return "log.desertedBoth";
  if (reason === "pay") return "log.desertedPay";
  return leaving === 1 ? "log.desertedFoodOne" : "log.desertedFood";
}

function endTurnWarningText(preview) {
  if (!preview.leaving) return "";
  const troops = formatNumber(preview.leaving);
  if (preview.reason === "both") return t("action.endTurnWarnBoth", { troops });
  if (preview.reason === "pay") return t("action.endTurnWarnPay", { troops });
  return t(preview.leaving === 1 ? "action.endTurnWarnFoodOne" : "action.endTurnWarnFood", { troops });
}

function resolvedDevelopOfficerId(cityId) {
  const available = availableDevelopOfficers(cityId);
  if (cityId === ui.selectedCityId) {
    if (ui.selectedOfficerId === "") return "";
    if (ui.selectedOfficerId && available.some(o => o.id === ui.selectedOfficerId)) {
      return ui.selectedOfficerId;
    }
  }
  return available[0] ? available[0].id : "";
}

function selectedDevelopGain(cityId) {
  const officerId = resolvedDevelopOfficerId(cityId);
  if (!officerId) return DEVELOP_GAIN_NONE;
  return officerDevelopGain(officers.find(o => o.id === officerId));
}

function isFactionId(id) {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(factions, id);
}

function developBlock(city, kind) {
  if (!city || city.owner !== playerFaction) return "notOwned";
  if (kind === "agriculture" && city.agriculture >= AGRI_MAX) return "agriMax";
  if (kind === "commerce" && city.commerce >= COMMERCE_MAX) return "commerceMax";
  if (cityActedThisMonth(city.id)) return "alreadyDeveloped";
  if (gameState.gold < DEVELOP_COST) return "notEnoughGold";
  return null;
}

function developNoteText(block, kind, gain) {
  if (block === "notOwned") return t("action.notOwned");
  if (block === "agriMax") return t("action.agriMax", { max: AGRI_MAX });
  if (block === "commerceMax") return t("action.commerceMax", { max: COMMERCE_MAX });
  if (block === "alreadyDeveloped") return t("action.alreadyDeveloped");
  if (block === "notEnoughGold") return t("action.notEnoughGold", { gold: DEVELOP_COST });
  return t(kind === "commerce" ? "action.developCommerceCost" : "action.developAgriCost", {
    gold: DEVELOP_COST,
    gain
  });
}

function developSummaryNote(agriBlock, commerceBlock, gain) {
  if (agriBlock === "notOwned" || commerceBlock === "notOwned") return t("action.notOwned");
  if (
    (agriBlock === "alreadyDeveloped" && commerceBlock === "alreadyDeveloped") ||
    (agriBlock === "agriMax" && commerceBlock === "alreadyDeveloped") ||
    (agriBlock === "alreadyDeveloped" && commerceBlock === "commerceMax")
  ) return t("action.alreadyDeveloped");
  if (
    (agriBlock === "notEnoughGold" && commerceBlock === "notEnoughGold") ||
    (agriBlock === "agriMax" && commerceBlock === "notEnoughGold") ||
    (agriBlock === "notEnoughGold" && commerceBlock === "commerceMax")
  ) return t("action.notEnoughGold", { gold: DEVELOP_COST });
  if (agriBlock === "agriMax" && commerceBlock === "commerceMax") return t("action.developBothMax", { max: AGRI_MAX });
  if (agriBlock === "agriMax") return t("action.agriMax", { max: AGRI_MAX });
  if (commerceBlock === "commerceMax") return t("action.commerceMax", { max: COMMERCE_MAX });
  return t("action.developQuickCost", { gold: DEVELOP_COST, gain });
}

// Only End Turn advances the calendar. Future actions should not call this.
function advanceMonth() {
  gameState.turn += 1;
  gameState.month += 1;
  if (gameState.month > 12) {
    gameState.month = 1;
    gameState.year += 1;
  }
}

// ---------- Actions (change state, return a result, never touch the DOM) ----------

function develop(cityId, kind = "agriculture", officerId) {
  const city = getCity(cityId);
  const block = developBlock(city, kind);
  if (block === "notOwned") {
    return { ok: false, messageKey: "log.selectOwned", vars: {} };
  }
  if (block === "agriMax") {
    return { ok: false, messageKey: "log.agriMax", vars: { city: city.id, max: AGRI_MAX } };
  }
  if (block === "commerceMax") {
    return { ok: false, messageKey: "log.commerceMax", vars: { city: city.id, max: COMMERCE_MAX } };
  }
  if (block === "alreadyDeveloped") {
    return { ok: false, messageKey: "log.alreadyDeveloped", vars: { city: city.id } };
  }
  if (block === "notEnoughGold") {
    return { ok: false, messageKey: "log.notEnoughGold", vars: {} };
  }
  if (officerId === undefined) officerId = resolvedDevelopOfficerId(cityId);
  officerId = officerId || "";
  if (officerId) {
    const officer = officers.find(o => o.id === officerId);
    if (officer && officerActedThisMonth(officerId)) {
      return { ok: false, messageKey: "log.officerActed", vars: { officer: officerId } };
    }
    if (!availableDevelopOfficers(cityId).some(o => o.id === officerId)) {
      return { ok: false, messageKey: "log.officerUnavailable", vars: { city: city.id } };
    }
  }
  const officer = officerId ? officers.find(o => o.id === officerId) : null;
  const baseGain = officerDevelopGain(officer);
  gameState.gold -= DEVELOP_COST;
  let gain;
  if (kind === "commerce") {
    const commerceBefore = city.commerce;
    city.commerce = Math.min(COMMERCE_MAX, city.commerce + baseGain);
    gain = city.commerce - commerceBefore;
  } else {
    const agricultureBefore = city.agriculture;
    city.agriculture = Math.min(AGRI_MAX, city.agriculture + baseGain);
    gain = city.agriculture - agricultureBefore;
  }
  gameState.actedCities.push(city.id);
  if (officerId) gameState.actedOfficers.push(officerId);
  if (officerId) {
    return {
      ok: true,
      messageKey: kind === "commerce" ? "log.developedCommerceOfficer" : "log.developedAgriOfficer",
      vars: { officer: officerId, city: city.id, gain, gold: DEVELOP_COST }
    };
  }
  return {
    ok: true,
    messageKey: kind === "commerce" ? "log.developedCommerce" : "log.developed",
    vars: { city: city.id, gain, gold: DEVELOP_COST }
  };
}

function recruit(cityId, amount, officerId, troopType) {
  const city = getCity(cityId);
  if (officerId === undefined) officerId = resolvedRecruitOfficerId(cityId);
  officerId = officerId || "";
  if (troopType === undefined) troopType = resolvedRecruitType();
  if (!TROOP_TYPES.includes(troopType)) {
    return { ok: false, messageKey: "log.recruitInvalidType", vars: {} };
  }
  const block = recruitBlock(city, officerId, troopType);
  if (block === "notOwned") {
    return { ok: false, messageKey: "log.selectOwned", vars: {} };
  }
  if (block === "alreadyRecruited") {
    return { ok: false, messageKey: "log.alreadyRecruited", vars: { city: city.id } };
  }
  if (block === "notEnoughPop") {
    return { ok: false, messageKey: "log.recruitLowPop", vars: { city: city.id, pop: RECRUIT_POP_MIN } };
  }
  if (officerId) {
    const officer = officers.find(o => o.id === officerId);
    if (officer && officerActedThisMonth(officerId)) {
      return { ok: false, messageKey: "log.officerActed", vars: { officer: officerId } };
    }
    if (!availableRecruitOfficers(cityId).some(o => o.id === officerId)) {
      return { ok: false, messageKey: "log.officerUnavailable", vars: { city: city.id } };
    }
  }
  const officer = officerId ? officers.find(o => o.id === officerId) : null;
  const costPer100 = recruitCostPer100(officer, troopType);
  const max = Math.min(cityRecruitPopCap(city), Math.floor(gameState.gold / costPer100) * RECRUIT_STEP);
  if (block === "notEnoughGold") {
    return { ok: false, messageKey: "log.recruitNotEnoughGold", vars: { gold: costPer100 } };
  }
  if (!Number.isInteger(amount) || amount < RECRUIT_STEP || amount > max || amount % RECRUIT_STEP !== 0) {
    return { ok: false, messageKey: "log.recruitInvalidAmount", vars: { max } };
  }
  ensureCityUnits(city);
  const gold = costPer100 * (amount / RECRUIT_STEP);
  gameState.gold -= gold;
  city.population -= amount;
  city.troops += amount;
  city.units[troopType] += amount;
  gameState.recruitedCities.push(city.id);
  if (officerId) gameState.actedOfficers.push(officerId);
  if (officerId) {
    return {
      ok: true,
      messageKey: "log.recruitedTypeOfficer",
      vars: { officer: officerId, troops: amount, type: troopType, city: city.id, gold }
    };
  }
  return {
    ok: true,
    messageKey: "log.recruitedType",
    vars: { troops: amount, type: troopType, city: city.id, gold }
  };
}

function emptyUnits() {
  return { spearmen: 0, cavalry: 0, archers: 0 };
}

function copyUnits(units) {
  return {
    spearmen: units && Number.isInteger(units.spearmen) ? units.spearmen : 0,
    cavalry: units && Number.isInteger(units.cavalry) ? units.cavalry : 0,
    archers: units && Number.isInteger(units.archers) ? units.archers : 0
  };
}

function unitsTotal(units) {
  const u = copyUnits(units);
  return u.spearmen + u.cavalry + u.archers;
}

function setCityUnits(city, units) {
  city.units = copyUnits(units);
  city.troops = unitsTotal(city.units);
}

function addCityUnits(city, units) {
  ensureCityUnits(city);
  for (const type of TROOP_TYPES) city.units[type] += units[type] || 0;
  city.troops = unitsTotal(city.units);
}

function marchedAt(cityId) {
  const entry = gameState.marchedTroops && gameState.marchedTroops[cityId];
  return copyUnits(entry);
}

function addMarchedTroops(cityId, units) {
  if (!gameState.marchedTroops) gameState.marchedTroops = {};
  const current = marchedAt(cityId);
  gameState.marchedTroops[cityId] = {
    spearmen: current.spearmen + (units.spearmen || 0),
    cavalry: current.cavalry + (units.cavalry || 0),
    archers: current.archers + (units.archers || 0)
  };
}

function lockedTroops(city, type) {
  ensureCityUnits(city);
  return Math.min(city.units[type], marchedAt(city.id)[type] || 0);
}

function readyTroops(city, type) {
  ensureCityUnits(city);
  return Math.max(0, city.units[type] - lockedTroops(city, type));
}

function lockedTroopTotal(city) {
  return TROOP_TYPES.reduce((sum, type) => sum + lockedTroops(city, type), 0);
}

function marchStep() {
  return battleConfig.march.step;
}

function marchMinStay() {
  return battleConfig.march.minStay;
}

function maxSendableTotal(city) {
  const step = marchStep();
  const readySum = TROOP_TYPES.reduce((sum, type) => sum + Math.floor(readyTroops(city, type) / step) * step, 0);
  const garrisonCap = Math.floor(Math.max(0, city.troops - marchMinStay()) / step) * step;
  return Math.min(readySum, garrisonCap);
}

function maxSendableType(city, type, otherSum) {
  const step = marchStep();
  const individual = Math.floor(readyTroops(city, type) / step) * step;
  const garrison = Math.floor(Math.max(0, city.troops - marchMinStay() - otherSum) / step) * step;
  return Math.min(individual, garrison);
}

function fillMaxMarchTroops(city) {
  const sent = emptyUnits();
  let remaining = maxSendableTotal(city);
  const step = marchStep();
  for (const type of TROOP_TYPES) {
    const cap = Math.min(Math.floor(readyTroops(city, type) / step) * step, remaining);
    sent[type] = cap;
    remaining -= cap;
  }
  return sent;
}

function availableMarchOfficers(cityId) {
  return officers.filter(o =>
    o.faction === playerFaction &&
    o.location === cityId &&
    (!o.appears || o.appears <= gameState.year) &&
    !officerActedThisMonth(o.id)
  );
}

function marchOfficerScore(officer) {
  return battleConfig.generals.leadershipWeight * officer.leadership + battleConfig.generals.charmWeight * officer.charm;
}

function sortedMarchOfficers(cityId) {
  return availableMarchOfficers(cityId)
    .map((officer, index) => ({ officer, index }))
    .sort((a, b) =>
      marchOfficerScore(b.officer) - marchOfficerScore(a.officer) ||
      b.officer.leadership - a.officer.leadership ||
      b.officer.force - a.officer.force ||
      a.index - b.index
    )
    .map(entry => entry.officer);
}

function resolvedMarchTarget(city) {
  const dests = roadsOf(city.id);
  if (ui.marchTarget && dests.includes(ui.marchTarget)) return ui.marchTarget;
  return dests[0] || null;
}

function destinationOwned(cityId) {
  const dest = getCity(cityId);
  return Boolean(dest && dest.owner === playerFaction);
}

function defaultMarchTroops(city, targetId) {
  if (!targetId || destinationOwned(targetId)) return emptyUnits();
  return fillMaxMarchTroops(city);
}

function resolvedMarchTroops(city, targetId) {
  const defaults = defaultMarchTroops(city, targetId);
  const source = ui.marchTroops ? copyUnits(ui.marchTroops) : defaults;
  const sent = emptyUnits();
  for (const type of TROOP_TYPES) {
    const others = TROOP_TYPES.filter(item => item !== type).reduce((sum, item) => sum + (sent[item] || 0), 0);
    const max = maxSendableType(city, type, others);
    const stepped = Math.floor(Math.max(0, source[type] || 0) / marchStep()) * marchStep();
    sent[type] = Math.min(max, stepped);
  }
  // Recompute sequentially so later types see earlier clamped values.
  const ordered = emptyUnits();
  for (const type of TROOP_TYPES) {
    const others = unitsTotal(ordered);
    ordered[type] = Math.min(maxSendableType(city, type, others), Math.floor(Math.max(0, source[type] || 0) / marchStep()) * marchStep());
  }
  return ordered;
}

function resolvedMarchOfficers(city, attacking) {
  const available = sortedMarchOfficers(city.id);
  const availableIds = new Set(available.map(o => o.id));
  const picks = [ui.marchOfficers[0], ui.marchOfficers[1], ui.marchOfficers[2]];
  if (picks[0] === null) picks[0] = attacking && available[0] ? available[0].id : "";
  if (!picks[0]) {
    picks[1] = "";
    picks[2] = "";
  }
  if (!picks[1]) picks[2] = "";
  const used = new Set();
  return picks.map(id => {
    if (!id || !availableIds.has(id) || used.has(id)) return "";
    used.add(id);
    return id;
  });
}

function selectedMarchOfficerIds(city, attacking) {
  return resolvedMarchOfficers(city, attacking).filter(Boolean);
}

function citySizeInfo(city) {
  return citySizeConfig[city.size] || DEFAULT_CITY_SIZES[city.size] || DEFAULT_CITY_SIZES.small;
}

function buildRivalStores(cityList, playerFactionId) {
  const stores = {};
  for (const fid of FACTION_ORDER) {
    if (fid === playerFactionId) continue;
    stores[fid] = { gold: 0, food: 0 };
  }
  const foodPer = battleConfig.rivals.foodPerSoldier;
  for (const city of cityList) {
    if (!city.owner || city.owner === playerFactionId || !stores[city.owner]) continue;
    stores[city.owner].gold += city.gold || 0;
    stores[city.owner].food += (city.troops || 0) * foodPer;
  }
  for (const fid of Object.keys(stores)) {
    stores[fid].gold = Math.max(0, Math.round(stores[fid].gold));
    stores[fid].food = Math.max(0, Math.round(stores[fid].food));
  }
  return stores;
}

function restoreRivalStores(saved, cityList, playerFactionId) {
  const built = buildRivalStores(cityList, playerFactionId);
  if (!isPlainObject(saved)) return built;
  for (const fid of Object.keys(built)) {
    const entry = saved[fid];
    if (isPlainObject(entry) && isWholeNumber(entry.gold, 0) && isWholeNumber(entry.food, 0)) {
      built[fid] = { gold: entry.gold, food: entry.food };
    }
  }
  return built;
}

function restoreMarchedTroops(saved) {
  const restored = {};
  if (!isPlainObject(saved)) return restored;
  for (const [cityId, entry] of Object.entries(saved)) {
    if (!CITY_IDS.includes(cityId) || !isPlainObject(entry)) continue;
    if (!isWholeNumber(entry.spearmen, 0) || !isWholeNumber(entry.cavalry, 0) || !isWholeNumber(entry.archers, 0)) continue;
    restored[cityId] = copyUnits(entry);
  }
  return restored;
}

function restoreActiveBattle(saved) {
  if (!isPlainObject(saved)) return null;
  if (!CITY_IDS.includes(saved.fromCityId) || !CITY_IDS.includes(saved.toCityId)) return null;
  if (!isFactionId(saved.attackerFaction)) return null;
  if (saved.defenderFaction !== null && !isFactionId(saved.defenderFaction)) return null;
  if (!Array.isArray(saved.attackerOfficerIds) || saved.attackerOfficerIds.length < 1 || saved.attackerOfficerIds.length > 3) return null;
  if (!saved.attackerOfficerIds.every(id => OFFICER_IDS.includes(id))) return null;
  if (!Array.isArray(saved.defenderOfficerIds) || !saved.defenderOfficerIds.every(id => OFFICER_IDS.includes(id))) return null;
  if (saved.defenderCommanderId !== null && !OFFICER_IDS.includes(saved.defenderCommanderId)) return null;
  if (!["open", "river", "mountain"].includes(saved.road) || !isWeatherId(saved.weather)) return null;
  if (!isFiniteNumber(saved.attackerStrength) || saved.attackerStrength <= 0) return null;
  if (!isFiniteNumber(saved.defenderStrength) || saved.defenderStrength <= 0) return null;
  if (!isPlainObject(saved.initialAttackerUnits) || !isPlainObject(saved.initialDefenderUnits)) return null;
  if (!isWholeNumber(saved.initialAttackerSoldiers, 1) || !isWholeNumber(saved.initialDefenderSoldiers, 0)) return null;
  if (!isWholeNumber(saved.attackerSoldiers, 0) || !isWholeNumber(saved.defenderSoldiers, 0)) return null;
  if (!isWholeNumber(saved.round, 1) || !Array.isArray(saved.rounds)) return null;
  return JSON.parse(JSON.stringify(saved));
}

function factionCities(factionId) {
  return cities.filter(city => city.owner === factionId);
}

function cityMostTroops(list) {
  return list
    .map((city, index) => ({ city, index: cities.indexOf(city) }))
    .sort((a, b) => b.city.troops - a.city.troops || a.index - b.index)[0]?.city || null;
}

function syncFactionCapitals() {
  for (const fid of FACTION_ORDER) {
    const held = factionCities(fid);
    if (!held.length) continue;
    const capital = getCity(factions[fid].capital);
    if (capital && capital.owner === fid) continue;
    const ruler = officers.find(o => o.id === factions[fid].ruler);
    if (ruler && held.some(city => city.id === ruler.location)) factions[fid].capital = ruler.location;
    else factions[fid].capital = cityMostTroops(held).id;
  }
}

function defenderOfficersIn(city) {
  if (!city.owner) return [];
  return officers.filter(o =>
    o.faction === city.owner &&
    o.location === city.id &&
    (!o.appears || o.appears <= gameState.year)
  );
}

function pickDefenderCommander(list) {
  if (!list.length) return null;
  let best = list[0];
  let bestScore = marchOfficerScore(best);
  for (const officer of list.slice(1)) {
    const score = marchOfficerScore(officer);
    if (score > bestScore || (score === bestScore && officer.leadership > best.leadership)) {
      best = officer;
      bestScore = score;
    }
  }
  return best;
}

function generalsFactor(officerIds, isDefender) {
  const g = battleConfig.generals;
  const list = officerIds.map(id => officers.find(o => o.id === id)).filter(Boolean);
  if (!list.length) return { generals: g.noOfficerScore / g.divisor, bestINT: 0, commander: null };
  const commander = isDefender ? pickDefenderCommander(list) : list[0];
  const bestCombat = Math.max(...list.map(o => (isDefender ? o.defense : o.force)));
  const bestINT = Math.max(...list.map(o => o.intelligence));
  const weightSum = g.leadershipWeight + g.combatWeight + g.intelligenceWeight + g.charmWeight;
  const generals = (
    g.leadershipWeight * commander.leadership +
    g.combatWeight * bestCombat +
    g.intelligenceWeight * bestINT +
    g.charmWeight * commander.charm
  ) / weightSum / g.divisor;
  return { generals, bestINT, commander };
}

function troopCounter(a, b) {
  if (a === "spearmen" && b === "cavalry") return battleConfig.troops.counterBonus;
  if (a === "cavalry" && b === "archers") return battleConfig.troops.counterBonus;
  if (a === "archers" && b === "spearmen") return battleConfig.troops.counterBonus;
  return 1;
}

function troopTypeMod(type, isDefender, road, weather) {
  let mod = 1;
  if (!isDefender && type === "cavalry" && road === "open") mod *= battleConfig.troops.cavalryAttackOpen;
  if (!isDefender && type === "cavalry" && road === "mountain") mod *= battleConfig.troops.cavalryAttackMountain;
  if (isDefender && type === "cavalry") mod *= battleConfig.troops.cavalryDefend;
  if (isDefender && type === "archers") mod *= battleConfig.troops.archersDefend;
  if (weather === "rain" && type === "archers") mod *= battleConfig.weatherEffects.rainArchers;
  if (weather === "rain" && type === "cavalry") mod *= battleConfig.weatherEffects.rainCavalry;
  return mod;
}

function troopsFactor(ownUnits, enemyUnits, isDefender, road, weather) {
  const ownTotal = unitsTotal(ownUnits);
  const enemyTotal = unitsTotal(enemyUnits);
  if (ownTotal === 0 || enemyTotal === 0) return 1;
  let sum = 0;
  for (const a of TROOP_TYPES) {
    for (const b of TROOP_TYPES) {
      sum += (ownUnits[a] / ownTotal) * (enemyUnits[b] / enemyTotal) * troopCounter(a, b) * troopTypeMod(a, isDefender, road, weather);
    }
  }
  return sum;
}

function computeBattleStrengths({ attackerOfficerIds, defenderOfficerIds, attackerUnits, defenderUnits, road, weather, defenderCity }) {
  const attacker = generalsFactor(attackerOfficerIds, false);
  const defender = generalsFactor(defenderOfficerIds, true);
  let attackerWeather = 1;
  let defenderWeather = 1;
  if (weather === "snow") attackerWeather *= battleConfig.weatherEffects.snowAttacker;
  if (weather === "wind") {
    if (attacker.bestINT > defender.bestINT) attackerWeather *= battleConfig.weatherEffects.windIntBonus;
    else if (defender.bestINT > attacker.bestINT) defenderWeather *= battleConfig.weatherEffects.windIntBonus;
  }
  const attackerTroops = troopsFactor(attackerUnits, defenderUnits, false, road, weather);
  const defenderTroops = troopsFactor(defenderUnits, attackerUnits, true, road, weather);
  const walls = citySizeInfo(defenderCity).walls;
  const place = walls * (battleConfig.roadDefense[road] || 1);
  return {
    attackerStrength: attacker.generals * attackerTroops * attackerWeather,
    defenderStrength: defender.generals * defenderTroops * defenderWeather * place,
    attackerBestINT: attacker.bestINT,
    defenderBestINT: defender.bestINT,
    defenderCommanderId: defender.commander ? defender.commander.id : null
  };
}

function makeBattleRng(seed, persist) {
  return {
    seed: isValidSeed(seed) ? seed : randomSeed(),
    persist: Boolean(persist),
    step() {
      this.seed = (this.seed * SEED_MULT) % SEED_MOD;
      if (this.persist) gameState.seed = this.seed;
      return this.seed;
    },
    luck() {
      const value = this.step();
      return (battleConfig.rounds.luckMin + (value % battleConfig.rounds.luckRange)) / 100;
    }
  };
}

function battleLoss(ownSoldiers, enemySoldiers, enemyStrength, ownStrength, luck) {
  if (ownSoldiers <= 0) return 0;
  if (ownStrength <= 0) return ownSoldiers;
  return Math.min(ownSoldiers, Math.ceil(battleConfig.rounds.lossRate * enemySoldiers * (enemyStrength / ownStrength) * luck));
}

function defenderRetreatCity(toCity, loserFaction) {
  if (!loserFaction) return null;
  const options = roadsOf(toCity.id)
    .map(id => getCity(id))
    .filter(city => city && city.owner === loserFaction);
  return cityMostTroops(options);
}

function fightBattleRound(battle, rng) {
  const defenderLoss = battleLoss(battle.defenderSoldiers, battle.attackerSoldiers, battle.attackerStrength, battle.defenderStrength, rng.luck());
  const attackerLoss = battleLoss(battle.attackerSoldiers, battle.defenderSoldiers, battle.defenderStrength, battle.attackerStrength, rng.luck());
  battle.defenderSoldiers -= defenderLoss;
  battle.attackerSoldiers -= attackerLoss;
  battle.round += 1;
  battle.rounds.push({
    round: battle.round,
    attackerLoss,
    defenderLoss,
    attackerLeft: battle.attackerSoldiers,
    defenderLeft: battle.defenderSoldiers
  });
  if (battle.attackerSoldiers <= 0) {
    battle.outcome = "loss";
    return;
  }
  if (battle.defenderSoldiers <= 0) {
    battle.outcome = "win";
    return;
  }
  if (battle.defenderCanRetreat &&
      (battle.defenderSoldiers * battle.defenderStrength) < battleConfig.rounds.retreatRatio * (battle.attackerSoldiers * battle.attackerStrength)) {
    const retreatLoss = battleLoss(battle.defenderSoldiers, battle.attackerSoldiers, battle.attackerStrength, battle.defenderStrength, rng.luck());
    battle.defenderSoldiers -= retreatLoss;
    battle.outcome = "win";
    battle.defenderRetreated = true;
    battle.retreatLoss = retreatLoss;
  }
}

function attackerBattleRetreat(battle, rng) {
  const retreatLoss = battleLoss(battle.attackerSoldiers, battle.defenderSoldiers, battle.defenderStrength, battle.attackerStrength, rng.luck());
  battle.attackerSoldiers -= retreatLoss;
  battle.outcome = "retreat";
  battle.retreatLoss = retreatLoss;
}

function finishBattle(battle, rng) {
  while (!battle.outcome) {
    if ((battle.attackerSoldiers * battle.attackerStrength) < battleConfig.rounds.retreatRatio * (battle.defenderSoldiers * battle.defenderStrength)) {
      attackerBattleRetreat(battle, rng);
      break;
    }
    fightBattleRound(battle, rng);
  }
}

function forecastBattle(setup) {
  if (setup.defenderSoldiers === 0) return { winPct: 100, avgWinLoss: 0, attackerStrength: setup.attackerStrength, defenderStrength: setup.defenderStrength };
  const rng = makeBattleRng(battleConfig.forecast.seed, false);
  let wins = 0;
  let winLossSum = 0;
  for (let i = 0; i < battleConfig.forecast.runs; i++) {
    const sim = {
      attackerSoldiers: setup.attackerSoldiers,
      defenderSoldiers: setup.defenderSoldiers,
      attackerStrength: setup.attackerStrength,
      defenderStrength: setup.defenderStrength,
      defenderCanRetreat: setup.defenderCanRetreat,
      round: 0,
      rounds: [],
      outcome: null
    };
    finishBattle(sim, rng);
    if (sim.outcome === "win") {
      wins += 1;
      winLossSum += setup.attackerSoldiers - sim.attackerSoldiers;
    }
  }
  return {
    winPct: Math.round((wins * 100) / battleConfig.forecast.runs),
    avgWinLoss: wins > 0 ? Math.round(winLossSum / wins) : null,
    attackerStrength: setup.attackerStrength,
    defenderStrength: setup.defenderStrength
  };
}

function splitSurvivors(survivors, originalUnits) {
  const original = copyUnits(originalUnits);
  const origTotal = unitsTotal(original);
  if (survivors <= 0 || origTotal <= 0) return emptyUnits();
  const result = emptyUnits();
  for (const type of TROOP_TYPES) result[type] = Math.floor((survivors * original[type]) / origTotal);
  let remainder = survivors - unitsTotal(result);
  let largest = "spearmen";
  if (original.cavalry > original[largest]) largest = "cavalry";
  if (original.archers > original[largest]) largest = "archers";
  result[largest] += remainder;
  return result;
}

function nearestFreeCity(fromCity) {
  const seen = new Set([fromCity.id]);
  let frontier = [fromCity.id];
  let distance = 0;
  while (frontier.length) {
    distance += 1;
    const next = [];
    const candidates = [];
    for (const id of frontier) {
      for (const neighbor of roadsOf(id)) {
        if (seen.has(neighbor)) continue;
        seen.add(neighbor);
        next.push(neighbor);
        const city = getCity(neighbor);
        if (city && city.owner !== playerFaction) candidates.push(city);
      }
    }
    if (candidates.length) return cityMostTroops(candidates);
    frontier = next;
  }
  return fromCity;
}

function markOfficersActed(ids) {
  for (const id of ids) {
    if (!gameState.actedOfficers.includes(id)) gameState.actedOfficers.push(id);
  }
}

function officerNamesJoined(ids) {
  return ids.join(",");
}

function march(fromCityId, toCityId, sentUnits, officerIds) {
  const fromCity = getCity(fromCityId);
  const toCity = getCity(toCityId);
  if (!fromCity || fromCity.owner !== playerFaction) return { ok: false, messageKey: "log.selectOwned", vars: {} };
  if (!toCity || !roadsOf(fromCity.id).includes(toCity.id)) return { ok: false, messageKey: "log.marchInvalidTarget", vars: {} };
  ensureCityUnits(fromCity);
  ensureCityUnits(toCity);
  const sent = copyUnits(sentUnits);
  const step = marchStep();
  for (const type of TROOP_TYPES) {
    if (!isWholeNumber(sent[type], 0) || sent[type] % step !== 0) {
      return { ok: false, messageKey: "log.marchInvalidTroops", vars: {} };
    }
  }
  const totalSent = unitsTotal(sent);
  const officersPicked = (officerIds || []).filter(Boolean);
  if (new Set(officersPicked).size !== officersPicked.length) {
    return { ok: false, messageKey: "log.marchInvalidOfficers", vars: {} };
  }
  if (officersPicked.length > battleConfig.march.maxOfficers) {
    return { ok: false, messageKey: "log.marchInvalidOfficers", vars: {} };
  }
  for (const id of officersPicked) {
    const officer = officers.find(o => o.id === id);
    if (!officer || officer.faction !== playerFaction || officer.location !== fromCity.id || officerActedThisMonth(id) || (officer.appears && officer.appears > gameState.year)) {
      return { ok: false, messageKey: "log.marchInvalidOfficers", vars: {} };
    }
  }
  for (const type of TROOP_TYPES) {
    if (sent[type] > readyTroops(fromCity, type)) return { ok: false, messageKey: "log.marchInvalidTroops", vars: {} };
  }
  if (totalSent > 0 && fromCity.troops - totalSent < marchMinStay()) {
    return { ok: false, messageKey: "log.marchInvalidTroops", vars: {} };
  }

  const moving = toCity.owner === playerFaction;
  if (moving) {
    if (totalSent === 0 && officersPicked.length === 0) return { ok: false, messageKey: "log.marchInvalidTroops", vars: {} };
    if (totalSent > 0 && totalSent < step) return { ok: false, messageKey: "log.marchInvalidTroops", vars: {} };
    for (const type of TROOP_TYPES) {
      fromCity.units[type] -= sent[type];
      toCity.units[type] += sent[type];
    }
    fromCity.troops = unitsTotal(fromCity.units);
    toCity.troops = unitsTotal(toCity.units);
    if (totalSent > 0) addMarchedTroops(toCity.id, sent);
    for (const id of officersPicked) officers.find(o => o.id === id).location = toCity.id;
    markOfficersActed(officersPicked);
    const vars = { from: fromCity.id, to: toCity.id, soldiers: totalSent, officers: officerNamesJoined(officersPicked) };
    let messageKey = "log.movedSoldiers";
    if (totalSent > 0 && officersPicked.length) messageKey = "log.movedBoth";
    else if (officersPicked.length) messageKey = "log.movedOfficers";
    return { ok: true, messageKey, vars, kind: "action" };
  }

  if (totalSent < step || officersPicked.length < 1) {
    return { ok: false, messageKey: officersPicked.length < 1 ? "log.marchInvalidOfficers" : "log.marchInvalidTroops", vars: {} };
  }

  for (const type of TROOP_TYPES) fromCity.units[type] -= sent[type];
  fromCity.troops = unitsTotal(fromCity.units);
  markOfficersActed(officersPicked);

  const defenderOfficerIds = defenderOfficersIn(toCity).map(o => o.id);
  const road = roadType(fromCity.id, toCity.id) || "open";
  const weather = isWeatherId(gameState.weather) ? gameState.weather : "clear";
  const strengths = computeBattleStrengths({
    attackerOfficerIds: officersPicked,
    defenderOfficerIds,
    attackerUnits: sent,
    defenderUnits: copyUnits(toCity.units),
    road,
    weather,
    defenderCity: toCity
  });
  const retreatCity = defenderRetreatCity(toCity, toCity.owner);
  const battle = {
    fromCityId: fromCity.id,
    toCityId: toCity.id,
    attackerFaction: playerFaction,
    defenderFaction: toCity.owner,
    attackerOfficerIds: officersPicked,
    defenderOfficerIds,
    defenderCommanderId: strengths.defenderCommanderId,
    road,
    weather,
    attackerStrength: strengths.attackerStrength,
    defenderStrength: strengths.defenderStrength,
    initialAttackerUnits: copyUnits(sent),
    initialDefenderUnits: copyUnits(toCity.units),
    initialAttackerSoldiers: totalSent,
    initialDefenderSoldiers: toCity.troops,
    attackerSoldiers: totalSent,
    defenderSoldiers: toCity.troops,
    round: 0,
    rounds: [],
    defenderCanRetreat: Boolean(retreatCity),
    outcome: null,
    defenderRetreated: false,
    retreatLoss: 0
  };

  if (toCity.troops === 0) {
    battle.outcome = "win";
    battle.round = 0;
    const result = resolveBattle(battle);
    return { ok: true, battle: true, result };
  }

  const rng = makeBattleRng(gameState.seed, true);
  fightBattleRound(battle, rng);
  if (battle.outcome) {
    const result = resolveBattle(battle);
    return { ok: true, battle: true, result };
  }
  gameState.activeBattle = battle;
  return { ok: true, battle: true, ongoing: true };
}

function resolveBattle(battle) {
  const fromCity = getCity(battle.fromCityId);
  const toCity = getCity(battle.toCityId);
  const attackerLosses = battle.initialAttackerSoldiers - battle.attackerSoldiers;
  const defenderLosses = battle.initialDefenderSoldiers - battle.defenderSoldiers;
  const result = {
    outcome: battle.outcome,
    fromCityId: battle.fromCityId,
    toCityId: battle.toCityId,
    attackerSoldiers: battle.attackerSoldiers,
    defenderSoldiers: battle.defenderSoldiers,
    attackerLosses,
    defenderLosses,
    retreatLoss: battle.retreatLoss || 0,
    defenderRetreated: Boolean(battle.defenderRetreated),
    retreatCityId: null,
    freeCityId: null,
    lootGold: 0,
    lootFood: 0,
    garrison: emptyUnits(),
    returned: emptyUnits(),
    officersRetreated: false,
    officersFree: false,
    rulerWithdrew: null,
    undefended: battle.initialDefenderSoldiers === 0
  };

  if (battle.outcome === "win") {
    const oldOwner = toCity.owner;
    const retreatCity = battle.defenderRetreated ? defenderRetreatCity(toCity, oldOwner) : null;
    if (battle.defenderRetreated && battle.defenderSoldiers > 0 && retreatCity) {
      const arrived = splitSurvivors(battle.defenderSoldiers, battle.initialDefenderUnits);
      addCityUnits(retreatCity, arrived);
      result.retreatCityId = retreatCity.id;
    } else if (battle.defenderRetreated && retreatCity) {
      result.retreatCityId = retreatCity.id;
    }
    const garrison = splitSurvivors(battle.attackerSoldiers, battle.initialAttackerUnits);
    toCity.owner = playerFaction;
    setCityUnits(toCity, garrison);
    gameState.marchedTroops[toCity.id] = copyUnits(garrison);
    for (const id of battle.attackerOfficerIds) {
      const officer = officers.find(o => o.id === id);
      if (officer) officer.location = toCity.id;
    }
    result.garrison = garrison;
    if (oldOwner) {
      if (!gameState.rivals[oldOwner]) gameState.rivals[oldOwner] = { gold: 0, food: 0 };
      const store = gameState.rivals[oldOwner];
      const sizeInfo = citySizeInfo(toCity);
      const lootGold = Math.min(sizeInfo.gold, Math.max(0, store.gold));
      const lootFood = Math.min(sizeInfo.food, Math.max(0, store.food));
      store.gold -= lootGold;
      store.food -= lootFood;
      gameState.gold += lootGold;
      gameState.food += lootFood;
      result.lootGold = lootGold;
      result.lootFood = lootFood;
      const loserOfficers = officers.filter(o => o.faction === oldOwner && o.location === toCity.id);
      const neighbor = defenderRetreatCity(toCity, oldOwner);
      if (neighbor) {
        for (const officer of loserOfficers) officer.location = neighbor.id;
        result.officersRetreated = loserOfficers.length > 0;
        result.retreatCityId = neighbor.id;
      } else {
        const remaining = factionCities(oldOwner);
        const rulerId = factions[oldOwner] && factions[oldOwner].ruler;
        const ruler = loserOfficers.find(o => o.id === rulerId);
        let rulerCity = null;
        if (remaining.length && ruler) {
          rulerCity = cityMostTroops(remaining);
          ruler.location = rulerCity.id;
          result.rulerWithdrew = { officer: ruler.id, city: rulerCity.id };
        }
        const freeOnes = loserOfficers.filter(o => !ruler || remaining.length === 0 || o.id !== ruler.id);
        if (freeOnes.length) {
          const freeDest = nearestFreeCity(toCity);
          for (const officer of freeOnes) {
            officer.faction = null;
            officer.location = freeDest.id;
            officer.rank = "officer";
            officer.loyalty = 0;
          }
          result.officersFree = true;
          result.freeCityId = freeDest.id;
        }
      }
    }
    syncFactionCapitals();
    ui.selectedCityId = toCity.id;
    const loot = result.lootGold > 0 || result.lootFood > 0;
    addLog(loot ? "log.battleWinLoot" : "log.battleWinNoLoot", {
      from: fromCity.id,
      to: toCity.id,
      left: battle.attackerSoldiers,
      attackerLosses,
      defenderLosses,
      gold: result.lootGold,
      food: result.lootFood
    }, { faction: playerFaction, kind: "battle" });
  } else {
    setCityUnits(toCity, splitSurvivors(battle.defenderSoldiers, battle.initialDefenderUnits));
    const returned = splitSurvivors(battle.attackerSoldiers, battle.initialAttackerUnits);
    addCityUnits(fromCity, returned);
    if (battle.attackerSoldiers > 0) addMarchedTroops(fromCity.id, returned);
    result.returned = returned;
    if (battle.outcome === "retreat") {
      addLog("log.battleRetreat", {
        from: fromCity.id,
        to: toCity.id,
        left: battle.attackerSoldiers,
        attackerLosses,
        defenderLosses
      }, { faction: playerFaction, kind: "battle" });
    } else {
      addLog("log.battleLoss", {
        from: fromCity.id,
        to: toCity.id,
        attackerLosses,
        defenderLosses
      }, { faction: playerFaction, kind: "battle" });
    }
  }

  gameState.activeBattle = null;
  ui.battleResult = { ...result, battle: JSON.parse(JSON.stringify(battle)) };
  return result;
}

function continueActiveBattle(action) {
  const battle = gameState.activeBattle;
  if (!battle) return null;
  const rng = makeBattleRng(gameState.seed, true);
  if (action === "fight") fightBattleRound(battle, rng);
  else if (action === "retreat") attackerBattleRetreat(battle, rng);
  else if (action === "finish") finishBattle(battle, rng);
  if (battle.outcome) return resolveBattle(battle);
  gameState.activeBattle = battle;
  saveGame();
  return null;
}

function gift(officerId) {
  const officer = officers.find(o => o.id === officerId);
  const block = giftBlock(officer);
  if (block === "cannotManage" || !officer) {
    return { ok: false, messageKey: "log.officerCannotManage", vars: { officer: officerId } };
  }
  if (block === "highestLoyalty") {
    return { ok: false, messageKey: "log.giftHighestLoyalty", vars: { officer: officer.id } };
  }
  if (block === "doneThisMonth") {
    return { ok: false, messageKey: "log.giftAlreadyDone", vars: { officer: officer.id } };
  }
  if (block === "notEnoughGold") {
    return { ok: false, messageKey: "log.giftNotEnoughGold", vars: { gold: loyaltyConfig.gift.gold } };
  }
  const gain = giftLoyaltyGain(officer);
  gameState.gold -= loyaltyConfig.gift.gold;
  officer.loyalty += gain;
  gameState.giftedOfficers.push(officer.id);
  return {
    ok: true,
    messageKey: "log.gifted",
    vars: { officer: officer.id, gain, loyalty: officer.loyalty, gold: loyaltyConfig.gift.gold }
  };
}

function promote(officerId) {
  const officer = officers.find(o => o.id === officerId);
  const block = promoteBlock(officer);
  if (block === "cannotManage" || !officer) {
    return { ok: false, messageKey: "log.officerCannotManage", vars: { officer: officerId } };
  }
  const next = nextRank(officer.rank);
  if (block === "highestRank") {
    return { ok: false, messageKey: "log.promoteHighestRank", vars: { officer: officer.id } };
  }
  if (block === "doneThisMonth") {
    return { ok: false, messageKey: "log.rankAlreadyChanged", vars: { officer: officer.id } };
  }
  if (block === "noFreePlace") {
    return { ok: false, messageKey: "log.promoteNoFreePlace", vars: { rank: next } };
  }
  const cost = loyaltyConfig.ranks[next].gold;
  if (block === "notEnoughGold") {
    return { ok: false, messageKey: "log.promoteNotEnoughGold", vars: { gold: cost } };
  }
  const gain = promoteLoyaltyGain(officer, next);
  gameState.gold -= cost;
  officer.loyalty += gain;
  officer.rank = next;
  gameState.rankChangedOfficers.push(officer.id);
  return {
    ok: true,
    messageKey: "log.promoted",
    vars: { officer: officer.id, rank: next, gain, loyalty: officer.loyalty, gold: cost }
  };
}

function demote(officerId) {
  const officer = officers.find(o => o.id === officerId);
  const block = demoteBlock(officer);
  if (block === "notRanked" || !officer) {
    return { ok: false, messageKey: officer && !canManageOfficer(officer) ? "log.officerCannotManage" : "log.demoteNotRanked", vars: { officer: officerId } };
  }
  if (block === "doneThisMonth") {
    return { ok: false, messageKey: "log.rankAlreadyChanged", vars: { officer: officer.id } };
  }
  const prev = prevRank(officer.rank);
  const loss = demoteLoyaltyLoss(officer);
  officer.loyalty = Math.max(0, officer.loyalty - loss);
  officer.rank = prev;
  gameState.rankChangedOfficers.push(officer.id);
  return {
    ok: true,
    messageKey: loss > 0 ? "log.demoted" : "log.demotedNoLoss",
    vars: { officer: officer.id, rank: prev, loss, loyalty: officer.loyalty }
  };
}

function removeTroopsFromCity(city, take) {
  ensureCityUnits(city);
  let left = Math.min(city.troops, Math.max(0, take));
  const order = TROOP_TYPES
    .map((type, index) => ({ type, count: city.units[type], index }))
    .sort((a, b) => b.count - a.count || a.index - b.index);
  for (const { type } of order) {
    if (left <= 0) break;
    const drop = Math.min(city.units[type], left);
    city.units[type] -= drop;
    left -= drop;
  }
  city.troops = city.units.spearmen + city.units.cavalry + city.units.archers;
}

function removeDesertingSoldiers(leaving) {
  let remaining = leaving;
  const ranked = getPlayerCities()
    .map((city, index) => ({ city, index }))
    .sort((a, b) => b.city.troops - a.city.troops || a.index - b.index);
  for (const { city } of ranked) {
    if (remaining <= 0) break;
    const take = Math.min(city.troops, remaining);
    removeTroopsFromCity(city, take);
    remaining -= take;
  }
}

function endTurn() {
  const preview = endTurnPreview();
  for (const city of getPlayerCities()) {
    city.population = city.population + Math.floor(city.population * 5 / 1000);
  }
  gameState.gold = Math.max(0, gameState.gold + preview.income - preview.pay);
  gameState.food = Math.max(0, gameState.food + preview.grown - preview.eaten);
  if (preview.leaving > 0) removeDesertingSoldiers(preview.leaving);
  const growth = growCities();
  advanceMonth();
  gameState.actedCities = [];
  gameState.recruitedCities = [];
  gameState.actedOfficers = [];
  gameState.giftedOfficers = [];
  gameState.rankChangedOfficers = [];
  gameState.marchedTroops = {};
  const result = {
    ok: true,
    messageKey: "log.endTurnFood",
    vars: {
      income: preview.income,
      pay: preview.pay,
      grown: preview.grown,
      eaten: preview.eaten
    }
  };
  if (preview.leaving > 0) {
    result.desertion = {
      messageKey: desertionMessageKey(preview.reason, preview.leaving),
      vars: { troops: preview.leaving }
    };
  }
  result.growth = growth;
  gameState.weather = rollWeather(gameState.month);
  return result;
}

// Owned cities grow at most one size when Agriculture + Commerce meets the next size's needs.
function growCities() {
  const grown = [];
  for (const city of cities) {
    if (!city.owner) continue;
    const next = nextCitySize(city.size);
    if (!next) continue;
    const needs = citySizeConfig[next] && citySizeConfig[next].needs;
    if (!Number.isInteger(needs) || cityGrowthTotal(city) < needs) continue;
    city.size = next;
    grown.push({ city: city.id, size: next, faction: city.owner });
  }
  return grown;
}

function restoreFactionCapitals() {
  for (const id of FACTION_ORDER) factions[id].capital = FACTION_START_CAPITALS[id];
}

function resetMarchUi() {
  ui.militaryMode = "recruit";
  ui.marchTarget = null;
  ui.marchTroops = null;
  ui.marchOfficers = [null, "", ""];
  ui.battleResult = null;
}

function newGame() {
  cities.splice(0, cities.length, ...JSON.parse(initialCities));
  officers.splice(0, officers.length, ...JSON.parse(initialOfficers));
  restoreFactionCapitals();
  playerFaction = "liu";
  gameState = { year: START_YEAR, month: START_MONTH, turn: 1, gold: 1500, food: START_FOOD, actedCities: [], recruitedCities: [], actedOfficers: [], giftedOfficers: [], rankChangedOfficers: [], seed: randomSeed(), weather: "clear", rivals: {}, marchedTroops: {}, activeBattle: null };
  gameState.weather = rollWeather(START_MONTH);
  gameState.rivals = buildRivalStores(cities, playerFaction);
  chronicle = [];
  gameInProgress = true;
  addLog("log.welcome");
  addLog("log.intro");
  Object.assign(ui, {
    screen: "game",
    selectedCityId: factions[playerFaction].capital,
    drawerTab: "domestic",
    logOpen: true,
    camera: { x: 0, y: 0, k: 1 },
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
    pendingDemoteOfficerId: null
  });
  requestOpeningView();
  saveGame();
}

// vars hold ids, so old entries re-translate when the language changes.
function addLog(key, vars = {}, meta = {}) {
  chronicle.unshift({
    key,
    vars,
    year: meta.year ?? gameState.year,
    month: meta.month ?? gameState.month,
    faction: meta.faction === undefined ? playerFaction : meta.faction,
    kind: meta.kind ?? "other"
  });
  if (chronicle.length > CHRONICLE_LIMIT) chronicle.length = CHRONICLE_LIMIT;
}

function isDatedLog(entry) {
  return entry.year !== undefined && entry.month !== undefined;
}

function trimChronicle() {
  if (chronicle.length > CHRONICLE_LIMIT) chronicle.length = CHRONICLE_LIMIT;
}

// ---------- Officer stats ----------
// data/officer-stats.json is the live source. The fallback copy covers file://
// loading and any missing or invalid value.

function isStatValue(value) {
  return Number.isInteger(value) && value >= STAT_MIN && value <= STAT_MAX;
}

function clampStat(value) {
  return Math.max(STAT_MIN, Math.min(STAT_MAX, value));
}

function fallbackOfficerStats() {
  return isPlainObject(window.ROTK_OFFICER_STATS_FALLBACK) ? window.ROTK_OFFICER_STATS_FALLBACK : {};
}

function addDataNotice(noticeKey) {
  if (noticeKey && !ui.dataNotices.includes(noticeKey)) ui.dataNotices.push(noticeKey);
}

async function loadDataFile(path, fallback, noticeKey) {
  if (location.protocol !== "http:" && location.protocol !== "https:") return fallback;
  let response;
  try {
    response = await fetch(path, { cache: "no-cache" });
  } catch (err) {
    console.warn(`${path}: could not load (${err && err.message ? err.message : err}); using built-in fallback`);
    addDataNotice(noticeKey);
    return fallback;
  }
  if (!response.ok) {
    const status = `${response.status}${response.statusText ? " " + response.statusText : ""}`;
    console.warn(`${path}: HTTP ${status}; using built-in fallback`);
    addDataNotice(noticeKey);
    return fallback;
  }
  let parsed;
  try {
    parsed = await response.json();
  } catch (err) {
    console.warn(`${path}: invalid JSON (${err && err.message ? err.message : err}); using built-in fallback`);
    addDataNotice(noticeKey);
    return fallback;
  }
  if (!isPlainObject(parsed)) {
    console.warn(`${path}: expected a JSON object; using built-in fallback`);
    addDataNotice(noticeKey);
    return fallback;
  }
  return parsed;
}

function resolveOfficerStats(raw, fallback) {
  if (!isPlainObject(raw)) {
    console.warn("officer-stats: data file is not an object; using the fallback copy");
    raw = fallback;
  }
  const resolved = {};
  for (const id of OFFICER_IDS) {
    const entry = raw[id];
    const backup = isPlainObject(fallback[id]) ? fallback[id] : {};
    const stats = {};
    if (!isPlainObject(entry)) console.warn(`officer-stats: missing officer ${id}`);
    for (const stat of STATS) {
      const value = isPlainObject(entry) ? entry[stat] : undefined;
      if (isStatValue(value)) {
        stats[stat] = value;
      } else {
        if (isPlainObject(entry)) {
          console.warn(`officer-stats: ${id} ${stat} is not a whole number from 0 to 100`);
        }
        stats[stat] = isStatValue(backup[stat]) ? backup[stat] : STAT_MIN;
      }
    }
    resolved[id] = stats;
  }
  return resolved;
}

function applyBaseStats() {
  for (const officer of officers) {
    const stats = officerBaseStats[officer.id];
    if (!stats) continue;
    for (const stat of STATS) officer[stat] = stats[stat];
  }
}

function savedStatDelta(saved, key) {
  return Number.isInteger(saved[key]) ? saved[key] : 0;
}

async function loadOfficerStats() {
  const fallback = fallbackOfficerStats();
  const raw = await loadDataFile("data/officer-stats.json", fallback, "menu.officerStatsUnreadable");
  officerBaseStats = resolveOfficerStats(raw, fallback);
  applyBaseStats();
}

// ---------- Loyalty, gifts and ranks ----------
// data/loyalty.json is the live source. The fallback copy covers file://
// loading and any missing or invalid value.

function fallbackLoyalty() {
  return isPlainObject(window.ROTK_LOYALTY_FALLBACK) ? window.ROTK_LOYALTY_FALLBACK : DEFAULT_LOYALTY;
}

function loyaltyFallbackSection(fallback, section) {
  if (isPlainObject(fallback) && isPlainObject(fallback[section])) return fallback[section];
  return DEFAULT_LOYALTY[section];
}

function loyaltyFallbackRank(fallback, rank) {
  const ranks = isPlainObject(fallback) && isPlainObject(fallback.ranks) ? fallback.ranks : {};
  if (isPlainObject(ranks[rank])) return ranks[rank];
  return DEFAULT_LOYALTY.ranks[rank];
}

function resolveLoyaltyField(entry, backup, path, valid, fallbackValue) {
  const value = isPlainObject(entry) ? entry[path.split(".").pop()] : undefined;
  if (valid(value)) return value;
  console.warn(`loyalty: ${path} is missing or not allowed`);
  const backupValue = isPlainObject(backup) ? backup[path.split(".").pop()] : undefined;
  return valid(backupValue) ? backupValue : fallbackValue;
}

function resolveLoyaltyConfig(raw, fallback) {
  if (!isPlainObject(raw)) {
    console.warn("loyalty: data file is not an object; using the fallback copy");
    raw = fallback;
  }
  const resolved = { ranks: {} };

  if (!isPlainObject(raw.charm)) {
    console.warn("loyalty: missing charm");
    const backup = loyaltyFallbackSection(fallback, "charm");
    resolved.charm = {
      neutral: Number.isInteger(backup.neutral) && backup.neutral >= 0 && backup.neutral <= 100 ? backup.neutral : DEFAULT_LOYALTY.charm.neutral,
      pointsPerLoyalty: Number.isInteger(backup.pointsPerLoyalty) && backup.pointsPerLoyalty >= 1 ? backup.pointsPerLoyalty : DEFAULT_LOYALTY.charm.pointsPerLoyalty
    };
  } else {
    const backup = loyaltyFallbackSection(fallback, "charm");
    resolved.charm = {
      neutral: resolveLoyaltyField(raw.charm, backup, "charm.neutral", value => Number.isInteger(value) && value >= 0 && value <= 100, DEFAULT_LOYALTY.charm.neutral),
      pointsPerLoyalty: resolveLoyaltyField(raw.charm, backup, "charm.pointsPerLoyalty", value => Number.isInteger(value) && value >= 1, DEFAULT_LOYALTY.charm.pointsPerLoyalty)
    };
  }

  if (!isPlainObject(raw.gift)) {
    console.warn("loyalty: missing gift");
    const backup = loyaltyFallbackSection(fallback, "gift");
    resolved.gift = {
      gold: Number.isInteger(backup.gold) && backup.gold >= 0 ? backup.gold : DEFAULT_LOYALTY.gift.gold,
      loyalty: Number.isInteger(backup.loyalty) && backup.loyalty >= 0 && backup.loyalty <= 100 ? backup.loyalty : DEFAULT_LOYALTY.gift.loyalty
    };
  } else {
    const backup = loyaltyFallbackSection(fallback, "gift");
    resolved.gift = {
      gold: resolveLoyaltyField(raw.gift, backup, "gift.gold", value => Number.isInteger(value) && value >= 0, DEFAULT_LOYALTY.gift.gold),
      loyalty: resolveLoyaltyField(raw.gift, backup, "gift.loyalty", value => Number.isInteger(value) && value >= 0 && value <= 100, DEFAULT_LOYALTY.gift.loyalty)
    };
  }

  if (!isPlainObject(raw.ranks)) {
    console.warn("loyalty: missing ranks");
    resolved.ranks = JSON.parse(JSON.stringify(isPlainObject(fallback) && isPlainObject(fallback.ranks) ? fallback.ranks : DEFAULT_LOYALTY.ranks));
  } else {
    for (const rank of PROMOTED_RANKS) {
      if (!isPlainObject(raw.ranks[rank])) {
        console.warn(`loyalty: missing ranks.${rank}`);
        resolved.ranks[rank] = JSON.parse(JSON.stringify(loyaltyFallbackRank(fallback, rank)));
        continue;
      }
      const backup = loyaltyFallbackRank(fallback, rank);
      resolved.ranks[rank] = {
        gold: resolveLoyaltyField(raw.ranks[rank], backup, `ranks.${rank}.gold`, value => Number.isInteger(value) && value >= 0, DEFAULT_LOYALTY.ranks[rank].gold),
        loyalty: resolveLoyaltyField(raw.ranks[rank], backup, `ranks.${rank}.loyalty`, value => Number.isInteger(value) && value >= 0 && value <= 100, DEFAULT_LOYALTY.ranks[rank].loyalty),
        demotion: resolveLoyaltyField(raw.ranks[rank], backup, `ranks.${rank}.demotion`, value => Number.isInteger(value) && value >= 0 && value <= 100, DEFAULT_LOYALTY.ranks[rank].demotion),
        places: resolveLoyaltyField(raw.ranks[rank], backup, `ranks.${rank}.places`, value => Number.isInteger(value) && value >= 0, DEFAULT_LOYALTY.ranks[rank].places),
        perCities: resolveLoyaltyField(raw.ranks[rank], backup, `ranks.${rank}.perCities`, value => Number.isInteger(value) && value >= 1, DEFAULT_LOYALTY.ranks[rank].perCities)
      };
    }
  }
  return resolved;
}

function applyStartingLoyaltyAndRanks() {
  for (const officer of officers) {
    officer.loyalty = startingLoyalty(officer);
    officer.rank = isKing(officer) ? null : "officer";
  }
  initialOfficers = JSON.stringify(officers);
}

async function loadLoyalty() {
  const fallback = fallbackLoyalty();
  const raw = await loadDataFile("data/loyalty.json", fallback, "menu.loyaltyUnreadable");
  loyaltyConfig = resolveLoyaltyConfig(raw, fallback);
}

// ---------- City sizes ----------
// data/city-sizes.json is the live source. The fallback copy covers file://
// loading and any missing or invalid value. Gold, food and walls are stored
// for a later feature and are not used or shown yet.

function fallbackCitySizes() {
  return isPlainObject(window.ROTK_CITY_SIZES_FALLBACK) ? window.ROTK_CITY_SIZES_FALLBACK : DEFAULT_CITY_SIZES;
}

function isNeedsValue(value) {
  return Number.isInteger(value) && value >= CITY_SIZE_NEEDS_MIN && value <= CITY_SIZE_NEEDS_MAX;
}

function isWallsValue(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= CITY_SIZE_WALLS_MIN && value <= CITY_SIZE_WALLS_MAX;
}

function fallbackSizeEntry(fallback, size) {
  if (isPlainObject(fallback) && isPlainObject(fallback[size])) return fallback[size];
  return DEFAULT_CITY_SIZES[size];
}

function fallbackCityStart(fallback, id) {
  const cities = isPlainObject(fallback) && isPlainObject(fallback.cities) ? fallback.cities : {};
  if (isCitySize(cities[id])) return cities[id];
  return DEFAULT_CITY_SIZES.cities[id];
}

function resolveSizeField(entry, backup, size, field, valid, message) {
  const value = isPlainObject(entry) ? entry[field] : undefined;
  if (valid(value)) return value;
  if (isPlainObject(entry)) console.warn(`city-sizes: ${size} ${field} ${message}`);
  else console.warn(`city-sizes: missing ${size} ${field}`);
  return valid(backup[field]) ? backup[field] : DEFAULT_CITY_SIZES[size][field];
}

function resolveCitySizes(raw, fallback) {
  if (!isPlainObject(raw)) {
    console.warn("city-sizes: data file is not an object; using the fallback copy");
    raw = fallback;
  }
  const resolved = { cities: {} };
  for (const size of CITY_SIZE_IDS) {
    const entry = isPlainObject(raw[size]) ? raw[size] : null;
    const backup = fallbackSizeEntry(fallback, size);
    if (!entry) {
      console.warn(`city-sizes: missing ${size}`);
      resolved[size] = {
        gold: isWholeNumber(backup.gold, 0) ? backup.gold : DEFAULT_CITY_SIZES[size].gold,
        food: isWholeNumber(backup.food, 0) ? backup.food : DEFAULT_CITY_SIZES[size].food,
        walls: isWallsValue(backup.walls) ? backup.walls : DEFAULT_CITY_SIZES[size].walls
      };
      if (size !== "small") {
        resolved[size].needs = isNeedsValue(backup.needs) ? backup.needs : DEFAULT_CITY_SIZES[size].needs;
      }
      continue;
    }
    const config = {
      gold: resolveSizeField(entry, backup, size, "gold", value => isWholeNumber(value, 0), "is not a whole number 0 or more"),
      food: resolveSizeField(entry, backup, size, "food", value => isWholeNumber(value, 0), "is not a whole number 0 or more"),
      walls: resolveSizeField(entry, backup, size, "walls", isWallsValue, "is not a number from 1 to 3")
    };
    if (size !== "small") {
      config.needs = resolveSizeField(entry, backup, size, "needs", isNeedsValue, "is not a whole number from 1 to 200");
    }
    resolved[size] = config;
  }
  if (!(resolved.large.needs > resolved.medium.needs)) {
    console.warn(`city-sizes: medium needs ${resolved.medium.needs} and large needs ${resolved.large.needs}: large must be above medium`);
    const mediumBackup = fallbackSizeEntry(fallback, "medium");
    const largeBackup = fallbackSizeEntry(fallback, "large");
    resolved.medium.needs = isNeedsValue(mediumBackup.needs) ? mediumBackup.needs : DEFAULT_CITY_SIZES.medium.needs;
    resolved.large.needs = isNeedsValue(largeBackup.needs) ? largeBackup.needs : DEFAULT_CITY_SIZES.large.needs;
  }
  const rawCities = isPlainObject(raw.cities) ? raw.cities : null;
  if (!rawCities) console.warn("city-sizes: missing cities");
  for (const id of CITY_IDS) {
    const value = rawCities ? rawCities[id] : undefined;
    if (isCitySize(value)) {
      resolved.cities[id] = value;
    } else {
      if (rawCities) console.warn(`city-sizes: ${id} start is not small, medium or large`);
      resolved.cities[id] = fallbackCityStart(fallback, id);
    }
  }
  return resolved;
}

function applyCitySizes() {
  for (const city of cities) {
    city.size = citySizeConfig.cities[city.id] || DEFAULT_CITY_SIZES.cities[city.id];
  }
}

async function loadCitySizes() {
  const fallback = fallbackCitySizes();
  const raw = await loadDataFile("data/city-sizes.json", fallback, "menu.citySizesUnreadable");
  citySizeConfig = resolveCitySizes(raw, fallback);
  applyCitySizes();
}

// ---------- Troop types ----------
// data/troop-types.json is the live source. The fallback copy covers file://
// loading and any missing or invalid value.

function fallbackTroopTypes() {
  return isPlainObject(window.TROOP_TYPES_FALLBACK) ? window.TROOP_TYPES_FALLBACK : DEFAULT_TROOP_TYPES;
}

function fallbackTroopExtraGold(fallback, type) {
  const entry = isPlainObject(fallback) && isPlainObject(fallback[type]) ? fallback[type] : null;
  if (entry && isWholeNumber(entry.extraGold, 0)) return entry.extraGold;
  return DEFAULT_TROOP_TYPES[type].extraGold;
}

function fallbackCityTroopShares(fallback, id) {
  const citiesMap = isPlainObject(fallback) && isPlainObject(fallback.cities) ? fallback.cities : {};
  if (isValidTroopShares(citiesMap[id])) {
    return { spearmen: citiesMap[id].spearmen, cavalry: citiesMap[id].cavalry, archers: citiesMap[id].archers };
  }
  const backup = DEFAULT_TROOP_TYPES.cities[id];
  return { spearmen: backup.spearmen, cavalry: backup.cavalry, archers: backup.archers };
}

function resolveTroopTypes(raw, fallback) {
  if (!isPlainObject(raw)) {
    console.warn("troop-types: data file is not an object; using the fallback copy");
    raw = fallback;
  }
  const resolved = { cities: {} };
  for (const type of TROOP_TYPES) {
    if (!isPlainObject(raw[type])) {
      console.warn("troop-types: missing " + type);
      resolved[type] = { extraGold: fallbackTroopExtraGold(fallback, type) };
    } else if (!isWholeNumber(raw[type].extraGold, 0)) {
      console.warn("troop-types: " + type + " extraGold is not a whole number 0 or more");
      resolved[type] = { extraGold: fallbackTroopExtraGold(fallback, type) };
    } else {
      resolved[type] = { extraGold: raw[type].extraGold };
    }
  }
  if (!isPlainObject(raw.cities)) {
    console.warn("troop-types: missing cities");
    for (const id of CITY_IDS) resolved.cities[id] = fallbackCityTroopShares(fallback, id);
    return resolved;
  }
  for (const id of CITY_IDS) {
    const entry = raw.cities[id];
    if (entry === undefined) {
      console.warn("troop-types: missing " + id + " shares");
      resolved.cities[id] = fallbackCityTroopShares(fallback, id);
    } else if (!isValidTroopShares(entry)) {
      console.warn("troop-types: " + id + " shares must be whole numbers 0 or more adding up to 100");
      resolved.cities[id] = fallbackCityTroopShares(fallback, id);
    } else {
      resolved.cities[id] = { spearmen: entry.spearmen, cavalry: entry.cavalry, archers: entry.archers };
    }
  }
  return resolved;
}

function applyStartingCityData() {
  applyCitySizes();
  for (const city of cities) {
    city.units = splitTroops(city.troops, cityTroopShares(city.id));
  }
  initialCities = JSON.stringify(cities);
}

async function loadTroopTypes() {
  const fallback = fallbackTroopTypes();
  const raw = await loadDataFile("data/troop-types.json", fallback, "menu.troopTypesUnreadable");
  troopTypesConfig = resolveTroopTypes(raw, fallback);
}

// ---------- Roads and weather ----------
// data/battle.json is the live source. The fallback copy covers file://
// loading and any missing or invalid value.

function fallbackBattle() {
  return isPlainObject(window.ROTK_BATTLE_FALLBACK) ? window.ROTK_BATTLE_FALLBACK : DEFAULT_BATTLE;
}

function roadTypesFromLists(river, mountain) {
  const roadTypes = {};
  for (const pair of river) roadTypes[roadKey(pair[0], pair[1])] = "river";
  for (const pair of mountain) roadTypes[roadKey(pair[0], pair[1])] = "mountain";
  return roadTypes;
}

function isRoadPair(entry) {
  return Array.isArray(entry) && entry.length === 2 && typeof entry[0] === "string" && typeof entry[1] === "string";
}

function collectRoadLists(rawRoads, warn) {
  if (!isPlainObject(rawRoads)) {
    if (warn) console.warn("battle: missing roads");
    return null;
  }
  if (!Array.isArray(rawRoads.river)) {
    if (warn) console.warn("battle: missing roads.river");
    return null;
  }
  if (!Array.isArray(rawRoads.mountain)) {
    if (warn) console.warn("battle: missing roads.mountain");
    return null;
  }
  const seen = new Set();
  for (const list of [rawRoads.river, rawRoads.mountain]) {
    for (const entry of list) {
      if (!isRoadPair(entry)) {
        if (warn) console.warn("battle: roads lists unknown road " + entry);
        return null;
      }
      const key = roadKey(entry[0], entry[1]);
      if (!VALID_ROAD_KEYS.has(key)) {
        if (warn) console.warn("battle: roads lists unknown road " + entry[0] + "-" + entry[1]);
        return null;
      }
      if (seen.has(key)) {
        if (warn) console.warn("battle: roads lists duplicate road " + entry[0] + "-" + entry[1]);
        return null;
      }
      seen.add(key);
    }
  }
  return { river: rawRoads.river, mountain: rawRoads.mountain };
}

function resolveBattleRoads(rawRoads, fallbackRoads) {
  const parsed = collectRoadLists(rawRoads, true);
  if (parsed) return roadTypesFromLists(parsed.river, parsed.mountain);
  const backup = collectRoadLists(fallbackRoads, false) || collectRoadLists(DEFAULT_BATTLE.roads, false);
  return roadTypesFromLists(backup.river, backup.mountain);
}

function readSeasonOdds(entry, season, fallbackSeason, warn) {
  if (!isPlainObject(entry)) {
    if (warn) console.warn("battle: weather missing " + season);
    return null;
  }
  const odds = {};
  for (const key of WEATHER_ODDS_KEYS) {
    if (entry[key] === undefined) {
      odds[key] = 0;
    } else if (!Number.isInteger(entry[key]) || entry[key] < 0 || entry[key] > 100) {
      if (warn) console.warn("battle: weather " + season + " " + key + " must be a whole number from 0 to 100");
      return null;
    } else {
      odds[key] = entry[key];
    }
  }
  const sum = odds.rain + odds.snow + odds.wind;
  if (sum > 100) {
    if (warn) console.warn("battle: weather " + season + " odds add up to " + sum + " (max 100)");
    return null;
  }
  return odds;
}

function fallbackSeasonOdds(fallbackWeather, season) {
  const fromFallback = isPlainObject(fallbackWeather) ? readSeasonOdds(fallbackWeather[season], season, null, false) : null;
  if (fromFallback) return fromFallback;
  return { ...DEFAULT_BATTLE.weather[season] };
}

function resolveBattleWeather(rawWeather, fallbackWeather) {
  const resolved = {};
  if (!isPlainObject(rawWeather)) {
    console.warn("battle: missing weather");
    for (const season of WEATHER_SEASONS) resolved[season] = fallbackSeasonOdds(fallbackWeather, season);
    return resolved;
  }
  for (const season of WEATHER_SEASONS) {
    const odds = readSeasonOdds(rawWeather[season], season, null, true);
    resolved[season] = odds || fallbackSeasonOdds(fallbackWeather, season);
  }
  return resolved;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function fallbackBattleSection(fallback, section) {
  if (isPlainObject(fallback) && isPlainObject(fallback[section])) return fallback[section];
  return DEFAULT_BATTLE[section];
}

function resolveBattleNumber(rawSection, fallbackSection, key, valid, warn) {
  if (isPlainObject(rawSection) && valid(rawSection[key])) return rawSection[key];
  if (warn) console.warn("battle: " + key + " is missing or invalid");
  if (isPlainObject(fallbackSection) && valid(fallbackSection[key])) return fallbackSection[key];
  return DEFAULT_BATTLE.march[key] ?? DEFAULT_BATTLE.generals[key] ?? DEFAULT_BATTLE.troops[key] ??
    DEFAULT_BATTLE.weatherEffects[key] ?? DEFAULT_BATTLE.roadDefense[key] ?? DEFAULT_BATTLE.rounds[key] ??
    DEFAULT_BATTLE.forecast[key] ?? DEFAULT_BATTLE.rivals[key];
}

function resolveBattleSection(raw, fallback, section, fields, warnPrefix) {
  const rawSection = isPlainObject(raw) ? raw[section] : null;
  const fallbackSection = fallbackBattleSection(fallback, section);
  if (!isPlainObject(rawSection)) console.warn("battle: missing " + section);
  const resolved = {};
  for (const [key, valid] of Object.entries(fields)) {
    if (isPlainObject(rawSection) && valid(rawSection[key])) resolved[key] = rawSection[key];
    else {
      if (isPlainObject(rawSection)) console.warn("battle: " + warnPrefix + "." + key + " is missing or invalid");
      resolved[key] = (isPlainObject(fallbackSection) && valid(fallbackSection[key])) ? fallbackSection[key] : DEFAULT_BATTLE[section][key];
    }
  }
  return resolved;
}

function resolveBattleConfig(raw, fallback) {
  if (!isPlainObject(raw)) {
    console.warn("battle: data file is not an object; using the fallback copy");
    raw = fallback;
  }
  const fallbackRoads = isPlainObject(fallback) ? fallback.roads : DEFAULT_BATTLE.roads;
  const fallbackWeather = isPlainObject(fallback) ? fallback.weather : DEFAULT_BATTLE.weather;
  const whole = value => Number.isInteger(value);
  const generals = resolveBattleSection(raw, fallback, "generals", {
    leadershipWeight: value => isFiniteNumber(value) && value >= 0,
    combatWeight: value => isFiniteNumber(value) && value >= 0,
    intelligenceWeight: value => isFiniteNumber(value) && value >= 0,
    charmWeight: value => isFiniteNumber(value) && value >= 0,
    divisor: value => isFiniteNumber(value) && value > 0,
    noOfficerScore: value => isFiniteNumber(value) && value > 0
  }, "generals");
  if (generals.leadershipWeight + generals.combatWeight + generals.intelligenceWeight + generals.charmWeight <= 0) {
    console.warn("battle: generals weights must add up to more than 0");
    Object.assign(generals, DEFAULT_BATTLE.generals);
  }
  return {
    roadTypes: resolveBattleRoads(raw.roads, fallbackRoads),
    weather: resolveBattleWeather(raw.weather, fallbackWeather),
    march: resolveBattleSection(raw, fallback, "march", {
      step: value => whole(value) && value >= 1,
      minStay: value => whole(value) && value >= 0,
      maxOfficers: value => whole(value) && value >= 1
    }, "march"),
    generals,
    troops: resolveBattleSection(raw, fallback, "troops", {
      counterBonus: value => isFiniteNumber(value) && value > 0,
      cavalryAttackOpen: value => isFiniteNumber(value) && value > 0,
      cavalryAttackMountain: value => isFiniteNumber(value) && value > 0,
      cavalryDefend: value => isFiniteNumber(value) && value > 0,
      archersDefend: value => isFiniteNumber(value) && value > 0
    }, "troops"),
    weatherEffects: resolveBattleSection(raw, fallback, "weatherEffects", {
      rainArchers: value => isFiniteNumber(value) && value > 0,
      rainCavalry: value => isFiniteNumber(value) && value > 0,
      snowAttacker: value => isFiniteNumber(value) && value > 0,
      windIntBonus: value => isFiniteNumber(value) && value > 0
    }, "weatherEffects"),
    roadDefense: resolveBattleSection(raw, fallback, "roadDefense", {
      open: value => isFiniteNumber(value) && value > 0,
      river: value => isFiniteNumber(value) && value > 0,
      mountain: value => isFiniteNumber(value) && value > 0
    }, "roadDefense"),
    rounds: resolveBattleSection(raw, fallback, "rounds", {
      lossRate: value => isFiniteNumber(value) && value > 0,
      luckMin: value => whole(value) && value >= 0,
      luckRange: value => whole(value) && value >= 1,
      retreatRatio: value => isFiniteNumber(value) && value >= 0 && value < 1
    }, "rounds"),
    forecast: resolveBattleSection(raw, fallback, "forecast", {
      runs: value => whole(value) && value >= 1,
      seed: value => isValidSeed(value)
    }, "forecast"),
    rivals: resolveBattleSection(raw, fallback, "rivals", {
      foodPerSoldier: value => isFiniteNumber(value) && value >= 0
    }, "rivals")
  };
}

async function loadBattleData() {
  const fallback = fallbackBattle();
  const raw = await loadDataFile("data/battle.json", fallback, "menu.battleUnreadable");
  battleConfig = resolveBattleConfig(raw, fallback);
}

// ---------- Saves ----------
// One slot in localStorage. Extra fields are ignored so later features can extend the format.

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isWholeNumber(value, min) {
  return Number.isInteger(value) && value >= min;
}

function isValidSave(data) {
  try {
    if (!isPlainObject(data) || data.version !== SAVE_VERSION) return false;
    if (!isFactionId(data.playerFaction)) return false;

    const state = data.gameState;
    if (!isPlainObject(state)) return false;
    if (!isWholeNumber(state.year, START_YEAR)) return false;
    if (!isWholeNumber(state.month, 1) || state.month > 12) return false;
    if (!isWholeNumber(state.turn, 1)) return false;
    if (!isWholeNumber(state.gold, 0)) return false;
    if (state.food !== undefined && !isWholeNumber(state.food, 0)) return false;
    if (state.seed !== undefined && !isValidSeed(state.seed)) return false;
    if (state.weather !== undefined && !isWeatherId(state.weather)) return false;
    if (!Array.isArray(state.actedCities)) return false;
    const acted = new Set();
    for (const id of state.actedCities) {
      if (typeof id !== "string" || !CITY_IDS.includes(id) || acted.has(id)) return false;
      acted.add(id);
    }
    if (state.actedOfficers !== undefined) {
      if (!Array.isArray(state.actedOfficers)) return false;
      const actedOfficers = new Set();
      for (const id of state.actedOfficers) {
        if (typeof id !== "string" || !OFFICER_IDS.includes(id) || actedOfficers.has(id)) return false;
        actedOfficers.add(id);
      }
    }
    if (state.recruitedCities !== undefined) {
      if (!Array.isArray(state.recruitedCities)) return false;
      const recruited = new Set();
      for (const id of state.recruitedCities) {
        if (typeof id !== "string" || !CITY_IDS.includes(id) || recruited.has(id)) return false;
        recruited.add(id);
      }
    }
    if (state.giftedOfficers !== undefined) {
      if (!Array.isArray(state.giftedOfficers)) return false;
      const gifted = new Set();
      for (const id of state.giftedOfficers) {
        if (typeof id !== "string" || !OFFICER_IDS.includes(id) || gifted.has(id)) return false;
        gifted.add(id);
      }
    }
    if (state.rankChangedOfficers !== undefined) {
      if (!Array.isArray(state.rankChangedOfficers)) return false;
      const ranked = new Set();
      for (const id of state.rankChangedOfficers) {
        if (typeof id !== "string" || !OFFICER_IDS.includes(id) || ranked.has(id)) return false;
        ranked.add(id);
      }
    }

    if (!Array.isArray(data.cities) || data.cities.length !== CITY_IDS.length) return false;
    const seenCities = new Set();
    for (const city of data.cities) {
      if (!isPlainObject(city) || typeof city.id !== "string" || !CITY_IDS.includes(city.id) || seenCities.has(city.id)) return false;
      seenCities.add(city.id);
      if (city.owner !== null && !isFactionId(city.owner)) return false;
      if (!isWholeNumber(city.population, 0) || !isWholeNumber(city.agriculture, 0) || city.agriculture > AGRI_MAX) return false;
      if (!isWholeNumber(city.commerce, 0) || city.commerce > COMMERCE_MAX || !isWholeNumber(city.gold, 0) || !isWholeNumber(city.troops, 0)) return false;
      if (city.size !== undefined && !isCitySize(city.size)) return false;
      if (city.units !== undefined) {
        if (!isPlainObject(city.units)) return false;
        if (!isWholeNumber(city.units.spearmen, 0) || !isWholeNumber(city.units.cavalry, 0) || !isWholeNumber(city.units.archers, 0)) return false;
      }
    }

    if (!Array.isArray(data.officers) || data.officers.length !== OFFICER_IDS.length) return false;
    const seenOfficers = new Set();
    for (const officer of data.officers) {
      if (!isPlainObject(officer) || typeof officer.id !== "string" || !OFFICER_IDS.includes(officer.id) || seenOfficers.has(officer.id)) return false;
      seenOfficers.add(officer.id);
      if (officer.faction !== null && !isFactionId(officer.faction)) return false;
      if (typeof officer.location !== "string" || !CITY_IDS.includes(officer.location)) return false;
      if (!isWholeNumber(officer.leadership, 0) || !isWholeNumber(officer.force, 0)) return false;
      if (!isWholeNumber(officer.intelligence, 0) || !isWholeNumber(officer.loyalty, 0)) return false;
      if (officer.appears !== undefined && !isWholeNumber(officer.appears, 1)) return false;
      if (officer.loyaltyDelta !== undefined && !Number.isInteger(officer.loyaltyDelta)) return false;
      if (officer.rank !== undefined && officer.rank !== null && !isRankId(officer.rank)) return false;
    }

    if (!Array.isArray(data.chronicle)) return false;
    for (const entry of data.chronicle) {
      if (!isPlainObject(entry) || typeof entry.key !== "string" || !entry.key) return false;
      if (entry.vars !== undefined && !isPlainObject(entry.vars)) return false;
      if (entry.vars) {
        for (const value of Object.values(entry.vars)) {
          if (value !== null && typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") return false;
        }
      }
      if ((entry.year === undefined) !== (entry.month === undefined)) return false;
      if (entry.year !== undefined && !isWholeNumber(entry.year, START_YEAR)) return false;
      if (entry.month !== undefined && (!isWholeNumber(entry.month, 1) || entry.month > 12)) return false;
      if (entry.faction !== undefined && entry.faction !== null && !isFactionId(entry.faction)) return false;
      if (entry.kind !== undefined && !LOG_KINDS.includes(entry.kind)) return false;
    }
    return seenCities.size === CITY_IDS.length && seenOfficers.size === OFFICER_IDS.length;
  } catch (err) {
    return false;
  }
}

function readValidSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (typeof raw !== "string" || !raw) return null;
    const data = JSON.parse(raw);
    return isValidSave(data) ? data : null;
  } catch (err) {
    return null;
  }
}

function hasValidSave() {
  return Boolean(readValidSave());
}

function canContinue() {
  return gameInProgress || hasValidSave();
}

function needsNewGameConfirm() {
  return gameInProgress || hasValidSave();
}

function buildSave() {
  return {
    version: SAVE_VERSION,
    playerFaction,
    gameState: {
      year: gameState.year,
      month: gameState.month,
      turn: gameState.turn,
      gold: gameState.gold,
      food: gameState.food,
      actedCities: [...gameState.actedCities],
      recruitedCities: [...(gameState.recruitedCities || [])],
      actedOfficers: [...gameState.actedOfficers],
      giftedOfficers: [...(gameState.giftedOfficers || [])],
      rankChangedOfficers: [...(gameState.rankChangedOfficers || [])],
      seed: gameState.seed,
      weather: gameState.weather,
      rivals: JSON.parse(JSON.stringify(gameState.rivals || {})),
      marchedTroops: JSON.parse(JSON.stringify(gameState.marchedTroops || {})),
      activeBattle: gameState.activeBattle ? JSON.parse(JSON.stringify(gameState.activeBattle)) : null
    },
    cities: cities.map(city => {
      ensureCityUnits(city);
      return {
        id: city.id,
        owner: city.owner,
        population: city.population,
        agriculture: city.agriculture,
        commerce: city.commerce,
        gold: city.gold,
        troops: city.troops,
        size: city.size,
        units: {
          spearmen: city.units.spearmen,
          cavalry: city.units.cavalry,
          archers: city.units.archers
        }
      };
    }),
    officers: officers.map(officer => {
      const base = officerBaseStats[officer.id] || officer;
      const saved = {
        id: officer.id,
        faction: officer.faction,
        leadership: officer.leadership,
        force: officer.force,
        defense: officer.defense,
        intelligence: officer.intelligence,
        charm: officer.charm,
        loyalty: officer.loyalty,
        charmDelta: officer.charm - base.charm,
        loyaltyDelta: officer.loyalty - startingLoyalty(officer),
        location: officer.location
      };
      if (officer.appears) saved.appears = officer.appears;
      if (officer.rank) saved.rank = officer.rank;
      return saved;
    }),
    chronicle: chronicle.map(entry => {
      const saved = { key: entry.key, vars: { ...entry.vars } };
      if (entry.year !== undefined) saved.year = entry.year;
      if (entry.month !== undefined) saved.month = entry.month;
      if (entry.faction !== undefined) saved.faction = entry.faction;
      if (entry.kind !== undefined) saved.kind = entry.kind;
      return saved;
    })
  };
}

function saveGame() {
  if (!gameInProgress) return { ok: false };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(buildSave()));
    return { ok: true };
  } catch (err) {
    return { ok: false };
  }
}

function applySave(data) {
  cities.splice(0, cities.length, ...JSON.parse(initialCities));
  officers.splice(0, officers.length, ...JSON.parse(initialOfficers));
  playerFaction = data.playerFaction;
  restoreFactionCapitals();
  gameState = {
    year: data.gameState.year,
    month: data.gameState.month,
    turn: data.gameState.turn,
    gold: data.gameState.gold,
    food: data.gameState.food === undefined ? START_FOOD : data.gameState.food,
    actedCities: [...data.gameState.actedCities],
    recruitedCities: Array.isArray(data.gameState.recruitedCities) ? [...data.gameState.recruitedCities] : [],
    actedOfficers: Array.isArray(data.gameState.actedOfficers) ? [...data.gameState.actedOfficers] : [],
    giftedOfficers: Array.isArray(data.gameState.giftedOfficers) ? [...data.gameState.giftedOfficers] : [],
    rankChangedOfficers: Array.isArray(data.gameState.rankChangedOfficers) ? [...data.gameState.rankChangedOfficers] : [],
    seed: isValidSeed(data.gameState.seed) ? data.gameState.seed : randomSeed(),
    weather: isWeatherId(data.gameState.weather) ? data.gameState.weather : "clear",
    rivals: {},
    marchedTroops: {},
    activeBattle: null
  };
  for (const saved of data.cities) {
    const city = getCity(saved.id);
    city.owner = saved.owner;
    city.population = saved.population;
    city.agriculture = saved.agriculture;
    city.commerce = saved.commerce;
    city.gold = saved.gold;
    city.troops = saved.troops;
    if (isCitySize(saved.size)) city.size = saved.size;
    if (isPlainObject(saved.units) &&
        isWholeNumber(saved.units.spearmen, 0) &&
        isWholeNumber(saved.units.cavalry, 0) &&
        isWholeNumber(saved.units.archers, 0) &&
        saved.units.spearmen + saved.units.cavalry + saved.units.archers === city.troops) {
      city.units = {
        spearmen: saved.units.spearmen,
        cavalry: saved.units.cavalry,
        archers: saved.units.archers
      };
    } else {
      city.units = splitTroops(city.troops, cityTroopShares(city.id));
    }
  }
  applyBaseStats();
  for (const saved of data.officers) {
    const officer = officers.find(o => o.id === saved.id);
    const base = officerBaseStats[officer.id];
    officer.faction = saved.faction;
    officer.location = saved.location;
    if (saved.appears) officer.appears = saved.appears;
    officer.charm = clampStat(base.charm + savedStatDelta(saved, "charmDelta"));
    officer.loyalty = Math.max(0, Math.min(maxLoyalty(officer), startingLoyalty(officer) + savedStatDelta(saved, "loyaltyDelta")));
    officer.rank = isKing(officer) ? null : (isRankId(saved.rank) ? saved.rank : "officer");
  }
  chronicle = data.chronicle.map(entry => {
    const restored = { key: entry.key, vars: { ...(entry.vars || {}) } };
    if (entry.year !== undefined) restored.year = entry.year;
    if (entry.month !== undefined) restored.month = entry.month;
    if (entry.faction !== undefined) restored.faction = entry.faction;
    if (entry.kind !== undefined) restored.kind = entry.kind;
    return restored;
  });
  trimChronicle();
  gameState.rivals = restoreRivalStores(data.gameState.rivals, cities, playerFaction);
  gameState.marchedTroops = restoreMarchedTroops(data.gameState.marchedTroops);
  gameState.activeBattle = restoreActiveBattle(data.gameState.activeBattle);
  syncFactionCapitals();
}

function continueGame() {
  if (gameInProgress) {
    ui.screen = "game";
    ui.selectedOfficerId = null;
    ui.selectedRecruitOfficerId = null;
    ui.selectedRecruitType = "spearmen";
    ui.recruitAmount = null;
    ui.historyOpen = false;
    ui.historyFilter = "all";
    ui.historyFaction = "all";
    if (gameState.activeBattle) {
      ui.selectedCityId = gameState.activeBattle.toCityId;
      ui.drawerTab = "military";
      ui.militaryMode = "march";
    }
    return true;
  }
  const data = readValidSave();
  if (!data) return false;
  applySave(data);
  gameInProgress = true;
  Object.assign(ui, {
    screen: "game",
    selectedCityId: factions[playerFaction].capital,
    drawerTab: "domestic",
    logOpen: true,
    camera: { x: 0, y: 0, k: 1 },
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
    pendingDemoteOfficerId: null
  });
  if (gameState.activeBattle) {
    ui.selectedCityId = gameState.activeBattle.toCityId;
    ui.drawerTab = "military";
    ui.militaryMode = "march";
  }
  requestOpeningView();
  return true;
}

// ---------- Names ----------

const cityName = (id, locale) => t(`city.${id}`, null, locale);
const officerName = (id, locale) => t(`officer.${id}`, null, locale);
const factionName = (id, locale) => t(`faction.${id || "none"}`, null, locale);
const sizeName = (id, locale) => t(`size.${id}`, null, locale);
const rankName = (id, locale) => t(`rank.${id}`, null, locale);
const troopTypeName = (id, locale) => t(`troop.${id}`, null, locale);
const troopTypeLowerName = (id, locale) => t(`troop.${id}Lower`, null, locale);

function weatherName(id) {
  return t("weather." + (isWeatherId(id) ? id : "clear"));
}

function roadDestinationLabel(fromId, toId) {
  const name = cityName(toId);
  const type = roadType(fromId, toId);
  if (type === "river" || type === "mountain") {
    return t("city.roadWithType", { city: name, type: t(`road.${type}`) });
  }
  return name;
}

function joinList(items) {
  return items.length ? items.join(t("app.listSeparator")) : t("app.none");
}

function logText({ key, vars }) {
  const resolved = { ...vars };
  if (vars.city) resolved.city = cityName(vars.city);
  if (vars.from) resolved.from = cityName(vars.from);
  if (vars.to) resolved.to = cityName(vars.to);
  if (vars.retreatCity) resolved.retreatCity = cityName(vars.retreatCity);
  if (vars.freeCity) resolved.freeCity = cityName(vars.freeCity);
  if (vars.officer) resolved.officer = officerName(vars.officer);
  if (vars.defender) resolved.defender = factionName(vars.defender);
  if (vars.officers) {
    resolved.officers = joinList(String(vars.officers).split(",").filter(Boolean).map(id => officerName(id)));
  }
  if (vars.size) resolved.size = sizeName(vars.size);
  if (vars.rank) resolved.rank = rankName(vars.rank);
  if (vars.type) resolved.type = troopTypeLowerName(vars.type);
  for (const field of ["income", "pay", "gold", "grown", "eaten", "troops", "pop", "max", "gain", "loyalty", "loss", "food", "soldiers", "left", "attackerLosses", "defenderLosses", "retreatLoss", "returned", "rounds", "spearmen", "cavalry", "archers"]) {
    if (typeof resolved[field] === "number") resolved[field] = formatNumber(resolved[field]);
  }
  return t(key, resolved);
}

// ---------- Rendering ----------

const $ = id => document.getElementById(id);
const h = escapeHtml;

function layoutKey() {
  return `${oneScreen() ? 1 : 0}:${roomyLayout() ? 1 : 0}:${portraitLayout() ? 1 : 0}:${cityPanelLayout() ? 1 : 0}`;
}

function syncLayoutChrome() {
  const root = document.documentElement;
  const one = oneScreen();
  if (!one) ui.sheet = null;
  if (one) ui.historyOpen = false;
  if (cityPanelLayout() && ui.sheet === "city") ui.sheet = null;
  root.classList.toggle("one-screen", one);
  root.classList.toggle("sheet-open", Boolean(one && ui.sheet && ui.screen === "game"));
  if (one && ui.sheet) root.dataset.sheet = ui.sheet;
  else delete root.dataset.sheet;
  $("sheet-backdrop").hidden = !(one && ui.sheet && ui.screen === "game");
  placeCityDetails();
  placeHistoryView();
}

function placeCityDetails() {
  const details = $("city-details");
  if (cityPanelLayout() && ui.screen === "game") {
    $("city-rail").insertBefore(details, $("city-rail-controls"));
  } else if (details.parentElement !== $("drawer-body")) {
    $("drawer-body").insertBefore(details, $("tabs"));
  }
}

function placeHistoryView() {
  const view = $("history-view");
  const panel = $("history-panel");
  if (oneScreen() && ui.sheet === "chronicle" && ui.screen === "game") {
    const body = $("drawer-body");
    if (view.parentElement !== body) body.insertBefore(view, $("tabs"));
  } else if (view.parentElement !== panel) {
    panel.appendChild(view);
  }
}

function render() {
  ensureAllCityUnits();
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-label]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
  renderLanguageToggles();

  $("title-screen").hidden = ui.screen !== "title";
  $("game-screen").hidden = ui.screen !== "game";
  syncLayoutChrome();
  renderTitle();
  renderTopBar();
  renderDrawer();
  renderChronicle();
  renderHistory();
  renderSheets();
  renderMenuSaveStatus();
  renderUnusedActionsDialog();
  renderBattleDialog();
  if (ui.screen === "game") renderMap();
  lastLayoutKey = layoutKey();
}

function renderLanguageToggles() {
  document.querySelectorAll(".lang-toggle").forEach(group => {
    group.innerHTML = LOCALES.map(l =>
      `<button type="button" class="lang-btn" data-lang="${l.code}" lang="${l.code}" title="${h(l.name)}" aria-pressed="${l.code === ui.lang}">${h(l.short)}</button>`
    ).join("");
  });
}

function renderTitle() {
  const other = otherLocale();
  $("title-other").textContent = t("app.title", null, other);
  $("title-other").lang = other;
  const notices = $("title-notices");
  const hasNotices = ui.dataNotices.length > 0;
  $("title-screen").classList.toggle("has-data-notice", hasNotices);
  $("title-screen").classList.toggle("has-multiple-notices", ui.dataNotices.length > 1);
  notices.hidden = !hasNotices;
  notices.innerHTML = hasNotices
    ? ui.dataNotices.map(key => `<p class="title-notice">${h(t(key))}</p>`).join("")
    : "";
  $("faction-list").innerHTML = FACTION_ORDER.map(id =>
    `<button type="button" class="faction-btn" data-faction="${id}" aria-pressed="${id === ui.pickedFaction}" style="--faction:${factionColor(id)}">
      <span class="faction-name">${h(factionName(id))}</span>
      <span class="faction-capital">${h(t("menu.capital", { city: cityName(factions[id].capital) }))}</span>
    </button>`
  ).join("");
  const playable = ui.pickedFaction === "liu";
  $("faction-note").hidden = playable;
  $("new-game").disabled = !playable;
  $("continue").disabled = !canContinue();
}

function renderMenuSaveStatus() {
  const status = $("menu-save-status");
  if (!ui.saveStatus) {
    status.hidden = true;
    status.textContent = "";
    status.classList.remove("is-error");
    return;
  }
  status.hidden = false;
  status.classList.toggle("is-error", ui.saveStatus === "failed");
  status.textContent = t(ui.saveStatus === "saved" ? "menu.saved" : "menu.saveFailed");
}

function renderTopBar() {
  $("status").innerHTML = `
    <span class="status-date">
      <strong class="status-year num">${h(t("hud.yearMonth", { year: gameState.year, month: gameState.month }))}</strong>
      <span class="status-weather" id="status-weather">${h(weatherName(gameState.weather))}</span>
    </span>
    <span class="num" id="status-turn">${h(t("hud.turnValue", { turn: gameState.turn }))}</span>
    <span class="num" id="status-gold">${h(t("hud.goldValue", { gold: formatNumber(gameState.gold) }))}</span>
    <span class="num status-food" id="status-food">${h(t("hud.foodValue", { food: formatNumber(gameState.food) }))}</span>`;
  const player = `<span class="swatch" style="background:${factionColor(playerFaction)}"></span>${h(t("hud.player", { faction: factionName(playerFaction) }))}`;
  $("player-info").innerHTML = player;
  $("menu-player").innerHTML = player;
  $("menu-food").textContent = t("hud.foodValue", { food: formatNumber(gameState.food) });
  $("menu-hint").textContent = t("map.hintNarrowZoomed");
}

function statRow(labelKey, value, pct, wide) {
  const bar = pct === undefined ? "" : `<div class="bar"><span style="width:${pct}%"></span></div>`;
  return `<div class="stat-row${wide ? " stat-row-wide" : ""}"><dt>${h(t(labelKey))}</dt><dd class="num">${h(value)}</dd>${bar}</div>`;
}

function growthRow(city) {
  const next = nextCitySize(city.size);
  if (!next) {
    return `<div class="stat-row stat-row-wide stat-row-growth"><dt>${h(t("city.growth"))}</dt><dd>${h(t("city.growthMax"))}</dd></div>`;
  }
  const total = cityGrowthTotal(city);
  const needs = citySizeConfig[next].needs;
  const ready = total >= needs;
  const pct = ready ? 100 : Math.min(100, Math.round((total / needs) * 100));
  const text = ready
    ? t("city.growthReady")
    : t("city.growthProgress", { current: total, needs, size: sizeName(next) });
  return `<div class="stat-row stat-row-wide stat-row-growth${ready ? " is-ready" : ""}"><dt>${h(t("city.growth"))}</dt><dd class="num">${h(text)}</dd><div class="bar"><span class="${ready ? "high" : ""}" style="width:${pct}%"></span></div></div>`;
}

function renderDrawer() {
  const city = getCity(ui.selectedCityId);
  const color = factionColor(city.owner);
  const size = city.size;
  const owned = city.owner === playerFaction;
  const other = otherLocale();
  const here = officersAt(city.id);

  $("drawer").style.setProperty("--faction", color);
  $("city-details").style.setProperty("--faction", color);
  $("city-details").innerHTML = `
    <div class="eyebrow">${h(t("city.details"))}</div>
    <div class="city-head">
      <div class="city-icon">
        <svg viewBox="-40 -58 80 88" width="56" height="62" overflow="visible" aria-hidden="true">${cityGlyph(0, 0, size, color, 24 / glyphWidth(size))}</svg>
        ${troopBadge(city.troops)}
      </div>
      <div>
        <h2 class="city-name">${h(cityName(city.id))}</h2>
        <div class="muted">${h(t("city.subtitle", { other: cityName(city.id, other), size: sizeName(size) }))}</div>
        ${city.periodName ? `<div class="muted period-name">${h(t(`period.${city.id}`))}</div>` : ""}
        <div class="holder-badge">${h(t("city.holder", { faction: factionName(city.owner) }))}</div>
      </div>
    </div>
    <dl class="stats">
      ${statRow("city.population", formatNumber(city.population))}
      ${statRow("city.troops", formatNumber(city.troops))}
      <div class="stat-row stat-row-wide stat-row-army"><dt>${h(t("city.army"))}</dt><dd class="num">${h(t("city.armyValue", { spearmen: formatNumber(city.units.spearmen), cavalry: formatNumber(city.units.cavalry), archers: formatNumber(city.units.archers) }))}</dd></div>
      ${statRow("city.agriculture", formatNumber(city.agriculture), city.agriculture)}
      ${statRow("city.commerce", formatNumber(city.commerce), city.commerce)}
      ${owned ? growthRow(city) : ""}
      ${owned ? statRow("city.income", t("city.incomeValue", { gold: formatNumber(cityIncome(city)) })) : ""}
      ${owned ? statRow("city.armyPay", t("city.armyPayValue", { gold: formatNumber(cityArmyPay(city)) })) : ""}
      ${owned ? statRow("city.foodGrown", t("city.foodGrownValue", { food: formatNumber(cityFoodGrown(city)) })) : ""}
      ${owned ? statRow("city.foodEaten", t("city.foodEatenValue", { food: formatNumber(cityFoodEaten(city)) })) : ""}
      <div class="stat-row stat-row-wide stat-row-roads"><dt>${h(t("city.roads"))}</dt><dd class="num">${h(joinList(roadsOf(city.id).map(id => roadDestinationLabel(city.id, id))))}</dd></div>
      ${statRow("city.officersHere", joinList(here.map(o => (o.faction ? officerName(o.id) : t("officer.freeName", { name: officerName(o.id) })))), undefined, true)}
    </dl>`;

  for (const tab of TABS) {
    const button = $(`tab-${tab}`);
    const active = tab === ui.drawerTab;
    button.setAttribute("aria-selected", active);
    button.tabIndex = active ? 0 : -1;
    $(`panel-${tab}`).hidden = !active;
  }
  $("panel-diplomacy").textContent = t("tab.later", { tab: t("tab.diplomacy") });

  // Domestic
  const agriBlock = developBlock(city, "agriculture");
  const commerceBlock = developBlock(city, "commerce");
  const gain = selectedDevelopGain(city.id);
  const summaryNote = developSummaryNote(agriBlock, commerceBlock, gain);
  $("domestic-food").textContent = t("hud.foodValue", { food: formatNumber(gameState.food) });
  $("develop-agri").disabled = Boolean(agriBlock);
  $("develop-commerce").disabled = Boolean(commerceBlock);
  $("develop-agri-quick").disabled = Boolean(agriBlock);
  $("develop-commerce-quick").disabled = Boolean(commerceBlock);
  $("develop-agri-rail").disabled = Boolean(agriBlock);
  $("develop-commerce-rail").disabled = Boolean(commerceBlock);
  $("develop-agri-note").textContent = developNoteText(agriBlock, "agriculture", gain);
  $("develop-commerce-note").textContent = developNoteText(commerceBlock, "commerce", gain);
  $("develop-quick-note").textContent = summaryNote;
  $("develop-rail-note").textContent = summaryNote;
  renderOfficerPickers(city, agriBlock, commerceBlock);
  renderMilitaryPanel(city);
  renderEndTurnWarnings();
  $("end-turn").disabled = Boolean(gameState.activeBattle);
  $("end-turn-quick").disabled = Boolean(gameState.activeBattle);
  $("end-turn-rail").disabled = Boolean(gameState.activeBattle);
  $("city-quick-name").textContent = cityName(city.id);
  $("city-quick-holder").textContent = t("city.holder", { faction: factionName(city.owner) });
  $("city-quick-stats").textContent = t("city.quickStats", {
    agriculture: formatNumber(city.agriculture),
    commerce: formatNumber(city.commerce),
    troops: formatNumber(city.troops)
  });
  const mine = getPlayerCities();
  $("cities").innerHTML = mine.map(c => `
    <button type="button" class="city" data-select="${c.id}" aria-pressed="${c.id === city.id}" style="--faction:${factionColor(c.owner)}">
      <strong>${h(cityName(c.id))}</strong>
      <span class="num">${h(t("city.summary", {
        population: formatNumber(c.population), agriculture: c.agriculture,
        commerce: c.commerce, troops: formatNumber(c.troops)
      }))}</span>
    </button>`).join("");
  const select = $("city-select");
  select.innerHTML = mine.map(c => `<option value="${c.id}">${h(cityName(c.id))}</option>`).join("");
  if (owned) select.value = city.id;
  else select.selectedIndex = -1;

  // Personnel
  const roster = getPlayerOfficers();
  const local = roster.filter(o => o.location === city.id);
  const elsewhere = roster.filter(o => o.location !== city.id);
  const free = here.filter(o => !o.faction);
  $("rank-places").textContent = t("officer.rankPlaces", {
    generals: rankPlacesHeld("general"),
    generalsMax: rankPlacesLimit("general"),
    seniors: rankPlacesHeld("senior"),
    seniorsMax: rankPlacesLimit("senior")
  });
  $("officers").innerHTML = `
    <h3 class="section-title">${h(t("officer.here", { city: cityName(city.id) }))}</h3>
    ${local.length ? local.map(officerCard).join("") : `<p class="muted">${h(t("officer.noneHere", { faction: factionName(playerFaction) }))}</p>`}
    ${free.length ? `<h3 class="section-title">${h(t("officer.free"))}</h3>${free.map(officerCard).join("")}` : ""}
    ${elsewhere.length ? `<h3 class="section-title">${h(t("officer.elsewhere"))}</h3>${elsewhere.map(officerRow).join("")}` : ""}`;
  renderDemoteDialog();
}

const OFFICER_PICKERS = [
  { wrap: "develop-officer-wrap", select: "develop-officer" },
  { wrap: "develop-officer-quick-wrap", select: "develop-officer-quick" },
  { wrap: "develop-officer-rail-wrap", select: "develop-officer-rail" }
];

function officerPickerOptionsHtml(cityId) {
  const options = availableDevelopOfficers(cityId).map(officer => {
    const gain = officerDevelopGain(officer);
    return `<option value="${h(officer.id)}">${h(t("action.developOfficerOption", {
      name: officerName(officer.id),
      intelligence: officer.intelligence,
      gain
    }))}</option>`;
  });
  options.push(`<option value="">${h(t("action.developNoOfficer", { gain: DEVELOP_GAIN_NONE }))}</option>`);
  return options.join("");
}

function renderOfficerPickers(city, agriBlock, commerceBlock) {
  const owned = Boolean(city && city.owner === playerFaction);
  const html = owned ? officerPickerOptionsHtml(city.id) : "";
  const value = owned ? resolvedDevelopOfficerId(city.id) : "";
  const disabled = Boolean(agriBlock && commerceBlock);
  for (const picker of OFFICER_PICKERS) {
    const wrap = $(picker.wrap);
    const select = $(picker.select);
    wrap.hidden = !owned;
    if (select.innerHTML !== html) select.innerHTML = html;
    select.value = value;
    select.disabled = owned ? disabled : true;
  }
}

function syncOfficerPickerValues() {
  const city = getCity(ui.selectedCityId);
  if (!city || city.owner !== playerFaction) return;
  const value = resolvedDevelopOfficerId(city.id);
  for (const picker of OFFICER_PICKERS) {
    const select = $(picker.select);
    if (select.value !== value) select.value = value;
  }
}

function updateDevelopNotes() {
  const city = getCity(ui.selectedCityId);
  const agriBlock = developBlock(city, "agriculture");
  const commerceBlock = developBlock(city, "commerce");
  const gain = selectedDevelopGain(city.id);
  $("develop-agri-note").textContent = developNoteText(agriBlock, "agriculture", gain);
  $("develop-commerce-note").textContent = developNoteText(commerceBlock, "commerce", gain);
  const summaryNote = developSummaryNote(agriBlock, commerceBlock, gain);
  $("develop-quick-note").textContent = summaryNote;
  $("develop-rail-note").textContent = summaryNote;
}

function onOfficerPickerChange(event) {
  ui.selectedOfficerId = event.target.value;
  syncOfficerPickerValues();
  updateDevelopNotes();
}

function recruitOfficerOptionsHtml(cityId) {
  const options = availableRecruitOfficers(cityId).map(officer => {
    const cost = officerRecruitCostPer100(officer);
    return `<option value="${h(officer.id)}">${h(t("action.recruitOfficerOption", {
      name: officerName(officer.id),
      leadership: officer.leadership,
      cost
    }))}</option>`;
  });
  options.push(`<option value="">${h(t("action.recruitNoOfficer", { cost: RECRUIT_COST_LOW }))}</option>`);
  return options.join("");
}

function recruitTypeOptionsHtml(officer) {
  return TROOP_TYPES.map(type => `<option value="${h(type)}">${h(t("action.recruitTypeOption", {
    type: troopTypeName(type),
    cost: formatNumber(recruitCostPer100(officer, type))
  }))}</option>`).join("");
}

function recruitAmountOptionsHtml(max) {
  if (max < RECRUIT_STEP) return `<option value="0">0</option>`;
  const options = [];
  for (let n = RECRUIT_STEP; n <= max; n += RECRUIT_STEP) {
    options.push(`<option value="${n}">${h(formatNumber(n))}</option>`);
  }
  return options.join("");
}

function roadLabel(road) {
  if (road === "river") return t("road.riverLabel");
  if (road === "mountain") return t("road.mountainLabel");
  return t("road.openLabel");
}

function marchDestinationLabel(fromId, toId) {
  const dest = getCity(toId);
  const road = roadType(fromId, toId);
  const roadName = road === "river" || road === "mountain" ? t("road." + road) : "";
  if (dest.owner === playerFaction) {
    return roadName ? t("march.destOwnRoad", { city: cityName(toId), road: roadName }) : t("march.destOwn", { city: cityName(toId) });
  }
  if (!dest.owner) {
    return roadName ? t("march.destUnclaimedRoad", { city: cityName(toId), road: roadName }) : t("march.destUnclaimed", { city: cityName(toId) });
  }
  return roadName
    ? t("march.destFactionRoad", { city: cityName(toId), faction: factionName(dest.owner), road: roadName })
    : t("march.destFaction", { city: cityName(toId), faction: factionName(dest.owner) });
}

function marchAmountOptionsHtml(max, value) {
  const options = [];
  const step = marchStep();
  for (let n = 0; n <= max; n += step) {
    options.push(`<option value="${n}">${h(formatNumber(n))}</option>`);
  }
  if (!options.length) options.push(`<option value="0">0</option>`);
  return options.join("");
}

function marchOfficerOptionsHtml(cityId, selectedIds, slotId) {
  const options = [`<option value="">${h(t("march.noOfficer"))}</option>`];
  for (const officer of sortedMarchOfficers(cityId)) {
    if (selectedIds.includes(officer.id) && officer.id !== slotId) continue;
    options.push(`<option value="${h(officer.id)}">${h(t("march.officerOption", {
      name: officerName(officer.id),
      leadership: officer.leadership,
      force: officer.force,
      intelligence: officer.intelligence,
      charm: officer.charm
    }))}</option>`);
  }
  return options.join("");
}

function currentMarchSetup(city) {
  const targetId = resolvedMarchTarget(city);
  const attacking = Boolean(targetId && !destinationOwned(targetId));
  const sent = resolvedMarchTroops(city, targetId);
  const officerIds = selectedMarchOfficerIds(city, attacking);
  return { targetId, attacking, sent, officerIds, totalSent: unitsTotal(sent) };
}

function renderMilitaryPanel(city) {
  const mode = ui.militaryMode === "march" ? "march" : "recruit";
  ui.militaryMode = mode;
  document.querySelectorAll("[data-military-mode]").forEach(button => {
    const active = button.dataset.militaryMode === mode;
    button.setAttribute("aria-selected", active);
  });
  $("recruit-section").hidden = mode !== "recruit";
  $("march-section").hidden = mode !== "march";
  renderRecruitPanel(city);
  renderMarchPanel(city);
}

function renderMarchPanel(city) {
  const owned = Boolean(city && city.owner === playerFaction);
  $("military-summary").textContent = city ? t("city.militarySummary", {
    city: cityName(city.id),
    population: formatNumber(city.population),
    troops: formatNumber(city.troops)
  }) : "";
  $("march-view-only").hidden = owned;
  $("march-controls").hidden = !owned;
  if (!owned || !city) return;

  const setup = currentMarchSetup(city);
  const dests = roadsOf(city.id);
  const targetSelect = $("march-target");
  const targetHtml = dests.map(id => `<option value="${h(id)}">${h(marchDestinationLabel(city.id, id))}</option>`).join("");
  if (targetSelect.innerHTML !== targetHtml) targetSelect.innerHTML = targetHtml;
  if (setup.targetId) targetSelect.value = setup.targetId;

  const lockedTotal = lockedTroopTotal(city);
  for (const type of TROOP_TYPES) {
    const others = TROOP_TYPES.filter(item => item !== type).reduce((sum, item) => sum + setup.sent[item], 0);
    const max = maxSendableType(city, type, others);
    const select = $(`march-${type}`);
    const html = marchAmountOptionsHtml(max, setup.sent[type]);
    if (select.innerHTML !== html) select.innerHTML = html;
    select.value = String(setup.sent[type]);
    $(`march-${type}-minus`).disabled = setup.sent[type] <= 0;
    $(`march-${type}-plus`).disabled = setup.sent[type] >= max;
  }

  $("march-summary").textContent = t("march.summary", {
    sending: formatNumber(setup.totalSent),
    staying: formatNumber(city.troops - setup.totalSent),
    min: formatNumber(marchMinStay())
  });
  $("march-locked").hidden = lockedTotal <= 0;
  $("march-locked").textContent = lockedTotal > 0 ? t("march.lockedNote", { count: formatNumber(lockedTotal) }) : "";

  const picks = resolvedMarchOfficers(city, setup.attacking);
  $("march-officer-1-label").textContent = t(setup.attacking ? "march.commander" : "march.officer1");
  for (let i = 0; i < 3; i++) {
    const select = $(`march-officer-${i + 1}`);
    const html = marchOfficerOptionsHtml(city.id, picks.filter(Boolean), picks[i]);
    if (select.innerHTML !== html) select.innerHTML = html;
    select.value = picks[i] || "";
    select.disabled = i === 0 ? false : !picks[i - 1];
  }

  const forecastEl = $("march-forecast");
  const showForecast = setup.attacking && setup.totalSent > 0 && setup.officerIds.length >= 1;
  forecastEl.hidden = !showForecast;
  if (showForecast) {
    const dest = getCity(setup.targetId);
    ensureCityUnits(dest);
    const road = roadType(city.id, dest.id) || "open";
    const weather = isWeatherId(gameState.weather) ? gameState.weather : "clear";
    const defenderOfficerIds = defenderOfficersIn(dest).map(o => o.id);
    const strengths = computeBattleStrengths({
      attackerOfficerIds: setup.officerIds,
      defenderOfficerIds,
      attackerUnits: setup.sent,
      defenderUnits: copyUnits(dest.units),
      road,
      weather,
      defenderCity: dest
    });
    const forecast = forecastBattle({
      attackerSoldiers: setup.totalSent,
      defenderSoldiers: dest.troops,
      attackerStrength: strengths.attackerStrength,
      defenderStrength: strengths.defenderStrength,
      defenderCanRetreat: Boolean(defenderRetreatCity(dest, dest.owner))
    });
    $("forecast-attack").textContent = strengths.attackerStrength.toFixed(2);
    $("forecast-defense").textContent = strengths.defenderStrength.toFixed(2);
    $("forecast-weather").textContent = weatherName(weather);
    $("forecast-road").textContent = roadLabel(road);
    $("forecast-win").textContent = `${forecast.winPct}%`;
    $("forecast-loss").textContent = forecast.avgWinLoss === null ? t("officer.noLoyalty") : formatNumber(forecast.avgWinLoss);
  }

  const btn = $("march-btn");
  const note = $("march-note");
  if (!setup.attacking) {
    btn.textContent = t("march.actionMove");
    const canMove = setup.totalSent > 0 || setup.officerIds.length > 0;
    btn.disabled = !canMove;
    note.textContent = canMove ? "" : t("march.needSomething");
  } else {
    btn.textContent = t("march.actionAttack");
    let reason = "";
    if (setup.officerIds.length < 1) reason = t("march.needOfficer");
    else if (maxSendableTotal(city) === 0) {
      reason = lockedTotal > 0 && city.troops - lockedTotal < marchMinStay() + marchStep()
        ? t("march.noReadySoldiers")
        : t("march.needGarrison", { min: formatNumber(marchMinStay()) });
    } else if (setup.totalSent === 0) reason = t("march.needSoldiers");
    btn.disabled = Boolean(reason);
    note.textContent = reason;
  }
}

function renderRecruitPanel(city) {
  const owned = Boolean(city && city.owner === playerFaction);
  const officerId = owned ? resolvedRecruitOfficerId(city.id) : "";
  const officer = officerId ? officers.find(o => o.id === officerId) : null;
  const troopType = resolvedRecruitType();
  const cost = owned ? recruitCostPer100(officer, troopType) : RECRUIT_COST_LOW;
  const max = owned ? maxRecruitable(city) : 0;
  const amount = owned ? resolvedRecruitAmount(city) : 0;
  const block = recruitBlock(city, officerId, troopType);
  const officerLocked = !owned || cityRecruitedThisMonth(city.id) || cityRecruitPopCap(city) < RECRUIT_STEP ||
    gameState.gold < minAvailableRecruitCost(city.id);
  const controlsLocked = Boolean(block);

  $("military-summary").textContent = city ? t("city.militarySummary", {
    city: cityName(city.id),
    population: formatNumber(city.population),
    troops: formatNumber(city.troops)
  }) : "";

  $("recruit-officer-wrap").hidden = !owned;
  $("recruit-type-wrap").hidden = !owned;
  $("recruit-amount-wrap").hidden = !owned;

  const officerSelect = $("recruit-officer");
  const officerHtml = owned ? recruitOfficerOptionsHtml(city.id) : "";
  if (officerSelect.innerHTML !== officerHtml) officerSelect.innerHTML = officerHtml;
  officerSelect.value = officerId;
  officerSelect.disabled = officerLocked;

  const typeSelect = $("recruit-type");
  const typeHtml = owned ? recruitTypeOptionsHtml(officer) : "";
  if (typeSelect.innerHTML !== typeHtml) typeSelect.innerHTML = typeHtml;
  typeSelect.value = troopType;
  typeSelect.disabled = officerLocked;

  const amountSelect = $("recruit-amount");
  const amountHtml = recruitAmountOptionsHtml(max);
  if (amountSelect.innerHTML !== amountHtml) amountSelect.innerHTML = amountHtml;
  amountSelect.value = String(amount);
  amountSelect.disabled = controlsLocked || max < RECRUIT_STEP;

  $("recruit-minus").disabled = controlsLocked || amount <= RECRUIT_STEP;
  $("recruit-plus").disabled = controlsLocked || amount >= max || max < RECRUIT_STEP;
  $("recruit-btn").disabled = controlsLocked;
  $("recruit-note").textContent = recruitNoteText(block, city, amount, max, cost, troopType);
}

function updateRecruitControls() {
  renderRecruitPanel(getCity(ui.selectedCityId));
}

function updateMarchControls() {
  renderMarchPanel(getCity(ui.selectedCityId));
}

function rememberMarchTroops(city) {
  const setup = currentMarchSetup(city);
  ui.marchTroops = copyUnits(setup.sent);
}

function onMarchTargetChange(event) {
  ui.marchTarget = event.target.value;
  ui.marchTroops = null;
  ui.marchOfficers = [null, "", ""];
  updateMarchControls();
}

function onMarchTroopChange(type, value) {
  const city = getCity(ui.selectedCityId);
  rememberMarchTroops(city);
  ui.marchTroops[type] = Number(value) || 0;
  updateMarchControls();
}

function stepMarchTroop(type, delta) {
  const city = getCity(ui.selectedCityId);
  rememberMarchTroops(city);
  ui.marchTroops[type] = Math.max(0, (ui.marchTroops[type] || 0) + delta);
  updateMarchControls();
}

function onMarchOfficerChange(slot, value) {
  const city = getCity(ui.selectedCityId);
  const attacking = !destinationOwned(resolvedMarchTarget(city));
  const picks = resolvedMarchOfficers(city, attacking);
  picks[slot] = value;
  if (slot === 0 && !value) {
    picks[1] = "";
    picks[2] = "";
  }
  if (slot === 1 && !value) picks[2] = "";
  ui.marchOfficers = picks;
  updateMarchControls();
}

function battleSideHtml(kind, battle, result) {
  const attacking = kind === "attack";
  const faction = attacking ? battle.attackerFaction : battle.defenderFaction;
  const color = faction ? factionColor(faction) : "var(--neutral)";
  const start = attacking ? battle.initialAttackerSoldiers : battle.initialDefenderSoldiers;
  const left = attacking ? battle.attackerSoldiers : battle.defenderSoldiers;
  const strength = attacking ? battle.attackerStrength : battle.defenderStrength;
  const names = attacking
    ? joinList(battle.attackerOfficerIds.map(id => officerName(id)))
    : (battle.defenderOfficerIds.length ? joinList(battle.defenderOfficerIds.map(id => officerName(id))) : t("battle.noOfficers"));
  const pct = start > 0 ? Math.max(0, Math.round((left / start) * 100)) : 0;
  const el = $(attacking ? "battle-attackers" : "battle-defenders");
  el.style.setProperty("--side-color", color);
  return `<h3>${h(t(attacking ? "battle.attackers" : "battle.defenders"))}</h3>
    <p>${h(names)}</p>
    <p class="num">${h(t("battle.strength", { value: strength.toFixed(2) }))}</p>
    <p class="num">${h(t("battle.soldiersRatio", { left: formatNumber(left), start: formatNumber(start) }))}</p>
    <div class="battle-bar"><span style="width:${pct}%"></span></div>`;
}

function renderBattleDialog() {
  const dialog = $("battle-dialog");
  if (!dialog) return;
  const battle = gameState.activeBattle || (ui.battleResult && ui.battleResult.battle);
  const result = ui.battleResult;
  const show = ui.screen === "game" && Boolean(battle);
  if (!show) {
    if (dialog.open) dialog.close();
    return;
  }
  $("battle-title").textContent = t("battle.title", { city: cityName(battle.toCityId) });
  $("battle-meta").textContent = `${t("battle.route", { from: cityName(battle.fromCityId), to: cityName(battle.toCityId) })} · ${weatherName(battle.weather)} · ${roadLabel(battle.road)}`;
  $("battle-attackers").innerHTML = battleSideHtml("attack", battle, result);
  $("battle-defenders").innerHTML = battleSideHtml("defend", battle, result);
  const items = [];
  if (result && result.undefended) {
    items.push(`<li>${h(t("battle.undefended", { city: cityName(battle.toCityId) }))}</li>`);
  }
  for (const round of battle.rounds || []) {
    items.push(`<li><strong>${h(t("battle.roundLabel", { round: round.round }))}</strong> ${h(t("battle.roundLine", {
      attackerLoss: formatNumber(round.attackerLoss),
      attackerLeft: formatNumber(round.attackerLeft),
      defenderLoss: formatNumber(round.defenderLoss),
      defenderLeft: formatNumber(round.defenderLeft)
    }))}</li>`);
  }
  if (result && result.defenderRetreated) {
    items.push(`<li class="is-retreat">${h(t("battle.defenderRetreatedLine", {
      city: cityName(result.retreatCityId || battle.toCityId),
      loss: formatNumber(result.retreatLoss),
      left: formatNumber(result.defenderSoldiers)
    }))}</li>`);
  }
  if (result && result.outcome === "retreat") {
    items.push(`<li class="is-retreat">${h(t("battle.attackerRetreatedLine", {
      city: cityName(battle.fromCityId),
      loss: formatNumber(result.retreatLoss),
      left: formatNumber(result.attackerSoldiers)
    }))}</li>`);
  }
  $("battle-rounds").innerHTML = items.join("");
  $("battle-rounds").scrollTop = $("battle-rounds").scrollHeight;

  const done = Boolean(result);
  $("battle-outcome").hidden = !done;
  if (done) {
    const lines = [];
    if (result.outcome === "win") lines.push(`<strong>${h(t("battle.outcomeWin", { city: cityName(result.toCityId) }))}</strong>`);
    else if (result.outcome === "retreat") lines.push(`<strong>${h(t("battle.outcomeRetreat", { city: cityName(result.toCityId) }))}</strong>`);
    else lines.push(`<strong>${h(t("battle.outcomeLoss", { city: cityName(result.toCityId) }))}</strong>`);
    if (result.outcome === "win") {
      lines.push(`<p>${h(t("battle.garrisonSummary", {
        city: cityName(result.toCityId),
        left: formatNumber(result.attackerSoldiers),
        spearmen: formatNumber(result.garrison.spearmen),
        cavalry: formatNumber(result.garrison.cavalry),
        archers: formatNumber(result.garrison.archers)
      }))}</p>`);
      if (result.lootGold > 0 || result.lootFood > 0) {
        lines.push(`<p>${h(t("battle.lootSummary", { gold: formatNumber(result.lootGold), food: formatNumber(result.lootFood) }))}</p>`);
      }
      if (result.rulerWithdrew) {
        lines.push(`<p>${h(t("battle.rulerWithdrew", { officer: officerName(result.rulerWithdrew.officer), city: cityName(result.rulerWithdrew.city) }))}</p>`);
      }
      if (result.officersRetreated && result.retreatCityId) {
        lines.push(`<p>${h(t("battle.officersRetreated", { city: cityName(result.retreatCityId) }))}</p>`);
      }
      if (result.officersFree && result.freeCityId) {
        lines.push(`<p>${h(t("battle.officersFree", { city: cityName(result.freeCityId) }))}</p>`);
      }
    } else if (result.attackerSoldiers > 0) {
      lines.push(`<p>${h(t("battle.returnSummary", {
        city: cityName(result.fromCityId),
        left: formatNumber(result.attackerSoldiers),
        spearmen: formatNumber(result.returned.spearmen),
        cavalry: formatNumber(result.returned.cavalry),
        archers: formatNumber(result.returned.archers)
      }))}</p>`);
    }
    $("battle-outcome").innerHTML = lines.join("");
  }

  $("battle-fight-btn").hidden = done;
  $("battle-retreat-btn").hidden = done;
  $("battle-finish-btn").hidden = done;
  $("battle-close-btn").hidden = !done;
  if (!dialog.open) dialog.showModal();
}

function runMarch() {
  if (gameState.activeBattle) return;
  const city = getCity(ui.selectedCityId);
  const setup = currentMarchSetup(city);
  const result = march(city.id, setup.targetId, setup.sent, setup.officerIds);
  if (!result.ok) {
    addLog(result.messageKey, result.vars, { faction: playerFaction, kind: "other" });
    saveGame();
    render();
    return;
  }
  if (!result.battle) {
    addLog(result.messageKey, result.vars, { faction: playerFaction, kind: result.kind || "action" });
  }
  ui.marchTroops = null;
  ui.marchOfficers = [null, "", ""];
  saveGame();
  render();
}

function runBattleAction(action) {
  if (!gameState.activeBattle) return;
  continueActiveBattle(action);
  saveGame();
  render();
}

function closeBattleDialog() {
  ui.battleResult = null;
  render();
}

function onRecruitOfficerChange(event) {
  ui.selectedRecruitOfficerId = event.target.value;
  updateRecruitControls();
}

function onRecruitTypeChange(event) {
  ui.selectedRecruitType = TROOP_TYPES.includes(event.target.value) ? event.target.value : "spearmen";
  updateRecruitControls();
}

function setRecruitAmount(next, max) {
  if (max < RECRUIT_STEP) {
    ui.recruitAmount = null;
    return;
  }
  const clamped = Math.min(max, Math.max(RECRUIT_STEP, next));
  ui.recruitAmount = clamped >= max ? null : clamped;
}

function onRecruitAmountChange(event) {
  const city = getCity(ui.selectedCityId);
  const max = maxRecruitable(city);
  setRecruitAmount(Number(event.target.value), max);
  updateRecruitControls();
}

function stepRecruitAmount(delta) {
  const city = getCity(ui.selectedCityId);
  const max = maxRecruitable(city);
  const amount = resolvedRecruitAmount(city);
  setRecruitAmount(amount + delta, max);
  updateRecruitControls();
  const minus = $("recruit-minus");
  const plus = $("recruit-plus");
  if ((delta < 0 && minus.disabled) || (delta > 0 && plus.disabled)) {
    $("recruit-amount").focus({ preventScroll: true });
  }
}

function renderEndTurnWarnings() {
  const preview = endTurnPreview();
  const text = endTurnWarningText(preview);
  const show = preview.leaving > 0;
  for (const id of ["end-turn-warning", "end-turn-warning-quick", "end-turn-warning-rail"]) {
    const el = $(id);
    el.hidden = !show;
    el.textContent = show ? text : "";
  }
  $("city-quick").classList.toggle("has-end-turn-warning", show);
}

function officerLocation(o) {
  const city = getCity(o.location);
  if (!city) return t("app.unknown");
  const name = cityName(city.id);
  if (!o.faction || city.owner === o.faction) return name;
  if (!city.owner) return t("officer.unclaimedCity", { city: name });
  return t("officer.foreignCity", { city: name, faction: factionName(city.owner) });
}

function officerActionMeta(block, enabledText) {
  if (block === "highestLoyalty") return t("action.highestLoyalty");
  if (block === "doneThisMonth") return t("action.doneThisMonth");
  if (block === "highestRank") return t("action.highestRank");
  if (block === "noFreePlace") return t("action.noFreePlace");
  if (block === "notEnoughGold") return t("action.officerNotEnoughGold");
  return enabledText;
}

function officerActionsHtml(o) {
  const giftBlockCode = giftBlock(o);
  const promoteBlockCode = promoteBlock(o);
  const isRanked = o.rank === "general" || o.rank === "senior";
  const giftMeta = officerActionMeta(giftBlockCode, t("action.officerCostGain", {
    gold: formatNumber(loyaltyConfig.gift.gold),
    gain: giftLoyaltyGain(o)
  }));
  const next = nextRank(o.rank);
  const promoteMeta = officerActionMeta(promoteBlockCode, next ? t("action.officerCostGain", {
    gold: formatNumber(loyaltyConfig.ranks[next].gold),
    gain: promoteLoyaltyGain(o, next)
  }) : t("action.highestRank"));
  const demoteBlockCode = isRanked ? demoteBlock(o) : "notRanked";
  const loss = demoteLoyaltyLoss(o);
  const demoteMeta = officerActionMeta(demoteBlockCode, loss > 0 ? t("action.demoteLoss", { loss }) : t("action.demoteNoLoss"));
  return `<div class="officer-actions">
    <button type="button" class="officer-action-btn" data-officer-action="gift" data-officer="${o.id}"${giftBlockCode ? " disabled" : ""}>
      <span class="officer-action-label">${h(t("action.gift"))}</span>
      <span class="officer-action-meta num">${h(giftMeta)}</span>
    </button>
    <button type="button" class="officer-action-btn" data-officer-action="promote" data-officer="${o.id}"${promoteBlockCode ? " disabled" : ""}>
      <span class="officer-action-label">${h(t("action.promote"))}</span>
      <span class="officer-action-meta num">${h(promoteMeta)}</span>
    </button>
    ${isRanked ? `<button type="button" class="officer-action-btn officer-action-demote" data-officer-action="demote" data-officer="${o.id}"${demoteBlockCode ? " disabled" : ""}>
      <span class="officer-action-label">${h(t("action.demote"))}</span>
      <span class="officer-action-meta num">${h(demoteMeta)}</span>
    </button>` : ""}
  </div>`;
}

function officerCard(o) {
  const color = factionColor(o.faction);
  const role = officerRole(o);
  const name = officerName(o.id);
  const other = otherLocale();
  const acted = Boolean(o.faction) && officerActedThisMonth(o.id);
  const manageable = canManageOfficer(o);
  return `<article class="officer officer-card${acted ? " is-acted" : ""}" data-officer="${o.id}"${acted ? ` data-acted="true"` : ""} style="--faction:${color}">
    <div class="officer-main">
      ${officerPortrait(name, role, color)}
      <div class="officer-body">
        <div class="officer-head">
          <strong class="officer-name">${h(name)}</strong>
          <span class="muted" lang="${other}">${h(officerName(o.id, other))}</span>
        </div>
        <div class="officer-meta"><span class="muted">${h(t("officer.location", { role: officerRoleLabel(o), city: officerLocation(o) }))}</span>${acted ? `<span class="acted-badge">${h(t("officer.actedThisMonth"))}</span>` : ""}</div>
        <div class="officer-stats">
          ${STATS.map(s => {
            // Free officers serve no one, so they have no loyalty.
            const none = s === "loyalty" && !o.faction;
            const high = !none && o[s] >= 90;
            return `
            <span class="muted">${h(t(`officer.${s}`))}</span>
            <span class="bar"><span class="${high ? "high" : ""}" style="width:${none ? 0 : o[s]}%"></span></span>
            <span class="num${high ? " high" : ""}">${none ? h(t("officer.noLoyalty")) : o[s]}</span>`;
          }).join("")}
        </div>
      </div>
    </div>
    ${manageable ? officerActionsHtml(o) : ""}
  </article>`;
}

function officerRow(o) {
  const color = factionColor(o.faction);
  const role = officerRole(o);
  const name = officerName(o.id);
  const acted = Boolean(o.faction) && officerActedThisMonth(o.id);
  return `<button type="button" class="officer officer-row${acted ? " is-acted" : ""}" data-officer="${o.id}" data-select="${o.location}"${acted ? ` data-acted="true"` : ""} style="--faction:${color}">
    <span class="seal" aria-hidden="true">${sealChar(name)}</span>
    <span class="row-body">
      <span class="row-head">
        <strong class="officer-name">${h(name)}</strong>
        <svg class="role-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">${roleGlyph(role, "var(--vermilion)")}</svg>
        <span class="muted">${h(t("officer.location", { role: officerRoleLabel(o), city: officerLocation(o) }))}</span>
        ${acted ? `<span class="acted-badge">${h(t("officer.actedThisMonth"))}</span>` : ""}
      </span>
      <span class="row-stats num">
        ${STATS.map(s => {
          const none = s === "loyalty" && !o.faction;
          const high = !none && o[s] >= 90;
          return `<span class="${high ? "high" : ""}">${h(t(`officer.${s}`))} ${none ? h(t("officer.noLoyalty")) : o[s]}</span>`;
        }).join("")}
      </span>
    </span>
  </button>`;
}

function renderChronicle() {
  const toggle = $("log-toggle");
  toggle.setAttribute("aria-expanded", ui.logOpen);
  toggle.innerHTML = `<span aria-hidden="true">${ui.logOpen ? "▾" : "▸"}</span> ${h(t("hud.chronicle"))}`;
  const logEl = $("log");
  logEl.hidden = oneScreen() ? true : !ui.logOpen;
  logEl.innerHTML = chronicle.map(entry => `<div class="log-entry">${h(logText(entry))}</div>`).join("");
  $("chronicle-latest").textContent = chronicle[0] ? logText(chronicle[0]) : "";
}

function historyWarlords() {
  const seen = new Set();
  for (const entry of chronicle) {
    if (isFactionId(entry.faction)) seen.add(entry.faction);
  }
  return FACTION_ORDER.filter(id => seen.has(id));
}

function historyHasKind(kind) {
  return chronicle.some(entry => entry.kind === kind);
}

function normalizeHistoryFilters() {
  if ((ui.historyFilter === "battle" && !historyHasKind("battle")) ||
      (ui.historyFilter === "relation" && !historyHasKind("relation"))) {
    ui.historyFilter = "all";
  }
  if (ui.historyFaction !== "all" && !historyWarlords().includes(ui.historyFaction)) {
    ui.historyFaction = "all";
  }
}

function historyEntryMatches(entry) {
  if (!isDatedLog(entry)) {
    return ui.historyFilter === "all" && ui.historyFaction === "all";
  }
  if (ui.historyFaction !== "all" && entry.faction !== ui.historyFaction) return false;
  if (ui.historyFilter === "all") return true;
  if (ui.historyFilter === "action") return entry.kind === "action" && entry.faction === playerFaction;
  if (ui.historyFilter === "report") return entry.kind === "report";
  if (ui.historyFilter === "battle") return entry.kind === "battle";
  if (ui.historyFilter === "relation") return entry.kind === "relation";
  return false;
}

function historyGroups() {
  const months = [];
  const byMonth = new Map();
  const earlier = [];
  for (const entry of chronicle) {
    if (!historyEntryMatches(entry)) continue;
    if (!isDatedLog(entry)) {
      earlier.push(entry);
      continue;
    }
    const key = `${entry.year}-${entry.month}`;
    let group = byMonth.get(key);
    if (!group) {
      group = { year: entry.year, month: entry.month, entries: [] };
      byMonth.set(key, group);
      months.push(group);
    }
    group.entries.push(entry);
  }
  months.sort((a, b) => b.year - a.year || b.month - a.month);
  return { months, earlier };
}

function renderHistoryFactionSelect() {
  const wrap = $("history-faction-wrap");
  const select = $("history-faction");
  const warlords = historyWarlords();
  wrap.hidden = warlords.length < 2;
  const html = [`<option value="all">${h(t("history.allWarlords"))}</option>`]
    .concat(warlords.map(id => `<option value="${h(id)}">${h(factionName(id))}</option>`))
    .join("");
  if (select.innerHTML !== html) select.innerHTML = html;
  select.value = warlords.includes(ui.historyFaction) || ui.historyFaction === "all" ? ui.historyFaction : "all";
}

function historyEntryHtml(entry, showFaction) {
  const color = showFaction && isFactionId(entry.faction) ? factionColor(entry.faction) : "";
  const style = color ? ` style="--entry-faction:${color}"` : "";
  const cls = color ? "history-entry is-attributed" : "history-entry";
  return `<li class="${cls}"${style}>${h(logText(entry))}</li>`;
}

function renderHistory() {
  normalizeHistoryFilters();
  const panel = $("history-panel");
  const openBtn = $("history-open");
  const one = oneScreen();
  const showPanel = !one && ui.historyOpen && ui.screen === "game";
  panel.hidden = !showPanel;
  openBtn.setAttribute("aria-expanded", showPanel ? "true" : "false");

  for (const button of document.querySelectorAll("[data-history-filter]")) {
    const value = button.dataset.historyFilter;
    const visible = value === "all" || value === "action" || value === "report" || historyHasKind(value);
    button.hidden = !visible;
    button.setAttribute("aria-pressed", ui.historyFilter === value ? "true" : "false");
  }
  renderHistoryFactionSelect();

  const { months, earlier } = historyGroups();
  const showFaction = historyWarlords().length >= 2;
  const list = $("history-list");
  if (!months.length && !earlier.length) {
    list.innerHTML = `<p class="history-empty muted">${h(t("history.empty"))}</p>`;
    return;
  }
  const groups = months.map(group => `
    <section class="history-group">
      <h3 class="history-heading num">${h(t("history.monthHeading", { year: group.year, month: group.month }))}</h3>
      <ul class="history-entries">
        ${group.entries.map(entry => historyEntryHtml(entry, showFaction)).join("")}
      </ul>
    </section>`);
  if (earlier.length) {
    groups.push(`
    <section class="history-group">
      <h3 class="history-heading is-earlier">${h(t("history.earlier"))}</h3>
      <ul class="history-entries">
        ${earlier.map(entry => historyEntryHtml(entry, showFaction)).join("")}
      </ul>
    </section>`);
  }
  list.innerHTML = groups.join("");
}

function openHistory(opener) {
  if (oneScreen() || ui.screen !== "game") return;
  historyOpener = opener || document.activeElement;
  ui.historyOpen = true;
  render();
  $("history-close").focus({ preventScroll: true });
}

function closeHistory() {
  if (!ui.historyOpen) return;
  ui.historyOpen = false;
  render();
  const target = historyOpener && document.contains(historyOpener) ? historyOpener : $("history-open");
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
  historyOpener = null;
}

function setHistoryFilter(value) {
  ui.historyFilter = value;
  if (value === "action" && ui.historyFaction !== "all" && ui.historyFaction !== playerFaction) {
    ui.historyFaction = "all";
  }
  render();
}

function setHistoryFaction(value) {
  ui.historyFaction = value;
  if (ui.historyFilter === "action" && ui.historyFaction !== "all" && ui.historyFaction !== playerFaction) {
    ui.historyFilter = "all";
  }
  render();
}

function sheetTitleKey(sheet) {
  return {
    city: "city.details",
    domestic: "tab.domestic",
    military: "tab.military",
    personnel: "tab.personnel",
    diplomacy: "tab.diplomacy",
    chronicle: "hud.chronicle"
  }[sheet];
}

function renderSheets() {
  const drawer = $("drawer");
  const one = oneScreen() && ui.screen === "game";
  if (one && ui.sheet) {
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-labelledby", "sheet-title");
    $("sheet-title").textContent = t(sheetTitleKey(ui.sheet));
  } else {
    drawer.removeAttribute("role");
    drawer.removeAttribute("aria-modal");
    drawer.removeAttribute("aria-labelledby");
  }
  for (const tab of TABS) {
    $(`panel-${tab}`).hidden = one ? ui.sheet !== tab : tab !== ui.drawerTab;
  }
  $("city-details").hidden = one && !cityPanelLayout() && ui.sheet !== "city";
  document.querySelectorAll("#game-nav [data-sheet]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.sheet === ui.sheet);
  });
}

function openSheet(name, opener) {
  if (!oneScreen() || !SHEETS.includes(name)) return;
  if (cityPanelLayout() && name === "city") return;
  sheetOpener = opener || document.activeElement;
  ui.sheet = name;
  if (TABS.includes(name)) ui.drawerTab = name;
  render();
  $("sheet-close").focus();
}

function closeSheet() {
  if (!ui.sheet) return;
  ui.sheet = null;
  render();
  if (sheetOpener && typeof sheetOpener.focus === "function") sheetOpener.focus();
  sheetOpener = null;
}

// ---------- Input ----------

function selectCity(id, fromList) {
  if (!getCity(id)) return;
  ui.selectedCityId = id;
  ui.selectedOfficerId = null;
  ui.selectedRecruitOfficerId = null;
  ui.selectedRecruitType = "spearmen";
  ui.recruitAmount = null;
  ui.marchTarget = null;
  ui.marchTroops = null;
  ui.marchOfficers = [null, "", ""];
  if (oneScreen() && fromList) {
    ui.sheet = null;
    centerOnCity(id);
  }
  render();
}

function switchLanguage(code) {
  ui.lang = setLocale(code);
  render();
}

function runDevelop(cityId, kind, closeAfter, endTurnFocusId) {
  const result = develop(cityId, kind, resolvedDevelopOfficerId(cityId));
  addLog(result.messageKey, result.vars, { faction: playerFaction, kind: result.ok ? "action" : "other" });
  saveGame();
  if (result.ok) ui.selectedOfficerId = null;
  if (closeAfter) ui.sheet = null;
  render();
  if (closeAfter && sheetOpener && typeof sheetOpener.focus === "function") {
    sheetOpener.focus();
    sheetOpener = null;
  } else if (result.ok && endTurnFocusId && $(endTurnFocusId)) {
    $(endTurnFocusId).focus({ preventScroll: true });
  }
}

function personnelScrollTop() {
  return oneScreen() ? $("panel-personnel").scrollTop : $("drawer-body").scrollTop;
}

function restorePersonnelScroll(top) {
  if (oneScreen()) $("panel-personnel").scrollTop = top;
  else $("drawer-body").scrollTop = top;
}

function officerActionButton(officerId, action) {
  return document.querySelector(`[data-officer-action="${action}"][data-officer="${officerId}"]`);
}

function focusOfficerCard(officerId, afterAction) {
  const card = document.querySelector(`.officer-card[data-officer="${officerId}"]`);
  if (card) {
    const buttons = [...card.querySelectorAll(".officer-action-btn")];
    const start = afterAction ? buttons.findIndex(button => button.dataset.officerAction === afterAction) + 1 : 0;
    const next = buttons.slice(Math.max(0, start)).find(button => !button.disabled) || buttons.find(button => !button.disabled);
    if (next) {
      next.focus({ preventScroll: true });
      return;
    }
  }
  const fallback = $("rank-places") || $("panel-personnel") || $("sheet-close");
  if (fallback) {
    if (!fallback.hasAttribute("tabindex")) fallback.setAttribute("tabindex", "-1");
    fallback.focus({ preventScroll: true });
  }
}

function runOfficerAction(officerId, actionFn, afterAction) {
  const scroll = personnelScrollTop();
  const result = actionFn(officerId);
  addLog(result.messageKey, result.vars, { faction: playerFaction, kind: result.ok ? "action" : "other" });
  saveGame();
  render();
  restorePersonnelScroll(scroll);
  focusOfficerCard(officerId, afterAction);
}

function runGift(officerId) {
  runOfficerAction(officerId, gift, "gift");
}

function runPromote(officerId) {
  runOfficerAction(officerId, promote, "promote");
}

function runDemote(officerId) {
  runOfficerAction(officerId, demote, null);
}

function demoteConfirmText(officer) {
  const loss = demoteLoyaltyLoss(officer);
  return t("action.demoteConfirm", {
    officer: officerName(officer.id),
    fromRank: rankName(officer.rank),
    toRank: rankName(prevRank(officer.rank)),
    before: officer.loyalty,
    after: officer.loyalty - loss,
    gold: formatNumber(loyaltyConfig.ranks[officer.rank].gold)
  });
}

function renderDemoteDialog() {
  const dialog = $("demote-dialog");
  if (!dialog || !dialog.open || !ui.pendingDemoteOfficerId) return;
  const officer = officers.find(o => o.id === ui.pendingDemoteOfficerId);
  if (!officer || !officer.rank || officer.rank === "officer") return;
  $("demote-confirm-text").textContent = demoteConfirmText(officer);
}

function openDemoteDialog(officerId, opener) {
  const officer = officers.find(o => o.id === officerId);
  if (!officer || demoteBlock(officer)) return;
  ui.pendingDemoteOfficerId = officer.id;
  demoteOpener = opener || document.activeElement;
  $("demote-confirm-text").textContent = demoteConfirmText(officer);
  $("demote-dialog").showModal();
  $("demote-cancel").focus();
}

function closeDemoteDialog(confirmed) {
  const officerId = ui.pendingDemoteOfficerId;
  ui.pendingDemoteOfficerId = null;
  if ($("demote-dialog").open) $("demote-dialog").close(confirmed ? "confirm" : "cancel");
  if (confirmed && officerId) {
    runDemote(officerId);
    return;
  }
  const button = officerId ? officerActionButton(officerId, "demote") : null;
  const target = button || (demoteOpener && document.contains(demoteOpener) ? demoteOpener : null);
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
  demoteOpener = null;
}

function runRecruit(closeAfter) {
  const city = getCity(ui.selectedCityId);
  const result = recruit(ui.selectedCityId, resolvedRecruitAmount(city), resolvedRecruitOfficerId(ui.selectedCityId), resolvedRecruitType());
  addLog(result.messageKey, result.vars, { faction: playerFaction, kind: result.ok ? "action" : "other" });
  saveGame();
  if (result.ok) {
    ui.selectedRecruitOfficerId = null;
    ui.selectedRecruitType = "spearmen";
    ui.recruitAmount = null;
  }
  if (closeAfter) ui.sheet = null;
  render();
  if (closeAfter && sheetOpener && typeof sheetOpener.focus === "function") {
    sheetOpener.focus();
    sheetOpener = null;
  } else if (result.ok) {
    $("end-turn").focus({ preventScroll: true });
  }
}

// Later actions such as marching can add another checker here.
const UNUSED_ACTION_CHECKS = [
  {
    id: "develop",
    labelKey: "action.unusedDevelop",
    unused(city) {
      return developBlock(city, "agriculture") === null || developBlock(city, "commerce") === null;
    }
  },
  {
    id: "recruit",
    labelKey: "action.unusedRecruit",
    unused(city) {
      return recruitBlock(city, cheapestRecruitOfficerId(city.id), cheapestRecruitType()) === null;
    }
  }
];

function unusedActionReminders() {
  const rows = [];
  for (const city of getPlayerCities()) {
    const actions = UNUSED_ACTION_CHECKS.filter(check => check.unused(city)).map(check => check.id);
    if (actions.length) rows.push({ cityId: city.id, actions });
  }
  return rows;
}

function unusedActionLabel(kind) {
  const check = UNUSED_ACTION_CHECKS.find(item => item.id === kind);
  return check ? t(check.labelKey) : kind;
}

function unusedActionLine(row) {
  return t("action.unusedCity", {
    city: cityName(row.cityId),
    actions: joinList(row.actions.map(unusedActionLabel))
  });
}

function renderUnusedActionsDialog() {
  const dialog = $("unused-actions-dialog");
  if (!dialog || !dialog.open) return;
  const list = $("unused-actions-list");
  list.innerHTML = unusedActionReminders().map(row => `<li>${h(unusedActionLine(row))}</li>`).join("");
}

function openUnusedActionsDialog(closeAfter, keepFocusId, openerId) {
  unusedActionsOpenerId = openerId;
  unusedActionsCloseAfter = Boolean(closeAfter);
  unusedActionsKeepFocusId = keepFocusId || null;
  $("unused-actions-text").textContent = t("action.unusedTitle");
  $("unused-actions-dialog").showModal();
  renderUnusedActionsDialog();
  $("unused-actions-end").focus();
}

function closeUnusedActionsDialog(endAnyway) {
  const openerId = unusedActionsOpenerId;
  const closeAfter = unusedActionsCloseAfter;
  const keepFocusId = unusedActionsKeepFocusId;
  unusedActionsOpenerId = null;
  unusedActionsCloseAfter = false;
  unusedActionsKeepFocusId = null;
  if ($("unused-actions-dialog").open) $("unused-actions-dialog").close(endAnyway ? "end" : "back");
  if (endAnyway) {
    runEndTurn(closeAfter, keepFocusId);
    return;
  }
  const target = openerId ? $(openerId) : null;
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
}

function requestEndTurn(closeAfter, keepFocusId, openerId) {
  if (gameState.activeBattle) return;
  if ($("unused-actions-dialog").open) return;
  if (!unusedActionReminders().length) {
    runEndTurn(closeAfter, keepFocusId);
    return;
  }
  openUnusedActionsDialog(closeAfter, keepFocusId, openerId);
}

function runEndTurn(closeAfter, keepFocusId) {
  const endingYear = gameState.year;
  const endingMonth = gameState.month;
  const result = endTurn();
  const reportMeta = { faction: playerFaction, kind: "report", year: endingYear, month: endingMonth };
  addLog(result.messageKey, result.vars, reportMeta);
  if (result.desertion) addLog(result.desertion.messageKey, result.desertion.vars, reportMeta);
  for (const grown of result.growth || []) {
    addLog(
      "log.cityGrew",
      { city: grown.city, size: grown.size },
      { faction: grown.faction, kind: "report", year: endingYear, month: endingMonth }
    );
  }
  saveGame();
  ui.selectedOfficerId = null;
  ui.selectedRecruitOfficerId = null;
  ui.selectedRecruitType = "spearmen";
  ui.recruitAmount = null;
  if (closeAfter) ui.sheet = null;
  render();
  if (closeAfter && sheetOpener && typeof sheetOpener.focus === "function") {
    sheetOpener.focus();
    sheetOpener = null;
  } else if (keepFocusId && $(keepFocusId)) {
    $(keepFocusId).focus();
  }
}

// Kept for anything that still drives the hidden #city-select.
function developCity() {
  runDevelop($("city-select").value, "agriculture");
}

function bindInput() {
  document.addEventListener("click", e => {
    const lang = e.target.closest("[data-lang]");
    if (lang) return switchLanguage(lang.dataset.lang);
    const pick = e.target.closest("[data-faction]");
    if (pick) {
      ui.pickedFaction = pick.dataset.faction;
      renderTitle();
      $("faction-list").querySelector(`[data-faction="${ui.pickedFaction}"]`).focus();
      return;
    }
    const officerAction = e.target.closest("[data-officer-action]");
    if (officerAction && !officerAction.disabled) {
      const officerId = officerAction.dataset.officer;
      if (officerAction.dataset.officerAction === "gift") return runGift(officerId);
      if (officerAction.dataset.officerAction === "promote") return runPromote(officerId);
      if (officerAction.dataset.officerAction === "demote") return openDemoteDialog(officerId, officerAction);
    }
    const city = e.target.closest("[data-select]");
    if (city) return selectCity(city.dataset.select, true);
    const sheetBtn = e.target.closest("button[data-sheet]");
    if (sheetBtn) return openSheet(sheetBtn.dataset.sheet, sheetBtn);
    const tab = e.target.closest("[data-tab]");
    if (tab) {
      ui.drawerTab = tab.dataset.tab;
      renderDrawer();
    }
    const militaryMode = e.target.closest("[data-military-mode]");
    if (militaryMode) {
      ui.militaryMode = militaryMode.dataset.militaryMode === "march" ? "march" : "recruit";
      renderDrawer();
    }
  });

  $("tabs").addEventListener("keydown", e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    ui.drawerTab = TABS[(TABS.indexOf(ui.drawerTab) + step + TABS.length) % TABS.length];
    renderDrawer();
    $(`tab-${ui.drawerTab}`).focus();
  });

  $("new-game").addEventListener("click", () => {
    if (ui.pickedFaction !== "liu") return;
    if (needsNewGameConfirm()) {
      $("new-game-dialog").showModal();
      $("new-game-cancel").focus();
      return;
    }
    newGame();
    render();
  });
  $("continue").addEventListener("click", () => {
    if (!continueGame()) return;
    render();
  });
  $("new-game-confirm").addEventListener("click", () => {
    $("new-game-dialog").close("confirm");
    newGame();
    render();
  });
  $("new-game-cancel").addEventListener("click", () => {
    $("new-game-dialog").close("cancel");
  });
  $("new-game-dialog").addEventListener("close", () => {
    if ($("new-game-dialog").returnValue !== "confirm" && ui.screen === "title") $("new-game").focus();
  });
  $("demote-cancel").addEventListener("click", () => closeDemoteDialog(false));
  $("demote-confirm").addEventListener("click", () => closeDemoteDialog(true));
  $("demote-dialog").addEventListener("close", () => {
    if ($("demote-dialog").returnValue === "confirm") return;
    if (!ui.pendingDemoteOfficerId) return;
    closeDemoteDialog(false);
  });
  for (const picker of OFFICER_PICKERS) {
    $(picker.select).addEventListener("change", onOfficerPickerChange);
  }
  $("recruit-officer").addEventListener("change", onRecruitOfficerChange);
  $("recruit-type").addEventListener("change", onRecruitTypeChange);
  $("recruit-amount").addEventListener("change", onRecruitAmountChange);
  $("recruit-minus").addEventListener("click", () => stepRecruitAmount(-RECRUIT_STEP));
  $("recruit-plus").addEventListener("click", () => stepRecruitAmount(RECRUIT_STEP));
  $("recruit-btn").addEventListener("click", () => runRecruit(oneScreen()));
  $("march-target").addEventListener("change", onMarchTargetChange);
  for (const type of TROOP_TYPES) {
    $(`march-${type}`).addEventListener("change", e => onMarchTroopChange(type, e.target.value));
    $(`march-${type}-minus`).addEventListener("click", () => stepMarchTroop(type, -marchStep()));
    $(`march-${type}-plus`).addEventListener("click", () => stepMarchTroop(type, marchStep()));
  }
  $("march-max").addEventListener("click", () => {
    const city = getCity(ui.selectedCityId);
    ui.marchTroops = fillMaxMarchTroops(city);
    updateMarchControls();
  });
  $("march-clear").addEventListener("click", () => {
    ui.marchTroops = emptyUnits();
    updateMarchControls();
  });
  $("march-officer-1").addEventListener("change", e => onMarchOfficerChange(0, e.target.value));
  $("march-officer-2").addEventListener("change", e => onMarchOfficerChange(1, e.target.value));
  $("march-officer-3").addEventListener("change", e => onMarchOfficerChange(2, e.target.value));
  $("march-btn").addEventListener("click", runMarch);
  $("battle-fight-btn").addEventListener("click", () => runBattleAction("fight"));
  $("battle-retreat-btn").addEventListener("click", () => runBattleAction("retreat"));
  $("battle-finish-btn").addEventListener("click", () => runBattleAction("finish"));
  $("battle-close-btn").addEventListener("click", closeBattleDialog);
  $("battle-dialog").addEventListener("cancel", e => {
    if (gameState.activeBattle) e.preventDefault();
    else closeBattleDialog();
  });
  $("develop-agri").addEventListener("click", () => runDevelop(ui.selectedCityId, "agriculture", oneScreen(), "end-turn"));
  $("develop-commerce").addEventListener("click", () => runDevelop(ui.selectedCityId, "commerce", oneScreen(), "end-turn"));
  $("develop-agri-quick").addEventListener("click", () => runDevelop(ui.selectedCityId, "agriculture", false, "end-turn-quick"));
  $("develop-commerce-quick").addEventListener("click", () => runDevelop(ui.selectedCityId, "commerce", false, "end-turn-quick"));
  $("develop-agri-rail").addEventListener("click", () => runDevelop(ui.selectedCityId, "agriculture", false, "end-turn-rail"));
  $("develop-commerce-rail").addEventListener("click", () => runDevelop(ui.selectedCityId, "commerce", false, "end-turn-rail"));
  $("end-turn").addEventListener("click", () => requestEndTurn(oneScreen(), undefined, "end-turn"));
  $("end-turn-quick").addEventListener("click", () => requestEndTurn(false, "end-turn-quick", "end-turn-quick"));
  $("end-turn-rail").addEventListener("click", () => requestEndTurn(false, "end-turn-rail", "end-turn-rail"));
  $("unused-actions-back").addEventListener("click", () => closeUnusedActionsDialog(false));
  $("unused-actions-end").addEventListener("click", () => closeUnusedActionsDialog(true));
  $("unused-actions-dialog").addEventListener("close", () => {
    if ($("unused-actions-dialog").returnValue === "end") return;
    if (!unusedActionsOpenerId) return;
    closeUnusedActionsDialog(false);
  });
  $("city-details-open").addEventListener("click", e => openSheet("city", e.currentTarget));
  $("chronicle-latest").addEventListener("click", e => openSheet("chronicle", e.currentTarget));
  $("sheet-close").addEventListener("click", closeSheet);
  $("sheet-backdrop").addEventListener("click", closeSheet);
  $("log-toggle").addEventListener("click", () => {
    ui.logOpen = !ui.logOpen;
    renderChronicle();
  });
  $("history-open").addEventListener("click", e => {
    if (ui.historyOpen) closeHistory();
    else openHistory(e.currentTarget);
  });
  $("history-close").addEventListener("click", closeHistory);
  $("history-filters").addEventListener("click", e => {
    const button = e.target.closest("[data-history-filter]");
    if (!button || button.hidden) return;
    setHistoryFilter(button.dataset.historyFilter);
  });
  $("history-faction").addEventListener("change", e => {
    setHistoryFaction(e.target.value);
  });

  const menu = $("menu-dialog");
  const openMenu = opener => {
    menuOpener = opener || document.activeElement;
    ui.saveStatus = null;
    renderMenuSaveStatus();
    menu.showModal();
    $("menu-resume").focus();
  };
  $("menu-open").addEventListener("click", e => openMenu(e.currentTarget));
  $("menu-open-nav").addEventListener("click", e => openMenu(e.currentTarget));
  $("menu-resume").addEventListener("click", () => menu.close("resume"));
  $("menu-save").addEventListener("click", () => {
    const result = saveGame();
    ui.saveStatus = result.ok ? "saved" : "failed";
    renderMenuSaveStatus();
    $("menu-save").focus();
  });
  $("menu-title").addEventListener("click", () => {
    menu.close("title");
    ui.screen = "title";
    ui.sheet = null;
    ui.historyOpen = false;
    ui.saveStatus = null;
    render();
    ($("continue").disabled ? $("new-game") : $("continue")).focus();
  });
  menu.addEventListener("close", () => {
    ui.saveStatus = null;
    renderMenuSaveStatus();
    if (menu.returnValue === "title") return;
    if (menuOpener && typeof menuOpener.focus === "function") menuOpener.focus();
  });

  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || $("menu-dialog").open || $("demote-dialog").open || $("new-game-dialog").open || $("unused-actions-dialog").open || $("battle-dialog").open) return;
    if (ui.sheet) {
      e.preventDefault();
      closeSheet();
      return;
    }
    if (ui.historyOpen) {
      e.preventDefault();
      closeHistory();
    }
  });

  const onLayoutChange = () => {
    if (layoutKey() === lastLayoutKey) return;
    if (ui.screen === "game") render();
    else {
      syncLayoutChrome();
      renderTitle();
    }
  };
  window.matchMedia(ONE_SCREEN_QUERY).addEventListener("change", onLayoutChange);
  window.matchMedia(ROOMY_QUERY).addEventListener("change", onLayoutChange);
  window.matchMedia("(orientation: portrait)").addEventListener("change", onLayoutChange);
  window.addEventListener("resize", onLayoutChange);
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadLocales();
  await loadOfficerStats();
  await loadLoyalty();
  applyStartingLoyaltyAndRanks();
  await loadCitySizes();
  await loadTroopTypes();
  applyStartingCityData();
  await loadBattleData();
  ui.lang = currentLocale;
  initMap();
  bindInput();
  render();
});
