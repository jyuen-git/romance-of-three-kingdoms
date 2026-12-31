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

