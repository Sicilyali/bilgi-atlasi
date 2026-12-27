# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Herkese açık web sürümünü üretir → yayin/   (makale özetleri çıkarılır, kayıtlar kaynağına bağlanır)

Kullanım: python -I -X utf8 4-web-surumu.py
Yerel harita (web/) değişmez. Çıktı düz dosyalardır; herhangi bir alt klasörde çalışır, sunucu programı gerekmez.
Özet kalmadığı, ham verideki özet metinleri çıktının tamamında aranarak denetlenir; bulunursa çıktı silinir.
"""
import json, pathlib, shutil, sys

KOK = pathlib.Path(__file__).resolve().parent
WEB, CIKTI = KOK / "web", KOK / "yayin"
IZIN = {"u", "d", "y", "i", "a", "n", "c", "doi", "q"}   # yayımlanan alanlar; bunun dışındaki her şey (özet "o") atılır
if not (WEB / "veri" / "ozet.json").exists(): raise SystemExit("Harita verisi yok. Önce 2-hesapla.py çalıştırın.")
if not (WEB / "veri" / "baslik").is_dir(): raise SystemExit("web/veri eski biçimde. Önce parca.py çalıştırın.")
if CIKTI.exists(): shutil.rmtree(CIKTI)
shutil.copytree(WEB, CIKTI, ignore=shutil.ignore_patterns("ayrinti", "veri.*"))
yaz = lambda y, v: y.write_text(json.dumps(v, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
oku = lambda y: json.loads(y.read_text(encoding="utf-8"))
o = oku(WEB / "veri" / "ozet.json"); o["bilgi"]["ozetsiz"] = True; yaz(CIKTI / "veri" / "ozet.json", o)
(CIKTI / "veri" / "ayrinti").mkdir(); ozet, n, kaynakli = [], 0, 0
baslik = [x[0] for q in range((o["n"] + o["dilimB"] - 1) // o["dilimB"]) for x in oku(WEB / "veri" / "baslik" / f"{q}.json")]
for q in range((o["n"] + o["dilim"] - 1) // o["dilim"]):
    l = oku(WEB / "veri" / "ayrinti" / f"{q}.json")
    for i, r in enumerate(l):
        # özetin ortasından bir parça: başlıkta geçmeyen, ayırt edici uzunlukta
        p = r["o"][40:100]
        if len(p) == 60 and p not in baslik[q * o["dilim"] + i]: ozet.append((q, p))
        n += 1; kaynakli += not r["u"].startswith("https://openalex.org/")
    yaz(CIKTI / "veri" / "ayrinti" / f"{q}.json", [{k: v for k, v in r.items() if k in IZIN} for r in l])
for ad in ("LICENSE", "THIRD_PARTY.md"): shutil.copy(KOK / ad, CIKTI / (ad if "." in ad else ad + ".txt"))

# denetim: her özet parçası kendi dilim dosyasında; ayrıca her 50 özetten biri bütün metin dosyalarında aranır
hata = [q for q in range(len(list((CIKTI / "veri" / "ayrinti").iterdir()))) for t in [(CIKTI / "veri" / "ayrinti" / f"{q}.json").read_text(encoding="utf-8")] if '"o":' in t]
metin = {q: (CIKTI / "veri" / "ayrinti" / f"{q}.json").read_text(encoding="utf-8") for q in {q for q, _ in ozet}}
kacak = [p for q, p in ozet if json.dumps(p, ensure_ascii=False)[1:-1] in metin[q]]
genel = "\n".join(f.read_text(encoding="utf-8") for f in CIKTI.rglob("*") if f.suffix in (".json", ".js", ".html") and f.parent.name != "ayrinti")
kacak += [p for _, p in ozet[::50] if json.dumps(p, ensure_ascii=False)[1:-1] in genel]
if hata or kacak:
    shutil.rmtree(CIKTI); raise SystemExit(f"Özet kalıntısı bulundu, çıktı silindi: {len(hata)} dosya, {kacak[:5]}")
boy = [f.stat().st_size for f in CIKTI.rglob("*") if f.is_file()]
print(f"{n} kayıt, {len(ozet)} özet parçası arandı, hiçbiri çıktıda yok. Asıl kaynağa bağlı: {kaynakli}, yalnızca OpenAlex sayfasına: {n - kaynakli}")
print(f"yayin/: {len(boy)} dosya, {sum(boy) / 1e6:.0f} MB, en büyüğü {max(boy) / 1e6:.1f} MB")
