# random-quote-2

A one-page site that shows a random quote, with a button for another.

Built with the apb process: https://github.com/hornof/apb. New to apb? Its start-to-finish example walks through every step a project like this one goes through: https://github.com/hornof/apb/blob/main/docs/example.md

## Where things live

- Repo: https://github.com/hornof/random-quote-2
- Board: https://github.com/users/hornof/projects/12, where the project stands
- Live site: https://hornof.github.io/random-quote-2/
- Local folder: `~/src/claude/random-quote-2`

## Using it

The site is live at https://hornof.github.io/random-quote-2/. Every push to main deploys `site/` there.

To run the tests (Node 22, see `.nvmrc`), install once with `npm ci` and `npx playwright install chromium`, then:

- `npm test` runs the unit tests.
- `npx playwright test` runs the browser tests in Chromium at 375 × 667 px. It serves `site/` itself with `python3 -m http.server 4173 --directory site`.

To look at the page locally, run `python3 -m http.server 4173 --directory site` and open http://localhost:4173/.

## Files

| File | What it is | Who reads it |
|---|---|---|
| docs/HISTORY.md | The project's turning points for people, oldest first: decisions, surprises, changes of mind. Start here to learn the project's history | anyone |
| docs/PRD.md | What it does and for whom (written from the PRD input), with any mockups in docs/mockups/ | collaborator, Claude |
| docs/TDD.md | How it's built and tested (written after the PRD is approved) | collaborator, Claude |
| site/ | The page itself, deployed to GitHub Pages as is (no build step) | anyone |
| tests/unit/, tests/browser/ | Unit tests (`node:test`) and browser tests (Playwright, `playwright.config.js`) | builders, CI |
| .github/workflows/ | `ci.yml` runs the tests on every PR and push to main; `deploy.yml` deploys `site/` on every push to main | GitHub |
| CLAUDE.md | Rules every Claude session follows in this repo | Claude |
| .claude/settings.json | What Claude is allowed to do here, shared by everyone | Claude |
| LOG.md | Claude's record of every build step: what changed and whether tests passed | Claude |
| LESSONS.md | Technical lessons from debugging and testing; each rule they lead to also goes in CLAUDE.md | Claude, builders |
