#!/usr/bin/env python3
"""
Pre-render the Flask portfolio into a static site for Netlify.
==============================================================
Netlify runs Python at *build* time only — there is no Python functions
runtime — so this script renders the Jinja template exactly the way the
Flask `/` route does, then copies the static assets into the publish
directory (`public/`).

The dynamic endpoints (`/api/chat`, `/api/ea`, `/api/indicator`, `/health`)
are served at runtime by the JavaScript function in `netlify/functions/api.js`,
which mirrors `app.py`.

Usage (locally or as the Netlify build command):
    python3 build_static.py        ->  writes ./public/
"""

from __future__ import annotations

import fnmatch
import os
import shutil
import sys

from app import app

ROOT = os.path.dirname(os.path.abspath(__file__))
STATIC_SRC = os.path.join(ROOT, "static")
PUBLIC = os.path.join(ROOT, "public")
PUBLISH_STATIC = os.path.join(PUBLIC, "static")

# Assets that exist in the repo but are not referenced by the template, JS or
# CSS — kept in git as raw material, excluded from the published site.
EXCLUDE_DIRS = {"images/other"}
EXCLUDE_PATTERNS = ["Screenshot *.png", "*.lnk"]


def _is_excluded(rel_path: str) -> bool:
    """True if `rel_path` (POSIX style, relative to static/) is not published."""
    posix = rel_path.replace(os.sep, "/")
    for directory in EXCLUDE_DIRS:
        if posix == directory or posix.startswith(directory + "/"):
            return True
    return any(fnmatch.fnmatch(os.path.basename(posix), pat) for pat in EXCLUDE_PATTERNS)


def _ignore_unused(dirpath: str, names: list[str]) -> set[str]:
    rel_dir = os.path.relpath(dirpath, STATIC_SRC).replace(os.sep, "/")
    if rel_dir == ".":
        rel_dir = ""
    dropped = set()
    for name in names:
        rel = f"{rel_dir}/{name}" if rel_dir else name
        if _is_excluded(rel):
            dropped.add(name)
    return dropped


def render_index() -> bytes:
    """Render `/` through the real Flask app, so output always matches app.py."""
    with app.test_client() as client:
        response = client.get("/")
    if response.status_code != 200:
        raise SystemExit(f"Flask rendered '/' with status {response.status_code}; aborting build.")
    return response.data


def check_html(html: str) -> None:
    """Fail the build on obviously broken output instead of shipping it."""
    if "{{" in html or "{%" in html:
        raise SystemExit("Rendered HTML still contains unrendered Jinja delimiters; aborting build.")
    if "/static/css/style.css" not in html:
        raise SystemExit("Rendered HTML is missing the stylesheet link; aborting build.")


def copy_static() -> tuple[int, int]:
    """Copy static/ -> public/static/, skipping unreferenced leftovers."""
    if not os.path.isdir(STATIC_SRC):
        raise SystemExit(f"Missing static assets directory: {STATIC_SRC}")
    shutil.copytree(STATIC_SRC, PUBLISH_STATIC, ignore=_ignore_unused)
    copied = skipped = 0
    for dirpath, _dirnames, filenames in os.walk(STATIC_SRC):
        for filename in filenames:
            rel = os.path.relpath(os.path.join(dirpath, filename), STATIC_SRC)
            if _is_excluded(rel):
                skipped += 1
            else:
                copied += 1
    return copied, skipped


def main() -> int:
    html = render_index().decode("utf-8")
    check_html(html)

    shutil.rmtree(PUBLIC, ignore_errors=True)
    os.makedirs(PUBLIC, exist_ok=True)

    with open(os.path.join(PUBLIC, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(html)

    copied, skipped = copy_static()

    print(f"public/index.html      {len(html.encode('utf-8')):,} bytes (rendered by Flask '/')")
    print(f"public/static/         {copied} files copied, {skipped} unreferenced files skipped")
    print("Build complete.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
