/* Content sanity. node test/content.test.mjs — no install needed.
 *
 * These exist because a build bug shipped a page that rendered blank: list
 * blocks arrive as one string with '||' separators, and iterating the string
 * instead of splitting it produced one <li> per character — roughly 14,000
 * list items, a DOM large enough to hang the browser. Every check below is
 * cheap and would have caught it before publish.
 */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = f => JSON.parse(readFileSync(join(ROOT, f), "utf8"));

let pass = 0, fail = 0;
const test = (name, fn) => {
  try { fn(); pass++; console.log("  ok   " + name); }
  catch (e) { fail++; console.log("  FAIL " + name + "\n       " + e.message); }
};

const products = read("data/products.json");

console.log("\nproduct bodies");

test("no list item is a single character", () => {
  for (const p of products) {
    const bad = [...p.body.matchAll(/<li>(.*?)<\/li>/g)]
      .map(m => m[1]).filter(t => t.replace(/<[^>]*>/g, "").trim().length <= 1);
    assert.equal(bad.length, 0,
      `${p.slug}: ${bad.length} single-character <li> — a list string was iterated instead of split on '||'`);
  }
});

test("no body has an implausible number of list items", () => {
  for (const p of products) {
    const n = (p.body.match(/<li>/g) || []).length;
    assert.ok(n < 60, `${p.slug} has ${n} list items`);
  }
});

test("no '||' separator survives into rendered markup", () => {
  for (const p of products) {
    assert.ok(!p.body.includes("||"), `${p.slug} still contains a raw || separator`);
  }
});

test("every product body has balanced list tags", () => {
  for (const p of products) {
    for (const tag of ["ul", "ol", "li", "table"]) {
      const open = (p.body.match(new RegExp(`<${tag}[ >]`, "g")) || []).length;
      const close = (p.body.match(new RegExp(`</${tag}>`, "g")) || []).length;
      assert.equal(open, close, `${p.slug}: <${tag}> ${open} open vs ${close} close`);
    }
  }
});

test("every product renders at least one table", () => {
  for (const p of products) {
    assert.ok(p.body.includes("<table"), `${p.slug} lost its rate table`);
  }
});

test("no placeholder or empty block survived", () => {
  for (const p of products) {
    assert.ok(!/<div class="tw"><\/div>/.test(p.body), `${p.slug} has an empty table slot`);
    assert.ok(!/\{\{/.test(p.body), `${p.slug} contains an unfilled placeholder`);
  }
});

console.log("\ndata integrity");

test("all data files parse and are non-empty", () => {
  for (const f of ["products", "states", "cards", "ledger", "stages", "rates", "licence", "teach"]) {
    const d = read(`data/${f}.json`);
    const n = Array.isArray(d) ? d.length : Object.keys(d).length;
    assert.ok(n > 0, `${f}.json is empty`);
  }
});

test("the built page, if present, has a sane DOM size", () => {
  const built = join(ROOT, "dist/perenne-hq.html");
  if (!existsSync(built)) { console.log("       (skipped — no dist build)"); return; }
  const html = readFileSync(built, "utf8");
  const li = (html.match(/<li>/g) || []).length;
  assert.ok(li < 400, `built page contains ${li} <li> elements — something exploded a list`);
  assert.ok(html.length < 900000, `built page is ${Math.round(html.length / 1024)} KB`);
});

console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
