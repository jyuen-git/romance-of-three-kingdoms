# Romance of the Three Kingdoms - Browser Prototype

Single-player browser strategy/RPG inspired by classic mid-90s Romance of the Three Kingdoms games.

## Current scope
- 5 warlords (Cao Cao, Liu Bei, Sun Quan, Yuan Shao, Liu Biao)
- 10 officers per faction (50 total)
- 20 major cities on a Three Kingdoms era map of China
- City development (agriculture and commerce) and turn progression
- English and Traditional Chinese UI, with live language switching

## How to run locally
Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`. Serving over HTTP lets the game load `locales/*.json` directly. Opening the file via `file://` still works because `locales/fallback.js` provides an inline copy of the same strings.

## Live demo
Enable GitHub Pages (Settings → Pages → Deploy from branch `main` / root) to get a free public URL. No build step is required.

## Map and UI
The main view is an SVG map with a simplified China coastline, the Yellow River, the Yangtze, terrain tints, and roads between neighboring cities. City markers are faction-colored fortress icons with name labels. Officer lists and detail cards use stylized SVG portraits. Visual colors, type, and spacing live in `css/tokens.css` so a designer can restyle the game without rewriting layout rules. City and officer drawings live in `js/graphics.js` and can later be swapped for richer assets.

## Languages
UI strings are stored in JSON locale files:

- `locales/en.json`
- `locales/zh-TW.json`
- `locales/registry.json` — locale metadata and the `localStorage` key

The runtime looks up strings with `t(key, params)`, interpolates `{placeholders}`, and falls back to English. Switching language re-renders the HUD without resetting the campaign. The chosen language is saved in `localStorage`.

### Add a language
1. Copy `locales/en.json` to `locales/<code>.json` and translate the values.
2. Add an entry to `locales/registry.json` with `code`, `name`, `nativeName`, and `file`.
3. Update `locales/fallback.js` so `file://` opens include the new dictionary (keep it in sync with the JSON files).

### Customize graphics
Edit `css/tokens.css` for palette and type. Edit `js/graphics.js` for city icons and officer portraits, or replace those helpers with image-based assets that honor the same faction colors and sizes.
