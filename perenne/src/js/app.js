/* Perenne HQ — wiring.
 *
 * Every view is a pure function of (ctx) returning an HTML string; this
 * file owns navigation, event binding and re-render. If you are adding a
 * section, write src/js/views/<name>.js exporting P.views.<name>(ctx),
 * add it to VIEWS below, and add a <section id="v-<name>"> in index.html.
 */
(function () {
  "use strict";

  var ui = P.ui, S = P.state.S;

  P.engine.init(P.data.RATES);
  P.drill.init(S, P.data.CARDS);

  var ctx = {
    S: S,
    PRODUCTS: P.data.PRODUCTS, STATES: P.data.STATES, CARDS: P.data.CARDS,
    LEDGER: P.data.LEDGER, STAGES: P.data.STAGES, RATES: P.data.RATES,
    LICENCE: P.data.LICENCE, TEACH: P.data.TEACH, IMG: P.data.IMG
  };

  var VIEWS = [["company", "Company"], ["cover", "Cover"], ["states", "States"],
               ["quote", "Quote"], ["ledger", "Ledger"], ["licence", "Licence"]];

  /* ---- navigation ---- */
  function renderNav() {
    ui.el("topnav").innerHTML = VIEWS.map(function (v) {
      return '<button type="button" data-v="' + v[0] + '" class="' +
             (S.view === v[0] ? "on" : "") + '">' + v[1] + '</button>';
    }).join("");
    ui.bind(ui.el("topnav"), "v", go);
  }

  function go(v) {
    S.view = v; P.state.save(); renderNav();
    VIEWS.forEach(function (x) { ui.el("v-" + x[0]).classList.toggle("on", x[0] === v); });
    window.scrollTo({ top: 0, behavior: "smooth" });
    render[v]();
  }

  /* ---- per-view render + wiring ---- */
  function shared(root) {
    ui.bind(root, "go", go);
    ui.bind(root, "p", function (i) {
      S.prod = +i; P.state.save();
      if (S.view !== "cover") go("cover"); else render.cover();
    });
    ui.bind(root, "s", function (i) { S.state = +i; P.state.save(); render.states(); });
  }

  var render = {
    company: function () {
      var r = ui.el("v-company"); r.innerHTML = P.views.company(ctx); shared(r);
    },
    cover: function () {
      var r = ui.el("v-cover"); r.innerHTML = P.views.cover(ctx); shared(r);
    },
    states: function () {
      var r = ui.el("v-states"); r.innerHTML = P.views.states(ctx); shared(r);
    },
    quote: function () {
      var r = ui.el("v-quote"); r.innerHTML = P.views.quote(ctx);
      P.views.quote.wire(ctx, render.quote); shared(r);
    },
    ledger: function (q) {
      var r = ui.el("v-ledger");
      var query = q !== undefined ? q : currentQuery();
      r.innerHTML = P.views.ledger(ctx, query);
      var i = ui.el("lq");
      if (i) {
        i.oninput = function () {
          var v = i.value; render.ledger(v);
          var n = ui.el("lq");
          if (n) { n.value = v; n.focus(); n.setSelectionRange(v.length, v.length); }
        };
      }
      ui.bind(r, "tier", function (t) { S.tier = +t; P.state.save(); render.ledger(); });
    },
    licence: function () {
      var r = ui.el("v-licence");
      var v = P.views.licence(ctx);
      r.innerHTML = v.html;
      ui.el("reset").onclick = function () { P.state.reset(); P.drill.stop(); render.licence(); };
      renderRail(v.stageProgress); renderStage(v.stageProgress, v.total);
    }
  };

  function currentQuery() { var i = ui.el("lq"); return i ? i.value : ""; }

  function renderRail(stageProgress) {
    var r = ui.el("rail"); if (!r) return;
    r.innerHTML = P.views.licence.rail(ctx, stageProgress);
    ui.bind(r, "k", function (k) {
      S.stage = +k; P.drill.stop(); P.state.save();
      var v = P.views.licence(ctx);
      renderRail(v.stageProgress); renderStage(v.stageProgress, v.total);
    });
  }

  function renderStage(stageProgress, total) {
    var pn = ui.el("lpanel"); if (!pn) return;
    pn.innerHTML = P.views.licence.stage(ctx, stageProgress);

    function again() {
      var v = P.views.licence(ctx);
      renderRail(v.stageProgress); renderStage(v.stageProgress, v.total); updateBar(v.total);
    }

    ui.bind(pn, "c", function (i) {
      S.checks["lic:" + i] = !S.checks["lic:" + i]; P.state.save(); again();
    });

    var b;
    if ((b = ui.el("start"))) b.onclick = function () {
      P.drill.start(ctx.STAGES[S.stage - 1].tag); again();
    };
    if ((b = ui.el("rev")))  b.onclick = function () { P.drill.reveal(); again(); };
    if ((b = ui.el("got")))  b.onclick = function () { P.drill.got();    P.state.save(); again(); };
    if ((b = ui.el("miss"))) b.onclick = function () { P.drill.missed(); P.state.save(); again(); };
    if ((b = ui.el("again")))b.onclick = function () { ui.el("start").click(); };
    if ((b = ui.el("stop"))) b.onclick = function () { P.drill.stop(); again(); };
  }

  function updateBar(total) {
    var t = total(), pct = t.d ? Math.round(t.n / t.d * 100) : 0;
    var b = document.querySelector("#v-licence .bar i"); if (b) b.style.width = pct + "%";
    var c = document.querySelector("#v-licence .cnt");
    if (c) c.textContent = t.n + " of " + t.d + " complete";
  }

  renderNav();
  go(S.view || "company");
})();
