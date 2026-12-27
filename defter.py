# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Ekleme defteri: her kaydın veri kümesine ilk girdiği gün   (2-hesapla.py çağırır)

Uygulama, izlenen konularda "son bakışınızdan beri eklenenler"i buradan bulur. Defterin aslı veri/eklendi.json dosyasıdır
ve yayımlanmaz; veri/tam/eklendi.bin ondan yazılır (kayıt başına 2 bayt: 1 Ocak 2020'den bu yana gün).
Tanınan kaydın günü hiç değişmez. Yeni kayda hesabın yapıldığı gün yazılır; indirme günü yazılsaydı, eski bir
indirmeden gelen kayıt kullanıcıya hiç bildirilmezdi.

Defteri olmayan hazır veri için parca.py kur() işlevini bir kez çağırır; var olan defter değişmez.
"""
import array, datetime, json, pathlib, sys

KOK, SIFIR = pathlib.Path(__file__).resolve().parent, datetime.date(2020, 1, 1)
gun_no = lambda t: (datetime.date.fromisoformat(t) - SIFIR).days
def isle(kimlik, defter, bugun):
    """(güncel defter, kayıt sırasına göre günler, en son ekleme tarihi). Haritadan çıkan kayıt defterde kalır: dönerse yeni sayılmaz."""
    defter = dict(defter)
    # aynı gün ikinci kez veri eklenirse ya da saat geri kaldıysa: yeni gün, önceki eklemeden sonra olmalı
    if defter and any(k not in defter for k in kimlik): bugun = max(bugun, (datetime.date.fromisoformat(max(defter.values())) + datetime.timedelta(1)).isoformat())
    for k in kimlik: defter.setdefault(k, bugun)
    return defter, [gun_no(defter[k]) for k in kimlik], max(defter[k] for k in kimlik)
def yaz(kimlik, bugun, cikti, dosya=KOK / "veri" / "eklendi.json"):
    defter = json.loads(dosya.read_text(encoding="utf-8")) if dosya.exists() else {}
    yeni, gun, son = isle(kimlik, defter, bugun)
    g = dosya.with_suffix(".yeni"); g.write_text(json.dumps(yeni, separators=(",", ":")), encoding="utf-8"); g.replace(dosya)   # yarıda kesilirse eski defter durur
    a = array.array("H", gun)
    if sys.byteorder == "big": a.byteswap()
    (cikti / "eklendi.bin").write_bytes(a.tobytes()); return son
def kur(V):
    """V: 2-hesapla.py çıktısı olan klasör"""
    o = json.loads((V / "ozet.json").read_text(encoding="utf-8")); d = array.array("d", (V / "kimlik.bin").read_bytes()); o["bilgi"]["eklendi"] = yaz([f"W{int(x)}" for x in d], o["bilgi"]["alindi"], V)
    (V / "ozet.json").write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"); print("ekleme defteri:", len(d), "kayıt, son ekleme", o["bilgi"]["eklendi"])
