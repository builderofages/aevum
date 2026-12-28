/* Persisted UI state. One localStorage key, one save().
 *
 * Bump KEY when you change the shape of S incompatibly — otherwise a
 * returning viewer's old object is merged over the new defaults and you
 * get undefined fields with no error.
 */
var P = P || {};
P.state = (function () {
  "use strict";

  var KEY = "perenne-hq-v1";

  var S = {
    view:  "company",   // which top-level section is showing
    prod:  0,           // index into PRODUCTS
    state: 0,           // index into STATES
    stage: 0,           // 0 = licensing checklist, 1..6 = exam stages
    tier:  0,           // ledger tier filter, 0 = all
    q:     { age: 35, face: 500000, years: 20 },
    box:   {},          // cardIndex -> Leitner box 0..3
    checks:{}           // "lic:<n>" -> true
  };

  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var o = JSON.parse(raw);
      for (var k in o) if (o.hasOwnProperty(k) && S.hasOwnProperty(k)) S[k] = o[k];
    }
    // A stored value of the wrong shape (older build, edited storage) falls
    // back to the default rather than breaking the first render.
    if (["company", "cover", "states", "quote", "ledger", "licence"].indexOf(S.view) < 0) S.view = "company";
    if (!S.q || typeof S.q !== "object") S.q = { age: 35, face: 500000, years: 20 };
    if (!S.box || typeof S.box !== "object") S.box = {};
    if (!S.checks || typeof S.checks !== "object") S.checks = {};
  } catch (e) { /* private mode, blocked storage — run with defaults */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }

  function reset() { S.box = {}; S.checks = {}; save(); }

  return { S: S, save: save, reset: reset, KEY: KEY };
})();
