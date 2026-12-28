/* Ledger — every jurisdiction, what entry and renewal cost, and the one
 * thing in each that catches people out. Data is transcribed from
 * published department fee schedules; anything unconfirmed says so. */
var P = P || {}; P.views = P.views || {};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

P.views.ledger = function (ctx, query) {
  var ui = P.ui, S = ctx.S;
  var q = (query || "").toLowerCase();

  var rows = ctx.LEDGER.filter(function (r) {
    if (S.tier && r.tier !== S.tier) return false;
    if (!q) return true;
    return (r.name + " " + r.ab + " " + r.note + " " + r.exam).toLowerCase().indexOf(q) >= 0;
  });

  var body = rows.map(function (r) {
    return '<tr><td><span class="ab">' + r.ab + '</span><span class="nm">' + r.name + '</span></td>' +
      '<td><span class="chip t' + r.tier + '">Tier ' + r.tier + '</span></td>' +
      '<td>' + r.pre + '</td><td>' + r.exam + '</td><td>' + r.res + '</td>' +
      '<td>' + r.nonres + '</td><td>' + r.term + '</td><td>' + r.ce + '</td></tr>' +
      (r.note ? '<tr class="note"><td colspan="8"><span class="qlab">Watch out</span>' +
                r.note + '</td></tr>' : '');
  }).join("");

  return ui.eyebrow('Ledger &middot; ' + ctx.LEDGER.length + ' jurisdictions') +
    '<h2 class="h2md">Every state, <i>priced.</i></h2>' +
    '<p class="sublede">What it costs to get licensed and stay licensed in each jurisdiction, and the ' +
    'one thing in each that catches people out. Tier 1 is cheapest and fastest to enter.</p>' +
    '<div class="tools"><input type="search" id="lq" placeholder="Search a state or a rule" aria-label="Search a state or a rule" value="' +
      esc(query || "") + '">' +
      [[0, "All"], [1, "Tier 1"], [2, "Tier 2"], [3, "Tier 3"]].map(function (t) {
        return '<button class="tf ' + (S.tier === t[0] ? "on" : "") + '" type="button" data-tier="' +
               t[0] + '">' + t[1] + '</button>';
      }).join("") +
      '<span class="cap cap-inline">' + rows.length + ' shown</span></div>' +
    '<div class="lw"><table><thead><tr><th>Jurisdiction</th><th>Tier</th><th>Prelicensing</th>' +
      '<th>Exam</th><th>Resident fee</th><th>Non-resident fee</th><th>Term &amp; renewal</th>' +
      '<th>CE per cycle</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
    '<p class="cap">Transcribed from published department fee schedules. Verify before you spend.</p>';
};
