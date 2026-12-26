# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Türkiye'deki kurumların şehir ve koordinatlarını OpenAlex'ten (CC0) alır → cografya/kurumlar.geojson

İleride MapLibre ile yapılacak coğrafi görünümün altyapısı. Birkaç istek yeter.
Kullanım: python -I -X utf8 3-kurum-konum.py
"""
import json, os, pathlib, time, urllib.parse, urllib.request

CIKTI = pathlib.Path(__file__).resolve().parent / "cografya"; CIKTI.mkdir(exist_ok=True)
ozellik, no = [], 1
while True:
    p = {"filter": "country_code:TR,works_count:>50", "sort": "works_count:desc", "per-page": 200, "page": no, "select": "id,ror,display_name,type,geo,works_count"}
    if os.environ.get("OPENALEX_ANAHTAR"): p["api_key"] = os.environ["OPENALEX_ANAHTAR"]
    d = json.load(urllib.request.urlopen("https://api.openalex.org/institutions?" + urllib.parse.urlencode(p), timeout=60))
    for r in d["results"]:
        g = r.get("geo") or {}
        if g.get("latitude") is None: continue   # konumu bilinmeyen kurum uydurulmaz, atlanır
        ozellik.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": [round(g["longitude"], 5), round(g["latitude"], 5)]},
                        "properties": {"id": r["id"].rsplit("/", 1)[-1], "ror": (r["ror"] or "").rsplit("/", 1)[-1], "ad": r["display_name"], "tur": r["type"], "sehir": g.get("city"), "yayin": r["works_count"]}})
    if no * 200 >= d["meta"]["count"]: break
    no += 1; time.sleep(.3)
(CIKTI / "kurumlar.geojson").write_text(json.dumps({"type": "FeatureCollection", "kaynak": "OpenAlex (CC0)", "alindi": time.strftime("%Y-%m-%d"), "features": ozellik}, ensure_ascii=False, indent=0), encoding="utf-8")
print(len(ozellik), "kurum", no, "istek")
