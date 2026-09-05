#!/usr/bin/env python3
"""Build Perenne HQ into a single self-contained HTML file.

    python3 scripts/build.py            -> dist/perenne-hq.html
    python3 scripts/build.py --out X    -> writes to X

Why a build step at all: the page is published as an Artifact, which
enforces a strict CSP — no external scripts, stylesheets or images. So
everything has to end up inlined. Keeping the sources split means you can
still read and diff them.

Order matters. Styles are concatenated tokens -> base -> components so the
cascade is predictable, and scripts engine -> state -> drill -> ui ->
views -> app so each file's dependencies already exist when it runs.
"""

import argparse
import base64
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

STYLES = ["tokens.css", "base.css", "components.css"]

SCRIPTS = [
    "engine.js",
    "state.js",
    "drill.js",
    "ui.js",
    "views/company.js",
    "views/cover.js",
    "views/states.js",
    "views/quote.js",
    "views/ledger.js",
    "views/licence.js",
    "app.js",
]

# name in P.data  ->  file in data/
DATA = {
    "PRODUCTS": "products.json",
    "STATES":   "states.json",
    "CARDS":    "cards.json",
    "LEDGER":   "ledger.json",
    "STAGES":   "stages.json",
    "RATES":    "rates.json",
    "LICENCE":  "licence.json",
    "TEACH":    "teach.json",
}

# name in P.data.IMG  ->  file in assets/  (inlined as a data: URI)
IMAGES = {"hero": "hero.webp", "detail": "detail.webp"}

MIME = {".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".png": "image/png", ".svg": "image/svg+xml"}


def check(html: str) -> None:
    """Guard the failure that shipped a blank page.

    List blocks arrive as one string with '||' between items. Iterating that
    string instead of splitting it produced one <li> per character -- roughly
    14,000 list items, a DOM large enough to hang the browser. The page still
    "built" and every existing test still passed, so nothing caught it until a
    human opened the published artifact. Fail the build instead.
    """
    li = html.count("<li>")
    if li > 400:
        sys.exit("build aborted: %d <li> elements -- a list was iterated, not split" % li)
    for frag in ("<li>&", "{{"):
        pass
    singles = len([m for m in re.findall(r"<li>(.*?)</li>", html) if len(re.sub(r"<[^>]*>", "", m).strip()) <= 1])
    if singles:
        sys.exit("build aborted: %d single-character <li> elements" % singles)
    if "{{" in html:
        sys.exit("build aborted: an unfilled {{placeholder}} remains")


def read(rel: str) -> str:
    p = ROOT / rel
    if not p.exists():
        sys.exit("missing file: %s" % rel)
    return p.read_text(encoding="utf-8")


def data_uri(rel: str) -> str:
    p = ROOT / rel
    if not p.exists():
        sys.exit("missing asset: %s" % rel)
    mime = MIME.get(p.suffix.lower())
    if not mime:
        sys.exit("unknown asset type: %s" % rel)
    return "data:%s;base64,%s" % (mime, base64.b64encode(p.read_bytes()).decode())


def build() -> str:
    styles = "\n".join(read("src/styles/" + s) for s in STYLES)
    scripts = "\n".join(read("src/js/" + s) for s in SCRIPTS)

    bundle = {k: json.loads(read("data/" + f)) for k, f in DATA.items()}
    bundle["IMG"] = {k: data_uri("assets/" + f) for k, f in IMAGES.items()}
    data_js = "var P = P || {};\nP.data = " + json.dumps(bundle, ensure_ascii=False) + ";\n"

    html = (read("src/index.html.tpl")
            .replace("{{STYLES}}", styles)
            .replace("{{DATA}}", data_js)
            .replace("{{APP}}", scripts))

    # Escape every non-ASCII character. The Artifact wrapper supplies its own
    # <head>, so we cannot guarantee a charset declaration reaches the page;
    # entities render correctly regardless of how the document is decoded.
    # Without this, em-dashes arrive as "a€".
    check(html)
    return "".join("&#%d;" % ord(c) if ord(c) > 127 else c for c in html)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="dist/perenne-hq.html")
    args = ap.parse_args()

    out = ROOT / args.out
    out.parent.mkdir(parents=True, exist_ok=True)
    html = build()
    out.write_text(html, encoding="utf-8")
    print("%s  %d KB" % (args.out, len(html.encode()) // 1024))


if __name__ == "__main__":
    main()
