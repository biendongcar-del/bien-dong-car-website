import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from build_seo_static_pages import BASE, IMAGE, LANGS, build

def row(keyword="Chuyến thử nghiệm riêng", status="Đã duyệt", seed="alpha"):
    d={"Từ khóa":keyword,"Trạng thái":status,"Điểm chất lượng":"95"}
    for l in LANGS:
        title=f"Guide {seed} {l}"
        if l=="ZH":
            body="中文旅行服务说明参考" * 90
        elif l=="KO":
            body="한국어차량여행안내설명" * 100
        else:
            body=" ".join(seed+str(i) for i in range(1100))
        d["Tiêu đề "+l]=title
        d["Nội dung "+l]=f"<h1>{title}</h1><h2>Info</h2><h3>Details</h3><p>{body}</p><h2>Contact</h2><p>BIEN DONG CAR TRAVEL 0377 522 800 · 0918 090 590</p>"
    return d

class StaticTests(unittest.TestCase):
    def setUp(self):
        self.temp=TemporaryDirectory()
        self.root=Path(self.temp.name)
        (self.root/"bai-viet").mkdir()
        self.index=self.root/"bai-viet/index.html"
        self.index.write_text('<script>const staticArticles = [];</script>')
        self.sitemap=self.root/"sitemap.xml"
        self.sitemap.write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+BASE+'</loc></url></urlset>')
        img=self.root/IMAGE
        img.parent.mkdir()
        img.write_bytes(b"fixture")
    def tearDown(self):
        self.temp.cleanup()
    def test_complete_group_and_sitemap(self):
        result=build(self.root,[(2,row())])
        self.assertEqual(result["pages"],4)
        for name in ("chuyen-thu-nghiem-rieng","chuyen-thu-nghiem-rieng-en","chuyen-thu-nghiem-rieng-zh","chuyen-thu-nghiem-rieng-ko"):
            page=self.root/"bai-viet"/(name+".html")
            text=page.read_text()
            self.assertIn('rel="canonical" href="'+BASE+"bai-viet/"+page.name,text)
            self.assertIn("+84377522800",text)
            self.assertEqual(text.count('hreflang='),5)
            self.assertIn(page.name,self.sitemap.read_text())
        self.assertEqual(build(self.root,[(2,row())])["pages"],0)
        self.assertEqual(len(list((self.root/"bai-viet").glob("*.html"))),5)
    def test_default_does_not_publish_pending(self):
        self.assertEqual(build(self.root,[(2,row(status="Chờ duyệt"))])["pages"],0)
    def test_opt_in_quality_gate(self):
        self.assertEqual(build(self.root,[(2,row(status="Chờ duyệt"))],auto_quality_gate=True)["pages"],4)
    def test_missing_language_blocks_whole_group(self):
        r=row();r["Nội dung KO"]=""
        self.assertEqual(build(self.root,[(2,r)])["pages"],0)
    def test_unsafe_html_blocks_whole_group(self):
        r=row();r["Nội dung VI"] += '<script>alert(1)</script>'
        self.assertEqual(build(self.root,[(2,r)])["pages"],0)
    def test_existing_firestore_article_not_republished(self):
        self.assertEqual(build(self.root,[(2,row())],published=[{"keyword":"CHUYẾN THỬ NGHIỆM RIÊNG","lang":"vi"}])["pages"],0)
    def test_near_duplicate(self):
        self.assertEqual(build(self.root,[(2,row("Một chủ đề")), (3,row("Chủ đề khác"))])["pages"],4)
    def test_low_score_blocks(self):
        r=row();r["Điểm chất lượng"]="84"
        self.assertEqual(build(self.root,[(2,r)])["pages"],0)
    def test_duplicate_in_noneligible_row(self):
        self.assertEqual(build(self.root,[(2,row()),(3,row(status="Đã đăng"))])["pages"],0)
    def test_invalid_existing_sitemap_blocks_before_writes(self):
        self.sitemap.write_text('<urlset><url><loc>'+BASE+'</loc></url><url><loc>'+BASE+'</loc></url></urlset>')
        with self.assertRaises(RuntimeError):
            build(self.root,[(2,row())])
        self.assertEqual(len(list((self.root/"bai-viet").glob("*.html"))),1)
    def test_missing_second_hotline_blocks_even_approved(self):
        r=row()
        r["Nội dung EN"]=r["Nội dung EN"].replace(" · 0918 090 590","")
        result=build(self.root,[(2,r)])
        self.assertEqual(result["pages"],0)
        self.assertIn("missing canonical hotline EN",result["rejected"][0][1])
    def test_mixed_han_in_korean_blocks(self):
        r=row()
        r["Nội dung KO"] += "<p>中文</p>"
        result=build(self.root,[(2,r)])
        self.assertEqual(result["pages"],0)
        self.assertIn("Han characters",result["rejected"][0][1])
    def test_wrong_vung_tau_translation_blocks(self):
        r=row("Thuê xe Vũng Tàu")
        r["Nội dung ZH"] += "<p>富国</p>"
        result=build(self.root,[(2,r)])
        self.assertEqual(result["pages"],0)
        self.assertIn("Vung Tau translation",result["rejected"][0][1])
    def test_correct_vung_tau_translation_allowed(self):
        r=row("Thuê xe Vũng Tàu")
        r["Nội dung ZH"] += "<p>头顿</p>"
        self.assertEqual(build(self.root,[(2,r)])["pages"],4)
    def test_existing_repository_catalog_read_only(self):
        root=Path(__file__).resolve().parents[1]
        self.assertEqual(build(root,[])["pages"],0)
if __name__=="__main__":
    unittest.main()
