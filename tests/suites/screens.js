// Opens every panel and dialog at six screen sizes in both languages. Checks that every button is in reach,
// that keyboard focus comes back after closing, and that Chinese text is 13 px or larger.
// A new panel or dialog must be opened here too: the last case fails until it is.
const { suite } = require("./lib");
const SIZES = [[1366, 768], [360, 640], [568, 320], [375, 667], [768, 1024], [1440, 900]];

// Controls in the box that a player can't reach, even by scrolling it.
const unreachable = (k, box) => k.ev((box) => {
  const root = document.querySelector(box);
  const shown = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
  const bad = [];
  for (const e of [...root.querySelectorAll("button, select, input")].filter(shown)) {
    // Scroll only the boxes a player can scroll. scrollIntoView would also move hidden overflow.
    for (let up = e.parentElement; up; up = up.parentElement) {
      if (!/auto|scroll/.test(getComputedStyle(up).overflowY)) continue;
      const a = e.getBoundingClientRect(), b = up.getBoundingClientRect();
      up.scrollTop += a.y + a.height / 2 - b.y - b.height / 2;
    }
    const r = e.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    const inside = r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1;
    if (!inside || !hit || !(e.contains(hit) || hit.closest("label")?.control === e)) bad.push(e.id || e.textContent.trim());
  }
  return bad;
}, box);

// Visible text smaller than 13 px on the screen.
const small = (k, box) => k.ev((box) => {
  const walk = document.createTreeWalker(document.querySelector(box), NodeFilter.SHOW_TEXT);
  const bad = new Set();
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement;
    if (!/[\u4e00-\u9fff]/.test(walk.currentNode.data) || !e.getClientRects().length || e.closest("svg, option")) continue;
    const size = parseFloat(getComputedStyle(e).fontSize);
    if (size < 13) bad.add(`${walk.currentNode.data.trim().slice(0, 12)} ${size}px`);
  }
  return [...bad];
}, box);

const focus = (k) => k.ev(() => document.activeElement.id || document.activeElement.dataset.sheet || document.activeElement.tagName);

const look = async (k, name, box, zh) => {
  (k.opened ||= []).push(box);
  k.eq(`${name}: out of reach`, await unreachable(k, box), []);
  if (zh) k.eq(`${name}: small text`, await small(k, box), []);
  await k.fits();
};

const tour = async (k, zh) => {
  await k.open();
  if (zh) await k.zh();
  await look(k, "title", "#title-screen", zh);
  await k.hit("#new-game");
  const sheets = await k.p.locator('#game-nav [data-sheet="military"]').isVisible();
  const visit = async (tab, name, more) => {
    await k.tab(tab);
    const box = "#panel-" + tab;
    await look(k, name || tab, box, zh);
    if (more) await more(box);
    if (!sheets) return;
    await k.hit("#sheet-close");
    k.eq(`${tab}: focus after closing`, await focus(k), tab);
  };
  await visit("domestic");
  await visit("military", "recruit", async (box) => {
    await k.hit('[data-military-mode="march"]');
    await look(k, "march", box, zh);
  });
  await visit("personnel");
  await visit("diplomacy");
  await k.details("xinye");
  await look(k, "city details", "#city-details", zh);
  await k.shut();
  if (sheets) {
    await k.hit('#game-nav [data-sheet="chronicle"]');
    await look(k, "chronicle", "#drawer", zh);
    await k.hit("#sheet-close");
    k.eq("chronicle: focus after closing", await focus(k), "chronicle");
  } else {
    await k.hit("#history-open");
    await look(k, "history", "#history-panel", zh);
    await k.p.keyboard.press("Escape");
    k.eq("history: focus after closing", await focus(k), "history-open");
  }

  const dialog = async (id, open, close, back) => {
    await open();
    k.ok(`${id} is open`, await k.p.locator("#" + id).isVisible());
    await look(k, id, "#" + id, zh);
    await k.hit(close);
    if (back) k.ok(`${id}: focus after closing`, back.test(await focus(k)), await focus(k));
  };
  await dialog("menu-dialog", () => k.hit("#menu-open-nav:visible,#menu-open:visible"), "#menu-resume", /^menu-open/);
  await dialog("unused-actions-dialog", () => k.press(), "#unused-actions-back", /^end-turn/);
  await k.shut();
  await k.ev(() => { getPlayerOfficers().find((o) => !isKing(o)).rank = "general"; render(); });
  await k.tab("personnel");
  await dialog("demote-dialog", () => k.p.locator('[data-officer-action="demote"]:not([disabled])').first().click(), "#demote-cancel");
  k.eq("demote: focus after closing", await k.ev(() => document.activeElement.dataset.officerAction), "demote");

  // A battle, before and after the result.
  await k.tab("military");
  await k.hit('[data-military-mode="march"]');
  await k.p.locator("#march-target").selectOption("nanyang");
  await dialog("battle-dialog", () => k.hit("#march-btn"), "#battle-finish-btn");
  await look(k, "battle result", "#battle-dialog", zh);
  await k.hit("#battle-close-btn");
  k.ok("battle window closes", !(await k.p.locator("#battle-dialog").isVisible()));

  await k.shut();
  await k.title();
  await dialog("new-game-dialog", () => k.hit("#new-game"), "#new-game-cancel", /^new-game$/);
  k.eq("panels and dialogs not opened here", await k.ev((seen) => [...document.querySelectorAll("dialog, [id^=panel-]")].map((e) => "#" + e.id).filter((id) => !seen.includes(id)), k.opened), []);
};

suite((run) => SIZES.flatMap(([width, height]) => ["en", "zh-Hant"].map((lang) =>
  run(`SCREENS ${width}x${height} ${lang}`, { viewport: { width, height }, ...(width < 1000 && { hasTouch: true, isMobile: true }) }, async (k) => {
    await tour(k, lang !== "en");
  }))));
