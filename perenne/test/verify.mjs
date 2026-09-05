/* End-to-end check of the built page.
 *
 *   python3 scripts/build.py
 *   node test/verify.mjs
 *
 * Needs playwright available (npm i -D playwright, or set PLAYWRIGHT to a
 * path). Serves dist/ over http rather than file:// because localStorage
 * is disabled on file:// in Chromium and every persistence check would
 * silently pass against an empty store.
 *
 * Checks, in every combination of {1280px, 390px} x {light, dark}:
 *   - no uncaught errors, no console errors
 *   - no horizontal overflow anywhere (offenders are named, not just counted)
 *   - all six views render
 * and once, on desktop:
 *   - quote figures agree with the engine
 *   - ledger filters and search
 *   - the drill: reveal, got, missed, round completion, persistence
 */
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "dist/perenne-hq.html");
if (!existsSync(FILE)) {
  console.error("dist/perenne-hq.html not found — run: python3 scripts/build.py");
  process.exit(1);
}

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");

const html = readFileSync(FILE);
const server = createServer((_, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
}).listen(0);
const URL = "http://127.0.0.1:" + server.address().port + "/";

const errs = [], log = [];
const VIEWS = ["company", "cover", "states", "quote", "ledger", "licence"];
const browser = await chromium.launch();

async function open(width, height, colorScheme, label) {
  const page = await (await browser.newContext({ viewport: { width, height }, colorScheme })).newPage();
  page.on("pageerror", e => errs.push(`[${label}] pageerror: ${e.message}`));
  page.on("console", m => {
    if (m.type() === "error" && !/ERR_TUNNEL|fonts\.g/.test(m.text()))
      errs.push(`[${label}] console: ${m.text()}`);
  });
  await page.goto(URL, { waitUntil: "load" });
  await page.waitForTimeout(350);
  return page;
}

async function noOverflow(page, label) {
  const [sw, cw] = await page.evaluate(() =>
    [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  if (sw <= cw + 1) return;
  errs.push(`[${label}] horizontal overflow ${sw} > ${cw}`);
  const who = await page.evaluate(c => {
    const out = [];
    document.querySelectorAll("*").forEach(e => {
      if (e.getBoundingClientRect().right > c + 1)
        out.push(e.tagName + "." + String(e.className).slice(0, 40));
    });
    return [...new Set(out)].slice(0, 8);
  }, cw);
  who.forEach(w => errs.push(`[${label}]   ${w}`));
}

const show = (page, v) =>
  page.evaluate(v => document.querySelector(`#topnav [data-v="${v}"]`).click(), v);

/* ---- desktop, light: full behaviour ---- */
const page = await open(1280, 900, "light", "desk");

for (const v of VIEWS) {
  await show(page, v);
  await page.waitForTimeout(300);
  const m = await page.evaluate(v => {
    const s = document.getElementById("v-" + v);
    if (!s || !s.classList.contains("on")) return null;
    return { chars: s.innerText.length, nodes: s.querySelectorAll("*").length,
             li: s.querySelectorAll("li").length };
  }, v);
  if (!m || !m.chars) errs.push(`[view] ${v} rendered empty`);
  else {
    // A blank published page was once caused by a list block exploding into
    // ~14,000 <li> elements. Node count is the cheapest guard against that.
    if (m.nodes > 6000) errs.push(`[view] ${v} has ${m.nodes} DOM nodes — something exploded`);
    if (m.li > 300)     errs.push(`[view] ${v} has ${m.li} list items`);
    log.push(`view ${v}: ${m.chars} chars, ${m.nodes} nodes, ${m.li} li`);
  }
  await noOverflow(page, "desk-" + v);
}

/* quote — compare the rendered figure against the engine directly */
await show(page, "quote");
await page.waitForTimeout(250);
for (const [age, face, years] of [[35, 500000, 20], [62, 500000, 20], [45, 1000000, 30], [70, 250000, 10]]) {
  const r = await page.evaluate(([a, f, y]) => {
    const set = (id, v) => {
      const e = document.getElementById(id);
      e.value = v; e.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("q-age", a); set("q-face", f); set("q-years", y);
    const shown = parseInt(document.querySelector(".res .big .n").textContent.replace(/\D+/g, ""), 10);
    return { shown, expected: P.engine.monthly(a, f), plan: P.engine.plan(a, f, y) };
  }, [age, face, years]);
  if (r.shown !== r.expected)
    errs.push(`[quote] ${age}/${face}: page shows $${r.shown}, engine says $${r.expected}`);
  log.push(`quote ${age}/${face}/${years}y -> $${r.shown} · term ${r.plan.term}` +
           (r.plan.short ? ` · SHORT by ${r.plan.gapYears}y` : ""));
}

/* ledger */
await show(page, "ledger");
await page.waitForTimeout(250);
const count = () => page.evaluate(() => document.querySelectorAll(".lw tbody tr:not(.note)").length);
const all = await count();
if (all !== 50) errs.push(`[ledger] expected 50 rows, got ${all}`);
await page.evaluate(() => document.querySelector('[data-tier="1"]').click());
await page.waitForTimeout(200);
const tier1 = await count();
if (!(tier1 > 0 && tier1 < all)) errs.push(`[ledger] tier 1 filter returned ${tier1} of ${all}`);
await page.evaluate(() => {
  const i = document.getElementById("lq");
  i.value = "fingerprint"; i.dispatchEvent(new Event("input", { bubbles: true }));
});
await page.waitForTimeout(200);
log.push(`ledger: all=${all} tier1=${tier1} tier1+search=${await count()}`);
await page.evaluate(() => document.querySelector('[data-tier="0"]').click());

/* licence: checklist + drill */
await show(page, "licence");
await page.waitForTimeout(300);
const checks = await page.evaluate(() => document.querySelectorAll(".ck").length);
if (!checks) errs.push("[licence] no checklist items");
await page.evaluate(() => document.querySelector(".ck").click());
await page.waitForTimeout(200);
const bar = await page.evaluate(() => document.querySelector("#v-licence .bar i").style.width);
if (bar === "0%" || !bar) errs.push("[licence] progress bar did not move after ticking a requirement");
log.push(`licence: ${checks} checks, bar ${bar}`);

await page.evaluate(() => [...document.querySelectorAll(".st")]
  .find(b => /Florida law/.test(b.textContent)).click());
await page.waitForTimeout(200);
await page.evaluate(() => document.getElementById("start").click());
await page.waitForTimeout(200);
if (!await page.evaluate(() => !!document.querySelector(".drill .q"))) errs.push("[drill] no card");
await page.evaluate(() => document.getElementById("rev").click());
await page.waitForTimeout(150);
if (!await page.evaluate(() => !!document.querySelector(".drill .aa"))) errs.push("[drill] reveal showed no answer");
await page.evaluate(() => document.getElementById("got").click());
await page.waitForTimeout(150);
await page.evaluate(() => document.getElementById("rev").click());
await page.waitForTimeout(120);
await page.evaluate(() => document.getElementById("miss").click());
await page.waitForTimeout(150);

const boxes = await page.evaluate(() => JSON.parse(localStorage.getItem("perenne-hq-v1")).box);
const vals = Object.values(boxes);
if (!vals.includes(1)) errs.push("[drill] a correct pass did not move a card up a box");
if (!vals.includes(0)) errs.push("[drill] a miss did not reset a card to box 0");
log.push(`drill boxes after got+missed: ${JSON.stringify(boxes)}`);

await page.evaluate(async () => {
  for (let i = 0; i < 300; i++) {
    const r = document.getElementById("rev");
    if (r) { r.click(); await new Promise(x => setTimeout(x, 4)); }
    const g = document.getElementById("got");
    if (g) { g.click(); await new Promise(x => setTimeout(x, 4)); } else break;
  }
});
await page.waitForTimeout(250);
const done = await page.evaluate(() => !!document.querySelector(".done2"));
if (!done) errs.push("[drill] round never reached the completion screen");
log.push("drill round completion: " + (done ? "reached" : "NOT reached"));

await page.reload({ waitUntil: "load" });
await page.waitForTimeout(400);
const restored = await page.evaluate(() =>
  document.querySelector("#topnav button.on").textContent);
if (restored !== "Licence") errs.push(`[state] view not restored after reload, got ${restored}`);
log.push("view restored after reload: " + restored);

/* ---- the other three combinations ---- */
for (const [w, h, s, l] of [[390, 844, "light", "mobile"],
                            [1280, 900, "dark", "desk-dark"],
                            [390, 844, "dark", "mobile-dark"]]) {
  const p2 = await open(w, h, s, l);
  for (const v of VIEWS) {
    await show(p2, v);
    await p2.waitForTimeout(200);
    await noOverflow(p2, `${l}-${v}`);
  }
}

await browser.close();
server.close();

console.log(log.join("\n"));
console.log("\n" + (errs.length ? errs.join("\n") : "no issues") + "\n");
process.exit(errs.length ? 1 : 0);
