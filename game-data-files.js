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

