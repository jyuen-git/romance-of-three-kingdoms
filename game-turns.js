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

