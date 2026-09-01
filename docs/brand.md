# Perenne Brand System

**Name:** Perenne — from Latin *perennis*, "lasting through the years." Pronounced **puh-REN-ay**.

*Previously Aevum.* The shipped site says PERENNE throughout; this doc and the README were still saying Aevum. Perenne is the name in the code, so it is the name here. Neither has been cleared against USPTO — do that before anything is printed or filed.

**One-liner:** Life insurance with a real advisor. Decided in minutes, not months.

**Position:** The anti-funnel. Digital speed + a named human advisor. Never scammy, never a call center, never a bait quote.

## Voice

- Plain, confident, warm. Short sentences. No insurance jargon without translation.
- Promises are about *our behavior*, never policy outcomes (compliance + honesty).
- Say the quiet part: how we're paid, why rates change, when work coverage IS enough.
- Founder is a working business owner (roofing company) — owner-to-owner credibility is a core asset. Use it.

## Color

Taken from the shipped `index.html`, which is the source of truth. Earlier
revisions of this doc specified a warm-paper and brass system; nothing was
ever built in it, and the site has been navy-on-white since. That section has
been removed rather than left to contradict the code.

| Token | Hex | Use |
|---|---|---|
| Ink | #042C53 | headlines, primary dark, filled CTAs |
| Blue | #185FA5 | THE accent — mono labels, links, accent rules. Sparingly |
| Blue-2 | #2E74C0 | hover state on blue |
| Paper | #FFFFFF | page background |
| Cream | #F6F8FB | alternate section background, table headers |
| Line | #E7ECF2 | hairline rules and borders |
| Slate | #5A6B82 | body text |
| Muted | #9AA7B8 | captions, secondary labels |
| Green | #22A36C | positive state only (never decorative) |

Forbidden: a second accent hue, gradients, pure #000, teal, brass.

## Type

- **Headlines:** Inter Tight 800, letter-spacing -0.03em, line-height 1.05,
  `text-wrap: balance`
- **Editorial phrase:** Playfair Display italic 500/600 — used for the second
  clause of a headline, never for a whole heading. This pairing is the
  signature; do not drop it.
- **Body/UI:** Inter Tight 400/500/600, 16-17px, 1.6 line-height
- **Labels:** JetBrains Mono 500, 11px, uppercase, letter-spacing .19em, in
  Blue, usually under a 48x3px Ink accent rule
- Never: a third family, all-bold walls

## Imagery

Documentary warmth: real families and real work in natural light, 35mm film grade, warm neutrals with ink-navy shadows. Never: stock posing, 3D renders, AI-face gloss, impossibly lit offices. Current assets are Higgsfield-generated placeholders — replace progressively with real photography of the actual advisor, office, and (with releases) clients.

## Motion

200-400ms, ease-out, one signature moment max per page, prefers-reduced-motion always respected. Motion communicates state; it never decorates.

## Trust furniture (place at decision points, with context)

- "We quote only carriers rated A- or better by AM Best"
- License lines + NPN in footer
- Real reviews with AggregateRating schema (once they exist — never fabricate)
- Named advisor with real photo
