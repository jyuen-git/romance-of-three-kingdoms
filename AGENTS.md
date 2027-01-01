# Romance of the Three Kingdoms — Project Context for Grok Build

This file gives Grok Build (and any coding agent) the full context for this project.

## Project Overview
Single-player browser strategy/RPG inspired by classic mid-90s online Romance of the Three Kingdoms games.

**Live site:** https://jyuen-git.github.io/romance-of-three-kingdoms/
**Repo:** https://github.com/jyuen-git/romance-of-three-kingdoms

## Current State
- Prototype starting in month 7 of 201 with 8 warlords, 71 officers (including 5 free officers) and 20 cities. Each city stores `size` (`small`, `medium` or `large`) from `data/city-sizes.json`. On End Turn an owned city grows one size when Agriculture + Commerce meets the next size's `needs`. Each city also stores `units: { spearmen, cavalry, archers }` from `data/troop-types.json`; `city.troops` stays the total. City Details show an Army row under Troops. Each of the 29 roads is `open`, `river` or `mountain` from `data/battle.json`; City Details mark river and mountain roads. The map has one monthly weather (`clear`, `rain`, `snow` or `wind`) shown beside the date. The Military tab has Recruit and March. March moves soldiers and officers along a road, or attacks a neighboring rival or unclaimed city with a forecast and a round-by-round battle. Rival warlords keep gold and food in `gameState.rivals`
- Ink-on-parchment UI: Title/Setup screen, top bar, relief map with pan and zoom, right drawer with tabs, collapsible Chronicle, and a dated History view
- English and Traditional Chinese (`en`, `zh-Hant`); the Chinese title is 三國演義
- Turns are months (12 per year). If any owned city can still Develop or Recruit, End Turn first shows a reminder listing those cities; Go back leaves the month unchanged, and End Turn in the prompt ends the turn. Only End Turn advances the month: +5 gold per Commerce, −1 gold per 100 soldiers rounded down (gold floor 0), player-city population +0.5% rounded down, and food from Agriculture. A new game starts with `gameState.food` 6,000. Each owned city adds 200 food per Agriculture and each soldier eats 1 food (food floor 0). If gold cannot cover army pay, 100 soldiers leave for each gold short. If food cannot cover the army, 1 soldier leaves for each food short. If both are short, only the larger number leaves. Soldiers leave the player's city with the most troops first. In each city the largest troop type leaves first until it reaches 0, then the next largest; ties go spearmen, cavalry, archers. Before End Turn, a warning by the button shows how many soldiers would leave
- Two Develop actions: Develop Agriculture and Develop Commerce. Each costs 100 gold, once per city per month, and does not advance the turn. The player picks an officer in that city (or No officer). INT 80+ adds 4, INT 50–79 adds 3, INT below 50 or No officer adds 2. Agriculture and Commerce still cap at 100. Each officer can act once per month. The officer picker is a native `<select>` above the Develop buttons, with the highest-INT available officer pre-selected
- Recruit is on the Military tab. The player picks an officer (or No officer), highest Leadership first, a troop type (Spearmen, Cavalry or Archers; Spearmen at first), and an amount in steps of 100, up to 2% of the city's population rounded down to 100, or what gold covers if that is less. The maximum is selected by default. Recruits leave the population and join that troop type at once. Each 100 soldiers cost 18 gold with LDR 80+, 20 with LDR 50–79, and 22 below 50 or with No officer, plus `extraGold` from `data/troop-types.json` (0 / 5 / 2). Each city can recruit once per month, separately from Develop. An officer who has already acted this month cannot recruit. Recruit does not advance the turn
- The Personnel tab manages officer loyalty: Gift, Promote and Demote, each at most once per officer per month (promoting and demoting share one). The ruler's Charm raises or lowers each officer's starting loyalty. Loyalty stops at 99, or 100 for officers who start at 100. Gold costs, loyalty changes and the number of places per rank come from `data/loyalty.json`
- The game saves itself in the browser (`localStorage`, key `rotk.save`), and Continue on the title screen loads it. There is one save per browser
- The Chronicle is a dated history. Each new entry stores `year`, `month`, `faction` and `kind` (`action`, `report`, `battle`, `relation`, or `other`). `addLog(key, vars, { faction, kind })` defaults to the player's faction and `other`. End Turn reports belong to the month that is ending, and `log.endTurnFood` no longer repeats the date. The newest 1,000 entries are kept. On desktop, a History button opens a panel over the map; on phones, the Chronicle sheet is the history. Entries are newest first under month headings. Filters: All, Your actions, Monthly reports, plus Battles or Relations once such an entry exists, and a warlord filter once a second warlord has an entry. Older undated entries stay undated and appear last under Earlier, only when the filter is All. Existing `log.*` keys stay so older saves still render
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
- **ROTK Game Tester** — writes the tests for each new feature, checks its screens, and confirms the live site loads after a deploy
- **ROTK Reviewer** — reviews pull request changes after CI is green; confirms every numbered test case has a test and no test was weakened
- **ROTK History Researcher** — finds, verifies and recommends historical data for cities, officers, factions, map geography and events before design when needed

## Workflow
GitHub runs the tests in `tests/` on every pull request, so nobody replays old features by hand.

1. A requirement comes in with numbered test cases
2. Designer produces a spec, and Localization prepares strings, if needed
3. **Developer** builds it on a branch and runs `node tests/run.js`. Fix every failure before opening the pull request to `main`
4. **Tester, before merge:** add `tests/suites/<id>.js` with one test per numbered case, add the id to `tests/suites.txt`, and push both to the same branch. Run only that suite, then look at the new screens on desktop and phone in both languages. After a fix, rerun only what failed
5. **Reviewer** starts once the check "Play the game in a browser" is green. Review only the changes, and confirm that every numbered case has a test and that no test was weakened
6. Merge into `main` only when the check is green and the review passes
7. **Tester, after deploy:** confirm that the live site loads and `version.json` shows the new version

## Key Files
- `index.html` — Title/Setup screen, HUD markup and History panel
- `styles.css` — design tokens (`:root`) and layout
- `game-*.js` — the game code, loaded in this order by `index.html`, all sharing one global scope: `game-world.js` (warlords, cities, officers, settings and `gameState`), `game-rules.js` (lookups and calculations), `game-actions.js` (Develop and Recruit), `game-battle.js` (March and battles), `game-turns.js` (gifts, ranks, End Turn, new game and the log), `game-data-files.js` (loading and checking `data/*.json`), `game-saves.js`, `game-screen.js` (`render()`, title, top bar and city panel), `game-screen-military.js`, `game-screen-people.js` (officers and History) and `game-input.js` (clicks, dialogs and startup). Search only the file you need
- `data/officer-stats.json` — officer stats loaded at startup, with `data/officer-stats-fallback.js` for `file://` and bad values
- `data/city-sizes.json` — city size `needs`, reserved `gold`/`food`/`walls`, and starting sizes, with `data/city-sizes-fallback.js` for `file://` and bad values
- `data/troop-types.json` — recruit `extraGold` per 100 soldiers and each city's starting spearmen / cavalry / archers shares, with `data/troop-types-fallback.js` for `file://` and bad values
- `data/battle.json` — river and mountain road lists, seasonal weather odds, and march and battle numbers, with `data/battle-fallback.js` for `file://` and bad values
- `data/loyalty.json` — gift and rank costs, loyalty changes and places per rank, with `data/loyalty-fallback.js` for `file://` and bad values
- `map-data.js` — city positions keyed by city id, coastline, rivers, mountain ranges and plains
- `map-art.js` — generates the relief terrain and territory borders from `map-data.js`
- `map.js` — SVG map layers, selection, pan and zoom
- `graphics.js` — SVG city glyphs and officer portraits
- `i18n.js` — `LOCALES` list and `t(key, vars)` with English fallback
- `locales/en.json` and `locales/zh-Hant.json` — flat dictionaries with `domain.item` keys
- `locales/fallback.js` — generated copy of the dictionaries for `file://` loading
- `tools/locales.js` — checks key and placeholder parity, regenerates `locales/fallback.js` and then runs `tools/version.js`
- `tools/officer-stats.js` — regenerates `data/officer-stats-fallback.js` from `data/officer-stats.json`
- `tools/city-sizes.js` — regenerates `data/city-sizes-fallback.js` from `data/city-sizes.json`
- `tools/troop-types.js` — regenerates `data/troop-types-fallback.js` from `data/troop-types.json`
- `tools/battle.js` — regenerates `data/battle-fallback.js` from `data/battle.json`
- `tools/loyalty.js` — regenerates `data/loyalty-fallback.js` from `data/loyalty.json`
- `tools/version.js` — adds a content hash (`?v=...`) to every local CSS and JS URL in `index.html` and writes the page version to `index.html` and `version.json`
- `version.json` — the current page version, checked by an inline script in `index.html`
- `tests/` — browser tests, run by GitHub on every pull request; see `tests/README.md`
- `README.md` — basic overview

## Conventions
- Before opening a pull request, run `node tests/run.js` and fix any failure. When a feature changes an older result on purpose, correct that test in the same pull request and say so; never delete or skip a test to make it pass.
- Game actions such as `develop(cityId, kind, officerId)`, `recruit(cityId, amount, officerId, troopType)` and `march(fromCityId, toCityId, sentUnits, officerIds)` change state and return `{ ok, messageKey, vars }`. They never touch the DOM. `endTurn()` may also return `desertion: { messageKey, vars }` and `growth: [{ city, size, faction }]`.
- `loadDataFile(path, fallback, noticeKey)` fetches a `data/*.json` file with no cache. If the whole file cannot be read over HTTP, it warns, records a title notice, and returns the fallback.
- `render()` draws the UI from `gameState`, `cities`, `officers` and `ui`.
- Every user-visible string lives in the locale files. Use named placeholders such as `{city}`.
- After changing a locale file, run `node tools/locales.js` and commit the updated `locales/fallback.js`, `index.html` and `version.json`.
- After changing any CSS or JS file or `index.html`, run `node tools/version.js` and commit the updated `index.html` and `version.json`. GitHub Pages caches files for 10 minutes, and these versions make browsers pick up new deploys. `node tools/version.js --check` fails if the versions are out of date.
- Over HTTP, the inline script in `index.html` compares its version with `version.json` and reloads a stale cached page at most once per version. It does nothing on `file://`.
- Keep Traditional Chinese text at 13 px or larger.
- Take colors and fonts from the tokens in `styles.css`. Map colors use the `--map-*` tokens.

## Data Structures (current)
- Faction: id, color, capital, ruler
- Officer: id, faction (null for a free officer), leadership, force, defense, intelligence, charm, loyalty, `rank` (`officer`, `general` or `senior`), location, and an optional `appears` year before which the officer is hidden
- City: id, owner, population, importance (1–3, historical), agriculture, commerce, gold, troops, `units` (`spearmen`, `cavalry`, `archers`), neighbors, `size` (`small`, `medium` or `large`), and an optional `periodName` flag that shows the `period.<id>` name in the city details
- Names are stored only in the locale files as `faction.<id>`, `officer.<id>` and `city.<id>`. City ids stay stable when a display name changes; `beiping` is shown as Ji 薊
- Roads are the union of both directions of the neighbor lists. Each road is `open`, `river` or `mountain`
- UI state: `ui { lang, screen, selectedCityId, drawerTab, logOpen, camera { x, y, k }, pickedFaction, selectedOfficerId, selectedRecruitOfficerId, selectedRecruitType, recruitAmount, historyOpen, historyFilter, historyFaction, dataNotices }` (`null` auto-picks the suggested officer or the current recruit maximum, `""` is No officer). `selectedRecruitType` is `spearmen`, `cavalry` or `archers` and is not saved. `dataNotices` holds title-screen locale keys and is not saved
- Chronicle entry: `{ key, vars }` plus optional `year`, `month`, `faction` and `kind`. Saves keep `SAVE_VERSION` 1 and write those fields only when present
- Game state: `gameState { year, month, turn, gold, food, actedCities, recruitedCities, actedOfficers, seed, weather, rivals, marchedTroops, activeBattle, giftedOfficers, rankChangedOfficers }`
- Player starts as Liu Bei at Xinye in month 7 of 201

## Open Questions
- Whether to add a Politics officer stat

## Decisions
- Develop and turns are decided: only End Turn advances the turn.

## Next Suggested Steps
- Fill in the Diplomacy tab
- Rival attacks and captured officers are later features

When working in Grok Build, prefer small, testable changes and keep the live site working.
