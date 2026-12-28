// i18n — flat dictionaries in locales/<code>.json with dot-namespaced keys.
//
// To add a language: copy locales/en.json to locales/<code>.json, translate it,
// add an entry to LOCALES below, then run `node tools/locales.js`.

const DEFAULT_LOCALE = "en";
const LOCALE_STORAGE_KEY = "rotk.locale";

const LOCALES = [
  { code: "en", short: "EN", name: "English" },
  { code: "zh-Hant", short: "繁中", name: "繁體中文" }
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
