/* Engine tests. No framework, no install:  node test/engine.test.mjs
 *
 * These lock down the three properties that were actually wrong in earlier
 * versions. If you change data/rates.json the exact-figure assertions will
 * move — update them deliberately. If you change src/js/engine.js and any
 * of the PROPERTY tests fail, the change is wrong.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RATES = JSON.parse(readFileSync(join(ROOT, "data/rates.json"), "utf8"));

// engine.js is a browser file, not a module. runInThisContext makes its
// top-level `var P` a real global, the same way a <script> tag would.
import vm from "node:vm";
vm.runInThisContext(readFileSync(join(ROOT, "src/js/engine.js"), "utf8"));
const engine = globalThis.P.engine;
engine.init(RATES);

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log("  ok   " + name); }
  catch (e) { fail++; console.log("  FAIL " + name + "\n       " + e.message); }
}

console.log("\nexact figures (move only when rates.json moves)");

test("age 35, $500k -> $26/mo", () => {
  assert.equal(engine.monthly(35, 500000), 26);
});

test("age 45, $1m -> $111/mo", () => {
  assert.equal(engine.monthly(45, 1000000), 111);
});

test("age 25, $250k sits on the first band", () => {
  assert.equal(engine.monthly(25, 250000), RATES.bands[0][1]);
});

test("below the first band does not go cheaper than the first band", () => {
  assert.equal(engine.monthly(18, 250000), engine.monthly(25, 250000));
});

console.log("\nproperties (these must never fail)");

test("premium rises monotonically with age", () => {
  for (let a = 18; a < 75; a++) {
    assert.ok(engine.monthly(a + 1, 500000) >= engine.monthly(a, 500000),
      `age ${a + 1} cheaper than ${a}`);
  }
});

test("premium rises monotonically with face amount", () => {
  for (let f = 50000; f < 2000000; f += 50000) {
    assert.ok(engine.monthly(40, f + 50000) >= engine.monthly(40, f),
      `face ${f + 50000} cheaper than ${f}`);
  }
});

test("past the last band the curve compounds, it does not flatten", () => {
  const last = RATES.bands[RATES.bands.length - 1][0];
  const a = engine.monthly(last, 500000);
  const b = engine.monthly(last + 10, 500000);
  assert.ok(b > a * 2, `age ${last + 10} should be far above age ${last}: ${b} vs ${a}`);
});

test("waiting five years never gets cheaper", () => {
  for (let a = 18; a <= 65; a++) {
    assert.ok(engine.monthly(a + 5, 500000) >= engine.monthly(a, 500000),
      `age ${a + 5} quotes below age ${a}`);
  }
});

test("waiting is strictly more expensive once past the flat opening bands", () => {
  // The table is deliberately flat from 25 to 30 — real term rates barely
  // move in that window, so the UI honestly shows +0% there. After the
  // second band every extra year must cost something.
  const flatUntil = RATES.bands[1][0];
  for (let a = flatUntil; a <= 65; a++) {
    assert.ok(engine.monthly(a + 5, 500000) > engine.monthly(a, 500000),
      `age ${a} and ${a + 5} quote the same`);
  }
});

test("face banding is not a single per-$1,000 rate", () => {
  // If it were linear, 250k and 1m would give the same rate per $1,000.
  const per250k = engine.monthly(40, 250000) / 250;
  const per1m   = engine.monthly(40, 1000000) / 1000;
  assert.ok(Math.abs(per250k - per1m) / per250k > 0.05,
    "rate per $1,000 is nearly flat across faces — banding has been lost");
});

console.log("\nterm availability");

test("no term is issued above every maximum issue age", () => {
  const oldest = Math.max(...RATES.terms.map(t => t[1]));
  assert.deepEqual(engine.availableTerms(oldest + 1), []);
  assert.equal(engine.plan(oldest + 1, 250000, 10).term, null);
});

test("30-year term is unavailable at 55", () => {
  assert.ok(!engine.availableTerms(55).includes(30));
});

test("asking for more years than are issued is flagged short, not silently truncated", () => {
  const p = engine.plan(62, 500000, 20);
  assert.equal(p.short, true);
  assert.ok(p.term < 20);
  assert.ok(p.gapYears > 0);
});

test("a satisfiable request is not flagged short", () => {
  const p = engine.plan(35, 500000, 20);
  assert.equal(p.short, false);
  assert.equal(p.term, 20);
  assert.equal(p.endAge, 55);
});

test("plan picks the shortest term that covers the need, not the longest", () => {
  assert.equal(engine.plan(30, 500000, 12).term, 15);
});

console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
