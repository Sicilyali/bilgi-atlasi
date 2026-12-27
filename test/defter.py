# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Ekleme defteri denemesi: python -X utf8 test/defter.py   (veri gerekmez)"""
import pathlib, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from defter import isle, yaz, gun_no
d, g, son = isle(["W1", "W2"], {}, "2026-12-26"); assert g == [gun_no("2026-12-26")] * 2 and son == "2026-12-26"
assert isle(["W2", "W1"], d, "2027-03-01") == (d, g, son)                       # yeni kayıt yoksa tarih ilerlemez
d2, g2, s2 = isle(["W3", "W1"], d, "2027-03-01"); assert g2 == [gun_no("2027-03-01"), g[0]] and s2 == "2027-03-01" and "W2" in d2
assert isle(["W1", "W2"], d2, "2027-04-01")[1] == g                              # çıkıp dönen kayıt yeni sayılmaz
assert isle(["W1", "W9"], d, "2026-12-26")[2] == "2026-12-27" == isle(["W9"], d, "2020-05-05")[2]   # aynı gün ya da geri kalmış saat
with tempfile.TemporaryDirectory() as k:
    k = pathlib.Path(k); yaz(["W1"], "2026-12-26", k, k / "d.json"); assert yaz(["W2", "W1"], "2027-01-02", k, k / "d.json") == "2027-01-02"
    b = (k / "eklendi.bin").read_bytes(); assert len(b) == 4 and int.from_bytes(b[:2], "little") - int.from_bytes(b[2:], "little") == 7
print("defter: bütün denemeler geçti")
