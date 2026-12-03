# PRD — random-quote-2   (status: APPROVED by hornof, 2026-12-02, revision 1)

Source: PRD input [#1](https://github.com/hornof/random-quote-2/issues/1) (answers given 2026-12-02). Mockups: [canvas](https://claude.ai/artifact/Cs39WWRsjh4EL4mguwqpXo) (private link); screenshots go in [`mockups/`](mockups/README.md) after approval.

## 1. What & why
A one-page site that shows a random quote with its author, and an "Another quote" button for a different one. It's for the owner and anyone they send the link to. It isn't a trial run for someone else.

## 2. Goals and how we'll know
- Every visit shows a quote straight away. *Check: on load, the page shows a quote and its author from the list.*
- One press gives a new quote. *Check: pressing "Another quote" never shows the same quote twice in a row.*
- It reads well on a phone. *Check: at 375 px wide, nothing scrolls sideways.*

## 3. Who it's for
- **Visitor:** opens the link, reads a quote, presses the button for more.
- **Owner:** shares the link, and changes the quotes when they want to.

## 4. User journeys
1. **Visitor:** opens the address → sees a quote and its author → presses "Another quote" → sees a different one → presses again as often as they like.
2. **Owner, sharing:** copies the address and sends it.
3. **Owner, changing a quote:** asks Claude to edit the one quotes file in a PR → merges it → the live site shows the new list.

## 5. Requirements
1. **Quote on load:** when the page loads, it shows one quote from the list, picked at random with each quote equally likely, with its author below it. *Check: a test steps the random source through 20 evenly spaced values; each entry in the quotes file is shown exactly once, with its author.*
2. **"Another quote" button:** a button labeled "Another quote" replaces the shown quote with one picked at random from the other 19. *Check: a test presses it 1,000 times; no two quotes in a row are the same, and all 20 appear.*
3. **The quotes file:** exactly 20 quotes in one file in the repo, each with its text, its author, and a link to the Wikiquote page where its wording and author were checked. Each quote is 25 words or fewer. *Check: a test reads the file: 20 entries, no two texts the same, no empty field, every link on wikiquote.org, no text over 25 words; and the card 1 review opens every link and confirms the wording and author match, the quote isn't under Misattributed or Disputed, and the author died before 1956.*
4. **Readable on a 375 px phone screen:** at 375 × 667 px, nothing scrolls sideways, the quote text is at least 18 px, the button is at least 44 px tall, and the longest quote and the button fit on screen without scrolling. *Check: a browser test at 375 × 667 px with the longest quote shown.*
5. **Live on GitHub Pages:** the site is served at https://hornof.github.io/random-quote-2/ and updates after each merge to main. *Check: after each merge, the live page's quotes match the quotes file on main.*

## 6. Design and UX
As the mockups show: a white page, the quote large in an italic serif, the author in a smaller sans-serif below it, one teal "Another quote" button, all centered vertically. No accessibility, contrast or speed requirement unless the human asks for one.

## 7. Content
20 short, well-known public-domain quotes, each with its author, checked word for word on Wikiquote and kept in one file in the repo. They are picked and checked in build card 1. The rules for choosing them are in section 12.

## 8. Hosting and sharing
Public repo; GitHub Pages at https://hornof.github.io/random-quote-2/; free.

## 9. Not in this build
Sharing buttons, a source or year for each quote, categories, search, saving favorites, adding quotes from the page, a way to show a quote without JavaScript.

## 10. Risks and assumptions
- Wikiquote can get a quote's wording or author wrong; checking against it is the agreed bar, not proof.
- We assume the visitor's browser runs JavaScript.

## 11. Technical uncertainties
None. The PRD input lists none, and a static page on GitHub Pages from a public repo is routine.

## 12. Decisions so far
- Who it's for: the owner and people they send it to; not a trial run. (PRD input)
- Public repo, hosted on GitHub Pages; no deadline. (PRD input)
- Build split: the setup card, then card 1 (the page with a random quote, live on GitHub Pages), then card 2 (the "Another quote" button). (PRD input)
- Address: https://hornof.github.io/random-quote-2/, the repo's default Pages address. Decided for you.
- Public domain: a quote counts if it was first published before 1931 and its author died before 1956. That makes it free to use in the US and in countries where copyright lasts 70 years after the author's death. Decided for you.
- Checking: a quote that Wikiquote lists as misattributed or disputed is left out. Decided for you.
- "Short": 25 words or fewer, so the longest fits on a phone screen with the button. Decided for you.
- What's shown: the quote and its author only, no source work or year. Decided for you.
- Random means each quote is equally likely; the button picks from the other 19, and the first quote doesn't depend on any earlier visit. Decided for you.
- Look: as in the mockups (section 6). Decided for you.

## 13. Open questions
None.
