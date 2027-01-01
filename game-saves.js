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

