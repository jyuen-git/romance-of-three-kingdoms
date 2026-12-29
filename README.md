# Romance of the Three Kingdoms - Browser Prototype

Single-player browser strategy/RPG inspired by classic mid-90s online Romance of the Three Kingdoms games.

**Live site:** https://jyuen-git.github.io/romance-of-three-kingdoms/

## Current scope
- Starts in month 7 of 201, with Liu Bei at Xinye
- 8 warlords (Cao Cao, Liu Bei, Sun Quan, Yuan Shao, Liu Biao, Liu Zhang, Zhang Lu, Ma Teng)
- 71 officers, including 5 free officers; some later officers appear in a set year
- 20 cities with ownership, values and positions based on the situation around 201
- Ink-on-parchment interface with a Title/Setup screen and a game HUD
- Interactive relief map with pan and zoom, territory borders, roads and bannered city markers
- City details drawer with Domestic, Military, Personnel and Diplomacy tabs, officer cards and a collapsible Chronicle
- English and Traditional Chinese (`en`, `zh-Hant`)
- Develop: costs 100 gold, adds 3 agriculture (up to 100), once per city each month; it does not advance the turn
- End Turn: advances one month, pays 5 gold per Commerce, takes 10 gold per 1,000 soldiers, and grows player-city population by 0.5%

Only Liu Bei is playable for now. Military and Diplomacy are placeholders. The game autosaves in this browser, and Continue restores that save.

## Goals
- Real map with basic graphics for cities, officers, and game menu
- English + Traditional Chinese support (extensible to more languages)
- Keep it simple (vanilla HTML/CSS/JS)

## How to run locally
Open `index.html` in a browser, or serve the folder with any static server.

## Files
- `index.html` — page structure for the Title/Setup screen and the HUD
- `styles.css` — design tokens and layout
- `game.js` — world data, game rules and rendering
- `map-data.js` — city positions, coastline, rivers and terrain
- `map-art.js` — generates the relief terrain and territory borders
- `map.js` — map drawing, city selection, pan and zoom
- `graphics.js` — SVG city glyphs and officer portraits
- `i18n.js` — language list and the `t(key, vars)` lookup
- `locales/en.json`, `locales/zh-Hant.json` — translations, including every city, officer and faction name
- `locales/fallback.js` — generated copy of the translations for opening `index.html` as a file
- `tools/locales.js` — checks the locale files and regenerates `locales/fallback.js`
- `tools/version.js` — versions the CSS and JS URLs in `index.html` and writes `version.json`
- `version.json` — the current page version, used to reload a stale cached page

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
