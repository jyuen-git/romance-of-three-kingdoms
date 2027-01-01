# Tests

These scripts play the game in a real browser (Chromium) and check it in English and Traditional Chinese, on desktop, tablet and phone sizes. GitHub runs them on every pull request.

First time: `cd tests && npm install && npx playwright install chromium`

| Command | What it does |
|---|---|
| `node tests/run.js` | Every suite, on this copy of the game. About 2 minutes. |
| `node tests/run.js f15 f6b` | Only these suites, with one line per case. |
| `node tests/run.js --live` | Every suite, on the live site. |

- Case ids such as `F15-T1` match the numbered test cases in the feature or bug request.
- **New feature:** add `suites/<id>.js` with its test cases, using the helpers in `suites/lib.js`, and add the id to `suites.txt`.
- **Three suites cover the whole game.** They pass as the game grows, or say what to do:
  - `code`: generated files are up to date, game logic stays off the screen, and colors and fonts come from the list in `styles.css`. It takes seconds and needs no browser, and names the tool to run.
  - `unit`: the rules in Node, without a browser. Add a case here for a calculation or for saving.
  - `screens`: every panel and dialog at three sizes, in both languages. Every button must be in reach, focus must come back after closing, and Chinese text must be 13 px or larger. Open a new panel or dialog here too.
- **A feature changes an older result on purpose:** correct the older script in the same pull request and say so in the description. Don't delete or skip a case to make it pass.
- A failed case runs once more on its own, because a slow page load can time out. Full output is in `tests/logs/`, screenshots in `tests/shots/`.
