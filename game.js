// Romance of the Three Kingdoms — Prototype
// 5 warlords, 10 officers each, 20 major cities
// City lon/lat values are historically grounded relative positions.

const factions = {
  cao: { id: "cao", name: "Cao Cao", color: "#4a6fa5", capital: "xuchang" },
  liu: { id: "liu", name: "Liu Bei", color: "#2d6a4f", capital: "xinye" },
  sun: { id: "sun", name: "Sun Quan", color: "#e07a5f", capital: "jianye" },
  yuan: { id: "yuan", name: "Yuan Shao", color: "#6d597a", capital: "ye" },
  biao: { id: "biao", name: "Liu Biao", color: "#81b29a", capital: "xiangyang" }
};

const INITIAL_CITIES = [
  { id: "luoyang", name: "Luoyang", owner: "cao", population: 80000, agriculture: 50, commerce: 60, gold: 2000, troops: 15000, neighbors: ["xuchang", "changan"], lon: 112.45, lat: 34.62, labelDy: -20 },
  { id: "changan", name: "Chang'an", owner: "cao", population: 70000, agriculture: 45, commerce: 55, gold: 1800, troops: 12000, neighbors: ["luoyang", "tianshui"], lon: 108.94, lat: 34.26, labelDy: 24 },
  { id: "xuchang", name: "Xuchang", owner: "cao", population: 60000, agriculture: 55, commerce: 50, gold: 2500, troops: 18000, neighbors: ["luoyang", "nanyang"], lon: 113.85, lat: 34.04, labelDx: 24, labelDy: 6 },
  { id: "ye", name: "Ye", owner: "yuan", population: 75000, agriculture: 60, commerce: 45, gold: 2200, troops: 20000, neighbors: ["beiping", "xuchang"], lon: 114.62, lat: 36.33, labelDy: 24 },
  { id: "xiangyang", name: "Xiangyang", owner: "biao", population: 55000, agriculture: 50, commerce: 40, gold: 1500, troops: 10000, neighbors: ["xinye", "jiangling"], lon: 112.14, lat: 32.04, labelDx: -28, labelDy: 10 },
  { id: "chengdu", name: "Chengdu", owner: "liu", population: 65000, agriculture: 70, commerce: 35, gold: 1200, troops: 8000, neighbors: ["hanzhong", "jiangzhou"], lon: 104.07, lat: 30.67, labelDy: 24 },
  { id: "jianye", name: "Jianye", owner: "sun", population: 50000, agriculture: 40, commerce: 70, gold: 1800, troops: 14000, neighbors: ["hefei", "jiangling"], lon: 118.80, lat: 32.06, labelDx: 22, labelDy: 16 },
  { id: "xiapi", name: "Xiapi", owner: "cao", population: 45000, agriculture: 40, commerce: 50, gold: 1000, troops: 8000, neighbors: ["xuchang", "jianye"], lon: 117.96, lat: 34.31, labelDy: -20 },
  { id: "hanzhong", name: "Hanzhong", owner: null, population: 30000, agriculture: 35, commerce: 25, gold: 600, troops: 4000, neighbors: ["chengdu", "changan"], lon: 107.02, lat: 33.07, labelDx: -18, labelDy: 16 },
  { id: "jiangling", name: "Jiangling", owner: "biao", population: 48000, agriculture: 45, commerce: 40, gold: 1100, troops: 9000, neighbors: ["xiangyang", "jianye"], lon: 112.19, lat: 30.35, labelDy: 24 },
  { id: "xinye", name: "Xinye", owner: "liu", population: 35000, agriculture: 40, commerce: 30, gold: 800, troops: 6000, neighbors: ["xiangyang", "nanyang"], lon: 112.36, lat: 32.52, labelDx: 24, labelDy: 12 },
  { id: "beiping", name: "Beiping", owner: "yuan", population: 40000, agriculture: 35, commerce: 40, gold: 900, troops: 7000, neighbors: ["ye"], lon: 116.40, lat: 39.90, labelDy: 24 },
  { id: "tianshui", name: "Tianshui", owner: null, population: 28000, agriculture: 30, commerce: 20, gold: 500, troops: 3000, neighbors: ["changan"], lon: 105.72, lat: 34.58, labelDy: -20 },
  { id: "hefei", name: "Hefei", owner: "sun", population: 38000, agriculture: 40, commerce: 45, gold: 1000, troops: 7000, neighbors: ["jianye", "shouchun"], lon: 117.23, lat: 31.82, labelDx: -26, labelDy: 16 },
  { id: "changsha", name: "Changsha", owner: "biao", population: 42000, agriculture: 50, commerce: 35, gold: 900, troops: 6000, neighbors: ["jiangling"], lon: 112.94, lat: 28.23, labelDy: 24 },
  { id: "nanyang", name: "Nanyang", owner: "cao", population: 50000, agriculture: 45, commerce: 40, gold: 1200, troops: 10000, neighbors: ["xuchang", "xinye"], lon: 112.53, lat: 33.00, labelDx: 28, labelDy: -14 },
  { id: "shouchun", name: "Shouchun", owner: "sun", population: 36000, agriculture: 35, commerce: 40, gold: 800, troops: 5000, neighbors: ["hefei"], lon: 116.78, lat: 32.57, labelDx: -22, labelDy: -18 },
  { id: "wuwei", name: "Wuwei", owner: null, population: 22000, agriculture: 25, commerce: 15, gold: 400, troops: 2000, neighbors: ["tianshui"], lon: 102.64, lat: 37.93, labelDy: 24 },
  { id: "jianning", name: "Jianning", owner: null, population: 25000, agriculture: 30, commerce: 20, gold: 450, troops: 2500, neighbors: ["chengdu"], lon: 103.80, lat: 25.50, labelDy: 24 },
  { id: "jiangzhou", name: "Jiangzhou", owner: "liu", population: 32000, agriculture: 40, commerce: 25, gold: 700, troops: 4500, neighbors: ["chengdu"], lon: 106.55, lat: 29.56, labelDy: 24 }
];

const INITIAL_OFFICERS = [
  { id: "cc", name: "Cao Cao", faction: "cao", leadership: 92, force: 72, intelligence: 91, loyalty: 100, location: "xuchang" },
  { id: "xhd", name: "Xiahou Dun", faction: "cao", leadership: 85, force: 90, intelligence: 60, loyalty: 95, location: "xuchang" },
  { id: "xhy", name: "Xiahou Yuan", faction: "cao", leadership: 82, force: 88, intelligence: 58, loyalty: 90, location: "changan" },
  { id: "cr", name: "Cao Ren", faction: "cao", leadership: 84, force: 80, intelligence: 65, loyalty: 92, location: "luoyang" },
  { id: "zl", name: "Zhang Liao", faction: "cao", leadership: 88, force: 89, intelligence: 70, loyalty: 88, location: "xuchang" },
  { id: "xc", name: "Xu Chu", faction: "cao", leadership: 70, force: 97, intelligence: 40, loyalty: 90, location: "xuchang" },
  { id: "gj", name: "Guo Jia", faction: "cao", leadership: 60, force: 30, intelligence: 98, loyalty: 85, location: "xuchang" },
  { id: "xy", name: "Xun Yu", faction: "cao", leadership: 75, force: 35, intelligence: 96, loyalty: 90, location: "xuchang" },
  { id: "dw", name: "Dian Wei", faction: "cao", leadership: 65, force: 96, intelligence: 45, loyalty: 88, location: "luoyang" },
  { id: "yj", name: "Yue Jin", faction: "cao", leadership: 80, force: 85, intelligence: 55, loyalty: 85, location: "nanyang" },
  { id: "lb", name: "Liu Bei", faction: "liu", leadership: 88, force: 70, intelligence: 75, loyalty: 100, location: "xinye" },
  { id: "gy", name: "Guan Yu", faction: "liu", leadership: 90, force: 97, intelligence: 75, loyalty: 100, location: "xinye" },
  { id: "zf", name: "Zhang Fei", faction: "liu", leadership: 82, force: 98, intelligence: 40, loyalty: 100, location: "xinye" },
  { id: "zy", name: "Zhao Yun", faction: "liu", leadership: 88, force: 96, intelligence: 75, loyalty: 95, location: "xinye" },
  { id: "zgl", name: "Zhuge Liang", faction: "liu", leadership: 92, force: 30, intelligence: 100, loyalty: 95, location: "xinye" },
  { id: "pt", name: "Pang Tong", faction: "liu", leadership: 75, force: 40, intelligence: 97, loyalty: 90, location: "chengdu" },
  { id: "hz", name: "Huang Zhong", faction: "liu", leadership: 80, force: 93, intelligence: 60, loyalty: 85, location: "chengdu" },
  { id: "mc", name: "Ma Chao", faction: "liu", leadership: 85, force: 95, intelligence: 55, loyalty: 80, location: "chengdu" },
  { id: "wy", name: "Wei Yan", faction: "liu", leadership: 82, force: 90, intelligence: 65, loyalty: 75, location: "hanzhong" },
  { id: "jw", name: "Jiang Wei", faction: "liu", leadership: 86, force: 85, intelligence: 88, loyalty: 90, location: "chengdu" },
  { id: "sq", name: "Sun Quan", faction: "sun", leadership: 85, force: 65, intelligence: 80, loyalty: 100, location: "jianye" },
  { id: "zyu", name: "Zhou Yu", faction: "sun", leadership: 90, force: 70, intelligence: 96, loyalty: 95, location: "jianye" },
  { id: "lx", name: "Lu Xun", faction: "sun", leadership: 88, force: 60, intelligence: 94, loyalty: 90, location: "jianye" },
  { id: "hd", name: "Huang Gai", faction: "sun", leadership: 78, force: 85, intelligence: 65, loyalty: 88, location: "jianye" },
  { id: "td", name: "Taishi Ci", faction: "sun", leadership: 80, force: 92, intelligence: 60, loyalty: 85, location: "hefei" },
  { id: "gn", name: "Gan Ning", faction: "sun", leadership: 82, force: 94, intelligence: 55, loyalty: 80, location: "jianye" },
  { id: "ls", name: "Lu Su", faction: "sun", leadership: 75, force: 50, intelligence: 90, loyalty: 92, location: "jianye" },
  { id: "sc", name: "Sun Ce", faction: "sun", leadership: 88, force: 90, intelligence: 70, loyalty: 95, location: "jianye" },
  { id: "zm", name: "Zhang Zhao", faction: "sun", leadership: 70, force: 40, intelligence: 88, loyalty: 85, location: "jianye" },
  { id: "zs", name: "Zhou Tai", faction: "sun", leadership: 78, force: 88, intelligence: 50, loyalty: 90, location: "shouchun" },
  { id: "ys", name: "Yuan Shao", faction: "yuan", leadership: 70, force: 55, intelligence: 65, loyalty: 100, location: "ye" },
  { id: "yl", name: "Yan Liang", faction: "yuan", leadership: 75, force: 92, intelligence: 40, loyalty: 80, location: "ye" },
  { id: "wc", name: "Wen Chou", faction: "yuan", leadership: 72, force: 90, intelligence: 35, loyalty: 78, location: "ye" },
  { id: "ty", name: "Tian Feng", faction: "yuan", leadership: 60, force: 30, intelligence: 90, loyalty: 70, location: "ye" },
  { id: "js", name: "Ju Shou", faction: "yuan", leadership: 65, force: 35, intelligence: 88, loyalty: 75, location: "ye" },
  { id: "yt", name: "Yuan Tan", faction: "yuan", leadership: 68, force: 70, intelligence: 50, loyalty: 85, location: "ye" },
  { id: "yxi", name: "Yuan Xi", faction: "yuan", leadership: 60, force: 65, intelligence: 45, loyalty: 80, location: "beiping" },
  { id: "ysh", name: "Yuan Shang", faction: "yuan", leadership: 62, force: 60, intelligence: 55, loyalty: 82, location: "ye" },
  { id: "sqiong", name: "Chunyu Qiong", faction: "yuan", leadership: 70, force: 75, intelligence: 40, loyalty: 70, location: "ye" },
  { id: "ga", name: "Gao Lan", faction: "yuan", leadership: 72, force: 80, intelligence: 50, loyalty: 75, location: "ye" },
  { id: "lbiao", name: "Liu Biao", faction: "biao", leadership: 65, force: 40, intelligence: 70, loyalty: 100, location: "xiangyang" },
  { id: "cm", name: "Cai Mao", faction: "biao", leadership: 70, force: 75, intelligence: 55, loyalty: 70, location: "xiangyang" },
  { id: "kz", name: "Kuai Liang", faction: "biao", leadership: 55, force: 25, intelligence: 85, loyalty: 75, location: "xiangyang" },
  { id: "ky", name: "Kuai Yue", faction: "biao", leadership: 50, force: 30, intelligence: 82, loyalty: 70, location: "xiangyang" },
  { id: "lqi", name: "Liu Qi", faction: "biao", leadership: 60, force: 55, intelligence: 60, loyalty: 80, location: "jiangling" },
  { id: "lc", name: "Liu Cong", faction: "biao", leadership: 50, force: 40, intelligence: 45, loyalty: 65, location: "xiangyang" },
  { id: "wl", name: "Wang Wei", faction: "biao", leadership: 65, force: 70, intelligence: 50, loyalty: 60, location: "xiangyang" },
  { id: "hzb", name: "Huang Zu", faction: "biao", leadership: 60, force: 65, intelligence: 40, loyalty: 55, location: "jiangling" },
  { id: "cx", name: "Chen Sheng", faction: "biao", leadership: 55, force: 60, intelligence: 45, loyalty: 60, location: "changsha" },
  { id: "zyue", name: "Zhang Yun", faction: "biao", leadership: 58, force: 50, intelligence: 55, loyalty: 65, location: "xiangyang" }
];

const DEVELOP_COST = 100;
const DEVELOP_GAIN = 5;

let cities = [];
let officers = [];
let playerFaction = "liu";
let gameState = { year: 200, turn: 1, gold: 1500 };
let selectedCityId = "xinye";
let selectedOfficerId = "lb";
let logEntries = [];
let i18nReady = false;

function t(key, params) {
  return window.I18N.t(key, params);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function cityName(id) {
  return t("cities." + id);
}

function officerName(id) {
  return t("officers." + id);
}

function factionName(id) {
  return id ? t("factions." + id) : t("city.unowned");
}

function getCity(id) {
  return cities.find(function (c) { return c.id === id; });
}

function getOfficer(id) {
  return officers.find(function (o) { return o.id === id; });
}

function getPlayerCities() {
  return cities.filter(function (c) { return c.owner === playerFaction; });
}

function getPlayerOfficers() {
  return officers.filter(function (o) { return o.faction === playerFaction; });
}

function log(key, params) {
  logEntries.unshift({ key: key, params: params || {} });
  renderLog();
}

function advanceTurn() {
  gameState.turn += 1;
  if (gameState.turn % 4 === 0) gameState.year += 1;
}

function developCity(kind) {
  const city = getCity(selectedCityId);
  if (!city || city.owner !== playerFaction) {
    log("log.selectOwned");
    return;
  }
  if (gameState.gold < DEVELOP_COST) {
    log("log.notEnoughGold", { cost: DEVELOP_COST });
    return;
  }
  gameState.gold -= DEVELOP_COST;
  if (kind === "commerce") {
    city.commerce = Math.min(100, city.commerce + DEVELOP_GAIN);
    log("log.developedCommerce", { cityId: city.id, gain: DEVELOP_GAIN, cost: DEVELOP_COST });
  } else {
    city.agriculture = Math.min(100, city.agriculture + DEVELOP_GAIN);
    city.population = Math.floor(city.population * 1.02);
    log("log.developedAgri", { cityId: city.id, gain: DEVELOP_GAIN, cost: DEVELOP_COST });
  }
  advanceTurn();
  render();
}

function endTurn() {
  advanceTurn();
  log("log.turnEnded", { turn: gameState.turn, year: gameState.year });
  render();
}

function selectCity(id, silent) {
  selectedCityId = id;
  if (!silent) log("log.inspectedCity", { cityId: id });
  render();
}

function selectOfficer(id) {
  selectedOfficerId = id;
  const officer = getOfficer(id);
  if (officer) {
    selectedCityId = officer.location;
    log("log.inspectedOfficer", { officerId: id });
  }
  render();
}

function resetGame() {
  cities = clone(INITIAL_CITIES);
  officers = clone(INITIAL_OFFICERS);
  gameState = { year: 200, turn: 1, gold: 1500 };
  selectedCityId = "xinye";
  selectedOfficerId = "lb";
  logEntries = [];
  log("log.reset", { year: gameState.year });
  log("log.playAs", { rulerId: playerFaction });
  render();
}

function fillLanguageSwitcher() {
  const select = document.getElementById("language-select");
  const current = window.I18N.getLocale();
  select.innerHTML = "";
  window.I18N.availableLocales().forEach(function (locale) {
    const option = document.createElement("option");
    option.value = locale.code;
    option.textContent = locale.nativeName;
    if (locale.code === current) option.selected = true;
    select.appendChild(option);
  });
}

function renderStaticText() {
  document.getElementById("app-title").textContent = t("app.title");
  document.getElementById("app-subtitle").textContent = t("app.subtitle");
  document.getElementById("language-label").textContent = t("menu.language");
  document.getElementById("help-btn").textContent = t("menu.help");
  document.getElementById("reset-btn").textContent = t("menu.reset");
  document.getElementById("help-title").textContent = t("help.title");
  document.getElementById("help-body").textContent = t("help.body");
  document.getElementById("help-close").textContent = t("menu.close");
  document.getElementById("label-year").textContent = t("hud.year");
  document.getElementById("label-turn").textContent = t("hud.turn");
  document.getElementById("label-gold").textContent = t("hud.gold");
  document.getElementById("label-faction").textContent = t("hud.faction");
  document.getElementById("label-cities").textContent = t("hud.cities");
  document.getElementById("label-officers").textContent = t("hud.officers");
  document.getElementById("panel-city-title").textContent = t("panel.city");
  document.getElementById("panel-officer-title").textContent = t("panel.officer");
  document.getElementById("panel-commands-title").textContent = t("panel.commands");
  document.getElementById("panel-cities-title").textContent = t("panel.yourCities");
  document.getElementById("panel-officers-title").textContent = t("panel.yourOfficers");
  document.getElementById("panel-log-title").textContent = t("panel.log");
  document.getElementById("legend-title").textContent = t("panel.legend");
  document.getElementById("legend-yellow").textContent = t("legend.yellowRiver");
  document.getElementById("legend-yangtze").textContent = t("legend.yangtze");
  document.getElementById("legend-roads").textContent = t("legend.roads");
  document.getElementById("legend-cao").textContent = t("legend.cao");
  document.getElementById("legend-liu").textContent = t("legend.liu");
  document.getElementById("legend-sun").textContent = t("legend.sun");
  document.getElementById("legend-yuan").textContent = t("legend.yuan");
  document.getElementById("legend-biao").textContent = t("legend.biao");
  document.getElementById("legend-none").textContent = t("legend.none");
  document.getElementById("command-city-label").textContent = t("actions.selectCity");
  document.getElementById("language-select").setAttribute("aria-label", t("menu.language"));
  document.getElementById("develop-agri-btn").textContent = t("actions.developAgri");
  document.getElementById("develop-commerce-btn").textContent = t("actions.developCommerce");
  document.getElementById("end-turn-btn").textContent = t("actions.endTurn");
  document.getElementById("map-svg").setAttribute("aria-label", t("panel.map"));
  fillLanguageSwitcher();
}

function renderHud() {
  document.getElementById("value-year").textContent = String(gameState.year);
  document.getElementById("value-turn").textContent = String(gameState.turn);
  document.getElementById("value-gold").textContent = String(gameState.gold);
  document.getElementById("value-faction").textContent = factionName(playerFaction);
  document.getElementById("value-cities").textContent = String(getPlayerCities().length);
  document.getElementById("value-officers").textContent = String(getPlayerOfficers().length);
}

function neighborNames(city) {
  return (city.neighbors || []).map(cityName).join(" · ");
}

function renderCityDetail() {
  const root = document.getElementById("city-detail");
  const city = getCity(selectedCityId);
  if (!city) {
    root.innerHTML = "<p class='meta'>" + t("panel.noCity") + "</p>";
    return;
  }
  const tier = window.ROTKGraphics.cityTier(city);
  root.innerHTML =
    "<div class='detail-head'>" +
      "<div class='city-badge'>" + window.ROTKGraphics.cityIcon(city) + "</div>" +
      "<div><strong>" + cityName(city.id) + "</strong>" +
      "<div class='meta'>" + factionName(city.owner) + " · " + t("city.tier." + tier) + "</div></div>" +
    "</div>" +
    "<dl class='stat-grid'>" +
      "<div><dt>" + t("stats.population") + "</dt><dd>" + city.population.toLocaleString() + "</dd></div>" +
      "<div><dt>" + t("stats.agriculture") + "</dt><dd>" + city.agriculture + "</dd></div>" +
      "<div><dt>" + t("stats.commerce") + "</dt><dd>" + city.commerce + "</dd></div>" +
      "<div><dt>" + t("stats.gold") + "</dt><dd>" + city.gold + "</dd></div>" +
      "<div><dt>" + t("stats.troops") + "</dt><dd>" + city.troops.toLocaleString() + "</dd></div>" +
      "<div><dt>" + t("stats.owner") + "</dt><dd>" + factionName(city.owner) + "</dd></div>" +
      "<div style='grid-column:1/-1'><dt>" + t("stats.neighbors") + "</dt><dd>" + neighborNames(city) + "</dd></div>" +
    "</dl>";
}

function renderOfficerDetail() {
  const root = document.getElementById("officer-detail");
  const officer = getOfficer(selectedOfficerId);
  if (!officer) {
    root.innerHTML = "<p class='meta'>" + t("panel.noOfficer") + "</p>";
    return;
  }
  const role = window.ROTKGraphics.officerRole(officer);
  root.innerHTML =
    "<div class='detail-head'>" +
      window.ROTKGraphics.officerPortrait(officer, { label: officerName(officer.id) }) +
      "<div><strong>" + officerName(officer.id) + "</strong>" +
      "<div class='meta'>" + factionName(officer.faction) + " · " + t("role." + role) + "</div></div>" +
    "</div>" +
    "<dl class='stat-grid'>" +
      "<div><dt>" + t("stats.leadership") + "</dt><dd>" + officer.leadership + "</dd></div>" +
      "<div><dt>" + t("stats.force") + "</dt><dd>" + officer.force + "</dd></div>" +
      "<div><dt>" + t("stats.intelligence") + "</dt><dd>" + officer.intelligence + "</dd></div>" +
      "<div><dt>" + t("stats.loyalty") + "</dt><dd>" + officer.loyalty + "</dd></div>" +
      "<div><dt>" + t("stats.location") + "</dt><dd>" + cityName(officer.location) + "</dd></div>" +
      "<div><dt>" + t("stats.role") + "</dt><dd>" + t("role." + role) + "</dd></div>" +
    "</dl>";
}

function renderCityList() {
  const root = document.getElementById("cities");
  const select = document.getElementById("city-select");
  root.innerHTML = "";
  select.innerHTML = "";
  getPlayerCities().forEach(function (city) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "city-row" + (city.id === selectedCityId ? " is-selected" : "");
    btn.innerHTML =
      "<span class='city-badge'>" + window.ROTKGraphics.cityIcon(city) + "</span>" +
      "<span><strong>" + cityName(city.id) + "</strong>" +
      "<span class='meta'>" + t("stats.agriculture") + " " + city.agriculture +
      " · " + t("stats.commerce") + " " + city.commerce +
      " · " + t("stats.troops") + " " + city.troops + "</span></span>";
    btn.addEventListener("click", function () { selectCity(city.id); });
    root.appendChild(btn);

    const option = document.createElement("option");
    option.value = city.id;
    option.textContent = cityName(city.id);
    if (city.id === selectedCityId) option.selected = true;
    select.appendChild(option);
  });
  if (!getCity(selectedCityId) || getCity(selectedCityId).owner !== playerFaction) {
    const owned = getPlayerCities()[0];
    if (owned) select.value = owned.id;
  }
}

function renderOfficerList() {
  const root = document.getElementById("officers");
  root.innerHTML = "";
  getPlayerOfficers().forEach(function (officer) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "officer-row" + (officer.id === selectedOfficerId ? " is-selected" : "");
    btn.innerHTML =
      window.ROTKGraphics.officerPortrait(officer, { label: officerName(officer.id) }) +
      "<span><strong>" + officerName(officer.id) + "</strong>" +
      "<span class='meta'>" + t("stats.leadership") + " " + officer.leadership +
      " · " + t("stats.force") + " " + officer.force +
      " · " + t("stats.intelligence") + " " + officer.intelligence +
      " · " + cityName(officer.location) + "</span></span>";
    btn.addEventListener("click", function () { selectOfficer(officer.id); });
    root.appendChild(btn);
  });
}

function renderLog() {
  const logEl = document.getElementById("log");
  logEl.innerHTML = "";
  logEntries.forEach(function (entry) {
    const row = document.createElement("div");
    row.textContent = t(entry.key, resolveLogParams(entry));
    logEl.appendChild(row);
  });
}

function resolveLogParams(entry) {
  const params = Object.assign({}, entry.params);
  if (params.cityId) params.city = cityName(params.cityId);
  if (params.officerId) params.officer = officerName(params.officerId);
  if (params.rulerId) params.ruler = factionName(params.rulerId);
  return params;
}

function renderMap() {
  const svg = document.getElementById("map-svg");
  window.ROTKMap.update(svg, cities, {
    selectedCityId: selectedCityId,
    t: t,
    onSelectCity: function (id) { selectCity(id); }
  });
  svg.querySelectorAll(".map-city").forEach(function (node) {
    const city = getCity(node.getAttribute("data-city-id"));
    const label = node.querySelector(".city-label");
    if (city && label) {
      if (city.labelDx) label.setAttribute("x", city.labelDx);
      if (city.labelDy) label.setAttribute("y", city.labelDy);
    }
  });
}

function renderCommands() {
  const city = getCity(selectedCityId);
  const owned = city && city.owner === playerFaction;
  document.getElementById("develop-agri-btn").disabled = !owned;
  document.getElementById("develop-commerce-btn").disabled = !owned;
}

function render() {
  renderStaticText();
  renderHud();
  renderCityDetail();
  renderOfficerDetail();
  renderCityList();
  renderOfficerList();
  renderCommands();
  renderMap();
  renderLog();
}

function bindUi() {
  document.getElementById("develop-agri-btn").addEventListener("click", function () {
    developCity("agriculture");
  });
  document.getElementById("develop-commerce-btn").addEventListener("click", function () {
    developCity("commerce");
  });
  document.getElementById("end-turn-btn").addEventListener("click", endTurn);
  document.getElementById("city-select").addEventListener("change", function (ev) {
    selectCity(ev.target.value);
  });
  document.getElementById("language-select").addEventListener("change", async function (ev) {
    await window.I18N.setLocale(ev.target.value);
  });
  document.getElementById("reset-btn").addEventListener("click", resetGame);
  document.getElementById("help-btn").addEventListener("click", function () {
    document.getElementById("help-dialog").showModal();
  });
  document.getElementById("help-close").addEventListener("click", function () {
    document.getElementById("help-dialog").close();
  });
}

window.I18N.onChange(function () {
  if (i18nReady) {
    const meta = window.I18N.localeMeta(window.I18N.getLocale());
    log("log.language", { language: meta ? meta.nativeName : window.I18N.getLocale() });
  }
  render();
});

document.addEventListener("DOMContentLoaded", async function () {
  cities = clone(INITIAL_CITIES);
  officers = clone(INITIAL_OFFICERS);
  window.ROTKMap.mount(document.getElementById("map-svg"));
  bindUi();
  await window.I18N.init();
  i18nReady = true;
  log("log.welcome");
  log("log.playAs", { rulerId: playerFaction });
  render();
});
