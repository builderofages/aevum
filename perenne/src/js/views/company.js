/* Company — the hero, the numbers, the product grid, and the honest
 * statement of where the licence actually stands. */
var P = P || {}; P.views = P.views || {};
P.views.company = function (ctx) {
  var ui = P.ui, S = ctx.S;
  var p  = P.engine.plan(35, 500000, 20);
  var t1 = ctx.LEDGER.filter(function (r) { return r.tier === 1; }).length;

  var h = '<div class="hero"><div>' +
    ui.eyebrow('Independent life insurance &middot; Florida') +
    '<h1>A policy is a promise <i>someone has to keep.</i></h1>' +
    '<p class="lede">Perenne is an independent agency being built in the open. Every number on this ' +
    'page is computed, not claimed, and nothing is sold until the licence and the appointment exist. ' +
    'What follows is the whole thing: what we cover, where, what it costs, and how far along the licence is.</p>' +
    '<div class="cta"><button class="btn pri" type="button" data-go="quote">Run a quote</button>' +
    '<button class="btn gh" type="button" data-go="licence">See the licence path</button></div>' +
    '</div><div><div class="shot"><img src="' + ctx.IMG.hero +
    '" alt="A parent at a kitchen table reading a policy before signing."></div>' +
    '<p class="cap">The moment the product is actually for. Not the brochure moment.</p></div></div>';

  h += ui.facts([
    ["Starting price", "$" + p.premium + "<small>/mo</small>",
     "Age 35, " + ui.compact(500000) + ", " + (p.term || 20) + "-year level, non-tobacco"],
    ["Products", ctx.PRODUCTS.length, "Written and priced, from term to guaranteed issue"],
    ["Jurisdictions mapped", ctx.LEDGER.length, t1 + " are tier 1 &mdash; cheapest and fastest to enter"],
    ["Exam cards", ctx.CARDS.length, "Drilled to mastery before the 0215 sitting"]
  ]);

  h += '<div class="sec"><div class="rule"></div>' + ui.eyebrow('What is on offer') +
    '<h2>Six products, and the honest case against each.</h2>' +
    '<p class="sublede">Most agencies show you the one that pays best. These are ordered by how often ' +
    'they are the right answer, and each one names the person who should not buy it.</p>' +
    '<div class="grid">' + ctx.PRODUCTS.map(function (pr, i) {
      return '<button class="pc" type="button" data-p="' + i + '">' +
        '<div class="k">' + pr.kicker + '</div><h3>' + pr.nav + '</h3>' +
        '<p>' + pr.blurb + '</p><div class="pr">' + pr.price + '</div></button>';
    }).join("") + '</div></div>';

  h += '<div class="sec"><div class="rule"></div>' + ui.eyebrow('Where this stands') +
    '<h2>The part most sites leave out.</h2>' +
    '<div class="plate" style="margin-top:26px"><div class="pgrid">' +
    '<div><div class="lab">Licence status</div>' +
    '<p><b>No policy can be sold yet.</b> A Florida 2-15 licence is in progress. Passing the exam is ' +
    'not the finish line: a Florida licence is inert until an insurer <b>appoints</b> you, and it ' +
    'expires after 48 consecutive months unappointed.</p>' +
    '<p>Until an appointment exists, this site quotes and explains. It does not bind, and it does not ' +
    'take an application.</p></div>' +
    '<div><div class="lab">What the numbers are</div>' +
    '<p>Premiums come from a banded rate table by age and face amount, interpolated between bands, with ' +
    'per-term maximum issue ages applied. They are <b>indicative, not quotes</b> &mdash; a real quote ' +
    'requires underwriting.</p>' +
    '<p>The fifty-state ledger is transcribed from published department fee schedules. Verify anything ' +
    'before you spend money on it.</p></div></div></div></div>';

  return h;
};
