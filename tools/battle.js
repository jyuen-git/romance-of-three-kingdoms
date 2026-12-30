// Rewrites data/battle-fallback.js from data/battle.json.
// The live site reads the JSON directly, so this tool is only needed when
// committing a fallback copy for file:// loading and bad-value recovery.
// Run from the repo root: node tools/battle.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const battlePath = path.join(root, "data", "battle.json");
const fallbackPath = path.join(root, "data", "battle-fallback.js");
const SEASONS = ["winter", "spring", "summer", "autumn"];
const WEATHER_ODDS_KEYS = ["rain", "snow", "wind"];
const CITY_NEIGHBORS = {
  luoyang: ["xuchang", "changan", "ye"],
  changan: ["luoyang", "tianshui"],
  xuchang: ["luoyang", "nanyang"],
  ye: ["beiping", "xuchang"],
  xiangyang: ["xinye", "jiangling"],
  chengdu: ["hanzhong", "jiangzhou"],
  jianye: ["hefei", "jiangling"],
  xiapi: ["xuchang", "jianye"],
  hanzhong: ["chengdu", "changan", "xiangyang"],
  jiangling: ["xiangyang", "jianye"],
  xinye: ["xiangyang", "nanyang"],
  beiping: ["ye"],
  tianshui: ["changan", "hanzhong"],
  hefei: ["jianye", "shouchun"],
  changsha: ["jiangling"],
  nanyang: ["xuchang", "xinye", "luoyang", "changan"],
  shouchun: ["hefei", "xuchang", "xiapi"],
  wuwei: ["tianshui"],
  jianning: ["chengdu", "jiangzhou"],
  jiangzhou: ["chengdu", "jiangling"]
};

function roadKey(a, b) {
  return [a, b].sort().join("|");
}

const VALID_ROAD_KEYS = new Set();
for (const [id, neighbors] of Object.entries(CITY_NEIGHBORS)) {
  for (const n of neighbors) VALID_ROAD_KEYS.add(roadKey(id, n));
}

const raw = JSON.parse(fs.readFileSync(battlePath, "utf8"));
if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
  console.error("data/battle.json must be an object.");
  process.exit(1);
}

const problems = [];
function isWhole(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

const roads = raw.roads;
if (!roads || typeof roads !== "object" || Array.isArray(roads)) {
  problems.push("roads must be an object");
} else {
  if (!Array.isArray(roads.river)) problems.push("roads.river must be an array");
  if (!Array.isArray(roads.mountain)) problems.push("roads.mountain must be an array");
  if (Array.isArray(roads.river) && Array.isArray(roads.mountain)) {
    const seen = new Set();
    for (const [kind, list] of [["river", roads.river], ["mountain", roads.mountain]]) {
      for (const entry of list) {
        if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== "string" || typeof entry[1] !== "string") {
          problems.push(`roads.${kind} entries must be [cityId, cityId] pairs`);
          continue;
        }
        const key = roadKey(entry[0], entry[1]);
        if (!VALID_ROAD_KEYS.has(key)) {
          problems.push(`roads lists unknown road ${entry[0]}-${entry[1]}`);
        } else if (seen.has(key)) {
          problems.push(`roads lists duplicate road ${entry[0]}-${entry[1]}`);
        } else {
          seen.add(key);
        }
      }
    }
  }
}

const weather = raw.weather;
if (!weather || typeof weather !== "object" || Array.isArray(weather)) {
  problems.push("weather must be an object");
} else {
  for (const season of SEASONS) {
    const entry = weather[season];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      problems.push(`weather missing ${season}`);
      continue;
    }
    let sum = 0;
    let ok = true;
    for (const key of WEATHER_ODDS_KEYS) {
      const value = entry[key] === undefined ? 0 : entry[key];
      if (!isWhole(value, 0, 100)) {
        problems.push(`weather ${season} ${key} must be a whole number from 0 to 100`);
        ok = false;
      } else {
        sum += value;
      }
    }
    if (ok && sum > 100) {
      problems.push(`weather ${season} odds add up to ${sum} (max 100)`);
    }
  }
}

function isPlain(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function requireSection(name) {
  if (!isPlain(raw[name])) {
    problems.push(`${name} must be an object`);
    return null;
  }
  return raw[name];
}

const march = requireSection("march");
if (march) {
  if (!isWhole(march.step, 1, Number.MAX_SAFE_INTEGER)) problems.push("march.step must be a whole number 1 or more");
  if (!isWhole(march.minStay, 0, Number.MAX_SAFE_INTEGER)) problems.push("march.minStay must be a whole number 0 or more");
  if (!isWhole(march.maxOfficers, 1, Number.MAX_SAFE_INTEGER)) problems.push("march.maxOfficers must be a whole number 1 or more");
}

const generals = requireSection("generals");
if (generals) {
  const weights = ["leadershipWeight", "combatWeight", "intelligenceWeight", "charmWeight"];
  let sum = 0;
  for (const key of weights) {
    if (!isFiniteNumber(generals[key]) || generals[key] < 0) problems.push(`generals.${key} must be a number 0 or more`);
    else sum += generals[key];
  }
  if (sum <= 0) problems.push("generals weights must add up to more than 0");
  if (!isFiniteNumber(generals.divisor) || generals.divisor <= 0) problems.push("generals.divisor must be a number above 0");
  if (!isFiniteNumber(generals.noOfficerScore) || generals.noOfficerScore <= 0) problems.push("generals.noOfficerScore must be a number above 0");
}

const troops = requireSection("troops");
if (troops) {
  for (const key of ["counterBonus", "cavalryAttackOpen", "cavalryAttackMountain", "cavalryDefend", "archersDefend"]) {
    if (!isFiniteNumber(troops[key]) || troops[key] <= 0) problems.push(`troops.${key} must be a number above 0`);
  }
}

const weatherEffects = requireSection("weatherEffects");
if (weatherEffects) {
  for (const key of ["rainArchers", "rainCavalry", "snowAttacker", "windIntBonus"]) {
    if (!isFiniteNumber(weatherEffects[key]) || weatherEffects[key] <= 0) problems.push(`weatherEffects.${key} must be a number above 0`);
  }
}

const roadDefense = requireSection("roadDefense");
if (roadDefense) {
  for (const key of ["open", "river", "mountain"]) {
    if (!isFiniteNumber(roadDefense[key]) || roadDefense[key] <= 0) problems.push(`roadDefense.${key} must be a number above 0`);
  }
}

const rounds = requireSection("rounds");
if (rounds) {
  if (!isFiniteNumber(rounds.lossRate) || rounds.lossRate <= 0) problems.push("rounds.lossRate must be a number above 0");
  if (!isWhole(rounds.luckMin, 0, Number.MAX_SAFE_INTEGER)) problems.push("rounds.luckMin must be a whole number 0 or more");
  if (!isWhole(rounds.luckRange, 1, Number.MAX_SAFE_INTEGER)) problems.push("rounds.luckRange must be a whole number 1 or more");
  if (!isFiniteNumber(rounds.retreatRatio) || rounds.retreatRatio < 0 || rounds.retreatRatio >= 1) {
    problems.push("rounds.retreatRatio must be a number from 0 up to but not including 1");
  }
}

const forecast = requireSection("forecast");
if (forecast) {
  if (!isWhole(forecast.runs, 1, Number.MAX_SAFE_INTEGER)) problems.push("forecast.runs must be a whole number 1 or more");
  if (!isWhole(forecast.seed, 1, 2147483646)) problems.push("forecast.seed must be a whole number from 1 to 2147483646");
}

const rivals = requireSection("rivals");
if (rivals) {
  if (!isFiniteNumber(rivals.foodPerSoldier) || rivals.foodPerSoldier < 0) {
    problems.push("rivals.foodPerSoldier must be a number 0 or more");
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const out = "// Generated by tools/battle.js from data/battle.json. Do not edit by hand.\n" +
  `window.ROTK_BATTLE_FALLBACK = ${JSON.stringify(raw, null, 2)};\n`;
fs.writeFileSync(fallbackPath, out);
console.log(`Synced battle fallback (${VALID_ROAD_KEYS.size} roads).`);

require("child_process").execFileSync(process.execPath, [path.join(__dirname, "version.js")], { stdio: "inherit" });
