/**
 * Modular i18n for the ROTK prototype.
 *
 * Add a language:
 *   1. Copy locales/en.json to locales/<code>.json and translate values.
 *   2. Register the locale in locales/registry.json.
 *   3. Mirror the dictionary into locales/fallback.js for file:// opens.
 *
 * Lookup: t(key, params) walks dotted keys, interpolates {name} tokens,
 * and falls back to English, then to the key itself.
 */
(function (global) {
  const FALLBACK = global.ROTK_I18N_FALLBACK || { registry: null, dictionaries: {} };

  const state = {
    registry: FALLBACK.registry,
    locale: "en",
    dictionaries: Object.assign({}, FALLBACK.dictionaries),
    listeners: []
  };

  function canFetch() {
    return typeof fetch === "function" && global.location && global.location.protocol !== "file:";
  }

  async function fetchJson(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error("Failed to load " + path);
    }
    return response.json();
  }

  function lookup(dict, key) {
    if (!dict || !key) return undefined;
    return key.split(".").reduce(function (node, part) {
      if (node && Object.prototype.hasOwnProperty.call(node, part)) {
        return node[part];
      }
      return undefined;
    }, dict);
  }

  function interpolate(template, params) {
    if (typeof template !== "string") return template;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, function (_, name) {
      return params[name] == null ? "" : String(params[name]);
    });
  }

  function t(key, params) {
    const active = state.dictionaries[state.locale];
    const fallback = state.dictionaries[state.registry && state.registry.fallbackLocale || "en"];
    const value = lookup(active, key);
    const resolved = value == null ? lookup(fallback, key) : value;
    if (resolved == null) return key;
    return interpolate(resolved, params);
  }

  function localeMeta(code) {
    const list = (state.registry && state.registry.locales) || [];
    return list.find(function (item) { return item.code === code; }) || null;
  }

  function availableLocales() {
    return ((state.registry && state.registry.locales) || []).slice();
  }

  function persist(code) {
    try {
      const key = (state.registry && state.registry.storageKey) || "rotk.locale";
      global.localStorage.setItem(key, code);
    } catch (err) {
      /* private mode or file restrictions */
    }
  }

  function readPersisted() {
    try {
      const key = (state.registry && state.registry.storageKey) || "rotk.locale";
      return global.localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  async function loadRegistry() {
    if (canFetch()) {
      try {
        state.registry = await fetchJson("locales/registry.json");
        return state.registry;
      } catch (err) {
        /* fall through to inline registry */
      }
    }
    if (FALLBACK.registry) {
      state.registry = FALLBACK.registry;
    }
    if (!state.registry) {
      state.registry = {
        defaultLocale: "en",
        fallbackLocale: "en",
        storageKey: "rotk.locale",
        locales: [
          { code: "en", name: "English", nativeName: "English", file: "locales/en.json" },
          { code: "zh-TW", name: "Traditional Chinese", nativeName: "繁體中文", file: "locales/zh-TW.json" }
        ]
      };
    }
    return state.registry;
  }

  async function loadDictionary(code) {
    if (state.dictionaries[code] && canFetch()) {
      /* still refresh from JSON when served over HTTP */
    }
    const meta = localeMeta(code);
    const file = meta && meta.file ? meta.file : "locales/" + code + ".json";
    if (canFetch()) {
      try {
        state.dictionaries[code] = await fetchJson(file);
        return state.dictionaries[code];
      } catch (err) {
        /* use fallback dictionary */
      }
    }
    if (FALLBACK.dictionaries && FALLBACK.dictionaries[code]) {
      state.dictionaries[code] = FALLBACK.dictionaries[code];
      return state.dictionaries[code];
    }
    return state.dictionaries[code] || null;
  }

  function applyDocumentLanguage() {
    document.documentElement.lang = state.locale;
    document.title = t("app.documentTitle");
  }

  function notify() {
    applyDocumentLanguage();
    state.listeners.forEach(function (fn) { fn(state.locale); });
  }

  async function setLocale(code) {
    const known = availableLocales().some(function (item) { return item.code === code; });
    const next = known ? code : (state.registry.defaultLocale || "en");
    await loadDictionary(state.registry.fallbackLocale || "en");
    await loadDictionary(next);
    state.locale = next;
    persist(next);
    notify();
    return state.locale;
  }

  function onChange(fn) {
    state.listeners.push(fn);
  }

  async function init() {
    await loadRegistry();
    const fallback = state.registry.fallbackLocale || "en";
    await loadDictionary(fallback);
    const persisted = readPersisted();
    const initial = persisted || state.registry.defaultLocale || fallback;
    await setLocale(initial);
    return state.locale;
  }

  global.I18N = {
    init: init,
    t: t,
    setLocale: setLocale,
    getLocale: function () { return state.locale; },
    availableLocales: availableLocales,
    localeMeta: localeMeta,
    onChange: onChange
  };
})(window);
