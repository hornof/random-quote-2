# TDD — random-quote-2   (status: APPROVED 2026-12-02)

From the approved [PRD](PRD.md) (gate 1, PR #5). Prototype level: one page.

## Stack & architecture
- **Rung 1: static files on static hosting.** The page needs no server, no logins and no stored user data, so nothing above rung 1 is needed.
- **Code:** plain HTML, CSS and JavaScript modules in `site/`, with no framework and no build step:
  - `site/index.html`: the page, styled as the mockups show. The fonts are Newsreader and Inter from Google Fonts, with Georgia and system-ui as fallbacks.
  - `site/quotes.js`: the 20 quotes. It exports `QUOTES`, an array of `{ text, author, source }`, where `source` is the Wikiquote link. It's a JavaScript module rather than JSON, so the page loads it with an `import` and has no fetch that could fail.
  - `site/pick.js`: the random picks, as two pure functions that take the random number as an argument. `pickIndex(n, r)` returns `floor(r × n)`. `pickOther(n, current, r)` returns `floor(r × (n − 1))`, plus 1 when that is at or past `current`, so it never returns `current` and each of the other 19 is equally likely.
  - `site/main.js`: calls the pick functions with `Math.random()` and shows the result.
- **Sketch:** `browser → GitHub Pages (index.html, main.js, pick.js, quotes.js)`. Read path: the browser loads the page, which imports the quotes and shows one. There is no write path. The owner changes `quotes.js` in a PR.
- **Data:** all of it is the quotes file in the Git repo. GitHub is the backup, and nothing is lost on a redeploy.
- **Hosting:** GitHub Pages at https://hornof.github.io/random-quote-2/. A GitHub Actions workflow (`actions/upload-pages-artifact` and `actions/deploy-pages`) deploys `site/` on every push to main. The repo's Pages source is set to "GitHub Actions", an admin setting that the setup card makes with the owner's `gh` login. The cost is $0, and there are no secrets.
- **CI:** GitHub Actions, from apb's prototype CI template. It runs the unit tests on every PR and every push to main, and the browser tests too unless the change is to docs only (`LOG.md`, `README.md`, `CLAUDE.md`, `docs/`). The project has no build step, so the template's `npm run build` steps are dropped. Node 22 is pinned in `.nvmrc`, every dev dependency is pinned to an exact version, and `package.json` sets `"type": "module"`.
- **Previews:** GitHub Pages has no preview per PR, so the reviewer serves `site/` locally and posts screenshots at 375 px on the PR.
- **Numbers:** a few visitors a day, about 3 KB of quotes, and four small files. All far inside the free tier.

## Test plan
| PRD check | Test | Kind |
|---|---|---|
| R1, quote on load | The test replaces `Math.random` before the page loads and steps it through 20 evenly spaced values, (i + 0.5) / 20. Each entry in `QUOTES` is shown exactly once, with its own author, and the author's top edge is at or below the quote's bottom edge. A unit test checks `pickIndex` against the same values. | browser + unit |
| R2, "Another quote" | 1,000 presses with the real `Math.random`, run in one `page.evaluate` loop (`button.click()`, then read the quote text) so they fit the 30 s test time limit: no quote twice in a row, and all 20 appear. A unit test runs `pickOther` for every `current` against evenly spaced values: it never returns `current`, and each other index comes up equally often. | browser + unit |
| R3, the quotes file | The unit test imports `QUOTES`: exactly 20 entries, no two texts the same, no empty field, every `source` on `wikiquote.org`, every text 25 words or fewer. The card 1 review opens every link and checks the wording, the author, Misattributed or Disputed, and the author's death year. | unit + review |
| R4, readable at 375 × 667 px | The test shows each of the 20 quotes in turn by choosing its `Math.random` value, waits for `document.fonts.ready`, then checks: the page's scroll width is at most 375 px, the quote's font size is at least 18 px, and the quote fits on screen. Card 2 adds checks that the button is at least 44 px tall and its bottom edge is at most 667 px. | browser |
| R5, live on GitHub Pages | After each merge, once the merge commit's Pages deploy run has succeeded, the orchestrator fetches `https://hornof.github.io/random-quote-2/quotes.js?v=<commit sha>`, which skips GitHub Pages' cache of about 10 minutes, and checks that it matches `site/quotes.js` on main. | live check |

Browser tests run in one browser at one width: Chromium at 375 × 667 px, through Playwright. The logic gets plain unit tests with Node's built-in `node:test`. No mutation testing, property-based tests, Lighthouse speed check, size limit, accessibility or contrast checks, live smoke test or rollback trial unless the human asks for one.

Time limits: the only child process is the local server Playwright starts for the browser tests, `python3 -m http.server 4173 --directory site`. Playwright's `webServer.timeout` is 30 s, each test times out after 30 s, and the whole run is capped by `globalTimeout` at 5 minutes. Unit tests run with `node --test --test-timeout=30000`. Each CI job has `timeout-minutes`.

## Work pieces
The setup card (CI, the Pages deploy and the setup check) comes first; the cards skill adds it. The split follows the PRD input.
1. **The page with a random quote, live on GitHub Pages.** It adds `quotes.js` with the 20 checked quotes, `pickIndex`, `index.html` and `main.js`, plus the tests for R1, R3, R4 (quote part) and R5.
   - Needs: the setup card merged first.
   - Can be built at the same time as: none.
   - Early look: the type, spacing and colours are a matter of taste.
   - On the PR, the human looks at the reviewer's 375 px screenshot and skims the 20 quotes in `site/quotes.js`, a minute or two. After the merge, the live address.
2. **The "Another quote" button.** It adds `pickOther`, the button and its handler, plus the tests for R2 and R4 (button part).
   - Needs: the setup card and card 1 merged first.
   - Can be built at the same time as: none, because it changes the same page and files as card 1.
   - On the PR, the human looks at the reviewer's 375 px screenshots before and after a press. After the merge, on the live site, they press the button a few times.

## Risks
- **The first deploy fails,** because the Pages source isn't set to GitHub Actions or the workflow lacks the `pages: write` and `id-token: write` permissions. Caught by the setup card's setup check, which goes all the way to the live address before card 1 starts.
- **A quote is misworded, misattributed or still under copyright.** Caught by the card 1 review, which opens every Wikiquote link (R3).
- **The longest quote overflows a phone screen.** Caught by the R4 browser test, which always shows the longest quote.

## Decided for you
| # | Choice | What was chosen, and why |
|---|---|---|
| 10 | R4 covers every quote | The R4 test checks all 20 quotes, not only the longest, because the quote with the most characters isn't always the tallest once wrapped, and checking all 20 costs little. From the review. (Test plan) |
| 11 | Module type | `package.json` sets `"type": "module"`, so Node 22 doesn't warn on every unit-test run. From the review. (Stack) |
| 12 | Framework and build | None: plain HTML, CSS and JS modules. A page this small doesn't need them, and with no build there's less to break. (Stack) |
| 13 | Quotes file format | `site/quotes.js`, a JS module, not JSON. The page imports it with no fetch, and the unit test imports the same file. (Stack) |
| 14 | Hosting and deploys | GitHub Pages, deployed by a GitHub Actions workflow on every push to main. Free, no secrets, and the PRD asked for Pages. (Stack) |
| 15 | Previews | None per PR, because GitHub Pages has none. The reviewer posts 375 px screenshots instead. (Stack) |
| 16 | Test tools | `node:test` for unit tests, with no dependency, and Playwright with Chromium at 375 × 667 px for browser tests. (Test plan) |
| 17 | Local server for tests | `python3 -m http.server`, already on GitHub's runners and on this Mac, so no extra dependency. (Test plan) |
| 18 | Randomness in tests | Tests replace `Math.random` to choose which quote shows; the pick functions take the random number as an argument. (Stack, Test plan) |
| 19 | Splitting R4's checks | Card 1 checks the quote; card 2 adds the button checks, because the button arrives in card 2. (Test plan) |

The human can overturn any of these at any time by its number.
