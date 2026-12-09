"""Preflight existing SEO sheet rows before any Firestore writes."""
import math
import re
import unicodedata
from collections import Counter

LANGS = ("VI", "EN", "ZH", "KO")
MIN_SCORE = 85

def keyword_key(value):
    return " ".join(unicodedata.normalize("NFKC", str(value)).casefold().split())

def slug_key(value):
    value = unicodedata.normalize("NFKD", str(value).lower().replace("đ", "d"))
    value = "".join(c for c in value if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", value).strip("-")[:110]

def prepare_rows(rows, static_slugs=frozenset()):
    rows = list(rows)
    ready = [(n, r) for n, r in rows if str(r.get("Trạng thái", "")).strip() == "Chờ duyệt"]
    counts = Counter(keyword_key(r.get("Từ khóa", "")) for _, r in rows)
    slug_counts = Counter(slug_key(r.get("Từ khóa", "")) for _, r in rows)
    accepted, rejected = [], []
    for number, row in ready:
        kw = keyword_key(row.get("Từ khóa", ""))
        slug = slug_key(kw)
        reason = ""
        try:
            score = float(row.get("Điểm chất lượng", ""))
        except (TypeError, ValueError):
            score = float("nan")
        if not kw or not slug:
            reason = "missing keyword or valid slug"
        elif counts[kw] > 1 or slug_counts[slug] > 1:
            reason = "duplicate keyword or normalized slug in sheet"
        elif any(s in static_slugs for s in [slug, slug+"-vi", slug+"-en", slug+"-zh", slug+"-ko"]):
            reason = "potential duplicate of existing static page"
        elif not math.isfinite(score) or not MIN_SCORE <= score <= 100:
            reason = "quality score must be 85–100"
        elif any(not str(row.get(prefix+" "+lang, "")).strip() for lang in LANGS for prefix in ("Tiêu đề", "Nội dung")):
            reason = "missing title or content in one of four languages"
        elif any(len(str(row["Nội dung "+lang]).encode("utf-8")) > 700000 for lang in LANGS):
            reason = "article exceeds Firestore size safety limit"
        if reason:
            rejected.append((number, reason))
        else:
            accepted.append((number, row))
    return accepted, rejected
