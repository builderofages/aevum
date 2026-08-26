/* Licence — the ordered path from unlicensed to exam-ready.
 *
 * Stage 0 is the Department's own requirements as a checklist. Stages 1..6
 * are the exam sections: a teach block, then a Leitner drill over that
 * section's cards. Everything about the drill lives in P.drill; this file
 * only renders it.
 */
var P = P || {}; P.views = P.views || {};

P.views.licence = function (ctx) {
  var ui = P.ui, S = ctx.S, LIC = ctx.LICENCE;

  function stageProgress(k) {
    if (k === 0) {
      var n = 0;
      for (var i = 0; i < LIC.checks.length; i++) if (S.checks["lic:" + i]) n++;
      return { n: n, d: LIC.checks.length };
    }
    return P.drill.progress(ctx.STAGES[k - 1].tag);
  }

  function total() {
    var n = 0, d = 0;
    for (var k = 0; k <= ctx.STAGES.length; k++) { var p = stageProgress(k); n += p.n; d += p.d; }
    return { n: n, d: d };
  }

  var t = total(), pct = t.d ? Math.round(t.n / t.d * 100) : 0;

  return {
    html: ui.eyebrow('Licence &middot; Florida 2-15') +
      '<h2 class="h2md">The path, <i>and the drill.</i></h2>' +
      '<p class="sublede">Seven stages in order. Stage one is what the Department requires; the six ' +
      'after it are the exam itself, drilled to mastery. A card is mastered after ' +
      P.drill.MASTER_BOX + ' correct passes.</p>' +
      '<div class="go go-bar"><div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<span class="cnt">' + t.n + ' of ' + t.d + ' complete</span>' +
      '<button class="tf" type="button" id="reset">Reset progress</button></div>' +
      '<div class="path"><nav class="rail" id="rail"></nav><div id="lpanel"></div></div>',
    stageProgress: stageProgress,
    total: total
  };
};

P.views.licence.rail = function (ctx, stageProgress) {
  var S = ctx.S, LIC = ctx.LICENCE;
  var items = [{ name: "Get licensed", sub: LIC.checks.length + " requirements" }]
    .concat(ctx.STAGES.map(function (s) { return { name: s.name, sub: s.sub }; }));

  return items.map(function (it, k) {
    var p = stageProgress(k), done = p.d && p.n === p.d;
    return '<button class="st ' + (k === S.stage ? "on " : "") + (done ? "done" : "") +
      '" type="button" data-k="' + k + '">' +
      '<span class="ring">' + (done ? '&#10003;' : (k + 1)) + '</span>' +
      '<span><span class="nm2">' + it.name + '</span>' +
      '<span class="sub2">' + p.n + ' / ' + p.d + ' &middot; ' + it.sub + '</span></span></button>';
  }).join("");
};

P.views.licence.stage = function (ctx, stageProgress) {
  var ui = P.ui, S = ctx.S, LIC = ctx.LICENCE;
  var k = S.stage, p = stageProgress(k);

  if (k === 0) {
    return ui.eyebrow('Stage 1 of ' + (ctx.STAGES.length + 1) + ' &middot; ' +
                      LIC.checks.length + ' requirements') +
      '<h2 class="h2narrow">' + LIC.h + '</h2><p class="sublede">' + LIC.lede + '</p>' +
      '<div class="plate plate-gap"><div class="in">' + LIC.teach + '</div></div>' +
      '<div class="chk">' + LIC.checks.map(function (c, i) {
        return '<button class="ck ' + (S.checks["lic:" + i] ? "on" : "") + '" type="button" data-c="' + i + '">' +
          '<span class="box"><svg width="12" height="12" viewBox="0 0 12 12" fill="none">' +
          '<path d="M2 6.2 4.6 8.8 10 3.4" stroke="#fff" stroke-width="2" stroke-linecap="round" ' +
          'stroke-linejoin="round"/></svg></span>' +
          '<span><span class="t">' + c[0] + '</span><span class="d">' + c[1] + '</span></span></button>';
      }).join("") + '</div>' +
      '<p class="src">Quoted from the ' + LIC.sources.map(function (s) {
        return '<a href="' + s[1] + '" target="_blank" rel="noopener">' + s[0] + '</a>';
      }).join(" and the ") + '. Verify before you spend money.</p>';
  }

  var st = ctx.STAGES[k - 1];
  return ui.eyebrow('Stage ' + (k + 1) + ' of ' + (ctx.STAGES.length + 1) + ' &middot; ' + st.sub) +
    '<h2 class="h2narrow">' + st.name + '</h2>' +
    '<div class="plate plate-gap"><div class="in">' + (ctx.TEACH[st.tag] || "") + '</div></div>' +
    '<div class="go"><button class="btn pri" type="button" id="start">' +
      (P.drill.active() ? "Restart drill" : "Drill these " + p.d + " cards") + '</button>' +
    '<span class="cnt">' + p.n + ' of ' + p.d + ' mastered. ' + P.drill.MASTER_BOX +
    ' correct passes to master a card.</span></div>' +
    P.views.licence.drill();
};

P.views.licence.drill = function () {
  var d = P.drill.active();
  if (!d) return "";
  var c = P.drill.card();

  if (!c) {
    return '<div class="drill"><div class="done2"><div class="big2">' + d.right + ' / ' +
      d.queue.length + '</div><p>Round complete. Missed cards come back next round until they stick.</p>' +
      '<div class="go go-center"><button class="btn pri" type="button" id="again">Another round</button>' +
      '<button class="btn gh" type="button" id="stop">Back to the path</button></div></div></div>';
  }

  var h = '<div class="drill"><div class="dtop">' +
    '<span class="n">Card ' + (d.at + 1) + ' of ' + d.queue.length + '</span>' +
    '<span class="mono">Box ' + (P.drill.boxOf(c.i) + 1) + ' of ' + (P.drill.MASTER_BOX + 1) + '</span>' +
    '<button class="x" type="button" id="stop">End drill</button></div>' +
    '<div class="dcard"><div class="q">' + c.q + '</div>';
  if (d.shown) {
    h += '<div class="aa">' + c.a + '</div>';
    if (c.w) h += '<div class="why">' + c.w + '</div>';
  }
  h += '</div><div class="dbot">';
  h += d.shown
    ? '<button class="ms" type="button" id="miss">Missed it</button>' +
      '<button class="gt" type="button" id="got">Got it</button>'
    : '<button class="rv" type="button" id="rev">Show the answer</button>';
  return h + '</div></div>';
};
