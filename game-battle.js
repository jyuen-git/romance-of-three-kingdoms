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

