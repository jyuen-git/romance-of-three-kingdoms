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

