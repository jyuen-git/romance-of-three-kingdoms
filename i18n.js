// i18n — flat dictionaries in locales/<code>.json with dot-namespaced keys.
//
// To add a language: copy locales/en.json to locales/<code>.json, translate it,
// add an entry to LOCALES below, then run `node tools/locales.js`.
// Set compactNumbers: "myriad" on that entry for languages that count in 10,000s.

const DEFAULT_LOCALE = "en";
const LOCALE_STORAGE_KEY = "rotk.locale";

const LOCALES = [
  { code: "en", short: "EN", name: "English" },
  { code: "zh-Hant", short: "繁中", name: "繁體中文", compactNumbers: "myriad" }
];

// locales/fallback.js is a copy of the JSON files, used when index.html is opened as a file.
const I18N = Object.assign({}, window.ROTK_LOCALE_FALLBACK || {});
let currentLocale = DEFAULT_LOCALE;

async function loadLocales() {
  if (location.protocol === "http:" || location.protocol === "https:") {
    await Promise.all(LOCALES.map(async ({ code }) => {
      try {
        const response = await fetch(`locales/${code}.json`, { cache: "no-cache" });
        if (response.ok) I18N[code] = await response.json();
      } catch (err) {
        // Keep the fallback copy.
      }
    }));
  }
  let saved = null;
  try { saved = localStorage.getItem(LOCALE_STORAGE_KEY); } catch (err) { /* storage blocked */ }
  setLocale(saved || DEFAULT_LOCALE);
}

function setLocale(code) {
  currentLocale = LOCALES.some(l => l.code === code) ? code : DEFAULT_LOCALE;
  document.documentElement.lang = currentLocale;
  document.title = t("app.documentTitle");
  try { localStorage.setItem(LOCALE_STORAGE_KEY, currentLocale); } catch (err) { /* storage blocked */ }
  return currentLocale;
}

function t(key, vars, locale = currentLocale) {
  const dict = I18N[locale] || {};
  const fallback = I18N[DEFAULT_LOCALE] || {};
  const template = dict[key] ?? fallback[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (slot, name) => (name in vars ? String(vars[name]) : slot));
}

// The language shown beside the current one in bilingual nameplates.
function otherLocale() {
  const other = LOCALES.find(l => l.code !== currentLocale);
  return other ? other.code : currentLocale;
}

function formatNumber(n) {
  return Number(n).toLocaleString(currentLocale);
}

// Short form for badges: 14.0k in English, 1 萬 4 千 in Traditional Chinese.
function formatCompactNumber(n) {
  const locale = LOCALES.find(l => l.code === currentLocale);
  if (locale.compactNumbers !== "myriad") {
    return t("map.troopBadge", { count: (n / 1000).toFixed(1) });
  }

  const value = Math.max(0, Math.round(n));
  if (value < 1000) return formatNumber(value);

  // Below 10,000 keep hundreds: 4 千 5 百.
  const hundredsTotal = Math.round(value / 100);
  if (hundredsTotal < 100) {
    const count = Math.floor(hundredsTotal / 10);
    const hundreds = hundredsTotal % 10;
    return hundreds ? t("number.thousandsHundreds", { count, hundreds }) : t("map.troopBadge", { count });
  }

  // Below 100,000,000 keep thousands: 6 萬 5 千.
  const thousandsTotal = Math.round(value / 1000);
  if (thousandsTotal < 100000) {
    const myriads = Math.floor(thousandsTotal / 10);
    const thousands = thousandsTotal % 10;
    return thousands ? t("number.myriadsThousands", { myriads, thousands }) : t("number.myriads", { myriads });
  }

  // From 100,000,000 keep 10,000s: 1 億 2000 萬.
  const myriadsTotal = Math.round(value / 10000);
  const hundredMillions = Math.floor(myriadsTotal / 10000);
  const myriads = myriadsTotal % 10000;
  return myriads ? t("number.hundredMillionsMyriads", { hundredMillions, myriads }) : t("number.hundredMillions", { hundredMillions });
}
