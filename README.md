# Romance of the Three Kingdoms - Browser Prototype

Single-player browser strategy/RPG inspired by classic mid-90s online Romance of the Three Kingdoms games.

**Live site:** https://jyuen-git.github.io/romance-of-three-kingdoms/

## Current scope
- Starts in month 7 of 201, with Liu Bei at Xinye
- 8 warlords (Cao Cao, Liu Bei, Sun Quan, Yuan Shao, Liu Biao, Liu Zhang, Zhang Lu, Ma Teng)
- 71 officers, including 5 free officers; some later officers appear in a set year. Each officer has Leadership, Force, Defense, Intelligence, Charm and Loyalty. Starting loyalty depends on the king's Charm. In Personnel, the player can give gifts to, promote and demote their own officers
- 20 cities with ownership, values and positions based on the situation around 201. Each city is Small, Medium or Large and can grow on End Turn when Agriculture + Commerce is high enough. Each city's troops are split into Spearmen, Cavalry and Archers, shown on an Army row in city details. Each road is open, river or mountain, and city details mark river and mountain roads
- The whole map has one weather each month: Clear, Rain, Snow or Strong wind, shown beside the date. Weather and road types affect battles
- March on the Military tab: move soldiers and officers along a road to one of your neighboring cities, or attack a neighboring rival or unclaimed city. Attacks show a forecast, then a round-by-round battle. The Chronicle records the result as a battle
- Ink-on-parchment interface with a Title/Setup screen and a game HUD
- Interactive relief map with pan and zoom, territory borders, roads and bannered city markers
- City details drawer with Domestic, Military, Personnel and Diplomacy tabs, officer cards, a collapsible Chronicle and a dated History view
- English and Traditional Chinese (`en`, `zh-Hant`)
- Two Develop actions: Develop Agriculture and Develop Commerce. Each costs 100 gold, once per city each month, and does not advance the turn. Pick an officer in that city, or No officer. Intelligence 80 or more adds 4, 50 to 79 adds 3, and below 50 or No officer adds 2. Values still stop at 100. Each officer can act once per month
- Recruit on the Military tab: pick an officer or No officer, a troop type (Spearmen, Cavalry or Archers), and an amount in steps of 100, up to 2% of the city's population rounded down to 100, or what gold covers. Recruits leave the population and join that troop type at once. Each 100 soldiers cost 18 gold with Leadership 80 or more, 20 with 50 to 79, and 22 below 50 or with No officer, plus 0 extra gold for Spearmen, 5 for Cavalry and 2 for Archers. Each city can recruit once per month. Recruit does not advance the turn
- Food: a new game starts with `gameState.food` 6,000. On End Turn, owned cities add 200 food per Agriculture and each soldier eats 1 food
- End Turn: if any owned city can still Develop or Recruit, a reminder lists those cities. Go back keeps the month; End Turn in the prompt continues. End Turn then advances one month, pays 5 gold per Commerce, takes 1 gold per 100 soldiers rounded down, grows player-city population by 0.5%, and updates food. If gold or food cannot cover the army, soldiers leave. In each city the largest troop type leaves first; ties go Spearmen, then Cavalry, then Archers. A warning by End Turn shows how many would leave
- History: Chronicle entries are dated and grouped by month, newest first. Filter by All, Your actions or Monthly reports. On desktop, History opens from the Chronicle bar; on phones, the Chronicle sheet is the history. The newest 1,000 entries are kept. Older undated entries appear under Earlier

Only Liu Bei is playable for now. Diplomacy is a placeholder. The game autosaves in this browser, and Continue restores that save.

## Goals
- Real map with basic graphics for cities, officers, and game menu
- English + Traditional Chinese support (extensible to more languages)
- Keep it simple (vanilla HTML/CSS/JS)

## How to run locally
Open `index.html` in a browser, or serve the folder with any static server.

## Files
- `index.html` — page structure for the Title/Setup screen and the HUD
- `styles.css` — design tokens and layout
- `game-*.js` — world data, game rules, saves, screens and input, one file each (listed in `AGENTS.md`)
- `data/officer-stats.json` — Leadership, Force, Defense, Intelligence, Charm and Loyalty for every officer
- `data/officer-stats-fallback.js` — generated copy of those stats for opening `index.html` as a file
- `data/city-sizes.json` — size thresholds and each city's starting size
- `data/city-sizes-fallback.js` — generated copy of those sizes for opening `index.html` as a file
- `data/loyalty.json` — Charm loyalty offset, gift cost and loyalty, and General / Senior general ranks
- `data/loyalty-fallback.js` — generated copy of those loyalty settings for opening `index.html` as a file
- `data/troop-types.json` — extra recruit gold per 100 soldiers and each city's starting Spearmen / Cavalry / Archers shares
- `data/troop-types-fallback.js` — generated copy of those troop types for opening `index.html` as a file
- `data/battle.json` — river and mountain road lists, seasonal rain / snow / wind odds, and march and battle numbers
- `data/battle-fallback.js` — generated copy of those battle settings for opening `index.html` as a file
- `map-data.js` — city positions, coastline, rivers and terrain
- `map-art.js` — generates the relief terrain and territory borders
- `map.js` — map drawing, city selection, pan and zoom
- `graphics.js` — SVG city glyphs and officer portraits
- `i18n.js` — language list and the `t(key, vars)` lookup
- `locales/en.json`, `locales/zh-Hant.json` — translations, including every city, officer and faction name
- `locales/fallback.js` — generated copy of the translations for opening `index.html` as a file
- `tools/locales.js` — checks the locale files and regenerates `locales/fallback.js`
- `tools/officer-stats.js` — regenerates `data/officer-stats-fallback.js` from `data/officer-stats.json`
- `tools/city-sizes.js` — regenerates `data/city-sizes-fallback.js` from `data/city-sizes.json`
- `tools/loyalty.js` — regenerates `data/loyalty-fallback.js` from `data/loyalty.json`
- `tools/troop-types.js` — regenerates `data/troop-types-fallback.js` from `data/troop-types.json`
- `tools/battle.js` — regenerates `data/battle-fallback.js` from `data/battle.json`
- `tools/version.js` — versions the CSS and JS URLs in `index.html` and writes `version.json`
- `version.json` — the current page version, used to reload a stale cached page

## Editing officer stats
Edit `data/officer-stats.json`. Each officer id lists `leadership`, `force`, `defense`, `intelligence`, `charm` and `loyalty` as whole numbers from 0 to 100.

On the live site, changing only that file is enough. Save the file and refresh. The game fetches `data/officer-stats.json` with no cache, so no tool needs to run. Continue takes Leadership, Force, Defense and Intelligence from the file. Charm keeps any change made during the saved game, added to the file value and kept between 0 and 100. Loyalty is recomputed from the file, the king's Charm and `data/loyalty.json`, then the saved change since that starting loyalty is added.

If a value is missing or not a whole number from 0 to 100, the game uses the fallback copy and names the officer and stat in the browser console.

`data/officer-stats-fallback.js` is only for opening `index.html` as a file and for that recovery. After you change the JSON in this repository, run:

```
node tools/officer-stats.js
```

so the fallback copy stays in sync.

If the whole file cannot be read, the title screen says so and the game uses the built-in stats.

## Editing city sizes
Edit `data/city-sizes.json`. `small`, `medium` and `large` hold `gold`, `food` and `walls`. Medium and large also hold `needs`, a whole number from 1 to 200, and large `needs` must be above medium. `gold` and `food` are whole numbers 0 or more. `walls` is a number from 1 to 3. `cities` lists each city id as `small`, `medium` or `large`.

On the live site, changing only that file is enough. Save the file and refresh. The game fetches `data/city-sizes.json` with no cache, so no tool needs to run. A changed starting size affects New Game only. Changed `needs` apply to Continue and New Game. Gold, food and walls are stored for a later feature and are not used or shown yet.

If a value is missing or not allowed, the game uses the fallback copy and names the item in the browser console. If the whole file cannot be read, the title screen says so and the game uses the built-in city sizes.

`data/city-sizes-fallback.js` is only for opening `index.html` as a file and for that recovery. After you change the JSON in this repository, run:

```
node tools/city-sizes.js
```

so the fallback copy stays in sync.

## Editing loyalty and ranks
Edit `data/loyalty.json`. `charm.neutral` is a whole number from 0 to 100. `charm.pointsPerLoyalty` is a whole number 1 or more. `gift.gold` is a whole number 0 or more. `gift.loyalty` is a whole number from 0 to 100. Each of `ranks.general` and `ranks.senior` holds `gold` (whole number 0 or more), `loyalty` and `demotion` (whole numbers from 0 to 100), `places` (whole number 0 or more) and `perCities` (whole number 1 or more).

On the live site, changing only that file is enough. Save the file and refresh. The game fetches `data/loyalty.json` with no cache, so no tool needs to run. Continue recomputes starting loyalty from the current files, then adds the saved loyalty change.

If a value is missing or not allowed, the game uses the fallback copy and names the item in the browser console. If the whole file cannot be read, the title screen says so and the game uses the built-in loyalty settings.

`data/loyalty-fallback.js` is only for opening `index.html` as a file and for that recovery. After you change the JSON in this repository, run:

```
node tools/loyalty.js
```

so the fallback copy stays in sync.

## Editing troop types
Edit `data/troop-types.json`. `spearmen`, `cavalry` and `archers` each hold `extraGold`, a whole number 0 or more, added to the officer's recruit cost per 100 soldiers. `cities` lists each city id with `spearmen`, `cavalry` and `archers` shares as whole numbers 0 or more that add up to 100.

On the live site, changing only that file is enough. Save the file and refresh. The game fetches `data/troop-types.json` with no cache, so no tool needs to run. Changed starting shares affect New Game only. Changed `extraGold` applies to Continue and New Game. If a saved city's units are missing or do not add up to its troops, Continue splits that city's troops again by the current shares.

If a value is missing or not allowed, the game uses the fallback copy and names the item in the browser console. A bad city share replaces all three shares of that city. If the whole file cannot be read, the title screen says so and the game uses the built-in troop types.

`data/troop-types-fallback.js` is only for opening `index.html` as a file and for that recovery. After you change the JSON in this repository, run:

```
node tools/troop-types.js
```

so the fallback copy stays in sync.

## Editing roads, weather and battles
Edit `data/battle.json`. `roads.river` and `roads.mountain` list two-way road pairs as `[cityId, cityId]`. Pair order does not matter. Any other existing road is open. `weather` holds `winter` (months 12, 1, 2), `spring` (3–5), `summer` (6–8) and `autumn` (9–11). Each season lists `rain`, `snow` and `wind` as whole numbers from 0 to 100 that add up to at most 100. The rest is clear. A missing `rain`, `snow` or `wind` counts as 0.

March and battle numbers live in the same file: `march` (`step`, `minStay`, `maxOfficers`), `generals`, `troops`, `weatherEffects`, `roadDefense`, `rounds`, `forecast` and `rivals.foodPerSoldier`.

On the live site, changing only that file is enough. Save the file and refresh. The game fetches `data/battle.json` with no cache, so no tool needs to run. Road changes apply at once for New Game and Continue. Weather odds apply on the next weather roll: immediately on New Game, and from the next End Turn on Continue. The current saved month keeps its saved weather. Changed march and battle numbers apply to the next forecast or battle.

If a listed road does not exist or is listed more than once, the game uses the fallback copy for all roads and names the road in the browser console. If a season's odds are missing or not allowed, the game uses the fallback copy for that season and names the season in the browser console. If a march or battle number is missing or not allowed, the game uses the fallback copy for that number and names it in the browser console. If the whole file cannot be read, the title screen says so and the game uses the built-in battle settings.

`data/battle-fallback.js` is only for opening `index.html` as a file and for that recovery. After you change the JSON in this repository, run:

```
node tools/battle.js
```

so the fallback copy stays in sync.

## Editing translations
Edit `locales/en.json` and `locales/zh-Hant.json` together, keeping the same keys in both, then run:

```
node tools/locales.js
```

To add a language, copy `locales/en.json` to `locales/<code>.json`, translate it, add the language to `LOCALES` in `i18n.js`, and run the same command. The game itself has no build step.

## Contributing
Make changes on a branch and open a pull request to `main`. Merging to `main` updates the live GitHub Pages site.

Before committing changes to `index.html`, CSS or JS, run `node tools/version.js` and commit the updated `index.html` and `version.json`.

## For Grok Build
See `AGENTS.md` for full project context, bot team roles, and workflow.

## Bot Team (in Grok chat)
- ROTK Designer
- ROTK Developer
- ROTK Localization
- ROTK Game Tester
