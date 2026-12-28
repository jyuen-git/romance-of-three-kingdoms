# Romance of the Three Kingdoms — Project Context for Grok Build

This file gives Grok Build (and any coding agent) the full context for this project.

## Project Overview
Single-player browser strategy/RPG inspired by classic mid-90s online Romance of the Three Kingdoms games.

**Live site:** https://jyuen-git.github.io/romance-of-three-kingdoms/
**Repo:** https://github.com/jyuen-git/romance-of-three-kingdoms

## Current State
- Basic prototype with 5 warlords, 50 officers, 20 major cities
- Simple status panel + "Develop City" action
- Pure HTML + CSS + JavaScript (no framework)
- Deployed via GitHub Pages from the `main` branch

## Current Requirements / Goals
1. **Real map** with basic graphics for cities, officers, and the game menu
2. **Bilingual support**: English + Traditional Chinese
3. **Extensible i18n**: Structure so additional languages can be added easily later
4. Keep it simple and beginner-friendly (vanilla HTML/CSS/JS preferred)

## Bot Team (Grok Bots)
These specialized agents exist in the Grok chat system and coordinate work:
- **ROTK Designer** — map layout, visual style for cities/officers, game menu
- **ROTK Developer** — implements features, map, graphics, i18n system; pushes to GitHub
- **ROTK Localization** — owns English + Traditional Chinese strings (`en.json` / `zh-Hant.json`)
- **ROTK Game Tester** — verifies the live site after updates

## Workflow
1. Requirement comes in
2. Designer produces spec
3. Localization prepares strings if needed
4. Developer implements and pushes to `main`
5. Game Tester verifies the live GitHub Pages site

## Key Files
- `index.html` — main page
- `game.js` — game data and logic
- `README.md` — basic overview
- `locales/en.json` and `locales/zh-Hant.json` — translation files (placeholders)

## Data Structures (current)
- Officer: id, name, faction, leadership, force, intelligence, loyalty, location
- City: id, name, owner, population, agriculture, commerce, gold, troops, neighbors
- Player starts as Liu Bei

## Next Suggested Steps
- Design and implement a basic visual map
- Add language switcher and load strings from JSON
- Expand core loop (movement, simple battles)

When working in Grok Build, prefer small, testable changes and keep the live site working.
