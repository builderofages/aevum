/* Small shared helpers used by every view. */
var P = P || {};
P.ui = (function () {
  "use strict";

  function el(id) { return document.getElementById(id); }

  function money(n)   { return "$" + n.toLocaleString(); }
  function compact(n) {
    if (n >= 1e6)  return "$" + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1) + "m";
    if (n >= 1000) return "$" + Math.round(n / 1000) + "k";
    return "$" + n;
  }

  /* Section header: accent bar over a mono label. Used everywhere. */
  function eyebrow(text) {
    return '<div class="eyebrow"><span class="acc"></span>' +
           '<span class="mono">' + text + '</span></div>';
  }

  /* The four-up numbers strip. facts is [[key, value, description], ...] */
  function facts(arr) {
    return '<div class="stats">' + arr.map(function (f) {
      return '<div class="stat"><div class="k">' + f[0] + '</div>' +
             '<div class="v">' + f[1] + '</div>' +
             '<div class="d">' + f[2] + '</div></div>';
    }).join("") + '</div>';
  }

  /* Bind every [data-<attr>] child of root to fn(value, element). */
  function bind(root, attr, fn) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-" + attr + "]"), function (b) {
      b.onclick = function () { fn(b.getAttribute("data-" + attr), b); };
    });
  }

  return { el: el, money: money, compact: compact, eyebrow: eyebrow,
           facts: facts, bind: bind };
})();
