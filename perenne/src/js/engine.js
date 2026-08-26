/* Perenne premium engine.
 *
 * Pure functions. No DOM, no globals beyond P.engine. Everything here is
 * driven by data/rates.json — change the numbers there, not the logic here.
 *
 * The three rules that matter:
 *   1. Rates are banded by age. Between two bands we interpolate linearly.
 *   2. Past the last band (60) the curve compounds, it does not stay flat.
 *      A flat extrapolation under-quotes badly at 70+.
 *   3. Face amount is also banded. A single per-$1,000 rate under-quotes
 *      $250k by ~20% and over-quotes $1M by ~10%. Do not "simplify" this.
 */
var P = P || {};
P.engine = (function () {
  "use strict";

  var R = null;

  function init(rates) { R = rates; }

  function lerp(a, b, t) { return a + (b - a) * t; }

  /* Monthly rate at this age for each of the three band faces. */
  function bandRates(age) {
    var B = R.bands;
    if (age <= B[0][0]) return B[0].slice(1);
    var last = B[B.length - 1];
    if (age >= last[0]) {
      var k = Math.pow(R.over60CompoundPerYear, age - last[0]);
      return [last[1] * k, last[2] * k, last[3] * k];
    }
    for (var i = 0; i < B.length - 1; i++) {
      if (age <= B[i + 1][0]) {
        var t = (age - B[i][0]) / (B[i + 1][0] - B[i][0]);
        return [lerp(B[i][1], B[i + 1][1], t),
                lerp(B[i][2], B[i + 1][2], t),
                lerp(B[i][3], B[i + 1][3], t)];
      }
    }
    return last.slice(1);
  }

  /* Monthly premium for an age and a face amount. */
  function monthly(age, face) {
    var b = bandRates(age), f = R.bandFaces, v;
    if (face <= f[0])      v = b[0] * (face / f[0]);
    else if (face <= f[1]) v = lerp(b[0], b[1], (face - f[0]) / (f[1] - f[0]));
    else if (face <= f[2]) v = lerp(b[1], b[2], (face - f[1]) / (f[2] - f[1]));
    else                   v = b[2] * (face / f[2]);
    return Math.max(R.floorMonthly, Math.round(v));
  }

  /* Which level periods a carrier will actually issue at this age. */
  function availableTerms(age) {
    return R.terms
      .filter(function (t) { return age <= t[1]; })
      .map(function (t) { return t[0]; });
  }

  /* Full plan. term === null means nothing is issued at this age.
   * short === true means the longest available term is shorter than asked
   * for, which leaves an uncovered gap the caller must surface. */
  function plan(age, face, yearsNeeded) {
    var avail = availableTerms(age), term = null, short = false;
    for (var i = 0; i < avail.length; i++) {
      if (avail[i] >= yearsNeeded) { term = avail[i]; break; }
    }
    if (term === null && avail.length) { term = avail[avail.length - 1]; short = true; }
    return {
      term: term,
      short: short,
      avail: avail,
      premium: monthly(age, face),
      endAge: term === null ? null : age + term,
      gapYears: short ? (age + yearsNeeded) - (age + term) : 0
    };
  }

  return { init: init, bandRates: bandRates, monthly: monthly,
           availableTerms: availableTerms, plan: plan };
})();

if (typeof module !== "undefined" && module.exports) module.exports = P.engine;
