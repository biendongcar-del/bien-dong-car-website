#!/usr/bin/env python3
"""Offline tests for the existing sheet importer; no credentials needed."""
import unittest
from seo_preflight import prepare_rows

def row(keyword="Tuyến thử", score="85"):
    result = {"Từ khóa": keyword, "Trạng thái": "Chờ duyệt", "Điểm chất lượng": score}
    for lang in ("VI", "EN", "ZH", "KO"):
        result["Tiêu đề "+lang] = "Test title "+lang
        result["Nội dung "+lang] = "<p>Test body "+lang+"</p>"
    return result

class PreflightTests(unittest.TestCase):
    def test_complete(self):
        accepted, rejected = prepare_rows([(2, row())])
        self.assertEqual(len(accepted), 1)
        self.assertEqual(rejected, [])
    def test_missing_language(self):
        data = row()
        data["Nội dung KO"] = ""
        self.assertEqual(len(prepare_rows([(2, data)])[0]), 0)
    def test_score(self):
        for score in ("84", "", "NaN", "101", "bad"):
            self.assertEqual(len(prepare_rows([(2, row(score=score))])[0]), 0)
    def test_duplicate(self):
        self.assertEqual(len(prepare_rows([(2, row("Tuyến thử")), (3, row(" TUYẾN   THỬ "))])[0]), 0)
    def test_status(self):
        data = row()
        data["Trạng thái"] = "Cần chỉnh sửa"
        self.assertEqual(len(prepare_rows([(2, data)])[0]), 0)
    def test_static_slug_collision(self):
        self.assertEqual(len(prepare_rows([(2, row("Tuyen thu"))], {"tuyen-thu"})[0]), 0)

if __name__ == "__main__":
    unittest.main()
