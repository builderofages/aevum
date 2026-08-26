/* Cover — the six products, each with its full body copy, rate table,
 * spec sidebar and FAQ. Content comes from data/products.json. */
var P = P || {}; P.views = P.views || {};
P.views.cover = function (ctx) {
  var ui = P.ui, S = ctx.S;
  var p = ctx.PRODUCTS[S.prod] || ctx.PRODUCTS[0];

  var h = ui.eyebrow('Cover &middot; ' + ctx.PRODUCTS.length + ' products') +
    '<h2 class="h2sm">Everything we write, with the case against it.</h2>' +
    '<div class="sub">' + ctx.PRODUCTS.map(function (x, i) {
      return '<button type="button" data-p="' + i + '" class="' + (i === S.prod ? "on" : "") + '">' +
             x.nav + '</button>';
    }).join("") + '</div>';

  h += '<div class="sec sec-tight"><div class="rule"></div>' +
    ui.eyebrow(p.kicker + ' &middot; ' + p.price) +
    '<h2>' + p.h1 + '</h2><p class="sublede">' + p.sub + '</p>' + ui.facts(p.facts) +
    '<div class="art"><div class="prose">' + p.body +
    '<div class="faq">' + p.faq.map(function (f) {
      return '<details><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>';
    }).join("") + '</div></div>' +
    '<aside class="side"><div class="spec">' + p.aside.map(function (a) {
      return '<div class="row"><span>' + a[0] + '</span><span>' + a[1] + '</span></div>';
    }).join("") + '</div>' +
    '<p class="cap">Indicative only. Underwriting decides the final class.</p></aside></div></div>';

  return h;
};
