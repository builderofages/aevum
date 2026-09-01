# Perenne HQ

One page containing the whole agency: what it covers, where, what it costs,
the fifty-state licensing ledger, and the Florida 2-15 path with its card
drill. It builds to a single self-contained HTML file with no runtime
dependencies — no framework, no bundler, no network calls.

```
python3 scripts/build.py          # -> dist/perenne-hq.html
node    test/engine.test.mjs      # premium engine, no deps
node    test/verify.mjs           # end-to-end, needs playwright
```

## Why it is built this way

The page is published as an Artifact, which enforces a strict CSP: no
external scripts, stylesheets, fonts (beyond Google Fonts) or images.
Everything has to be inlined into one file. That makes a single 330 KB
`.html` the *output*, but a terrible thing to edit — so the sources stay
split and `scripts/build.py` does the inlining.

Nothing here needs `npm install` except the end-to-end test.

## Layout

```
data/          content and numbers — edit these, not the code
  products.json    6 products: copy, facts, rate tables, spec, FAQ
  states.json      5 state pages
  ledger.json      50 jurisdictions: fees, exam vendor, CE, gotchas
  cards.json       111 exam cards {t: section, q, a, w: why}
  stages.json      the 6 exam sections
  rates.json       premium bands and maximum issue ages
  licence.json     the DFS requirement checklist and its sources
  teach.json       the teach block for each exam section

src/
  index.html.tpl            template with {{STYLES}} {{DATA}} {{APP}}
  styles/tokens.css         design tokens, light + both dark blocks
  styles/base.css           reset, typography, utilities
  styles/components.css     everything else, in page order
  js/engine.js              premium maths — pure, tested, no DOM
  js/state.js               one localStorage key
  js/drill.js               Leitner spaced repetition
  js/ui.js                  shared render helpers
  js/views/*.js             one file per section, each returns HTML
  js/app.js                 navigation and event wiring

assets/        hero.webp, detail.webp — inlined as data URIs at build
scripts/build.py
test/          engine.test.mjs, verify.mjs
```

## Making changes

**Copy, prices, state rules, exam cards** — all in `data/`. No code change
needed. Rebuild and the page picks it up.

**A new section** — add `src/js/views/<name>.js` exporting
`P.views.<name>(ctx)` that returns an HTML string, add `<section
id="v-<name>">` to `src/index.html.tpl`, then add the name to `VIEWS` in
`src/js/app.js` and to `SCRIPTS` in `scripts/build.py`.

**Styling** — `tokens.css` first. Its light values are taken from the site's
`index.html` and documented in `docs/brand.md`; change them in all three
places or not at all. Colours are defined three times: the bare
`:root` block (light), a `prefers-color-scheme` block, and a
`[data-theme="dark"]` block. The last two must stay in step. Never give a
colour its only definition inside a dark block, or the light theme
inherits whatever the host page is using.

Script order in `build.py` is load-bearing: `engine → state → drill → ui →
views → app`. Style order too: `tokens → base → components`.

## Things that are deliberate

**The page says no policy can be sold yet.** A Florida 2-15 licence is in
progress and a licence is inert until a carrier appoints the holder. The
status chip in the header and the "Where this stands" block on Company say
so plainly. Non-Florida states are labelled *not licensed* rather than
implied. Do not soften any of that without a licence and an appointment in
hand — it is the one thing on this page with real regulatory exposure.

**Premiums are indicative, and the page says so.** They come from a banded
table, not a carrier quote engine.

**Rate maths has three properties that keep getting broken.**
`test/engine.test.mjs` locks them down:

1. Rates band by *age*, interpolating between bands.
2. Past the last band the curve **compounds**. Flat extrapolation
   under-quotes badly at 70+.
3. Rates band by *face amount* too. A single per-$1,000 rate under-quotes
   $250k by about 20% and over-quotes $1m by about 10%.

The quote view also refuses to price a term no carrier issues at that age,
and when the longest available term is shorter than what was asked for it
names the uncovered years rather than quietly truncating.

**Everything non-ASCII is escaped at build time.** The Artifact wrapper
supplies its own `<head>`, so a charset declaration is not guaranteed to
reach the page. Without escaping, em-dashes arrive as mojibake.

## Attribution

Licensing figures are quoted from the Florida DFS 2-15 licence sheet and
the Pearson VUE candidate handbook, both linked from the Licence section.
Ledger figures are transcribed from published department fee schedules;
anything unconfirmed is marked *fee unverified* rather than guessed.
