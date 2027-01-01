// Unit tests: run the game's rules in Node, without a browser. node tests/run.js unit
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = process.env.REPO || path.join(__dirname, "..", "..");

// A fresh game with the data files as they are. Loads what index.html loads, in its order, except the screens.
async function load() {
  const window = { console, requestOpeningView() {}, localStorage: { setItem() {} }, location: { protocol: "http:" } };
  window.window = window;
  window.fetch = async (file) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(ROOT, file.split("?")[0]), "utf8")) });
  const context = vm.createContext(window);
  const files = [...fs.readFileSync(path.join(ROOT, "index.html"), "utf8").matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
  for (const file of files.filter((f) => /^data\/|^game-(?!screen|input)/.test(f))) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), context, { filename: file });
  }
  // The same steps as the startup code in game-input.js.
  await vm.runInContext(`(async () => {
    await loadOfficerStats(); await loadLoyalty(); applyStartingLoyaltyAndRanks();
    await loadCitySizes(); await loadTroopTypes(); applyStartingCityData(); await loadBattleData();
    newGame();
  })()`, context);
  // Runs code inside the game and returns a plain copy of its result.
  return (code) => JSON.parse(vm.runInContext(`JSON.stringify((() => { ${code} })() ?? null)`, context));
}

const tests = [];
const test = (id, body) => tests.push([id, body]);

test("UNIT-1 a saved game comes back exactly", (game) => {
  const now = "return { gameState, cities, officers, chronicle, playerFaction };";
  const failed = game(`
    getCity("xiangyang").owner = "liu";
    gameState.gold = 5000;
    const own = officers.filter((o) => o.faction === "liu" && o.location === "xinye" && !isKing(o) && !o.appears).map((o) => o.id);
    officers.find((o) => o.id === own[0]).loyalty = 80;
    const done = {
      develop: develop("xinye", "agriculture", own[0]), recruit: recruit("xinye", 100, own[1], "cavalry"),
      gift: gift(own[0]), promote: promote(own[1]),
      move: march("xinye", "xiangyang", { spearmen: 500, cavalry: 0, archers: 0 }, [own[2]]),
      attack: march("xinye", "nanyang", { spearmen: 2000, cavalry: 1000, archers: 1000 }, ["lb"])
    };
    addLog("log.welcome");
    return Object.entries(done).filter(([, r]) => !r.ok || (r.battle && !r.ongoing)).map(([name, r]) => name + " " + r.messageKey);`);
  assert.deepStrictEqual(failed, [], "these actions should work");
  const before = game(now);
  // Anything a game can remember has to be in use here, or a field missing from the save would go unnoticed.
  const empty = Object.entries(before.gameState).filter(([, v]) => v === null || (typeof v === "object" && !Object.keys(v).length)).map(([k]) => k);
  assert.deepStrictEqual(empty, [], "the test has to use every part of gameState");
  game("const saved = JSON.parse(JSON.stringify(buildSave())); if (!isValidSave(saved)) throw Error('the save is not valid'); newGame(); applySave(saved);");
  const after = game(now);
  for (const part of Object.keys(before)) {
    for (const key of Object.keys(before[part])) assert.deepStrictEqual(after[part][key], before[part][key], `${part}.${before[part][key]?.id || key} changed after loading`);
  }
});

(async () => {
  for (const [id, body] of tests) {
    try {
      await body(await load());
      console.log(`${id} | PASS | `);
    } catch (error) {
      console.log(`${id} | FAIL | ${error.message.replace(/\s+/g, " ").slice(0, 500)}`);
    }
  }
})();
