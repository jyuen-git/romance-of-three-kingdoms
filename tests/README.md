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
- **A feature changes an older result on purpose:** correct the older script in the same pull request and say so in the description. Don't delete or skip a case to make it pass.
- A failed case runs once more on its own, because a slow page load can time out. Full output is in `tests/logs/`, screenshots in `tests/shots/`.
