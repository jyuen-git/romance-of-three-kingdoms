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

