/* States — the five state pages. Non-resident states are labelled
 * "not licensed" rather than implied. Do not change that without a
 * licence in hand; claiming coverage you do not hold is the one thing
 * on this site with real regulatory exposure. */
var P = P || {}; P.views = P.views || {};
P.views.states = function (ctx) {
  var ui = P.ui, S = ctx.S;
  var s = ctx.STATES[S.state] || ctx.STATES[0];

  var h = ui.eyebrow('States &middot; ' + ctx.STATES.length + ' mapped') +
    '<h2 class="h2sm">What each state gives you that the brochure does not.</h2>' +
    '<div class="sub">' + ctx.STATES.map(function (x, i) {
      return '<button type="button" data-s="' + i + '" class="' + (i === S.state ? "on" : "") + '">' +
             x.name + '</button>';
    }).join("") + '</div>';

  h += '<div class="sec sec-tight"><div class="rule"></div>' +
    ui.eyebrow(s.abbr + (s.pop ? ' &middot; ' + s.pop : '') +
               (s.res ? ' &middot; resident state' : ' &middot; not yet licensed')) +
    '<h2>' + s.h1 + '</h2><p class="sublede">' + s.sub + '</p>' + ui.facts(s.facts) +
    '<div class="art"><div class="prose">' +
    s.rules.map(function (r) { return '<h4>' + r[0] + '</h4><p>' + r[1] + '</p>'; }).join("") +
    '</div><aside class="side"><div class="spec">' +
    '<div class="row"><span>Abbreviation</span><span>' + s.abbr + '</span></div>' +
    (s.pop ? '<div class="row"><span>Population</span><span>' + s.pop + '</span></div>' : '') +
    '<div class="row"><span>Perenne status</span><span>' + (s.res ? 'Resident' : 'Not licensed') + '</span></div>' +
    (s.cities && s.cities.length
      ? '<div class="row"><span>Metros</span><span>' + s.cities.slice(0, 4).join(", ") + '</span></div>' : '') +
    '</div><p class="cap">' + (s.res
      ? 'Resident state. Everything here applies directly.'
      : 'Perenne holds no licence here yet. Listed because the ledger prices the entry.') +
    '</p></aside></div></div>';

  return h;
};
