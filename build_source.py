#!/usr/bin/env python3
"""Build jinsb 2.0 source index (repo.json) and package payloads (packages/*.json)."""

import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
TWEAK_DIRS = ["ZolaRKLite"]
VALID_KINDS = {"switch", "slider", "text", "choice", "note"}
INDEX_FIELDS = ("id", "name", "version", "author", "description", "section", "only", "app")


def die(msg: str) -> None:
    sys.exit(f"build_source: {msg}")


def load_json(path: str):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def main() -> None:
    src = load_json(os.path.join(ROOT, "source.json"))
    if not isinstance(src.get("name"), str) or not src["name"]:
        die('source.json requires a non-empty "name"')

    pkg_out_dir = os.path.join(ROOT, "packages")
    os.makedirs(pkg_out_dir, exist_ok=True)

    repo = {
        "name": src["name"],
        "description": src.get("description", ""),
        "packages": [],
    }
    if src.get("icon") and os.path.isfile(os.path.join(ROOT, src["icon"])):
        repo["icon"] = src["icon"]

    seen_ids = set()
    for folder in TWEAK_DIRS:
        tdir = os.path.join(ROOT, folder)
        pkg_path = os.path.join(tdir, "package.json")
        js_path = os.path.join(tdir, "tweak.js")
        if not os.path.isfile(pkg_path) or not os.path.isfile(js_path):
            die(f"{folder} must contain package.json and tweak.js")

        p = load_json(pkg_path)
        for req in ("id", "name", "version"):
            if not isinstance(p.get(req), str) or not p[req]:
                die(f'{folder}/package.json requires "{req}"')
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,99}", p["id"]):
            die(f'{folder}: invalid package id "{p["id"]}"')
        if p["id"] in seen_ids:
            die(f'{folder}: duplicate id "{p["id"]}"')
        seen_ids.add(p["id"])

        if p.get("only") not in (None, "duo", "bar"):
            die(f'{folder}: "only" must be "duo" or "bar"')
        if "app" in p and not (isinstance(p["app"], str) and re.fullmatch(r"[A-Za-z0-9.-]+", p["app"])):
            die(f'{folder}: invalid bundle id in "app"')

        for pref in p.get("prefs", []):
            if pref.get("kind") not in VALID_KINDS:
                die(f'{folder}: invalid pref kind "{pref.get("kind")}"')
            if pref["kind"] != "note" and not pref.get("key"):
                die(f'{folder}: non-note pref requires "key"')

        with open(js_path, "r", encoding="utf-8") as f:
            script = f.read()

        body = {k: p[k] for k in INDEX_FIELDS if k in p}
        body["prefs"] = p.get("prefs", [])
        body["script"] = script
        raw = json.dumps(body, ensure_ascii=False, indent=1).encode("utf-8")

        rel_file = f'packages/{p["id"]}-{p["version"]}.json'
        with open(os.path.join(ROOT, rel_file), "wb") as f:
            f.write(raw)

        entry = {k: p[k] for k in INDEX_FIELDS if k in p}
        entry["file"] = rel_file
        entry["sha256"] = hashlib.sha256(raw).hexdigest()
        repo["packages"].append(entry)

    repo_path = os.path.join(ROOT, "repo.json")
    with open(repo_path, "w", encoding="utf-8") as f:
        json.dump(repo, f, ensure_ascii=False, indent=1)
        f.write("\n")

    print(f"Built {repo_path} with {len(repo['packages'])} package(s).")


if __name__ == "__main__":
    main()
