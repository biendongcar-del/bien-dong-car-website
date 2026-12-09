#!/usr/bin/env python3
"""Normalize this site's existing URLs; no AI, credentials, or cloud writes."""
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
from urllib.parse import quote, unquote, urlsplit

OLD = "https://biendongcar-del.github.io/bien-dong-car-website/"
NEW = "https://biendongcar.vn/"

def normalize(text):
    return text.replace(OLD, NEW).replace(quote(OLD, safe=""), quote(NEW, safe=""))

def main():
    root = Path(__file__).resolve().parents[1]
    tracked = subprocess.check_output(["git", "ls-files", "-z", "--", "*.html"], cwd=root).decode().split("\0")
    paths = {p for p in tracked if p}
    urls = [x.text for x in ET.parse(root / "sitemap.xml").getroot().findall("{*}url/{*}loc")]
    if not urls or len(urls) != len(set(urls)):
        raise RuntimeError("Empty or duplicated sitemap")
    for url in urls:
        if not url or not url.startswith(NEW):
            raise RuntimeError("Unexpected sitemap domain: " + str(url))
        path = unquote(urlsplit(url).path).lstrip("/")
        if not path or path.endswith("/"):
            path += "index.html"
        if path not in paths:
            raise RuntimeError("Sitemap page not tracked: " + path)
    changed = total = 0
    for name in sorted(paths):
        file = root / name
        raw = file.read_bytes()
        original = raw.decode("utf-8")
        new = normalize(original)
        if OLD in new or quote(OLD, safe="") in new:
            raise RuntimeError("Legacy URL remains: " + name)
        if new != original:
            file.write_bytes(new.encode("utf-8"))
            changed += 1
            total += original.count(OLD) + original.count(quote(OLD, safe=""))
    print(f"Validated {len(urls)} sitemap URLs; scanned {len(paths)} HTML files; changed {changed}; replaced {total} URLs.")
    print("No files removed; sitemap unchanged; no external services contacted.")

if __name__ == "__main__":
    main()
