# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Sayfanın dosyalarını üretir: veri/tam/ (hesabın bütün çıktısı) → web/veri/ (parça parça yüklenen dosyalar)

2-hesapla.py ve adalar.py sonunda kendiliğinden çalışır. Tek başına: python -I -X utf8 parca.py
0.9.0 ve öncesinden geçerken web/veri/ bir kez veri/tam/ yerine taşınır; harita yeniden hesaplanmaz.

Kayıtlar konuya, konunun içinde atıfa göre yeniden sıralanır ve yakın konular art arda gelir: bir aramanın sonuçları,
haritada görünen yazılar ve benzer çalışmalar az sayıda parçada toplanır. Eski sıra sira.bin içindedir (0.4.0 bağlantıları).

Açılışta yalnızca ozet.json ve dugum.bin (kayıt başına 9 bayt) iner. Ötekiler gerektikçe gelir:
  baslik/   200 kayıt: başlık, yazarlar, kurumlar, OpenAlex numarası, yazar sıraları, komşular, kaynakçası, atıf yapanlar
  ayrinti/  özet parçası, DOI, dergi     ileri/  kaydın dizindeki kökleri     yazar/  yazar, çalışmaları, ortakları
  dizin/    arama dizini, köklere göre   adlar/  yazar adları dizini          kimlik/ OpenAlex numarası → kayıt
  bag.bin   yakından görünen benzerlik çizgileri      kurum.bin  kurum süzgeci ve sayılar      atif.bin  atıf görünümü
  yol/      kaydın bütün bağları: atıf, ortak yazar, benzerlik (bağlantı yolu)
"""
import array, collections, json, math, pathlib, re, runpy, shutil, time, zlib
import numpy as np

KOK = pathlib.Path(__file__).resolve().parent
BICIM, LISTE, BASLIK, KIMLIK, AYIR = 3, 16384, 200, 4096, re.compile(r"[^a-z0-9]+")


def dilimle(n, dosya=2500): return max(200, math.ceil(n / dosya / 100) * 100)   # büyük veride dosya sayısı sınırlı kalsın
def varintler(v):
    """sayılar → (baytlar, sayı başına bayt): 7 bitlik parçalar, sürüyorsa 128 biti"""
    v = np.asarray(v, np.int64); uz = np.ones(len(v), np.int64)
    for k in range(1, 9): uz += v >= 1 << 7 * k
    yer = np.cumsum(uz) - uz; c = np.empty(int(uz.sum()), np.uint8)
    for k in range(int(uz.max(initial=0))): i = np.flatnonzero(uz > k); c[yer[i] + k] = (v[i] >> 7 * k & 127) | np.where(uz[i] > k + 1, 128, 0)
    return c, uz
def basla(uz): return np.concatenate([[0], np.cumsum(uz)])   # uzunluklar → başlangıçlar (sonda toplam)
def topla(deger, bas): return np.diff(np.concatenate([[0], np.cumsum(deger)])[bas])   # grup başına toplam
def bosluk(kay, bas): d = np.diff(kay, prepend=0) - 1; i = bas[:-1][np.diff(bas) > 0]; d[i] = kay[i]; return d   # grup içinde artan sayılar → aradaki boşluk
def grupla(anahtar, deger, n):   # sıkışık liste: (başlangıçlar, değerler); anahtar içinde sıra korunur
    s = np.argsort(anahtar, kind="stable"); return np.concatenate([[0], np.cumsum(np.bincount(anahtar, minlength=n))]), np.asarray(deger)[s]


def dizin_coz(ham):
    """dizin.py'nin yazdığı tek dosya → (kök başına gönderi başlangıcı, kayıt, düzey)"""
    n, K, F = (int(x) for x in np.frombuffer(ham, "<u4", 3)); sik = np.frombuffer(ham, "<u4", K, 12).astype(np.int64); f = np.frombuffer(ham, np.uint8, F, 12 + 4 * K); z = np.frombuffer(ham, np.uint8, -1, 12 + 4 * K + F)
    son = np.flatnonzero(f < 128); bas = np.concatenate([[0], son[:-1] + 1]); uz = son - bas + 1; d = np.zeros(len(son), np.int64)
    for k in range(int(uz.max())): i = uz > k; d[i] |= (f[bas[i] + k].astype(np.int64) & 127) << 7 * k
    b = np.concatenate([[0], np.cumsum(sik)]); t = np.cumsum(d + 1); kay = t - np.repeat(np.concatenate([[0], t])[b[:-1]], sik) - 1
    duz = np.stack([z & 15, z >> 4], 1).ravel()[:len(kay)]; assert len(kay) == b[-1] and kay.max() < n
    return n, b, kay, duz


def parcala(yer, ad, veri, boy, sik, ek):
    """Köklerin bloklarını sırayla dosyalara böler: ad/0.bin … ; ad.bin: [kök, dosya sayısı], sıklık, blok boyu, dosyanın ilk kökü"""
    # bir arama on kadar kök ister; dosya küçük olursa yanında gereksiz kök az iner
    (yer / ad).mkdir(); b = basla(boy); hedef, ilk = max(LISTE, int(b[-1]) // 600), [0]
    for j in range(1, len(boy)):
        if b[j + 1] - b[ilk[-1]] > hedef: ilk.append(j)
    for q, j in enumerate(ilk): (yer / ad / f"{q}.bin").write_bytes(veri[b[j]:b[ilk[q + 1] if q + 1 < len(ilk) else len(boy)]].tobytes())
    (yer / f"{ad}.bin").write_bytes(np.concatenate([[len(boy), len(ilk)], sik, boy, ilk]).astype("<u4").tobytes())
    (yer / f"{ad}.json").write_text(json.dumps(ek, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


YAZAR_SINIR = 150   # bu kadar çok kaydı olan "yazar" büyük olasılıkla karışmış birkaç kişidir, yolda kullanılmaz
def yol_yaz(yer, N, boy, kom, atb, eser, anlam):
    """Kaydın bütün bağları, iki yönde: [fark << 2 | tür] [yakınlık] ve ortak yazarda [yazar] [çalışma sayısı]. Çözen: web/yol.js baglar()"""
    def cift(a, b): k = np.unique(np.concatenate([a * N + b, b * N + a])); return k[k // N != k % N]
    i = np.repeat(np.arange(N, dtype=np.int64), kom.shape[1]); k0, k2 = cift(atb[:, 0], atb[:, 1]), cift(i, kom.ravel().astype(np.int64)); del i
    ya, yq, ys = array.array("q"), array.array("q"), array.array("q")
    for q, l in enumerate(eser):
        if 1 < len(l) <= YAZAR_SINIR:
            for a in l:
                for b in l:
                    if a != b: ya.append(a * N + b); yq.append(q); ys.append(len(l))
    ya, yq, ys = (np.array(x, np.int64) for x in (ya, yq, ys)); s = np.lexsort((yq, ys, ya)); ya, yq, ys = ya[s], yq[s], ys[s]; s = np.diff(ya, prepend=-1) > 0; k1, yq, ys = ya[s], yq[s], ys[s]   # birkaç ortak yazar varsa en az yayınlısı
    k = np.concatenate([k0, k1, k2]); tur = np.repeat([0, 1, 2], [len(k0), len(k1), len(k2)]); Q, S = (np.concatenate([np.zeros(len(k0), np.int64), x, np.zeros(len(k2), np.int64)]) for x in (yq, ys))
    s = np.lexsort((tur, k)); k, tur, Q, S = k[s], tur[s], Q[s], S[s]; a, b = k // N, k % N; del k, k0, k1, k2, s
    uz = np.sqrt((anlam.astype(np.int32) ** 2).sum(1).clip(1)); c = np.empty(len(a), np.float32)
    for m in range(0, len(a), 500_000): x, z = a[m:m+500_000], b[m:m+500_000]; c[m:m+500_000] = np.einsum("ij,ij->i", anlam[x].astype(np.int32), anlam[z].astype(np.int32)) / uz[x] / uz[z]
    c = np.where(c < 0, np.round(50 + 50 * c), np.round(50 + 200 * c)).clip(0, 250).astype(np.uint8)   # 0–50: eksi, 50–250: 0–1
    ilk = np.diff(a, prepend=-1) > 0; d = np.diff(b, prepend=0); f = b - a; d = np.where(ilk, np.where(f < 0, -2 * f - 1, 2 * f), d)   # ilk bağ kaydın kendisine göre, ötekiler öncekine göre
    vb, vu = varintler(d << 2 | tur); qb, qu = varintler(Q); w = tur == 1; boyu = vu + 1 + np.where(w, qu + 1, 0); bas = basla(boyu); veri = np.empty(int(bas[-1]), np.uint8)
    yaz = lambda nere, n, ne: veri.__setitem__(np.repeat(nere - basla(n)[:-1], n) + np.arange(int(n.sum())), ne)
    yaz(bas[:-1], vu, vb); veri[bas[:-1] + vu] = c; yaz((bas[:-1] + vu + 1)[w], qu[w], qb[np.repeat(w, qu)]); veri[bas[1:][w] - 1] = S[w]
    kb = bas[np.searchsorted(a, np.arange(N + 1))]; yer.mkdir()
    for m in range(0, N, boy): e = min(N, m + boy); (yer / f"{m // boy}.bin").write_bytes((kb[m:e + 1] - kb[m]).astype("<u4").tobytes() + veri[kb[m]:kb[e]].tobytes())


def sirala(P, KONU, ATIF, N, K):
    """yeni sıra → eski sıra. Konular haritada birbirine en yakın olandan ilerleyerek dizilir; konunun içinde en çok atıf alan başta"""
    m = P[N:N + K].astype(np.float64); kalan = np.ones(K, bool); h = int(np.argmin(m.sum(1))); yer = np.zeros(K, np.int64)
    for q in range(K):
        yer[h] = q; kalan[h] = False
        if q < K - 1: u = ((m - m[h]) ** 2).sum(1); u[~kalan] = np.inf; h = int(np.argmin(u))
    i = np.arange(N); return np.lexsort((i * 7919 % 1009, -ATIF.astype(np.int64), yer[KONU]))   # eşit atıfta sıra rastgeleye yakın


INCE = 8191   # konum, konunun merkezine göre 14 bittir: en derin yakınlaşmada bile yarım pikselden az kayar
def dugum_yaz(P, KONU, YIL, ATIF, GRUP, BAYRAK, IC, sira, N, K):
    """Açılış dosyası. Kayıtlar konuya göre dizili olduğundan konu numarası yerine konuların sırası ve boyu yazılır. Okuyan: web/harita.js
    konu ve ana konu yerleri f4, konunun yayılımı f4, konu boyları u4, konu sırası u2, atıf u2; sonra birer bayt:
    x ve y'nin alt baytları, üst baytları, yıl (ilk yıldan), alan | bayrak << 3, veri kümesi içinden atıf"""
    M = P[N:].astype(np.float64); d = P[sira].astype(np.float64) - M[KONU]; bas = np.flatnonzero(np.diff(KONU.astype(np.int64), prepend=-1)); dizi = KONU[bas]
    assert len(np.unique(dizi)) == len(dizi) == K, "kayıtlar konuya göre dizili değil"
    yay = np.zeros(K); np.maximum.at(yay, KONU, np.abs(d).max(1)); yay = np.maximum(yay, 1e-9).astype("<f4"); q = np.round(d / yay[KONU, None].astype(np.float64) * INCE).clip(-INCE, INCE).astype(np.int64) + INCE
    ilk = int(YIL.min()); assert YIL.max() - ilk < 256 and GRUP.max() < 8 and BAYRAK.max() < 32
    return b"".join(x.tobytes() for x in (P[N:].astype("<f4"), yay, np.diff(np.append(bas, N)).astype("<u4"), np.append(dizi, ilk).astype("<u2"), ATIF.astype("<u2"),
        *((x).astype(np.uint8) for x in (q[:, 0] & 255, q[:, 1] & 255, q[:, 0] >> 8, q[:, 1] >> 8, YIL.astype(np.int64) - ilk, GRUP | BAYRAK << 3, IC))))


def uret(tam, web, yaz=print):
    D = runpy.run_path(str(KOK / "dizin.py")); katla = D["katla"]; duzle, kokle = D["duzle"], D["kokle"]
    J = lambda y: json.loads((tam / y).read_text(encoding="utf-8")); yer = web.with_name(web.name + ".yeni")
    if yer.exists(): shutil.rmtree(yer)
    yer.mkdir(parents=True)
    def Y(ad, v): (yer / ad).write_text(json.dumps(v, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    O, B, Z = J("ozet.json"), J("baslik.json"), J("yazar.json"); N, T = O["n"], O["n"] + len(O["konu"]) + len(O["ana"]); ham = (tam / "dugum.bin").read_bytes()
    kom = np.frombuffer(ham, "<u4", N * 8, T * 8).reshape(N, 8); atb = np.frombuffer((tam / "atif.bin").read_bytes(), "<u4").astype(np.int64); wn = np.frombuffer((tam / "kimlik.bin").read_bytes(), "<f8")
    assert len(ham) == T * 8 + N * 40 and len(B["b"]) == len(wn) == len(Z["kayit"]) == N, "veri/tam içindeki dosyalar birbirini tutmuyor"
    # yeni sıra: bundan sonra her şey bu sıradadır. sira: yeni → eski, yeni: eski → yeni
    P = np.frombuffer(ham, "<f4", T * 2).reshape(T, 2); q = T * 8 + N * 32; KONU, YIL, ATIF = (np.frombuffer(ham, "<u2", N, q + 2 * N * k) for k in range(3)); GRUP, BAYRAK = (np.frombuffer(ham, np.uint8, N, q + N * (6 + k)) for k in range(2))
    sira = sirala(P, KONU, ATIF, N, len(O["konu"])); yeni = np.empty(N, np.int64); yeni[sira] = np.arange(N); sl = sira.tolist()
    kom, atb, wn = yeni[kom[sira]].astype("<u4"), yeni[atb].reshape(-1, 2), wn[sira]; B = {k: [B[k][i] for i in sl] for k in ("b", "y", "k")}; kayit = [Z["kayit"][i] for i in sl]
    kb, kl = grupla(atb[:, 0], atb[:, 1], N); ab, al = grupla(atb[:, 1], atb[:, 0], N)   # kaynakçası, atıf yapanlar

    (yer / "dugum.bin").write_bytes(dugum_yaz(P, KONU[sira], YIL[sira], ATIF[sira], GRUP[sira], BAYRAK[sira], np.minimum(np.diff(ab), 255), sira, N, len(O["konu"])))
    (yer / "bag.bin").write_bytes(kom[:, :2].tobytes()); (yer / "atif.bin").write_bytes(atb.astype("<u4").tobytes()); (yer / "sira.bin").write_bytes(yeni.astype("<u4").tobytes())
    for ad, tur in (("doi.bin", "<u4"), ("eklendi.bin", "<u2")): (yer / ad).write_bytes(np.frombuffer((tam / ad).read_bytes(), tur)[sira].tobytes())
    (yer / "kurum.bin").write_bytes(np.array([len(k) for k in B["k"]], np.uint8).tobytes() + b"\0" * (-N % 4) + np.array([x for k in B["k"] for x in k], "<u4").tobytes())
    s = np.argsort(wn); (yer / "kimlik").mkdir(); O["kimlik"] = [int(wn[s[a]]) for a in range(0, N, KIMLIK)]
    for q, a in enumerate(range(0, N, KIMLIK)): i = s[a:a + KIMLIK]; (yer / "kimlik" / f"{q}.bin").write_bytes(wn[i].tobytes() + i.astype("<u4").tobytes())

    (yer / "baslik").mkdir()
    for a in range(0, N, BASLIK): Y(f"baslik/{a // BASLIK}.json", [[B["b"][i], B["y"][i], B["k"][i], int(wn[i]), kayit[i], kom[i].tolist(), kl[kb[i]:kb[i + 1]].tolist(), al[ab[i]:ab[i + 1]].tolist()] for i in range(a, min(N, a + BASLIK))])
    dl = dilimle(N); (yer / "ayrinti").mkdir(); metin, i = [None] * N, 0   # kayıtların JSON metni, yeni sırada
    for q in range((N + O["dilim"] - 1) // O["dilim"]):
        for r in J(f"ayrinti/{q}.json"):
            ad = {Z["yazar"][x][0]: x for x in reversed(Z["kayit"][i])}; r["q"] = [ad.get(y, -1) for y in r["y"]]; metin[yeni[i]] = json.dumps(r, ensure_ascii=False, separators=(",", ":")); i += 1   # q: tıklanan adın yazar sırası
    for a in range(0, N, dl): (yer / "ayrinti" / f"{a // dl}.json").write_text("[" + ",".join(metin[a:a + dl]) + "]", encoding="utf-8")
    del metin
    yaz("başlık ve ayrıntı parçaları yazıldı")

    # yazarlar: çalışmaları, en sık 25 ortağı [sıra, ortak çalışma, ad, ilk çalışması], ortak sayısı, ilk 14 ortağın kendi aralarındaki bağlar
    eser = [[] for _ in Z["yazar"]]; tek = [list(dict.fromkeys(l)) for l in kayit]
    for i in yeni.tolist():   # yazarın çalışmaları eski sırada: yıla göre
        for q in tek[i]: eser[q].append(i)
    kume = [set(e) for e in eser]; dy = dilimle(len(eser)); (yer / "yazar").mkdir()
    def ortak(q):
        c = collections.Counter(o for i in eser[q] for o in tek[i] if o != q); l = sorted(c.items(), key=lambda x: -x[1]); u = [o for o, _ in l[:14]]
        return [*Z["yazar"][q], eser[q], [[o, n, Z["yazar"][o][0], eser[o][0]] for o, n in l[:25]], len(l), [[a, b] for a in range(len(u)) for b in range(a + 1, len(u)) if not kume[u[a]].isdisjoint(kume[u[b]])]]
    for a in range(0, len(eser), dy): Y(f"yazar/{a // dy}.json", [ortak(q) for q in range(a, min(len(eser), a + dy))])
    yaz("yazar parçaları yazıldı")
    O["dilimYol"] = max(400, dl); anlam = np.frombuffer((tam / "anlam.bin").read_bytes(), np.int8, N * O["boyut"], (4 + O["boyut"]) * len(O["terim"])).reshape(N, -1)[sira]
    yol_yaz(yer / "yol", N, O["dilimYol"], kom, atb, eser, anlam); del anlam; yaz("yol parçaları yazıldı")

    # arama dizini: kök başına [boşluk << 1 | başlıkta mı] …, düzeyler (yarım bayt), başlıktaki sıraları (son baytta 128 yok)
    n, bas, kay, duz = dizin_coz((tam / "dizin.bin").read_bytes()); sz = J("dizin.json"); kokler = sz["kok"].split(" "); no = {k: j for j, k in enumerate(kokler)}; assert n == N
    kn = np.repeat(np.arange(len(kokler)), np.diff(bas)); kay = yeni[kay]; s = np.lexsort((kay, kn)); kay, duz = kay[s], duz[s]   # her kökün listesi yeni sırada artar
    bellek, uc = {}, array.array("q")   # başlıktaki her sözcük: kök * N + kayıt, sırası (son 7 bit)
    for i, b in enumerate(B["b"]):
        for p, w in enumerate(AYIR.sub(" ", duzle(katla(b))).split()):   # arama.js: duzle(b).split(" ") ile aynı sıra
            if len(w) < 2: continue
            j = bellek.get(w)
            if j is None: j = bellek[w] = no[kokle(w)]
            uc.append((j * N + i) << 7 | min(p, 127))
    uc = np.sort(np.frombuffer(uc, np.int64)); ua = uc >> 7; son = np.append(ua[1:] != ua[:-1], True); tek_ = ua[son]; r = np.searchsorted(kn * N + kay, tek_)
    assert (kay[np.minimum(r, len(kay) - 1)] == tek_ % N).all() and (kn[np.minimum(r, len(kay) - 1)] == tek_ // N).all(), "başlıktaki bir kök dizinde yok"
    var = np.zeros(len(kay), np.int64); var[r] = 1; f, uz = varintler(bosluk(kay, bas) << 1 | var); fu = topla(uz, bas); fb = basla(fu)
    pu = np.bincount(ua // N, minlength=len(kokler)); pb = basla(pu); say = np.diff(bas); zu = (say + 1) // 2; boy = fu + zu + pu; sb = basla(boy); veri = np.zeros(int(sb[-1]), np.uint8)
    veri[np.arange(len(f)) + np.repeat(sb[:-1] - fb[:-1], fu)] = f; veri[np.arange(len(uc)) + np.repeat(sb[:-1] + fu + zu - pb[:-1], pu)] = (uc & 127) | np.where(son, 0, 128)
    r = np.arange(len(kay)) - np.repeat(bas[:-1], say); z = np.repeat(sb[:-1] + fu, say) + r // 2; c = r % 2 == 0; veri[z[c]] = duz[c]; veri[z[~c]] |= duz[~c].astype(np.uint8) << 4
    parcala(yer, "dizin", veri, boy, say, sz); yaz("arama dizini parçalandı", len(kokler), "kök"); del f, uz, uc, ua, son, tek_, var, r, z, c, veri
    # ileri dizin: kaydın kökleri [boşluk << 4 | düzey]; ilk sonuçların ortak kavramları buradan bulunur
    s = np.argsort(kay, kind="stable"); ib = basla(np.bincount(kay, minlength=N)); f, uz = varintler(bosluk(kn[s], ib) << 4 | duz[s]); fb = basla(topla(uz, ib)); (yer / "ileri").mkdir()
    for a in range(0, N, dl): e = min(N, a + dl); (yer / "ileri" / f"{a // dl}.bin").write_bytes((fb[a:e + 1] - fb[a]).astype("<u4").tobytes() + f[fb[a]:fb[e]].tobytes())
    del s, f, uz, kay, duz, kn

    # yazar adları dizini: boşlukla ayrılmış ad parçaları; [boşluk << 3 | kaçıncı yazarlarda geçtiği]
    ad, uc = {}, array.array("q")
    for i, y in enumerate(B["y"]):
        for k, kisi in enumerate(katla(y).split(";")):
            for w in kisi.split(): uc.append((ad.setdefault(w, len(ad)) * N + i) << 2 | min(k, 2))
    sira_ = sorted(ad, key=lambda w: w.encode("utf-16-be")); yk = np.empty(len(ad), np.int64); yk[[ad[w] for w in sira_]] = np.arange(len(ad))   # JavaScript'in metin sırası
    uc = np.frombuffer(uc, np.int64); a = uc >> 2; a = yk[a // N] * N + a % N; s = np.argsort(a, kind="stable"); a = a[s]; ilk = np.flatnonzero(np.diff(a, prepend=-1)); m = np.bitwise_or.reduceat(1 << (uc[s] & 3), ilk); a = a[ilk]
    say = np.bincount(a // N, minlength=len(ad)); ab_ = basla(say); f, uz = varintler(bosluk(a % N, ab_) << 3 | m)
    parcala(yer, "adlar", f, topla(uz, ab_), say, {"kok": " ".join(sira_)}); yaz("yazar adları dizini", len(sira_), "ad parçası")

    damga = zlib.crc32(bytes([BICIM, LISTE >> 10]) + b"".join((tam / a).read_bytes() for a in ("dugum.bin", "dizin.bin", "baslik.json", "yazar.json", "eklendi.bin")))   # veri, biçim ya da bölme değişince parçaların adresi de değişir
    O.update(dilim=dl, dilimY=dy, dilimB=BASLIK, dilimK=KIMLIK, bicim=BICIM, surum=f"{damga:08x}"); O.pop("terim")   # terimler yalnızca hesapta gerekir
    Y("ozet.json", O)
    eski = web.with_name(web.name + ".eski")
    if eski.exists(): shutil.rmtree(eski)
    if web.exists(): web.rename(eski)
    yer.rename(web); shutil.rmtree(eski, ignore_errors=True)   # yarıda kesilirse eski dosyalar durur


def calistir(kok=KOK):
    tam, web = kok / "veri" / "tam", kok / "web" / "veri"
    if not (tam / "ozet.json").exists():
        if not (web / "baslik.json").exists(): raise SystemExit("Harita verisi yok. Önce 1-cek.py ve 2-hesapla.py çalıştırın (README.tr.md).")
        tam.parent.mkdir(exist_ok=True); shutil.move(str(web), str(tam)); print("web/veri → veri/tam taşındı")
    if not (tam / "eklendi.bin").exists(): runpy.run_path(str(KOK / "defter.py"))["kur"](tam)
    t = time.time(); uret(tam, web, lambda *a: print(f"{time.time() - t:6.1f}s", *a, flush=True))
    b = [f.stat().st_size for f in web.rglob("*") if f.is_file()]; print(f"{time.time() - t:6.1f}s web/veri: {len(b)} dosya, {sum(b) / 1e6:.0f} MB; açılışta {((web / 'dugum.bin').stat().st_size + (web / 'ozet.json').stat().st_size) / 1e6:.1f} MB")


if __name__ == "__main__": calistir()
