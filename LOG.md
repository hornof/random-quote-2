# Build log

One line per iteration: date · what changed · tests (pass/fail count). Append-only; the builder writes it.

2026-12-02 · Setup card (#8): CI (unit + Chromium 375 px), Pages deploy workflow, placeholder site/index.html, README live address · unit 2/2 pass, browser 1/1 pass
2026-12-02 · Card 1 (#9): site/quotes.js (20 Wikiquote-checked quotes), pickIndex in site/pick.js, site/main.js, the quote page in site/index.html; placeholder browser test removed · unit 12/12 pass, browser 40/40 pass (Chromium 375 px); deliberate-bug check: both planted bugs caught
2026-12-02 · Card 1 (#9) review fix: no quote marks or dash on empty elements (while quotes.js loads or if it fails), two browser tests for it · browser 42/42 pass (Chromium 375 px)
2026-12-02 · Card 2 (#10): pickOther in site/pick.js, the "Another quote" button and its handler (button hidden until a quote shows), tests for R2 and R4 (button part) · unit 16/16 pass, browser 67/67 pass (Chromium 375 px)
2026-12-02 · Card 2 (#10) review fix: hover colour only under @media (hover: hover), so it no longer sticks after a tap on a touch phone; touch-tap and mouse-hover browser tests · browser 69/69 pass (Chromium 375 px)
