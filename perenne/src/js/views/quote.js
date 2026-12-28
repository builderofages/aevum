/* Quote — three sliders over P.engine, plus the tables the engine reads
 * from, printed on the page so the arithmetic is auditable.
 *
 * The "if you wait 5 years" column is deliberately explicit about the two
 * ways waiting costs you: a higher premium, and fewer level periods still
 * being issued at the older age. Earlier versions clamped the +5 lookup to
 * the chart domain and silently returned the same figure for both ages.
 */
var P = P || {}; P.views = P.views || {};

P.views.quote = function (ctx) {
  var ui = P.ui, S = ctx.S, q = S.q;
  var p     = P.engine.plan(q.age, q.face, q.years);
  var later = q.age + 5;
  var pl    = P.engine.plan(later, q.face, q.years);

  function field(id, label, val, min, max, step, show) {
    return '<div class="f"><label for="q-' + id + '">' + label +
      '<span class="val">' + show + '</span></label>' +
      '<input id="q-' + id + '" type="range" min="' + min + '" max="' + max +
      '" step="' + step + '" value="' + val + '"></div>';
  }

  var waitNote;
  if (!pl.term)              waitNote = "Nothing is issued at age " + later;
  else if (pl.term < p.term) waitNote = "+" + Math.round((pl.premium / p.premium - 1) * 100) +
                                        "% at age " + later + ", and only " + pl.term + " years available";
  else                       waitNote = "+" + Math.round((pl.premium / p.premium - 1) * 100) + "% at age " + later;

  var verdict = "";
  if (p.term === null) {
    verdict = '<div class="verdict bad"><b>No level term is issued at age ' + q.age + '.</b> ' +
      'Above the maximum issue ages, the honest products are final expense or guaranteed issue.</div>';
  } else if (p.short) {
    verdict = '<div class="verdict bad"><b>You asked for ' + q.years +
      ' years and the longest issued at your age is ' + p.term + '.</b> The gap between age ' +
      p.endAge + ' and age ' + (q.age + q.years) + ' is uncovered. Plan for it now, not then.</div>';
  }

  var h = ui.eyebrow('Quote &middot; indicative, not bound') +
    '<h2 class="h2md">What it costs, <i>and what waiting costs.</i></h2>' +
    '<p class="sublede">Banded rate table by age and face amount, interpolated between bands. Term ' +
    'lengths are filtered by each carrier&rsquo;s maximum issue age, so it will not quote you ' +
    'something no one sells.</p>' +
    '<div class="qe"><div class="panelbox">' +
      field("age",   "Your age",     q.age,   18,    75,      1,     q.age) +
      field("face",  "Coverage",     q.face,  50000, 2000000, 50000, ui.compact(q.face)) +
      field("years", "Years needed", q.years, 5,     40,      1,     q.years + " years") +
    '</div><div class="res">' +
      '<div class="big"><div class="n">$' + p.premium + '<small>/mo</small></div>' +
      '<div class="u">' + ui.compact(q.face) + ' of level term for a ' + q.age +
      '-year-old, non-tobacco, standard-plus. That is ' + ui.money(p.premium * 12) +
      ' a year, or ' + ui.money(p.premium * 12 * (p.term || 0)) + ' over the whole ' +
      (p.term || 0) + '-year term.</div></div>' +
      '<div class="rg">' +
        '<div><div class="k">Term issued</div><div class="v">' + (p.term ? p.term + " yr" : "&mdash;") + '</div>' +
        '<div class="d">' + (p.avail.length
            ? "Available at " + q.age + ": " + p.avail.join(", ") + " years"
            : "No level term is issued at this age") + '</div></div>' +
        '<div><div class="k">Covered until age</div><div class="v">' + (p.term ? p.endAge : "&mdash;") + '</div>' +
        '<div class="d">' + (p.term ? "You asked for " + q.years + " years of cover"
                                    : "Consider guaranteed issue instead") + '</div></div>' +
        '<div><div class="k">If you wait 5 years</div><div class="v">' +
          (pl.term ? "$" + pl.premium : "&mdash;") + '</div>' +
        '<div class="d">' + waitNote + '</div></div>' +
      '</div>' + verdict + '</div></div>';

  h += '<div class="sec"><div class="rule"></div>' + ui.eyebrow('How this is calculated') +
    '<h2>The table underneath.</h2>' +
    '<p class="sublede">Monthly premium per age band at three face amounts. Everything between bands ' +
    'is linear interpolation; above the last band the curve compounds at ' +
    Math.round((ctx.RATES.over60CompoundPerYear - 1) * 100) + '% a year.</p>' +
    '<div class="tw"><table><thead><tr><th>Age</th>' +
      ctx.RATES.bandFaces.map(function (f) { return '<th>' + ui.money(f) + '</th>'; }).join("") +
    '</tr></thead><tbody>' + ctx.RATES.bands.map(function (r) {
      return '<tr><td class="hd">' + r[0] + '</td><td class="mo">$' + r[1] +
             '</td><td class="mo">$' + r[2] + '</td><td class="mo">$' + r[3] + '</td></tr>';
    }).join("") + '</tbody></table></div>' +
    '<div class="tw tw-gap"><table><thead><tr><th>Level period</th><th>Maximum issue age</th></tr></thead>' +
    '<tbody>' + ctx.RATES.terms.map(function (t) {
      return '<tr><td class="hd">' + t[0] + ' years</td><td class="mo">' + t[1] + '</td></tr>';
    }).join("") + '</tbody></table></div></div>';

  return h;
};

/* Sliders re-render the whole view; cheap enough and keeps one code path. */
P.views.quote.wire = function (ctx, rerender) {
  ["age", "face", "years"].forEach(function (k) {
    var i = P.ui.el("q-" + k);
    if (!i) return;
    i.oninput = function () {
      ctx.S.q[k] = +i.value; P.state.save(); rerender();
      // The re-render replaces the slider, so put focus back for keyboard users.
      var n = P.ui.el("q-" + k); if (n) n.focus();
    };
  });
};
