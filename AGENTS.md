# Romance of the Three Kingdoms — Project Context for Grok Build

This file gives Grok Build (and any coding agent) the full context for this project.

## Project Overview
Single-player browser strategy/RPG inspired by classic mid-90s online Romance of the Three Kingdoms games.

**Live site:** https://jyuen-git.github.io/romance-of-three-kingdoms/
**Repo:** https://github.com/jyuen-git/romance-of-three-kingdoms

## Current State
- Prototype starting in month 7 of 201 with 8 warlords, 71 officers (including 5 free officers) and 20 cities
- Ink-on-parchment UI: Title/Setup screen, top bar, relief map with pan and zoom, right drawer with tabs, collapsible Chronicle
- English and Traditional Chinese (`en`, `zh-Hant`); the Chinese title is 三國演義
- Turns are months (12 per year). Only End Turn advances the month: +5 gold per Commerce, −10 gold per 1,000 soldiers (gold floor 0), player-city population +0.5% rounded down, and food from Agriculture. A new game starts with `gameState.food` 6,000. Each owned city adds 200 food per Agriculture and each soldier eats 1 food (food floor 0)
- Two Develop actions: Develop Agriculture and Develop Commerce. Each costs 100 gold, once per city per month, and does not advance the turn. The player picks an officer in that city (or No officer). INT 80+ adds 4, INT 50–79 adds 3, INT below 50 or No officer adds 2. Agriculture and Commerce still cap at 100. Each officer can act once per month. The officer picker is a native `<select>` above the Develop buttons, with the highest-INT available officer pre-selected
- Pure HTML + CSS + JavaScript (no framework, no build step)
- Deployed via GitHub Pages from the `main` branch

## Current Requirements / Goals
1. **Real map** with basic graphics for cities, officers, and the game menu
2. **Bilingual support**: English + Traditional Chinese
3. **Extensible i18n**: Structure so additional languages can be added easily later
4. Keep it simple and beginner-friendly (vanilla HTML/CSS/JS preferred)

## Bot Team (Grok Bots)
These specialized agents exist in the Grok chat system and coordinate work:
- **ROTK Designer** — map layout, visual style for cities/officers, game menu
- **ROTK Developer** — implements features, map, graphics, i18n system; opens pull requests to `main`
- **ROTK Localization** — owns English + Traditional Chinese strings (`en.json` / `zh-Hant.json`)
- **ROTK Game Tester** — verifies the live site after updates

## Workflow
1. Requirement comes in
2. Designer produces spec
3. Localization prepares strings if needed
4. Developer implements on a branch and opens a pull request to `main`
5. The pull request is reviewed and merged into `main`
6. Game Tester verifies the live GitHub Pages site

## Key Files
- `index.html` — Title/Setup screen and HUD markup
- `styles.css` — design tokens (`:root`) and layout
- `game.js` — world data, game actions and `render()`
- `map-data.js` — city positions keyed by city id, coastline, rivers, mountain ranges and plains
- `map-art.js` — generates the relief terrain and territory borders from `map-data.js`
- `map.js` — SVG map layers, selection, pan and zoom
- `graphics.js` — SVG city glyphs and officer portraits
- `i18n.js` — `LOCALES` list and `t(key, vars)` with English fallback
- `locales/en.json` and `locales/zh-Hant.json` — flat dictionaries with `domain.item` keys
- `locales/fallback.js` — generated copy of the dictionaries for `file://` loading
- `tools/locales.js` — checks key and placeholder parity, regenerates `locales/fallback.js` and then runs `tools/version.js`
- `tools/version.js` — adds a content hash (`?v=...`) to every local CSS and JS URL in `index.html` and writes the page version to `index.html` and `version.json`
- `version.json` — the current page version, checked by an inline script in `index.html`
- `README.md` — basic overview

## Conventions
- Game actions such as `develop(cityId, kind, officerId)` change state and return `{ ok, messageKey, vars }`. They never touch the DOM.
- `render()` draws the UI from `gameState`, `cities`, `officers` and `ui`.
- Every user-visible string lives in the locale files. Use named placeholders such as `{city}`.
- After changing a locale file, run `node tools/locales.js` and commit the updated `locales/fallback.js`, `index.html` and `version.json`.
- After changing any CSS or JS file or `index.html`, run `node tools/version.js` and commit the updated `index.html` and `version.json`. GitHub Pages caches files for 10 minutes, and these versions make browsers pick up new deploys. `node tools/version.js --check` fails if the versions are out of date.
- Over HTTP, the inline script in `index.html` compares its version with `version.json` and reloads a stale cached page at most once per version. It does nothing on `file://`.
- Keep Traditional Chinese text at 13 px or larger.
- Take colors and fonts from the tokens in `styles.css`. Map colors use the `--map-*` tokens.

## Data Structures (current)
- Faction: id, color, capital, ruler
- Officer: id, faction (null for a free officer), leadership, force, intelligence, loyalty, location, and an optional `appears` year before which the officer is hidden
- City: id, owner, population, importance (1–3, historical), agriculture, commerce, gold, troops, neighbors, and an optional `periodName` flag that shows the `period.<id>` name in the city details
- Names are stored only in the locale files as `faction.<id>`, `officer.<id>` and `city.<id>`. City ids stay stable when a display name changes; `beiping` is shown as Ji 薊
- Roads are the union of both directions of the neighbor lists
- UI state: `ui { lang, screen, selectedCityId, drawerTab, logOpen, camera { x, y, k }, pickedFaction, selectedOfficerId }` (`null` auto-picks the suggested officer, `""` is No officer)
- Game state: `gameState { year, month, turn, gold, food, actedCities, actedOfficers }`
- Player starts as Liu Bei at Xinye in month 7 of 201

## Open Questions
- Whether to add Politics and Charm officer stats

## Decisions
- Develop and turns are decided: only End Turn advances the turn.

## Next Suggested Steps
- Expand core loop (movement, simple battles)
- Fill in the Military and Diplomacy tabs

When working in Grok Build, prefer small, testable changes and keep the live site working.
