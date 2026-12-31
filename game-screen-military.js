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

