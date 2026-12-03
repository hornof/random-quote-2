# random-quote-2: how it was built

The history of this project, one entry per stage, oldest first. A newcomer should be able to read it in five minutes and understand why the project looks the way it does. The PRs hold the details; this file holds the turning points.

What's worth writing down:
- **Decisions and why.** What was chosen, what was turned down, and the reason.
- **Surprises.** What turned out harder, easier or different than expected.
- **Mistakes and the fix.** What went wrong, and the rule added so it doesn't happen again.
- **Changes of mind.** A feature that moved to later, a requirement that was dropped.

What isn't: routine progress ("wrote tests, they pass"), anything the board or the PR list already shows.

## 2026-12-02: Setup
- Repo and board created. PRD input: https://github.com/hornof/random-quote-2/issues/1

## 2026-12-02: PRD approved (gate 1)
- Every answer came from the PRD input, so the PRD had no open questions and no spikes. Claude chose the details the input left open: a public-domain rule (first published before 1931, author died before 1956), 25 words at most per quote, author only with no source or year. They're listed in the PRD's section 12.
- The review tightened three checks so they test what the requirements say: every quote equally likely, every Wikiquote link opened and confirmed in card 1's review, and the live site matching main after each merge. PRD: #5.
