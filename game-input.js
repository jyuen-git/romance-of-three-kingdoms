// ---------- Input ----------

function selectCity(id, fromList) {
  if (!getCity(id)) return;
  ui.selectedCityId = id;
  ui.selectedOfficerId = null;
  ui.selectedRecruitOfficerId = null;
  ui.selectedRecruitType = "spearmen";
  ui.recruitAmount = null;
  ui.marchTarget = null;
  ui.marchTroops = null;
  ui.marchOfficers = [null, "", ""];
  if (oneScreen() && fromList) {
    ui.sheet = null;
    centerOnCity(id);
  }
  render();
}

function switchLanguage(code) {
  ui.lang = setLocale(code);
  render();
}

function runDevelop(cityId, kind, closeAfter, endTurnFocusId) {
  const result = develop(cityId, kind, resolvedDevelopOfficerId(cityId));
  addLog(result.messageKey, result.vars, { faction: playerFaction, kind: result.ok ? "action" : "other" });
  saveGame();
  if (result.ok) ui.selectedOfficerId = null;
  if (closeAfter) ui.sheet = null;
  render();
  if (closeAfter && sheetOpener && typeof sheetOpener.focus === "function") {
    sheetOpener.focus();
    sheetOpener = null;
  } else if (result.ok && endTurnFocusId && $(endTurnFocusId)) {
    $(endTurnFocusId).focus({ preventScroll: true });
  }
}

function personnelScrollTop() {
  return oneScreen() ? $("panel-personnel").scrollTop : $("drawer-body").scrollTop;
}

function restorePersonnelScroll(top) {
  if (oneScreen()) $("panel-personnel").scrollTop = top;
  else $("drawer-body").scrollTop = top;
}

function officerActionButton(officerId, action) {
  return document.querySelector(`[data-officer-action="${action}"][data-officer="${officerId}"]`);
}

function focusOfficerCard(officerId, afterAction) {
  const card = document.querySelector(`.officer-card[data-officer="${officerId}"]`);
  if (card) {
    const buttons = [...card.querySelectorAll(".officer-action-btn")];
    const start = afterAction ? buttons.findIndex(button => button.dataset.officerAction === afterAction) + 1 : 0;
    const next = buttons.slice(Math.max(0, start)).find(button => !button.disabled) || buttons.find(button => !button.disabled);
    if (next) {
      next.focus({ preventScroll: true });
      return;
    }
  }
  const fallback = $("rank-places") || $("panel-personnel") || $("sheet-close");
  if (fallback) {
    if (!fallback.hasAttribute("tabindex")) fallback.setAttribute("tabindex", "-1");
    fallback.focus({ preventScroll: true });
  }
}

function runOfficerAction(officerId, actionFn, afterAction) {
  const scroll = personnelScrollTop();
  const result = actionFn(officerId);
  addLog(result.messageKey, result.vars, { faction: playerFaction, kind: result.ok ? "action" : "other" });
  saveGame();
  render();
  restorePersonnelScroll(scroll);
  focusOfficerCard(officerId, afterAction);
}

function runGift(officerId) {
  runOfficerAction(officerId, gift, "gift");
}

function runPromote(officerId) {
  runOfficerAction(officerId, promote, "promote");
}

function runDemote(officerId) {
  runOfficerAction(officerId, demote, null);
}

function demoteConfirmText(officer) {
  const loss = demoteLoyaltyLoss(officer);
  return t("action.demoteConfirm", {
    officer: officerName(officer.id),
    fromRank: rankName(officer.rank),
    toRank: rankName(prevRank(officer.rank)),
    before: officer.loyalty,
    after: officer.loyalty - loss,
    gold: formatNumber(loyaltyConfig.ranks[officer.rank].gold)
  });
}

function renderDemoteDialog() {
  const dialog = $("demote-dialog");
  if (!dialog || !dialog.open || !ui.pendingDemoteOfficerId) return;
  const officer = officers.find(o => o.id === ui.pendingDemoteOfficerId);
  if (!officer || !officer.rank || officer.rank === "officer") return;
  $("demote-confirm-text").textContent = demoteConfirmText(officer);
}

function openDemoteDialog(officerId, opener) {
  const officer = officers.find(o => o.id === officerId);
  if (!officer || demoteBlock(officer)) return;
  ui.pendingDemoteOfficerId = officer.id;
  demoteOpener = opener || document.activeElement;
  $("demote-confirm-text").textContent = demoteConfirmText(officer);
  $("demote-dialog").showModal();
  $("demote-cancel").focus();
}

function closeDemoteDialog(confirmed) {
  const officerId = ui.pendingDemoteOfficerId;
  ui.pendingDemoteOfficerId = null;
  if ($("demote-dialog").open) $("demote-dialog").close(confirmed ? "confirm" : "cancel");
  if (confirmed && officerId) {
    runDemote(officerId);
    return;
  }
  const button = officerId ? officerActionButton(officerId, "demote") : null;
  const target = button || (demoteOpener && document.contains(demoteOpener) ? demoteOpener : null);
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
  demoteOpener = null;
}

function runRecruit(closeAfter) {
  const city = getCity(ui.selectedCityId);
  const result = recruit(ui.selectedCityId, resolvedRecruitAmount(city), resolvedRecruitOfficerId(ui.selectedCityId), resolvedRecruitType());
  addLog(result.messageKey, result.vars, { faction: playerFaction, kind: result.ok ? "action" : "other" });
  saveGame();
  if (result.ok) {
    ui.selectedRecruitOfficerId = null;
    ui.selectedRecruitType = "spearmen";
    ui.recruitAmount = null;
  }
  if (closeAfter) ui.sheet = null;
  render();
  if (closeAfter && sheetOpener && typeof sheetOpener.focus === "function") {
    sheetOpener.focus();
    sheetOpener = null;
  } else if (result.ok) {
    $("end-turn").focus({ preventScroll: true });
  }
}

// Later actions such as marching can add another checker here.
const UNUSED_ACTION_CHECKS = [
  {
    id: "develop",
    labelKey: "action.unusedDevelop",
    unused(city) {
      return developBlock(city, "agriculture") === null || developBlock(city, "commerce") === null;
    }
  },
  {
    id: "recruit",
    labelKey: "action.unusedRecruit",
    unused(city) {
      return recruitBlock(city, cheapestRecruitOfficerId(city.id), cheapestRecruitType()) === null;
    }
  }
];

function unusedActionReminders() {
  const rows = [];
  for (const city of getPlayerCities()) {
    const actions = UNUSED_ACTION_CHECKS.filter(check => check.unused(city)).map(check => check.id);
    if (actions.length) rows.push({ cityId: city.id, actions });
  }
  return rows;
}

function unusedActionLabel(kind) {
  const check = UNUSED_ACTION_CHECKS.find(item => item.id === kind);
  return check ? t(check.labelKey) : kind;
}

function unusedActionLine(row) {
  return t("action.unusedCity", {
    city: cityName(row.cityId),
    actions: joinList(row.actions.map(unusedActionLabel))
  });
}

function renderUnusedActionsDialog() {
  const dialog = $("unused-actions-dialog");
  if (!dialog || !dialog.open) return;
  const list = $("unused-actions-list");
  list.innerHTML = unusedActionReminders().map(row => `<li>${h(unusedActionLine(row))}</li>`).join("");
}

function openUnusedActionsDialog(closeAfter, keepFocusId, openerId) {
  unusedActionsOpenerId = openerId;
  unusedActionsCloseAfter = Boolean(closeAfter);
  unusedActionsKeepFocusId = keepFocusId || null;
  $("unused-actions-text").textContent = t("action.unusedTitle");
  $("unused-actions-dialog").showModal();
  renderUnusedActionsDialog();
  $("unused-actions-end").focus();
}

function closeUnusedActionsDialog(endAnyway) {
  const openerId = unusedActionsOpenerId;
  const closeAfter = unusedActionsCloseAfter;
  const keepFocusId = unusedActionsKeepFocusId;
  unusedActionsOpenerId = null;
  unusedActionsCloseAfter = false;
  unusedActionsKeepFocusId = null;
  if ($("unused-actions-dialog").open) $("unused-actions-dialog").close(endAnyway ? "end" : "back");
  if (endAnyway) {
    runEndTurn(closeAfter, keepFocusId);
    return;
  }
  const target = openerId ? $(openerId) : null;
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
}

function requestEndTurn(closeAfter, keepFocusId, openerId) {
  if (gameState.activeBattle) return;
  if ($("unused-actions-dialog").open) return;
  if (!unusedActionReminders().length) {
    runEndTurn(closeAfter, keepFocusId);
    return;
  }
  openUnusedActionsDialog(closeAfter, keepFocusId, openerId);
}

function runEndTurn(closeAfter, keepFocusId) {
  const endingYear = gameState.year;
  const endingMonth = gameState.month;
  const result = endTurn();
  const reportMeta = { faction: playerFaction, kind: "report", year: endingYear, month: endingMonth };
  addLog(result.messageKey, result.vars, reportMeta);
  if (result.desertion) addLog(result.desertion.messageKey, result.desertion.vars, reportMeta);
  for (const grown of result.growth || []) {
    addLog(
      "log.cityGrew",
      { city: grown.city, size: grown.size },
      { faction: grown.faction, kind: "report", year: endingYear, month: endingMonth }
    );
  }
  saveGame();
  ui.selectedOfficerId = null;
  ui.selectedRecruitOfficerId = null;
  ui.selectedRecruitType = "spearmen";
  ui.recruitAmount = null;
  if (closeAfter) ui.sheet = null;
  render();
  if (closeAfter && sheetOpener && typeof sheetOpener.focus === "function") {
    sheetOpener.focus();
    sheetOpener = null;
  } else if (keepFocusId && $(keepFocusId)) {
    $(keepFocusId).focus();
  }
}

// Kept for anything that still drives the hidden #city-select.
function developCity() {
  runDevelop($("city-select").value, "agriculture");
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
    const officerAction = e.target.closest("[data-officer-action]");
    if (officerAction && !officerAction.disabled) {
      const officerId = officerAction.dataset.officer;
      if (officerAction.dataset.officerAction === "gift") return runGift(officerId);
      if (officerAction.dataset.officerAction === "promote") return runPromote(officerId);
      if (officerAction.dataset.officerAction === "demote") return openDemoteDialog(officerId, officerAction);
    }
    const city = e.target.closest("[data-select]");
    if (city) return selectCity(city.dataset.select, true);
    const sheetBtn = e.target.closest("button[data-sheet]");
    if (sheetBtn) return openSheet(sheetBtn.dataset.sheet, sheetBtn);
    const tab = e.target.closest("[data-tab]");
    if (tab) {
      ui.drawerTab = tab.dataset.tab;
      renderDrawer();
    }
    const militaryMode = e.target.closest("[data-military-mode]");
    if (militaryMode) {
      ui.militaryMode = militaryMode.dataset.militaryMode === "march" ? "march" : "recruit";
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
    if (needsNewGameConfirm()) {
      $("new-game-dialog").showModal();
      $("new-game-cancel").focus();
      return;
    }
    newGame();
    render();
  });
  $("continue").addEventListener("click", () => {
    if (!continueGame()) return;
    render();
  });
  $("new-game-confirm").addEventListener("click", () => {
    $("new-game-dialog").close("confirm");
    newGame();
    render();
  });
  $("new-game-cancel").addEventListener("click", () => {
    $("new-game-dialog").close("cancel");
  });
  $("new-game-dialog").addEventListener("close", () => {
    if ($("new-game-dialog").returnValue !== "confirm" && ui.screen === "title") $("new-game").focus();
  });
  $("demote-cancel").addEventListener("click", () => closeDemoteDialog(false));
  $("demote-confirm").addEventListener("click", () => closeDemoteDialog(true));
  $("demote-dialog").addEventListener("close", () => {
    if ($("demote-dialog").returnValue === "confirm") return;
    if (!ui.pendingDemoteOfficerId) return;
    closeDemoteDialog(false);
  });
  for (const picker of OFFICER_PICKERS) {
    $(picker.select).addEventListener("change", onOfficerPickerChange);
  }
  $("recruit-officer").addEventListener("change", onRecruitOfficerChange);
  $("recruit-type").addEventListener("change", onRecruitTypeChange);
  $("recruit-amount").addEventListener("change", onRecruitAmountChange);
  $("recruit-minus").addEventListener("click", () => stepRecruitAmount(-RECRUIT_STEP));
  $("recruit-plus").addEventListener("click", () => stepRecruitAmount(RECRUIT_STEP));
  $("recruit-btn").addEventListener("click", () => runRecruit(oneScreen()));
  $("march-target").addEventListener("change", onMarchTargetChange);
  for (const type of TROOP_TYPES) {
    $(`march-${type}`).addEventListener("change", e => onMarchTroopChange(type, e.target.value));
    $(`march-${type}-minus`).addEventListener("click", () => stepMarchTroop(type, -marchStep()));
    $(`march-${type}-plus`).addEventListener("click", () => stepMarchTroop(type, marchStep()));
  }
  $("march-max").addEventListener("click", () => {
    const city = getCity(ui.selectedCityId);
    ui.marchTroops = fillMaxMarchTroops(city);
    updateMarchControls();
  });
  $("march-clear").addEventListener("click", () => {
    ui.marchTroops = emptyUnits();
    updateMarchControls();
  });
  $("march-officer-1").addEventListener("change", e => onMarchOfficerChange(0, e.target.value));
  $("march-officer-2").addEventListener("change", e => onMarchOfficerChange(1, e.target.value));
  $("march-officer-3").addEventListener("change", e => onMarchOfficerChange(2, e.target.value));
  $("march-btn").addEventListener("click", runMarch);
  $("battle-fight-btn").addEventListener("click", () => runBattleAction("fight"));
  $("battle-retreat-btn").addEventListener("click", () => runBattleAction("retreat"));
  $("battle-finish-btn").addEventListener("click", () => runBattleAction("finish"));
  $("battle-close-btn").addEventListener("click", closeBattleDialog);
  $("battle-dialog").addEventListener("cancel", e => {
    if (gameState.activeBattle) e.preventDefault();
    else closeBattleDialog();
  });
  $("develop-agri").addEventListener("click", () => runDevelop(ui.selectedCityId, "agriculture", oneScreen(), "end-turn"));
  $("develop-commerce").addEventListener("click", () => runDevelop(ui.selectedCityId, "commerce", oneScreen(), "end-turn"));
  $("develop-agri-quick").addEventListener("click", () => runDevelop(ui.selectedCityId, "agriculture", false, "end-turn-quick"));
  $("develop-commerce-quick").addEventListener("click", () => runDevelop(ui.selectedCityId, "commerce", false, "end-turn-quick"));
  $("develop-agri-rail").addEventListener("click", () => runDevelop(ui.selectedCityId, "agriculture", false, "end-turn-rail"));
  $("develop-commerce-rail").addEventListener("click", () => runDevelop(ui.selectedCityId, "commerce", false, "end-turn-rail"));
  $("end-turn").addEventListener("click", () => requestEndTurn(oneScreen(), undefined, "end-turn"));
  $("end-turn-quick").addEventListener("click", () => requestEndTurn(false, "end-turn-quick", "end-turn-quick"));
  $("end-turn-rail").addEventListener("click", () => requestEndTurn(false, "end-turn-rail", "end-turn-rail"));
  $("unused-actions-back").addEventListener("click", () => closeUnusedActionsDialog(false));
  $("unused-actions-end").addEventListener("click", () => closeUnusedActionsDialog(true));
  $("unused-actions-dialog").addEventListener("close", () => {
    if ($("unused-actions-dialog").returnValue === "end") return;
    if (!unusedActionsOpenerId) return;
    closeUnusedActionsDialog(false);
  });
  $("city-details-open").addEventListener("click", e => openSheet("city", e.currentTarget));
  $("chronicle-latest").addEventListener("click", e => openSheet("chronicle", e.currentTarget));
  $("sheet-close").addEventListener("click", closeSheet);
  $("sheet-backdrop").addEventListener("click", closeSheet);
  $("log-toggle").addEventListener("click", () => {
    ui.logOpen = !ui.logOpen;
    renderChronicle();
  });
  $("history-open").addEventListener("click", e => {
    if (ui.historyOpen) closeHistory();
    else openHistory(e.currentTarget);
  });
  $("history-close").addEventListener("click", closeHistory);
  $("history-filters").addEventListener("click", e => {
    const button = e.target.closest("[data-history-filter]");
    if (!button || button.hidden) return;
    setHistoryFilter(button.dataset.historyFilter);
  });
  $("history-faction").addEventListener("change", e => {
    setHistoryFaction(e.target.value);
  });

  const menu = $("menu-dialog");
  const openMenu = opener => {
    menuOpener = opener || document.activeElement;
    ui.saveStatus = null;
    renderMenuSaveStatus();
    menu.showModal();
    $("menu-resume").focus();
  };
  $("menu-open").addEventListener("click", e => openMenu(e.currentTarget));
  $("menu-open-nav").addEventListener("click", e => openMenu(e.currentTarget));
  $("menu-resume").addEventListener("click", () => menu.close("resume"));
  $("menu-save").addEventListener("click", () => {
    const result = saveGame();
    ui.saveStatus = result.ok ? "saved" : "failed";
    renderMenuSaveStatus();
    $("menu-save").focus();
  });
  $("menu-title").addEventListener("click", () => {
    menu.close("title");
    ui.screen = "title";
    ui.sheet = null;
    ui.historyOpen = false;
    ui.saveStatus = null;
    render();
    ($("continue").disabled ? $("new-game") : $("continue")).focus();
  });
  menu.addEventListener("close", () => {
    ui.saveStatus = null;
    renderMenuSaveStatus();
    if (menu.returnValue === "title") return;
    if (menuOpener && typeof menuOpener.focus === "function") menuOpener.focus();
  });

  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || $("menu-dialog").open || $("demote-dialog").open || $("new-game-dialog").open || $("unused-actions-dialog").open || $("battle-dialog").open) return;
    if (ui.sheet) {
      e.preventDefault();
      closeSheet();
      return;
    }
    if (ui.historyOpen) {
      e.preventDefault();
      closeHistory();
    }
  });

  const onLayoutChange = () => {
    if (layoutKey() === lastLayoutKey) return;
    if (ui.screen === "game") render();
    else {
      syncLayoutChrome();
      renderTitle();
    }
  };
  window.matchMedia(ONE_SCREEN_QUERY).addEventListener("change", onLayoutChange);
  window.matchMedia(ROOMY_QUERY).addEventListener("change", onLayoutChange);
  window.matchMedia("(orientation: portrait)").addEventListener("change", onLayoutChange);
  window.addEventListener("resize", onLayoutChange);
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadLocales();
  await loadOfficerStats();
  await loadLoyalty();
  applyStartingLoyaltyAndRanks();
  await loadCitySizes();
  await loadTroopTypes();
  applyStartingCityData();
  await loadBattleData();
  ui.lang = currentLocale;
  initMap();
  bindInput();
  render();
});
