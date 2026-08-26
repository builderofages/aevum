# Add Perenne HQ

Adds `perenne/` — a self-contained page covering the whole Perenne agency:
products, state pages, a working premium quote engine, the fifty-state
licensing ledger, and the Florida 2-15 path with a spaced-repetition card
drill.

No dependencies at runtime. No framework, no bundler, no network calls.
`python3 scripts/build.py` inlines the sources into one HTML file.

## What is in it

| Section | Content |
|---|---|
| Company | Hero, computed stat strip, product grid, licence-status disclosure |
| Cover | 6 products with full copy, rate tables, spec sidebars, FAQs |
| States | 5 state pages with their statutory rules |
| Quote | Banded premium engine with maximum-issue-age filtering |
| Ledger | 50 jurisdictions: entry cost, renewal, CE, and the gotcha in each |
| Licence | 7-stage path: DFS checklist plus 111 cards over 6 exam sections |

## Review notes

**Start with `src/js/engine.js`.** It is the only part with real logic and
it has caught real bugs. `node test/engine.test.mjs` runs with no install
and locks down three properties that were each wrong in an earlier version:

1. Rates band by age, interpolated between bands.
2. Past the last band the curve compounds — flat extrapolation
   under-quotes badly at 70+.
3. Rates band by face amount too — a single per-$1,000 rate under-quotes
   $250k by ~20% and over-quotes $1m by ~10%.

**Content lives in `data/`, not in code.** Copy, prices, state rules and
exam cards are all JSON. Changing them needs no code change.

**Three things are deliberate and should not be "cleaned up":**

- The page states that no policy can be sold yet, and labels non-Florida
  states *not licensed*. The licence is in progress and is inert until a
  carrier appoints the holder. This is the only real regulatory exposure
  here — please leave it alone without a licence in hand.
- Script and style concatenation order in `scripts/build.py` is
  load-bearing (`engine → state → drill → ui → views → app`).
- The build escapes all non-ASCII. The Artifact wrapper supplies its own
  `<head>`, so a charset declaration is not guaranteed; without escaping,
  em-dashes render as mojibake.

## Verification

```
python3 scripts/build.py
node test/engine.test.mjs                      # 15 passed, 0 failed
node test/verify.mjs                           # needs playwright
```

`verify.mjs` drives the built file across {1280px, 390px} × {light, dark}:
all six views render, no uncaught or console errors, no horizontal
overflow, quote figures reconciled against the engine, ledger filter and
search, and the full drill cycle including box transitions, round
completion and reload persistence. Current result: no issues.

## Known gaps

- One photograph. Two more were generated but Chrome blocked the repeat
  downloads; the build inlines whatever is in `assets/`.
- The Perenne name has not been checked against USPTO.
- Ledger entries that could not be confirmed say *fee unverified* rather
  than carrying a guessed number.
