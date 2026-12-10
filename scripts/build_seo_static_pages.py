#!/usr/bin/env python3
"""Build static SEO pages from the existing SEO sheet, without writing Sheets/Firestore.
No network or Git push in build(); run against test fixtures or an isolated checkout.
"""
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import unicodedata
import xml.etree.ElementTree as ET
from collections import Counter
from seo_preflight import prepare_rows, slug_key, keyword_key

BASE = "https://biendongcar.vn/"
LANGS = {"VI":"vi","EN":"en","ZH":"zh-CN","KO":"ko"}
SAFE = {"h1","h2","h3","p","ul","ol","li","strong","em","b","i","br"}
BRAND = re.compile(r"BIỂN\s+ĐÔNG\s+CAR\s+TRAVEL|BIEN\s+DONG\s+CAR\s+TRAVEL", re.I)
PHONE = re.compile(r"(?:0377[\s.-]*522[\s.-]*800|\+84[\s.-]*377[\s.-]*522[\s.-]*800)")
CATALOG = re.compile(r"const staticArticles = (\[[^\n]*\]);")
IMAGE = "assets/limo-01.jpeg"
LABELS = {
    "VI": ("Cẩm nang thuê xe", "Hình ảnh xe tham khảo", "Liên hệ đặt xe"),
    "EN": ("Car hire guides", "Reference vehicle photo", "Contact for booking"),
    "ZH": ("包车指南", "车辆参考图片", "联系预订"),
    "KO": ("차량 이용 안내", "참고 차량 사진", "예약 문의"),
}

class SafeBody(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.parts, self.text, self.counts = [], [], [], Counter()
    def handle_starttag(self, tag, attrs):
        if tag not in SAFE or attrs:
            raise ValueError("unsafe article HTML")
        self.counts[tag] += 1
        self.parts.append("<"+tag+">")
        if tag != "br":
            self.stack.append(tag)
    def handle_startendtag(self, tag, attrs):
        if tag != "br":
            raise ValueError("unexpected self closing tag")
        self.handle_starttag(tag, attrs)
    def handle_endtag(self, tag):
        if not self.stack or self.stack.pop() != tag:
            raise ValueError("unbalanced HTML")
        self.parts.append("</"+tag+">")
    def handle_data(self, data):
        data = PHONE.sub("+84377522800", data)
        data = re.sub(r"0918[\s.-]*090[\s.-]*590", "+84918090590", data)
        self.text.append(data)
        self.parts.append(html.escape(data, quote=False))
    def handle_comment(self, data):
        raise ValueError("unexpected comment")
    def handle_decl(self, data):
        raise ValueError("unexpected declaration")
    def handle_pi(self, data):
        raise ValueError("unexpected processing instruction")

def clean(value):
    return " ".join(html.unescape(re.sub(r"<[^>]*>", " ", str(value or ""))).split())

def validate(row):
    result = {}
    for lang in LANGS:
        title = str(row["Tiêu đề "+lang]).strip()
        if not title or len(title)>220 or "<" in title or ">" in title:
            raise ValueError("invalid title "+lang)
        p = SafeBody()
        p.feed(str(row["Nội dung "+lang]))
        p.close()
        t = " ".join(p.text)
        if p.stack or p.counts["h1"] != 1 or p.counts["h2"]<2 or p.counts["h3"]<1:
            raise ValueError("invalid heading structure "+lang)
        if not BRAND.search(t):
            raise ValueError("missing brand "+lang)
        # V5.1: check both canonical hotlines after safe legacy normalization.
        if not re.search(r"(?<!\d)\+84377522800(?!\d)", t) or not re.search(r"(?<!\d)\+84918090590(?!\d)", t):
            raise ValueError("missing canonical hotline "+lang)
        if lang=="KO" and re.search(r"[\u4e00-\u9fff]", t):
            raise ValueError("Korean content contains Han characters")
        if lang=="ZH" and re.search(r"vũng tàu", str(row.get("Từ khóa","")), re.I):
            if not re.search(r"头顿|頭頓|Vũng\s*Tàu|Vung\s*Tau", t, re.I) and re.search(r"富国|富國|美奈", t):
                raise ValueError("possible incorrect Vung Tau translation; review required")
        if lang in ("VI","EN") and len(t.split()) < (1000 if lang=="VI" else 600):
            raise ValueError("insufficient words "+lang)
        if lang=="ZH" and len(re.findall(r"[\u4e00-\u9fff]",t))<700:
            raise ValueError("insufficient Chinese text")
        if lang=="KO" and len(re.findall(r"[\uac00-\ud7af]",t))<900:
            raise ValueError("insufficient Korean text")
        if re.search(r"100%\s*(?:hài lòng|satisfaction)|guaranteed punctuality|sân bay Lộc Phát",t,re.I):
            raise ValueError("unverified claim or invalid airport name")
        meta = " ".join(t.split())[:157].rstrip()
        result[lang] = (title, "".join(p.parts), meta, t)
    return result

def shingles(value, lang):
    s = unicodedata.normalize("NFKC",clean(value)).casefold()
    if lang=="ZH":
        words=list(re.sub(r"[\W_]+","",s))
        width=8
    else:
        words=re.findall(r"[^\W_]+",s,flags=re.UNICODE)
        width=4
    return {tuple(words[i:i+width]) for i in range(max(1,len(words)-width+1))} if words else set()

def similar(a,b,threshold):
    return bool(a and b and len(a & b)/max(len(a),len(b))>=threshold)

def filename(slug,lang):
    return slug+("" if lang=="VI" else "-"+lang.lower())+".html"

def render(slug,lang,article):
    title,body,meta,_=article
    e=lambda s:html.escape(s,quote=True)
    url=BASE+"bai-viet/"+filename(slug,lang)
    alternate="".join('<link rel="alternate" hreflang="'+code+'" href="'+BASE+'bai-viet/'+filename(slug,l)+'">\n' for l,code in LANGS.items())
    alternate+='<link rel="alternate" hreflang="x-default" href="'+BASE+'bai-viet/'+filename(slug,"VI")+'">'
    guide,photo,contact=LABELS[lang]
    home="../" if lang=="VI" else "../"+lang.lower()+"/"
    langlinks=" · ".join('<a href="'+filename(slug,l)+'">'+l+'</a>' for l in LANGS)
    return f'''<!doctype html>
<html lang="{LANGS[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} | BIỂN ĐÔNG CAR TRAVEL</title><meta name="description" content="{e(meta)}">
<meta name="robots" content="index,follow"><link rel="canonical" href="{url}">{alternate}
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(meta)}"><meta property="og:url" content="{url}"><meta property="og:type" content="article"><meta property="og:image" content="{BASE+IMAGE}">
<link rel="stylesheet" href="../style.css">
<style>body{{font-family:system-ui,sans-serif;line-height:1.65;margin:0;background:#101010;color:#eee}}a{{color:#f1cf89}}header,main,footer{{max-width:850px;margin:auto;padding:20px}}h1,h2,h3{{color:#f1cf89}}figure{{margin:20px 0}}figure img{{max-width:100%;height:auto;max-height:420px;object-fit:contain}}figcaption{{color:#ccc}}nav{{display:flex;flex-wrap:wrap;gap:8px}}</style>
</head><body><header><a href="{home}">BIỂN ĐÔNG CAR TRAVEL</a> · <a href="./?lang={lang.lower()}">{guide}</a><nav aria-label="Languages">{langlinks}</nav></header>
<main><article>{body}<figure><img src="../{IMAGE}" alt="{photo}" loading="lazy" decoding="async"><figcaption>{photo}</figcaption></figure></article>
<p>{contact}: <a href="tel:+84377522800">+84377522800</a> · <a href="tel:+84918090590">+84918090590</a> · <a href="https://wa.me/84377522800">WhatsApp</a></p></main>
<footer><a href="{home}">BIỂN ĐÔNG CAR TRAVEL</a></footer></body></html>
'''

def build(root, rows, published=(), limit=2, auto_quality_gate=False):
    root=Path(root)
    directory=root/"bai-viet"
    index=directory/"index.html"
    source=index.read_text(encoding="utf-8")
    match=CATALOG.search(source)
    if not match:
        raise RuntimeError("Existing static article catalog not found")
    catalog=json.loads(match[1])
    sitemap=root/"sitemap.xml"
    original_xml=sitemap.read_text(encoding="utf-8")
    original_urls=[el.text for el in ET.fromstring(original_xml).findall("{*}url/{*}loc")]
    urls=set(original_urls)
    if not urls or len(urls)!=len(original_urls) or any(not u or not u.startswith(BASE) for u in urls) or not (root/IMAGE).is_file():
        raise RuntimeError("Existing sitemap or reference photo missing")
    static_slugs={p.stem for p in directory.glob("*.html")}
    existing_by_lang={l:[] for l in LANGS}
    for entry in catalog:
        lang=str(entry.get("lang","")).upper()
        href=str(entry.get("href",""))
        if lang not in existing_by_lang or not re.fullmatch(r"[a-zA-Z0-9-]+\.html",href):
            continue
        path=directory/href
        if not path.is_file():
            raise RuntimeError("Existing catalog references missing page")
        text=path.read_text(encoding="utf-8")
        main=re.search(r"<main\b[^>]*>([\s\S]*?)</main>",text,re.I)
        existing_by_lang[lang].append((shingles(entry.get("title",""),lang),shingles(main[1] if main else text,lang)))
    published_keywords={keyword_key(x.get("keyword","")) for x in published if x.get("keyword")}
    for x in published:
        lang=str(x.get("lang","vi")).upper()
        if lang in existing_by_lang:
            existing_by_lang[lang].append((shingles(x.get("title",""),lang),shingles(x.get("content",""),lang)))
        if x.get("slug"):
            static_slugs.add(str(x["slug"]))
    approved=[]
    for n,row in rows:
        status=str(row.get("Trạng thái","")).strip()
        # V5.1 writes the quality-gate result as “Đạt kiểm duyệt”.
        # Accept it only when the numeric score is at least 85; preserve
        # the existing strict path for manually approved rows.
        raw_score=row.get("Điểm chất lượng", row.get("diem", 0))
        try:
            score=float(str(raw_score).replace(",",".")) 
        except (TypeError, ValueError):
            score=0
        v51_approved=status=="Đạt kiểm duyệt" and score>=85
        if status=="Đã duyệt" or v51_approved or (auto_quality_gate and status=="Chờ duyệt"):
            approved.append((n,{**row,"Trạng thái":"Chờ duyệt"}))
        else:
            approved.append((n,{**row,"Trạng thái":"Không chọn xuất bản"}))
    accepted,rejected=prepare_rows(approved,static_slugs)
    plan=[]
    planned_files=set()
    for number,row in accepted:
        if len(plan)>=limit:
            break
        key=keyword_key(row["Từ khóa"])
        slug=slug_key(key)
        if key in published_keywords:
            rejected.append((number,"matches a published Firestore keyword"))
            continue
        try:
            articles=validate(row)
        except (ValueError,KeyError) as e:
            rejected.append((number,str(e)))
            continue
        conflict=False
        for lang,(title,body,meta,t) in articles.items():
            a,b=shingles(title,lang),shingles(t,lang)
            if any(similar(a,c,.85) or similar(b,d,.65) for c,d in existing_by_lang[lang]):
                conflict=True
        if conflict:
            rejected.append((number,"near-duplicate existing article"))
            continue
        files=[filename(slug,l) for l in LANGS]
        if any(f in planned_files or (directory/f).exists() or BASE+"bai-viet/"+f in urls for f in files):
            rejected.append((number,"existing path or sitemap URL"))
            continue
        plan.append((slug,articles))
        planned_files.update(files)
        for lang,(title,body,meta,t) in articles.items():
            existing_by_lang[lang].append((shingles(title,lang),shingles(t,lang)))
    # Plan whole language groups before making local writes. Git commit is the release boundary.
    newurls=[]
    for slug,articles in plan:
        for lang,article in articles.items():
            name=filename(slug,lang)
            with (directory/name).open("x",encoding="utf-8") as out:
                out.write(render(slug,lang,article))
            catalog.insert(0,{"title":article[0],"meta":article[2],"lang":lang.lower(),"href":name})
            newurls.append(BASE+"bai-viet/"+name)
    if newurls:
        encoded=json.dumps(catalog,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c").replace(">","\\u003e").replace("&","\\u0026").replace("\u2028","\\u2028").replace("\u2029","\\u2029")
        index.write_text(source[:match.start(1)]+encoded+source[match.end(1):],encoding="utf-8")
        extra="".join("  <url><loc>"+u+"</loc></url>\n" for u in newurls)
        if original_xml.count("</urlset>")!=1:
            raise RuntimeError("Unexpected sitemap structure")
        updated=original_xml.replace("</urlset>",extra+"</urlset>")
        actual=[x.text for x in ET.fromstring(updated).findall("{*}url/{*}loc")]
        if len(set(actual))!=len(actual) or set(actual)!=urls|set(newurls):
            raise RuntimeError("Invalid generated sitemap")
        sitemap.write_text(updated,encoding="utf-8")
    return {"topics":len(plan),"pages":len(newurls),"rejected":rejected}

def main():
    import gspread
    from google.cloud import firestore
    from google.oauth2 import service_account
    from sync_seo_sheet_to_firestore import SCOPES
    if os.environ.get("SEO_STATIC_BUILD_ALLOWED")!="true":
        raise RuntimeError("Build gate is disabled")
    info=json.loads(os.environ["SEO_SYNC_SERVICE_ACCOUNT"])
    creds=service_account.Credentials.from_service_account_info(info,scopes=SCOPES)
    sheet=gspread.authorize(creds).open_by_key(os.environ["SEO_SHEET_ID"]).worksheet(os.environ.get("SEO_SHEET_TAB","Trang tính1"))
    values=sheet.get_all_values()
    if not values:
        raise RuntimeError("Empty SEO sheet")
    headers=[str(h).strip() for h in values[0]]
    if len(headers)!=len(set(headers)) or not {"Từ khóa","Trạng thái","Điểm chất lượng"}.issubset(headers):
        raise RuntimeError("Missing or duplicate SEO headers")
    rows=[(i,dict(zip(headers,v))) for i,v in enumerate(values[1:],2)]
    db=firestore.Client(project=os.environ["FIREBASE_PROJECT_ID"],credentials=creds)
    # Read only; never change existing drafts, published documents, or Sheets.
    published=[x.to_dict() for x in db.collection("articles").where("status","==","published").stream()]
    report=build(Path(__file__).resolve().parents[1],rows,published,limit=2,auto_quality_gate=os.environ.get("SEO_V5_QUALITY_GATE")=="enabled")
    print(json.dumps(report,ensure_ascii=False))
if __name__=="__main__":
    main()
