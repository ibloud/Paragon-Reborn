#!/usr/bin/env python3
"""Dependency-free repository checks."""
from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = [
    "README.md", "LICENSE", "CONTRIBUTING.md", "ROADMAP.md",
    "docs/ARCHITECTURE.md", "docs/PARAGON_ASSET_NOTES.md", "index.html",
    "play/index.html", "play/rules.js", "play/app.js", "play/scenario-v2.json",
    "assets/temperance-concept.webp",
    "docs/BROWSER_PROOF_HANDOFF.md", "tests/browser-proof.test.cjs",
]

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = False
        self.title_text = ""
        self.errors = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "title":
            self.title = True
        if tag == "a" and values.get("target") == "_blank":
            rel = set(values.get("rel", "").split())
            if not {"noopener", "noreferrer"}.issubset(rel):
                self.errors.append("target=_blank link missing noopener noreferrer")

    def handle_endtag(self, tag):
        if tag == "title":
            self.title = False

    def handle_data(self, data):
        if self.title:
            self.title_text += data.strip()

errors = [f"missing required file: {path}" for path in REQUIRED if not (ROOT / path).is_file()]
page = PageParser()
page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
errors.extend(page.errors)
if not page.title_text:
    errors.append("index.html has no non-empty title")

class ProofParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.errors = []
        self.styles = 0
        self.scripts = []
        self.portraits = []
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            ident = values["id"]
            if ident in self.ids:
                self.errors.append(f"duplicate proof ID: {ident}")
            self.ids.add(ident)
        if tag == "style" or (tag == "link" and values.get("rel") == "stylesheet"):
            self.styles += 1
        if tag == "script" and "src" in values:
            self.scripts.append(values["src"])
        if tag == "img" and values.get("src") == "../assets/temperance-concept.webp":
            self.portraits.append(values)

proof = ProofParser()
proof.feed((ROOT / "play/index.html").read_text(encoding="utf-8"))
errors.extend(proof.errors)
if proof.styles != 1:
    errors.append("play page must have a single local presentation authority")
if proof.scripts != ["../assets/reading-size.js", "rules.js", "app.js"]:
    errors.append("unexpected proof script dependencies")
if len(proof.portraits) != 1 or not proof.portraits[0].get("alt") or proof.portraits[0].get("width") != "840" or proof.portraits[0].get("height") != "1050":
    errors.append("proof hero must include one descriptive, dimensioned original portrait")
portrait_file = ROOT / "assets/temperance-concept.webp"
if portrait_file.is_file():
    portrait_bytes = portrait_file.read_bytes()
    if not (portrait_bytes.startswith(b"RIFF") and portrait_bytes[8:12] == b"WEBP" and len(portrait_bytes) < 160_000):
        errors.append("portrait must be an optimized WebP under 160 KB")
for path in ("index.html", "megagrant/index.html"):
    contents = (ROOT / path).read_text(encoding="utf-8")
    expected = 'href="play/"' if path == "index.html" else 'href="../play/"'
    if expected not in contents:
        errors.append(f"missing proof entry on {path}")
if 'https://ibloud.github.io/Paragon-Reborn/play/' not in (ROOT / "sitemap.xml").read_text(encoding="utf-8"):
    errors.append("missing proof sitemap route")

readme = (ROOT / "README.md").read_text(encoding="utf-8")
if "Project status: concept and pre-production" not in readme:
    errors.append("README must state project status")

if errors:
    print("\n".join(f"ERROR: {error}" for error in errors))
    sys.exit(1)
print("Repository validation passed.")
