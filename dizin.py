# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Arama dizini: web/veri/dizin.bin + dizin.json   (2-hesapla.py çağırır)

Her kayıt için başlık ve anahtar sözcüklerin bütün kökleri, özetten ise en ayırt edici 24 kök tutulur.
Kök, sözcüğün ilk 5 harfidir. Sıra, sıklık ve cümle bilgisi tutulmaz; özet bu dizinden geri kurulamaz.
web/arama.js aynı kökü üretmelidir (kokle), test/dizin.mjs denetler.
"""
import collections, json, math, re, sys
import numpy as np

UZUN, OZET, K1 = 5, 24, 3.0             # kök uzunluğu, özetten alınan kök sayısı, BM25 doygunluğu
AGIR, BOY = (4.0, 2.0, 0.6), 0.7        # başlık, anahtar sözcük, özet ağırlığı; alan uzunluğunun etkisi
YUM = {"b": "p", "d": "t", "g": "k"}    # kitap/kitabı, kanat/kanadı, ekmek/ekmeği aynı köke insin
SOZ = re.compile(r"[a-z0-9]{2,}")
def kokle(w):
    k = w[:UZUN]
    return k[:-1] + YUM[k[-1]] if len(k) == UZUN and k[-1] in YUM else k

def yaz(kayit, katla, kucuk, cikti):
    """kayit: (başlık, anahtar sözcükler, özet) üçlüleri, harita sırasıyla"""
    no, bellek, N = {}, {}, len(kayit)
    def coz(m):
        r = []
        for w in SOZ.findall(katla(m)):
            j = bellek.get(w)
            if j is None: j = bellek[w] = no.setdefault(kokle(w), len(no))
            r.append(j)
        return r
    alan, gosterim = [], collections.Counter()
    for b, a, o in kayit:
        a = " . ".join(a); alan.append((coz(b), coz(a), coz(o)))
        for w in re.findall(r"[^\W_]{2,}", kucuk(b + " " + a)): gosterim[w] += 1
    kok = list(no); hdf = np.zeros(len(kok), np.int64)
    for x in alan:
        for j in set(x[0]) | set(x[1]) | set(x[2]): hdf[j] += 1
    ort = [sum(len(x[q]) for x in alan) / N for q in (0, 1)]; gon = [[] for _ in kok]
    ayir = [math.log(N / d) if 3 <= d < N * .15 else 0 for d in hdf.tolist()]
    for i, (b, a, o) in enumerate(alan):
        t = collections.defaultdict(float)
        for q, l in enumerate((b, a)):
            for j in l: t[j] += AGIR[q] / (1 - BOY + BOY * len(l) / ort[q])
        c = collections.Counter(j for j in o if ayir[j])
        for j, n in sorted(c.items(), key=lambda x: (-x[1] * ayir[x[0]], kok[x[0]]))[:OZET]: t[j] += AGIR[2] * (1 + math.log2(min(n, 4))) / 2
        for j, v in t.items(): gon[j].append((i, max(1, round(15 * v / (v + K1)))))
    sira = sorted((j for j in range(len(kok)) if gon[j]), key=lambda j: kok[j]); fark, duzey = bytearray(), []
    for j in sira:
        once = -1
        for i, v in gon[j]:
            d, once = i - once - 1, i; duzey.append(v)
            while d > 127: fark.append(d & 127 | 128); d >>= 7
            fark.append(d)
    if len(duzey) % 2: duzey.append(0)
    dz = np.array(duzey, np.uint8); df = np.array([len(gon[j]) for j in sira], "<u4")
    (cikti / "dizin.bin").write_bytes(np.array([N, len(sira), len(fark)], "<u4").tobytes() + df.tobytes() + bytes(fark) + (dz[::2] | dz[1::2] << 4).tobytes())
    # ekranda kök yerine okunur bir sözcük gösterilir: o kökün başlık ve anahtar sözcüklerde en sık geçen biçimi
    ad = {}
    for w, n in gosterim.items():
        for x in SOZ.findall(katla(w))[:1]:
            k = kokle(x)
            if n > ad.get(k, (0, ""))[0]: ad[k] = (n, w)
    (cikti / "dizin.json").write_text(json.dumps(dict(kok=" ".join(kok[j] for j in sira), ad=" ".join(ad.get(kok[j], (0, "-"))[1] if len(gon[j]) >= 10 else "-" for j in sira)), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return len(sira), int(df.sum())
