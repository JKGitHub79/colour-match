#!/usr/bin/env python3
"""Bundle index.html, style.css and the scripts into one self-contained file: dist/index.html.

One file means a browser can never mix a fresh page with a stale cached script or stylesheet.
Edit the source files, then run: python3 build.py
"""
import pathlib
import re

root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text()

def inline_css(m):
    return "<style>\n" + (root / m.group(1)).read_text() + "</style>"

def inline_js(m):
    return "<script>\n" + (root / m.group(1)).read_text() + "</script>"

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
html = re.sub(r'<script src="([^"]+)"></script>', inline_js, html)
assert 'src="' not in html and 'href="style' not in html, "something was not inlined"

out = root / "dist" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print(f"wrote {out} ({len(html):,} bytes)")
