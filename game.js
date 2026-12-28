// Romance of the Three Kingdoms — Prototype
// 5 warlords, 10 officers each, 20 major cities.
// Display names live in locales/*.json, keyed by id.

const factions = {
  cao: { id: "cao", color: "var(--wei)", capital: "xuchang", ruler: "cc" },
  liu: { id: "liu", color: "var(--shu)", capital: "xinye", ruler: "lb" },
  sun: { id: "sun", color: "var(--wu)", capital: "jianye", ruler: "sq" },
  yuan: { id: "yuan", color: "var(--yuan)", capital: "ye", ruler: "ys" },
  biao: { id: "biao", color: "var(--biao)", capital: "xiangyang", ruler: "lbiao" }
};

const cities = [
  { id: "luoyang", owner: "cao", population: 80000, importance: 3, agriculture: 50, commerce: 60, gold: 2000, troops: 15000, neighbors: ["xuchang", "changan"] },
  { id: "changan", owner: "cao", population: 70000, importance: 3, agriculture: 45, commerce: 55, gold: 1800, troops: 12000, neighbors: ["luoyang", "tianshui"] },
  { id: "xuchang", owner: "cao", population: 60000, importance: 3, agriculture: 55, commerce: 50, gold: 2500, troops: 18000, neighbors: ["luoyang", "nanyang"] },
  { id: "ye", owner: "yuan", population: 75000, importance: 3, agriculture: 60, commerce: 45, gold: 2200, troops: 20000, neighbors: ["beiping", "xuchang"] },
  { id: "xiangyang", owner: "biao", population: 55000, importance: 2, agriculture: 50, commerce: 40, gold: 1500, troops: 10000, neighbors: ["xinye", "jiangling"] },
  { id: "chengdu", owner: "liu", population: 65000, importance: 3, agriculture: 70, commerce: 35, gold: 1200, troops: 8000, neighbors: ["hanzhong", "jiangzhou"] },
  { id: "jianye", owner: "sun", population: 50000, importance: 3, agriculture: 40, commerce: 70, gold: 1800, troops: 14000, neighbors: ["hefei", "jiangling"] },
  { id: "xiapi", owner: "cao", population: 45000, importance: 2, agriculture: 40, commerce: 50, gold: 1000, troops: 8000, neighbors: ["xuchang", "jianye"] },
  { id: "hanzhong", owner: null, population: 30000, importance: 2, agriculture: 35, commerce: 25, gold: 600, troops: 4000, neighbors: ["chengdu", "changan"] },
  { id: "jiangling", owner: "biao", population: 48000, importance: 2, agriculture: 45, commerce: 40, gold: 1100, troops: 9000, neighbors: ["xiangyang", "jianye"] },
  { id: "xinye", owner: "liu", population: 35000, importance: 1, agriculture: 40, commerce: 30, gold: 800, troops: 6000, neighbors: ["xiangyang", "nanyang"] },
  { id: "beiping", owner: "yuan", population: 40000, importance: 1, agriculture: 35, commerce: 40, gold: 900, troops: 7000, neighbors: ["ye"] },
  { id: "tianshui", owner: null, population: 28000, importance: 1, agriculture: 30, commerce: 20, gold: 500, troops: 3000, neighbors: ["changan"] },
  { id: "hefei", owner: "sun", population: 38000, importance: 2, agriculture: 40, commerce: 45, gold: 1000, troops: 7000, neighbors: ["jianye", "shouchun"] },
  { id: "changsha", owner: "biao", population: 42000, importance: 2, agriculture: 50, commerce: 35, gold: 900, troops: 6000, neighbors: ["jiangling"] },
  { id: "nanyang", owner: "cao", population: 50000, importance: 2, agriculture: 45, commerce: 40, gold: 1200, troops: 10000, neighbors: ["xuchang", "xinye"] },
  { id: "shouchun", owner: "sun", population: 36000, importance: 2, agriculture: 35, commerce: 40, gold: 800, troops: 5000, neighbors: ["hefei"] },
  { id: "wuwei", owner: null, population: 22000, importance: 1, agriculture: 25, commerce: 15, gold: 400, troops: 2000, neighbors: ["tianshui"] },
  { id: "jianning", owner: null, population: 25000, importance: 1, agriculture: 30, commerce: 20, gold: 450, troops: 2500, neighbors: ["chengdu"] },
  { id: "jiangzhou", owner: "liu", population: 32000, importance: 1, agriculture: 40, commerce: 25, gold: 700, troops: 4500, neighbors: ["chengdu"] }
];

// 10 officers per faction (50 total)
const officers = [
  // Cao Cao
  { id: "cc", faction: "cao", leadership: 92, force: 72, intelligence: 91, loyalty: 100, location: "xuchang" },
  { id: "xhd", faction: "cao", leadership: 85, force: 90, intelligence: 60, loyalty: 95, location: "xuchang" },
  { id: "xhy", faction: "cao", leadership: 82, force: 88, intelligence: 58, loyalty: 90, location: "changan" },
  { id: "cr", faction: "cao", leadership: 84, force: 80, intelligence: 65, loyalty: 92, location: "luoyang" },
  { id: "zl", faction: "cao", leadership: 88, force: 89, intelligence: 70, loyalty: 88, location: "xuchang" },
  { id: "xc", faction: "cao", leadership: 70, force: 97, intelligence: 40, loyalty: 90, location: "xuchang" },
  { id: "gj", faction: "cao", leadership: 60, force: 30, intelligence: 98, loyalty: 85, location: "xuchang" },
  { id: "xy", faction: "cao", leadership: 75, force: 35, intelligence: 96, loyalty: 90, location: "xuchang" },
  { id: "dw", faction: "cao", leadership: 65, force: 96, intelligence: 45, loyalty: 88, location: "luoyang" },
  { id: "yj", faction: "cao", leadership: 80, force: 85, intelligence: 55, loyalty: 85, location: "nanyang" },

  // Liu Bei
  { id: "lb", faction: "liu", leadership: 88, force: 70, intelligence: 75, loyalty: 100, location: "xinye" },
  { id: "gy", faction: "liu", leadership: 90, force: 97, intelligence: 75, loyalty: 100, location: "xinye" },
  { id: "zf", faction: "liu", leadership: 82, force: 98, intelligence: 40, loyalty: 100, location: "xinye" },
  { id: "zy", faction: "liu", leadership: 88, force: 96, intelligence: 75, loyalty: 95, location: "xinye" },
  { id: "zgl", faction: "liu", leadership: 92, force: 30, intelligence: 100, loyalty: 95, location: "xinye" },
  { id: "pt", faction: "liu", leadership: 75, force: 40, intelligence: 97, loyalty: 90, location: "chengdu" },
  { id: "hz", faction: "liu", leadership: 80, force: 93, intelligence: 60, loyalty: 85, location: "chengdu" },
  { id: "mc", faction: "liu", leadership: 85, force: 95, intelligence: 55, loyalty: 80, location: "chengdu" },
  { id: "wy", faction: "liu", leadership: 82, force: 90, intelligence: 65, loyalty: 75, location: "hanzhong" },
  { id: "jw", faction: "liu", leadership: 86, force: 85, intelligence: 88, loyalty: 90, location: "chengdu" },

  // Sun Quan
  { id: "sq", faction: "sun", leadership: 85, force: 65, intelligence: 80, loyalty: 100, location: "jianye" },
  { id: "zyu", faction: "sun", leadership: 90, force: 70, intelligence: 96, loyalty: 95, location: "jianye" },
  { id: "lx", faction: "sun", leadership: 88, force: 60, intelligence: 94, loyalty: 90, location: "jianye" },
  { id: "hd", faction: "sun", leadership: 78, force: 85, intelligence: 65, loyalty: 88, location: "jianye" },
  { id: "td", faction: "sun", leadership: 80, force: 92, intelligence: 60, loyalty: 85, location: "hefei" },
  { id: "gn", faction: "sun", leadership: 82, force: 94, intelligence: 55, loyalty: 80, location: "jianye" },
  { id: "ls", faction: "sun", leadership: 75, force: 50, intelligence: 90, loyalty: 92, location: "jianye" },
  { id: "sc", faction: "sun", leadership: 88, force: 90, intelligence: 70, loyalty: 95, location: "jianye" },
  { id: "zm", faction: "sun", leadership: 70, force: 40, intelligence: 88, loyalty: 85, location: "jianye" },
  { id: "zs", faction: "sun", leadership: 78, force: 88, intelligence: 50, loyalty: 90, location: "shouchun" },

  // Yuan Shao
  { id: "ys", faction: "yuan", leadership: 70, force: 55, intelligence: 65, loyalty: 100, location: "ye" },
  { id: "yl", faction: "yuan", leadership: 75, force: 92, intelligence: 40, loyalty: 80, location: "ye" },
  { id: "wc", faction: "yuan", leadership: 72, force: 90, intelligence: 35, loyalty: 78, location: "ye" },
  { id: "ty", faction: "yuan", leadership: 60, force: 30, intelligence: 90, loyalty: 70, location: "ye" },
  { id: "js", faction: "yuan", leadership: 65, force: 35, intelligence: 88, loyalty: 75, location: "ye" },
  { id: "yt", faction: "yuan", leadership: 68, force: 70, intelligence: 50, loyalty: 85, location: "ye" },
  { id: "yxi", faction: "yuan", leadership: 60, force: 65, intelligence: 45, loyalty: 80, location: "beiping" },
  { id: "ysh", faction: "yuan", leadership: 62, force: 60, intelligence: 55, loyalty: 82, location: "ye" },
  { id: "sqiong", faction: "yuan", leadership: 70, force: 75, intelligence: 40, loyalty: 70, location: "ye" },
  { id: "ga", faction: "yuan", leadership: 72, force: 80, intelligence: 50, loyalty: 75, location: "ye" },

  // Liu Biao
  { id: "lbiao", faction: "biao", leadership: 65, force: 40, intelligence: 70, loyalty: 100, location: "xiangyang" },
  { id: "cm", faction: "biao", leadership: 70, force: 75, intelligence: 55, loyalty: 70, location: "xiangyang" },
  { id: "kz", faction: "biao", leadership: 55, force: 25, intelligence: 85, loyalty: 75, location: "xiangyang" },
  { id: "ky", faction: "biao", leadership: 50, force: 30, intelligence: 82, loyalty: 70, location: "xiangyang" },
  { id: "lqi", faction: "biao", leadership: 60, force: 55, intelligence: 60, loyalty: 80, location: "jiangling" },
  { id: "lc", faction: "biao", leadership: 50, force: 40, intelligence: 45, loyalty: 65, location: "xiangyang" },
  { id: "wl", faction: "biao", leadership: 65, force: 70, intelligence: 50, loyalty: 60, location: "xiangyang" },
  { id: "hzb", faction: "biao", leadership: 60, force: 65, intelligence: 40, loyalty: 55, location: "jiangling" },
  { id: "cx", faction: "biao", leadership: 55, force: 60, intelligence: 45, loyalty: 60, location: "changsha" },
  { id: "zyue", faction: "biao", leadership: 58, force: 50, intelligence: 55, loyalty: 65, location: "xiangyang" }
];


const initialCities = JSON.stringify(cities);
const initialOfficers = JSON.stringify(officers);

let playerFaction = "liu"; // You play as Liu Bei
let gameState = { year: 200, turn: 1, gold: 1500 };
let chronicle = []; // newest first: { key, vars }

const ui = {
  lang: "en",
  screen: "title",
  selectedCityId: "xinye",
  drawerTab: "domestic",
  logOpen: true,
  camera: { x: 0, y: 0, k: 1 },
  pickedFaction: "liu"
};

const DEVELOP_COST = 100;
const SEASONS = ["spring", "summer", "autumn", "winter"];
const TABS = ["domestic", "military", "personnel", "diplomacy"];
const STATS = ["leadership", "force", "intelligence", "loyalty"];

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

function roadsOf(id) {
  return roads.filter(([a, b]) => a === id || b === id).map(([a, b]) => (a === id ? b : a));
}

// Tier score: one point per 10,000 people plus two per level of historical importance (1–3).
function cityTier(city) {
  const score = city.population / 10000 + city.importance * 2;
  if (score >= 11) return "major";
  return score >= 7 ? "regional" : "town";
}

function officerRole(officer) {
  if (factions[officer.faction] && factions[officer.faction].ruler === officer.id) return "ruler";
  if (officer.intelligence >= 90 && officer.intelligence > officer.force) return "strategist";
  return "general";
}

function season() {
  return SEASONS[(gameState.turn - 1) % SEASONS.length];
}

// ---------- Actions (change state, return a result, never touch the DOM) ----------

function develop(cityId) {
  const city = getCity(cityId);
  if (!city || city.owner !== playerFaction) {
    return { ok: false, messageKey: "log.selectOwned", vars: {} };
  }
  if (gameState.gold < DEVELOP_COST) {
    return { ok: false, messageKey: "log.notEnoughGold", vars: {} };
  }
  gameState.gold -= DEVELOP_COST;
  city.agriculture = Math.min(100, city.agriculture + 5);
  city.population = Math.floor(city.population * 1.02);
  gameState.turn += 1;
  if (gameState.turn % 4 === 0) gameState.year += 1;
  return { ok: true, messageKey: "log.developed", vars: { city: city.id } };
}

function newGame() {
  cities.splice(0, cities.length, ...JSON.parse(initialCities));
  officers.splice(0, officers.length, ...JSON.parse(initialOfficers));
  playerFaction = "liu";
  gameState = { year: 200, turn: 1, gold: 1500 };
  chronicle = [];
  addLog("log.welcome");
  addLog("log.intro");
  Object.assign(ui, {
    screen: "game",
    selectedCityId: factions[playerFaction].capital,
    drawerTab: "domestic",
    logOpen: true,
    camera: { x: 0, y: 0, k: 1 }
  });
}

// vars hold ids, so old entries re-translate when the language changes.
function addLog(key, vars = {}) {
  chronicle.unshift({ key, vars });
}

// ---------- Names ----------

const cityName = (id, locale) => t(`city.${id}`, null, locale);
const officerName = (id, locale) => t(`officer.${id}`, null, locale);
const factionName = (id, locale) => t(`faction.${id || "none"}`, null, locale);

function joinList(items) {
  return items.length ? items.join(t("app.listSeparator")) : t("app.none");
}

function logText({ key, vars }) {
  const resolved = { ...vars };
  if (vars.city) resolved.city = cityName(vars.city);
  return t(key, resolved);
}

// ---------- Rendering ----------

const $ = id => document.getElementById(id);
const h = escapeHtml;

function render() {
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-label]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
  renderLanguageToggles();

  $("title-screen").hidden = ui.screen !== "title";
  $("game-screen").hidden = ui.screen !== "game";
  renderTitle();
  renderTopBar();
  renderDrawer();
  renderChronicle();
  if (ui.screen === "game") renderMap();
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
  $("faction-list").innerHTML = ["liu", "cao", "sun", "yuan", "biao"].map(id =>
    `<button type="button" class="faction-btn" data-faction="${id}" aria-pressed="${id === ui.pickedFaction}" style="--faction:${factionColor(id)}">
      <span class="faction-name">${h(factionName(id))}</span>
      <span class="faction-capital">${h(t("menu.capital", { city: cityName(factions[id].capital) }))}</span>
    </button>`
  ).join("");
  const playable = ui.pickedFaction === "liu";
  $("faction-note").hidden = playable;
  $("new-game").disabled = !playable;
}

function renderTopBar() {
  $("status").innerHTML = `
    <strong class="status-year num">${h(t("hud.yearSeason", { year: gameState.year, season: t(`season.${season()}`) }))}</strong>
    <span class="num" id="status-turn">${h(t("hud.turnValue", { turn: gameState.turn }))}</span>
    <span class="num" id="status-gold">${h(t("hud.goldValue", { gold: formatNumber(gameState.gold) }))}</span>
    <span class="status-food">${h(t("hud.foodValue"))}</span>`;
  $("player-info").innerHTML = `<span class="swatch" style="background:${factionColor(playerFaction)}"></span>${h(t("hud.player", { faction: factionName(playerFaction) }))}`;
}

function statRow(labelKey, value, pct) {
  const bar = pct === undefined ? "" : `<div class="bar"><span style="width:${pct}%"></span></div>`;
  return `<div class="stat-row"><dt>${h(t(labelKey))}</dt><dd class="num">${h(value)}</dd>${bar}</div>`;
}

function renderDrawer() {
  const city = getCity(ui.selectedCityId);
  const color = factionColor(city.owner);
  const tier = cityTier(city);
  const owned = city.owner === playerFaction;
  const other = otherLocale();
  const here = officers.filter(o => o.location === city.id);

  $("drawer").style.setProperty("--faction", color);
  $("city-details").innerHTML = `
    <div class="eyebrow">${h(t("city.details"))}</div>
    <div class="city-head">
      <div class="city-icon">
        <svg viewBox="-32 -46 64 70" width="56" height="61" aria-hidden="true">${cityGlyph(0, 0, tier, color, 24 / glyphWidth(tier))}</svg>
        ${troopBadge(city.troops)}
      </div>
      <div>
        <h2 class="city-name">${h(cityName(city.id))}</h2>
        <div class="muted">${h(t("city.subtitle", { other: cityName(city.id, other), tier: t(`tier.${tier}`) }))}</div>
      </div>
    </div>
    <div class="holder-badge">${h(t("city.holder", { faction: factionName(city.owner) }))}</div>
    <dl class="stats">
      ${statRow("city.population", formatNumber(city.population))}
      ${statRow("city.agriculture", formatNumber(city.agriculture), city.agriculture)}
      ${statRow("city.commerce", formatNumber(city.commerce), city.commerce)}
      ${statRow("city.troops", formatNumber(city.troops))}
      ${statRow("city.gold", formatNumber(city.gold))}
      ${statRow("city.roads", joinList(roadsOf(city.id).map(id => cityName(id))))}
      ${statRow("city.officersHere", joinList(here.map(o => officerName(o.id))))}
    </dl>`;

  for (const tab of TABS) {
    const button = $(`tab-${tab}`);
    const active = tab === ui.drawerTab;
    button.setAttribute("aria-selected", active);
    button.tabIndex = active ? 0 : -1;
    $(`panel-${tab}`).hidden = !active;
  }
  for (const tab of ["military", "diplomacy"]) {
    $(`panel-${tab}`).textContent = t("tab.later", { tab: t(`tab.${tab}`) });
  }

  // Domestic
  $("develop").disabled = !owned;
  $("develop-note").textContent = owned ? t("action.developCost", { gold: DEVELOP_COST }) : t("action.notOwned");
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
  $("officers").innerHTML = `
    <h3 class="section-title">${h(t("officer.here", { city: cityName(city.id) }))}</h3>
    ${local.length ? local.map(officerCard).join("") : `<p class="muted">${h(t("officer.noneHere", { faction: factionName(playerFaction) }))}</p>`}
    ${elsewhere.length ? `<h3 class="section-title">${h(t("officer.elsewhere"))}</h3>${elsewhere.map(officerRow).join("")}` : ""}`;
}

function officerLocation(o) {
  const city = getCity(o.location);
  if (!city) return t("app.unknown");
  const name = cityName(city.id);
  if (city.owner === o.faction) return name;
  if (!city.owner) return t("officer.unclaimedCity", { city: name });
  return t("officer.foreignCity", { city: name, faction: factionName(city.owner) });
}

function officerCard(o) {
  const color = factionColor(o.faction);
  const role = officerRole(o);
  const name = officerName(o.id);
  const other = otherLocale();
  return `<article class="officer officer-card" data-officer="${o.id}" style="--faction:${color}">
    ${officerPortrait(name, role, color)}
    <div class="officer-body">
      <div class="officer-head">
        <strong class="officer-name">${h(name)}</strong>
        <span class="muted" lang="${other}">${h(officerName(o.id, other))}</span>
      </div>
      <div class="muted">${h(t("officer.location", { role: t(`role.${role}`), city: officerLocation(o) }))}</div>
      <div class="officer-stats">
        ${STATS.map(s => `
          <span class="muted">${h(t(`officer.${s}`))}</span>
          <span class="bar"><span class="${o[s] >= 90 ? "high" : ""}" style="width:${o[s]}%"></span></span>
          <span class="num">${o[s]}</span>`).join("")}
      </div>
    </div>
  </article>`;
}

function officerRow(o) {
  const color = factionColor(o.faction);
  const role = officerRole(o);
  const name = officerName(o.id);
  return `<button type="button" class="officer officer-row" data-officer="${o.id}" data-select="${o.location}" style="--faction:${color}">
    <span class="seal" aria-hidden="true">${sealChar(name)}</span>
    <span class="row-body">
      <span class="row-head">
        <strong class="officer-name">${h(name)}</strong>
        <svg class="role-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">${roleGlyph(role, "var(--vermilion)")}</svg>
        <span class="muted">${h(t("officer.location", { role: t(`role.${role}`), city: officerLocation(o) }))}</span>
      </span>
      <span class="row-stats num">
        ${STATS.map(s => `<span class="${o[s] >= 90 ? "high" : ""}">${h(t(`officer.${s}`))} ${o[s]}</span>`).join("")}
      </span>
    </span>
  </button>`;
}

function renderChronicle() {
  const toggle = $("log-toggle");
  toggle.setAttribute("aria-expanded", ui.logOpen);
  toggle.innerHTML = `<span aria-hidden="true">${ui.logOpen ? "▾" : "▸"}</span> ${h(t("hud.chronicle"))}`;
  const logEl = $("log");
  logEl.hidden = !ui.logOpen;
  logEl.innerHTML = chronicle.map(entry => `<div class="log-entry">${h(logText(entry))}</div>`).join("");
}

// ---------- Input ----------

function selectCity(id) {
  if (!getCity(id)) return;
  ui.selectedCityId = id;
  renderDrawer();
  renderMap();
}

function switchLanguage(code) {
  ui.lang = setLocale(code);
  render();
}

function runDevelop(cityId) {
  const result = develop(cityId);
  addLog(result.messageKey, result.vars);
  render();
}

// Kept for anything that still drives the hidden #city-select.
function developCity() {
  runDevelop($("city-select").value);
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
    const city = e.target.closest("[data-select]");
    if (city) return selectCity(city.dataset.select);
    const tab = e.target.closest("[data-tab]");
    if (tab) {
      ui.drawerTab = tab.dataset.tab;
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
    newGame();
    render();
  });
  $("develop").addEventListener("click", () => runDevelop(ui.selectedCityId));
  $("log-toggle").addEventListener("click", () => {
    ui.logOpen = !ui.logOpen;
    renderChronicle();
  });

  const menu = $("menu-dialog");
  $("menu-open").addEventListener("click", () => menu.showModal());
  $("menu-resume").addEventListener("click", () => menu.close());
  $("menu-title").addEventListener("click", () => {
    menu.close();
    ui.screen = "title";
    render();
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadLocales();
  ui.lang = currentLocale;
  initMap();
  bindInput();
  render();
});
