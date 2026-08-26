/* Leitner-box spaced repetition over the exam cards.
 *
 * A card sits in box 0..3. "Got it" moves it up one, "Missed it" sends it
 * straight back to 0 — not down one. A card is mastered at box 3, i.e.
 * three consecutive correct passes. Missing it once undoes all of that,
 * which is the point: recall you cannot repeat is not recall.
 *
 * A round draws from unmastered cards only; once everything is mastered it
 * draws from the whole stage so the drill never becomes an empty screen.
 */
var P = P || {};
P.drill = (function () {
  "use strict";

  var MASTER_BOX = 3;
  var S = null, CARDS = null;
  var current = null;

  function init(state, cards) {
    S = state; CARDS = cards;
    CARDS.forEach(function (c, i) { c.i = i; });
  }

  function boxOf(i)    { return S.box[i] || 0; }
  function mastered(i) { return boxOf(i) >= MASTER_BOX; }
  function forStage(tag) {
    return CARDS.filter(function (c) { return c.t === tag; });
  }
  function progress(tag) {
    var cs = forStage(tag);
    return { n: cs.filter(function (c) { return mastered(c.i); }).length, d: cs.length };
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function start(tag) {
    var cs = forStage(tag);
    var pool = cs.filter(function (c) { return !mastered(c.i); });
    if (!pool.length) pool = cs;
    current = { queue: shuffle(pool.slice()), at: 0, shown: false, right: 0 };
    return current;
  }

  function reveal()  { if (current) current.shown = true; }
  function card()    { return current ? current.queue[current.at] : null; }
  function active()  { return current; }
  function stop()    { current = null; }

  function got() {
    var c = card(); if (!c) return;
    S.box[c.i] = Math.min(MASTER_BOX, boxOf(c.i) + 1);
    current.right++; current.at++; current.shown = false;
  }
  function missed() {
    var c = card(); if (!c) return;
    S.box[c.i] = 0;
    current.at++; current.shown = false;
  }

  return { init: init, boxOf: boxOf, mastered: mastered, forStage: forStage,
           progress: progress, start: start, reveal: reveal, card: card,
           active: active, stop: stop, got: got, missed: missed,
           MASTER_BOX: MASTER_BOX };
})();
