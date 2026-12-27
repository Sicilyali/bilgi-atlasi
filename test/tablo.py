# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""test/tablo.mjs'nin yazdığı CSV ve Excel dosyalarını bağımsız olarak açar: python -X utf8 test/tablo.py"""
import csv, pathlib, subprocess, tempfile, xml.etree.ElementTree as E, zipfile
BURA, A = pathlib.Path(__file__).resolve().parent, "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
with tempfile.TemporaryDirectory() as k:
    subprocess.run(["node", str(BURA / "tablo.mjs"), k], check=True); k = pathlib.Path(k)
    c = list(csv.reader(open(k / "d.csv", encoding="utf-8-sig", newline=""), delimiter=";"))
    assert c[1] == ['Şehir; "ısı" adası', "2021", "Anket\nn=120"] and c[2][0] == "'=1+1", c
    with zipfile.ZipFile(k / "d.xlsx") as z:
        assert z.testzip() is None and len(z.namelist()) == 6
        for ad in z.namelist(): E.fromstring(z.read(ad))
        s = E.fromstring(z.read("xl/worksheets/sheet1.xml")); r = [[(h.findtext(f"{A}is/{A}t") or h.findtext(f"{A}v")) for h in y] for y in s.iter(f"{A}row")]
        assert r[1] == ['Şehir; "ısı" adası', "2021", "Anket\nn=120"] and r[2] == ["=1+1", "1999", "-5 °C <b>&"] and r[3][2] == "_x005F_x0041_ 😀", r
        assert E.fromstring(z.read("xl/workbook.xml")).find(f".//{A}sheet").get("name") == "Karşı laştırma"
print("tablo dosyaları: bütün denemeler geçti")
