function officerLocation(o) {
  const city = getCity(o.location);
  if (!city) return t("app.unknown");
  const name = cityName(city.id);
  if (!o.faction || city.owner === o.faction) return name;
  if (!city.owner) return t("officer.unclaimedCity", { city: name });
  return t("officer.foreignCity", { city: name, faction: factionName(city.owner) });
}

function officerActionMeta(block, enabledText) {
  if (block === "highestLoyalty") return t("action.highestLoyalty");
  if (block === "doneThisMonth") return t("action.doneThisMonth");
  if (block === "highestRank") return t("action.highestRank");
  if (block === "noFreePlace") return t("action.noFreePlace");
  if (block === "notEnoughGold") return t("action.officerNotEnoughGold");
  return enabledText;
}

function officerActionsHtml(o) {
  const giftBlockCode = giftBlock(o);
  const promoteBlockCode = promoteBlock(o);
  const isRanked = o.rank === "general" || o.rank === "senior";
  const giftMeta = officerActionMeta(giftBlockCode, t("action.officerCostGain", {
    gold: formatNumber(loyaltyConfig.gift.gold),
    gain: giftLoyaltyGain(o)
  }));
  const next = nextRank(o.rank);
  const promoteMeta = officerActionMeta(promoteBlockCode, next ? t("action.officerCostGain", {
    gold: formatNumber(loyaltyConfig.ranks[next].gold),
    gain: promoteLoyaltyGain(o, next)
  }) : t("action.highestRank"));
  const demoteBlockCode = isRanked ? demoteBlock(o) : "notRanked";
  const loss = demoteLoyaltyLoss(o);
  const demoteMeta = officerActionMeta(demoteBlockCode, loss > 0 ? t("action.demoteLoss", { loss }) : t("action.demoteNoLoss"));
  return `<div class="officer-actions">
    <button type="button" class="officer-action-btn" data-officer-action="gift" data-officer="${o.id}"${giftBlockCode ? " disabled" : ""}>
      <span class="officer-action-label">${h(t("action.gift"))}</span>
      <span class="officer-action-meta num">${h(giftMeta)}</span>
    </button>
    <button type="button" class="officer-action-btn" data-officer-action="promote" data-officer="${o.id}"${promoteBlockCode ? " disabled" : ""}>
      <span class="officer-action-label">${h(t("action.promote"))}</span>
      <span class="officer-action-meta num">${h(promoteMeta)}</span>
    </button>
    ${isRanked ? `<button type="button" class="officer-action-btn officer-action-demote" data-officer-action="demote" data-officer="${o.id}"${demoteBlockCode ? " disabled" : ""}>
      <span class="officer-action-label">${h(t("action.demote"))}</span>
      <span class="officer-action-meta num">${h(demoteMeta)}</span>
    </button>` : ""}
  </div>`;
}

function officerCard(o) {
  const color = factionColor(o.faction);
  const role = officerRole(o);
  const name = officerName(o.id);
  const other = otherLocale();
  const acted = Boolean(o.faction) && officerActedThisMonth(o.id);
  const manageable = canManageOfficer(o);
  return `<article class="officer officer-card${acted ? " is-acted" : ""}" data-officer="${o.id}"${acted ? ` data-acted="true"` : ""} style="--faction:${color}">
    <div class="officer-main">
      ${officerPortrait(name, role, color)}
      <div class="officer-body">
        <div class="officer-head">
          <strong class="officer-name">${h(name)}</strong>
          <span class="muted" lang="${other}">${h(officerName(o.id, other))}</span>
        </div>
        <div class="officer-meta"><span class="muted">${h(t("officer.location", { role: officerRoleLabel(o), city: officerLocation(o) }))}</span>${acted ? `<span class="acted-badge">${h(t("officer.actedThisMonth"))}</span>` : ""}</div>
        <div class="officer-stats">
          ${STATS.map(s => {
            // Free officers serve no one, so they have no loyalty.
            const none = s === "loyalty" && !o.faction;
            const high = !none && o[s] >= 90;
            return `
            <span class="muted">${h(t(`officer.${s}`))}</span>
            <span class="bar"><span class="${high ? "high" : ""}" style="width:${none ? 0 : o[s]}%"></span></span>
            <span class="num${high ? " high" : ""}">${none ? h(t("officer.noLoyalty")) : o[s]}</span>`;
          }).join("")}
        </div>
      </div>
    </div>
    ${manageable ? officerActionsHtml(o) : ""}
  </article>`;
}

function officerRow(o) {
  const color = factionColor(o.faction);
  const role = officerRole(o);
  const name = officerName(o.id);
  const acted = Boolean(o.faction) && officerActedThisMonth(o.id);
  return `<button type="button" class="officer officer-row${acted ? " is-acted" : ""}" data-officer="${o.id}" data-select="${o.location}"${acted ? ` data-acted="true"` : ""} style="--faction:${color}">
    <span class="seal" aria-hidden="true">${sealChar(name)}</span>
    <span class="row-body">
      <span class="row-head">
        <strong class="officer-name">${h(name)}</strong>
        <svg class="role-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">${roleGlyph(role, "var(--vermilion)")}</svg>
        <span class="muted">${h(t("officer.location", { role: officerRoleLabel(o), city: officerLocation(o) }))}</span>
        ${acted ? `<span class="acted-badge">${h(t("officer.actedThisMonth"))}</span>` : ""}
      </span>
      <span class="row-stats num">
        ${STATS.map(s => {
          const none = s === "loyalty" && !o.faction;
          const high = !none && o[s] >= 90;
          return `<span class="${high ? "high" : ""}">${h(t(`officer.${s}`))} ${none ? h(t("officer.noLoyalty")) : o[s]}</span>`;
        }).join("")}
      </span>
    </span>
  </button>`;
}

function renderChronicle() {
  const toggle = $("log-toggle");
  toggle.setAttribute("aria-expanded", ui.logOpen);
  toggle.innerHTML = `<span aria-hidden="true">${ui.logOpen ? "▾" : "▸"}</span> ${h(t("hud.chronicle"))}`;
  const logEl = $("log");
  logEl.hidden = oneScreen() ? true : !ui.logOpen;
  logEl.innerHTML = chronicle.map(entry => `<div class="log-entry">${h(logText(entry))}</div>`).join("");
  $("chronicle-latest").textContent = chronicle[0] ? logText(chronicle[0]) : "";
}

function historyWarlords() {
  const seen = new Set();
  for (const entry of chronicle) {
    if (isFactionId(entry.faction)) seen.add(entry.faction);
  }
  return FACTION_ORDER.filter(id => seen.has(id));
}

function historyHasKind(kind) {
  return chronicle.some(entry => entry.kind === kind);
}

function normalizeHistoryFilters() {
  if ((ui.historyFilter === "battle" && !historyHasKind("battle")) ||
      (ui.historyFilter === "relation" && !historyHasKind("relation"))) {
    ui.historyFilter = "all";
  }
  if (ui.historyFaction !== "all" && !historyWarlords().includes(ui.historyFaction)) {
    ui.historyFaction = "all";
  }
}

function historyEntryMatches(entry) {
  if (!isDatedLog(entry)) {
    return ui.historyFilter === "all" && ui.historyFaction === "all";
  }
  if (ui.historyFaction !== "all" && entry.faction !== ui.historyFaction) return false;
  if (ui.historyFilter === "all") return true;
  if (ui.historyFilter === "action") return entry.kind === "action" && entry.faction === playerFaction;
  if (ui.historyFilter === "report") return entry.kind === "report";
  if (ui.historyFilter === "battle") return entry.kind === "battle";
  if (ui.historyFilter === "relation") return entry.kind === "relation";
  return false;
}

function historyGroups() {
  const months = [];
  const byMonth = new Map();
  const earlier = [];
  for (const entry of chronicle) {
    if (!historyEntryMatches(entry)) continue;
    if (!isDatedLog(entry)) {
      earlier.push(entry);
      continue;
    }
    const key = `${entry.year}-${entry.month}`;
    let group = byMonth.get(key);
    if (!group) {
      group = { year: entry.year, month: entry.month, entries: [] };
      byMonth.set(key, group);
      months.push(group);
    }
    group.entries.push(entry);
  }
  months.sort((a, b) => b.year - a.year || b.month - a.month);
  return { months, earlier };
}

function renderHistoryFactionSelect() {
  const wrap = $("history-faction-wrap");
  const select = $("history-faction");
  const warlords = historyWarlords();
  wrap.hidden = warlords.length < 2;
  const html = [`<option value="all">${h(t("history.allWarlords"))}</option>`]
    .concat(warlords.map(id => `<option value="${h(id)}">${h(factionName(id))}</option>`))
    .join("");
  if (select.innerHTML !== html) select.innerHTML = html;
  select.value = warlords.includes(ui.historyFaction) || ui.historyFaction === "all" ? ui.historyFaction : "all";
}

function historyEntryHtml(entry, showFaction) {
  const color = showFaction && isFactionId(entry.faction) ? factionColor(entry.faction) : "";
  const style = color ? ` style="--entry-faction:${color}"` : "";
  const cls = color ? "history-entry is-attributed" : "history-entry";
  return `<li class="${cls}"${style}>${h(logText(entry))}</li>`;
}

function renderHistory() {
  normalizeHistoryFilters();
  const panel = $("history-panel");
  const openBtn = $("history-open");
  const one = oneScreen();
  const showPanel = !one && ui.historyOpen && ui.screen === "game";
  panel.hidden = !showPanel;
  openBtn.setAttribute("aria-expanded", showPanel ? "true" : "false");

  for (const button of document.querySelectorAll("[data-history-filter]")) {
    const value = button.dataset.historyFilter;
    const visible = value === "all" || value === "action" || value === "report" || historyHasKind(value);
    button.hidden = !visible;
    button.setAttribute("aria-pressed", ui.historyFilter === value ? "true" : "false");
  }
  renderHistoryFactionSelect();

  const { months, earlier } = historyGroups();
  const showFaction = historyWarlords().length >= 2;
  const list = $("history-list");
  if (!months.length && !earlier.length) {
    list.innerHTML = `<p class="history-empty muted">${h(t("history.empty"))}</p>`;
    return;
  }
  const groups = months.map(group => `
    <section class="history-group">
      <h3 class="history-heading num">${h(t("history.monthHeading", { year: group.year, month: group.month }))}</h3>
      <ul class="history-entries">
        ${group.entries.map(entry => historyEntryHtml(entry, showFaction)).join("")}
      </ul>
    </section>`);
  if (earlier.length) {
    groups.push(`
    <section class="history-group">
      <h3 class="history-heading is-earlier">${h(t("history.earlier"))}</h3>
      <ul class="history-entries">
        ${earlier.map(entry => historyEntryHtml(entry, showFaction)).join("")}
      </ul>
    </section>`);
  }
  list.innerHTML = groups.join("");
}

function openHistory(opener) {
  if (oneScreen() || ui.screen !== "game") return;
  historyOpener = opener || document.activeElement;
  ui.historyOpen = true;
  render();
  $("history-close").focus({ preventScroll: true });
}

function closeHistory() {
  if (!ui.historyOpen) return;
  ui.historyOpen = false;
  render();
  const target = historyOpener && document.contains(historyOpener) ? historyOpener : $("history-open");
  if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
  historyOpener = null;
}

function setHistoryFilter(value) {
  ui.historyFilter = value;
  if (value === "action" && ui.historyFaction !== "all" && ui.historyFaction !== playerFaction) {
    ui.historyFaction = "all";
  }
  render();
}

function setHistoryFaction(value) {
  ui.historyFaction = value;
  if (ui.historyFilter === "action" && ui.historyFaction !== "all" && ui.historyFaction !== playerFaction) {
    ui.historyFilter = "all";
  }
  render();
}

function sheetTitleKey(sheet) {
  return {
    city: "city.details",
    domestic: "tab.domestic",
    military: "tab.military",
    personnel: "tab.personnel",
    diplomacy: "tab.diplomacy",
    chronicle: "hud.chronicle"
  }[sheet];
}

function renderSheets() {
  const drawer = $("drawer");
  const one = oneScreen() && ui.screen === "game";
  if (one && ui.sheet) {
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-labelledby", "sheet-title");
    $("sheet-title").textContent = t(sheetTitleKey(ui.sheet));
  } else {
    drawer.removeAttribute("role");
    drawer.removeAttribute("aria-modal");
    drawer.removeAttribute("aria-labelledby");
  }
  for (const tab of TABS) {
    $(`panel-${tab}`).hidden = one ? ui.sheet !== tab : tab !== ui.drawerTab;
  }
  $("city-details").hidden = one && !cityPanelLayout() && ui.sheet !== "city";
  document.querySelectorAll("#game-nav [data-sheet]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.sheet === ui.sheet);
  });
}

function openSheet(name, opener) {
  if (!oneScreen() || !SHEETS.includes(name)) return;
  if (cityPanelLayout() && name === "city") return;
  sheetOpener = opener || document.activeElement;
  ui.sheet = name;
  if (TABS.includes(name)) ui.drawerTab = name;
  render();
  $("sheet-close").focus();
}

function closeSheet() {
  if (!ui.sheet) return;
  ui.sheet = null;
  render();
  if (sheetOpener && typeof sheetOpener.focus === "function") sheetOpener.focus();
  sheetOpener = null;
}

