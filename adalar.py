# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Konuları sekiz bilim alanının adalarına yerleştirir (veri/tam/ içindeki dugum.bin ve ozet.json).

2-hesapla.py sonunda kendiliğinden çalışır. Tek başına da çalışır: .venv/Scripts/python -I -X utf8 adalar.py
Konular kendi adasında benzerlik haritasındaki göreli yerini korur; kayıtlar konusuyla birlikte taşınır. Adaların
arasındaki uzaklık okunaklılık içindir, benzerlik ölçüsü değildir. Adalar arası yaylar gerçek benzerlik bağlarının sayısıdır.
"""
import json, pathlib, runpy
import numpy as np

KOK = pathlib.Path(__file__).resolve().parent; VERI = KOK / "veri" / "tam"
O = json.loads((VERI / "ozet.json").read_text(encoding="utf-8"))
ham = bytearray((VERI / "dugum.bin").read_bytes())
N, K, A = O["n"], len(O["konu"]), len(O["ana"]); T = N + K + A
P = np.frombuffer(ham, "<f4", T * 2).reshape(T, 2).astype(float)
kom = np.frombuffer(ham, "<u4", N * 8, T * 8).reshape(N, 8)
etk = np.frombuffer(ham, "<u2", N, T * 8 + N * 32).astype(int)
R = np.array([k["r"] for k in O["konu"]]); g = np.array([k["g"] for k in O["konu"]]); ana = np.array([k["ana"] for k in O["konu"]]); say = np.array([k["say"] for k in O["konu"]])
X0 = P[N:N+K].copy(); X = X0.copy(); rng = np.random.default_rng(2026)
grup = [h for h in range(8) if (g == h).any()]


def ayir(X, r, bosluk, tur, cek, en=(1., 1.)):
    """Diskleri üst üste binmeyecek biçimde merkeze toplar."""
    for t in range(tur):
        X -= X.mean(0) * .5 + X * cek * np.array(en) * (1 - t / tur)
        d = X[:, None] - X[None]; u = np.sqrt((d ** 2).sum(2)) + 1e-9
        ust = np.clip((r[:, None] + r[None]) * bosluk - u, 0, None); np.fill_diagonal(ust, 0)
        X += np.clip((d / u[..., None] * ust[..., None]).sum(1) * .3, -.04, .04)
    return X


M, yari = np.zeros((len(grup), 2)), np.zeros(len(grup))
for q, h in enumerate(grup):
    i = np.flatnonzero(g == h); M[q] = np.average(X0[i], axis=0, weights=say[i])
    # aynı bölgenin konuları birbirine biraz daha yakın başlar
    b = np.stack([[X0[i][ana[i] == a].mean(0)] for a in ana[i]])[:, 0]; x = (X0[i] * .6 + b * .4 - M[q]) * .8
    X[i] = x = ayir(x + rng.normal(0, 1e-3, x.shape), R[i], .88, 500, .03, (1., 1.25)); yari[q] = np.percentile(np.linalg.norm(x, axis=1) + R[i], 96)
M = (M - M.mean(0)) * np.array([1.7, 1.]); M = ayir(M, yari, 1.1, 3000, .012, (.45, 1.))
for q, h in enumerate(grup): X[g == h] += M[q]
X -= (X.max(0) + X.min(0)) / 2; olcek = np.abs(X).max(); X /= olcek; R2 = R / olcek

yer = (P[:N] - X0[etk]) / R[etk, None]; uz = np.linalg.norm(yer, axis=1, keepdims=True) + 1e-9
yer *= np.where(uz > 1.35, (1.05 + .5 * rng.random((N, 1)) ** 2) / uz, 1)      # iki konu arasında duranlar kendi adasında kalsın
P[:N] = X[etk] + yer * R2[etk, None]; P[N:N+K] = X
for a in range(A):
    i = np.flatnonzero(ana == a); h = np.bincount(g[i], weights=say[i]).argmax(); j = i[g[i] == h]; P[N+K+a] = np.average(X[j], axis=0, weights=say[j]); O["ana"][a]["g"] = int(h)

# adalar arası en güçlü konu çiftleri: birbirine komşu kayıt sayısı
c = np.bincount((np.repeat(etk, 8) * K + etk[kom.ravel()]), minlength=K * K).reshape(K, K); c = c + c.T; c[g[:, None] == g[None]] = 0
u, v = np.unravel_index(np.argsort(-np.triu(c), axis=None)[:420], c.shape); O["yay"] = [[int(a), int(b), int(c[a, b])] for a, b in zip(u, v) if c[a, b] > 1]
for k, r in zip(O["konu"], R2): k["r"] = round(float(r), 5)
# aynalama uzaklıkları değiştirmez: ekranın sağ üstündeki renk kutusunun altında en az kayıt kalan yön seçilir
def ortulen(y): Q = P[:N] * y; e = np.abs(Q).max(0); return int(((Q[:, 0] > .52 * e[0]) & (Q[:, 1] < -.36 * e[1])).sum())
yon = min(((a, b) for a in (1, -1) for b in (1, -1)), key=ortulen); P *= yon
ham[:T * 8] = P.astype("<f4").tobytes()
(VERI / "dugum.bin").write_bytes(ham); (VERI / "ozet.json").write_text(json.dumps(O, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("adalar bitti; genişlik, yükseklik", np.round(np.ptp(X, 0), 2), "yay", len(O["yay"]))
runpy.run_path(str(KOK / "parca.py"))["calistir"]()
