# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Arama dizini: web/veri/dizin.bin + dizin.json   (2-hesapla.py çağırır)

Her kayıt için başlık ve anahtar sözcüklerin bütün kökleri, özetten ise en ayırt edici 24 kök tutulur.
Kök, sözcüğün ilk 5 harfidir. Sıra, sıklık ve cümle bilgisi tutulmaz; özet bu dizinden geri kurulamaz.
web/arama.js aynı kökü üretmelidir (kokle), test/dizin.mjs denetler.
"""
import array, collections, json, math, re, sys, unicodedata
import numpy as np

UZUN, OZET, K1 = 5, 24, 3.0             # kök uzunluğu, özetten alınan kök sayısı, BM25 doygunluğu
AGIR, BOY = (4.0, 2.0, 0.6), 0.7        # başlık, anahtar sözcük, özet ağırlığı; alan uzunluğunun etkisi
YUM = {"b": "p", "d": "t", "g": "k"}    # kitap/kitabı, kanat/kanadı, ekmek/ekmeği aynı köke insin
SOZ = re.compile(r"[a-z0-9]{2,}")
# Kesme işareti ve tek harfler; kuralların açıklaması web/arama.js içindeki duzle'dedir, ikisi aynı olmalı
EK = re.compile(r"(l[ae]r)?(l[iu]k?|s[iu]z|c[iu])?(s?[iu]n?|[iu]m[iu]z)?(y[iu]|n?[iu]n|n?[iu]|[yn]?[ae]|n?[dt][ae](n|ki|kiler)?|y?l[ae]|c[ae]|y?[dt][iu]r?)?")
KESME = re.compile(r"([a-z0-9]{2,})['’‘`ʼʿʾʻ]([a-z]+)")
TEK = re.compile(r"(?<![a-z0-9])(tip|type|hepatit|hepatitis|vitamin|omega)[ -]([a-z0-9])(?![a-z0-9])|(?<![a-z0-9'’])([b-hj-np-tv-z]|a(?=[ -](?:vitam|tipi)))[ -]([a-z]{3,})")
def _kes(m):
    a, b = m[1], m[2]; return a + " " if a not in ("kur", "vak", "kit", "mer", "ser", "def") and (len(b) < 2 or EK.fullmatch(b)) else a + b
KATLA = str.maketrans("çğıöşüâîûÇĞİÖŞÜÂÎÛI", "cgiosuaiucgiosuaiui")
BIRLESIK = re.compile("[%s]+" % "".join(c for c in map(chr, range(0x300, sys.maxunicode + 1)) if unicodedata.combining(c)))   # harfin üstüne binen işaretler
def katla(s):
    s = s.translate(KATLA).lower()
    return s if s.isascii() else BIRLESIK.sub("", unicodedata.normalize("NFKD", s))
def duzle(m, tek=True):   # m: katlanmış metin
    m = KESME.sub(_kes, KESME.sub(_kes, m)); return TEK.sub(lambda x: f"{x[2]}{x[1]} {x[1]} {x[2]}" if x[1] else f"{x[3]}{x[4]} {x[4]}", m) if tek else m
def kokle(w):
    k = w[:UZUN]
    return k[:-1] + YUM[k[-1]] if len(k) == UZUN and k[-1] in YUM else k

def yaz(kayit, katla, kucuk, cikti):
    """kayit: (başlık, anahtar sözcükler, özet) üçlüleri, harita sırasıyla; üreteç de olabilir. Ara veri düz dizilerde durur: bir milyon kayıt belleğe sığsın"""
    no, bellek, gosterim = {}, {}, collections.Counter()
    def coz(m, tek=True):
        r = []
        for w in SOZ.findall(duzle(katla(m), tek)):
            j = bellek.get(w)
            if j is None: j = bellek[w] = no.setdefault(kokle(w), len(no))
            r.append(j)
        return r
    dz, ucu = [array.array("i") for _ in range(3)], [array.array("q", [0]) for _ in range(3)]   # alan başına kök numaraları ve kayıt sınırları
    for b, a, o in kayit:
        a = " . ".join(a)
        for q, l in enumerate((coz(b), coz(a), coz(o, False))): dz[q].extend(l); ucu[q].append(len(dz[q]))   # özette tek harfler çoğunlukla birim ve simgedir
        for w in re.findall(r"[^\W_]{2,}", kucuk(b + " " + a)): gosterim[w] += 1
    del bellek; N = len(ucu[0]) - 1; kok = list(no); hdf = np.zeros(len(kok), np.int64)
    for a in range(0, N, 50000):   # kök kaç kayıtta geçiyor
        s = min(N, a + 50000); y = [np.frombuffer(dz[q], np.int32)[ucu[q][a]:ucu[q][s]].astype(np.int64) + np.repeat(np.arange(s - a), np.diff(np.frombuffer(ucu[q], np.int64)[a:s+1])) * len(kok) for q in range(3)]
        hdf += np.bincount(np.unique(np.concatenate(y)) % len(kok), minlength=len(kok))
    ort = [len(dz[q]) / N for q in (0, 1)]
    ayir = [math.log(N / d) if 3 <= d < N * .15 else 0 for d in hdf.tolist()]; gj, gi, gv = array.array("i"), array.array("i"), array.array("B")
    for i in range(N):
        b, a, o = (dz[q][ucu[q][i]:ucu[q][i+1]] for q in range(3))
        t = collections.defaultdict(float)
        for q, l in enumerate((b, a)):
            for j in l: t[j] += AGIR[q] / (1 - BOY + BOY * len(l) / ort[q])
        c = collections.Counter(j for j in o if ayir[j])
        for j, n in sorted(c.items(), key=lambda x: (-x[1] * ayir[x[0]], kok[x[0]]))[:OZET]: t[j] += AGIR[2] * (1 + math.log2(min(n, 4))) / 2
        for j, v in t.items(): gj.append(j); gi.append(i); gv.append(max(1, round(15 * v / (v + K1))))
    del dz, ucu
    gj, gi, duzey = np.frombuffer(gj, np.int32), np.frombuffer(gi, np.int32), np.frombuffer(gv, np.uint8); say = np.bincount(gj, minlength=len(kok))
    sira = sorted(np.flatnonzero(say).tolist(), key=lambda j: kok[j]); yer = np.zeros(len(kok), np.int32); yer[sira] = np.arange(len(sira)); df = say[sira].astype("<u4")
    s = np.argsort(yer[gj], kind="stable"); gi, duzey = gi[s], duzey[s]; del gj, s   # kökler alfabetik, kök içinde kayıt sırası
    d = np.diff(gi, prepend=-1) - 1; bas = np.r_[0, np.cumsum(df[:-1], dtype=np.int64)]; d[bas] = gi[bas]; del gi
    boy = 1 + sum((d >= 1 << 7 * k).astype(np.int64) for k in range(1, 5)); son = np.cumsum(boy); fark = np.zeros(int(son[-1]), np.uint8)   # değişken boylu fark: 7 bit + sürüyor işareti
    for k in range(5):
        m = np.flatnonzero(boy > k); fark[son[m] - boy[m] + k] = d[m] >> 7 * k & 127 | (boy[m] > k + 1) * 128
    dz = np.append(duzey, np.zeros(len(duzey) % 2, np.uint8))
    (cikti / "dizin.bin").write_bytes(np.array([N, len(sira), len(fark)], "<u4").tobytes() + df.tobytes() + fark.tobytes() + (dz[::2] | dz[1::2] << 4).tobytes())
    # ekranda kök yerine okunur bir sözcük gösterilir: o kökün başlık ve anahtar sözcüklerde en sık geçen biçimi
    ad = {}
    for w, n in gosterim.items():
        for x in SOZ.findall(katla(w))[:1]:
            k = kokle(x)
            if n > ad.get(k, (0, ""))[0]: ad[k] = (n, w)
    (cikti / "dizin.json").write_text(json.dumps(dict(kok=" ".join(kok[j] for j in sira), ad=" ".join(ad.get(kok[j], (0, "-"))[1] if say[j] >= 10 else "-" for j in sira)), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return len(sira), int(df.sum())
