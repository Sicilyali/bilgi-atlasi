# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Yaklaşık komşu aramasını kesin aramayla karşılaştırır; harita verisi gerekmez.
Kullanım: .venv/Scripts/python -X utf8 test/komsu.py"""
import pathlib, runpy
import numpy as np

M = runpy.run_path(str(pathlib.Path(__file__).resolve().parent.parent / "komsu.py")); r = np.random.default_rng(5)
N, V, KONU, n = 6000, 3000, 60, 12
# her konunun kendi sözcük dağarcığı ve anlam yönü var; kayıtlar bunun çevresinde
konu = r.integers(0, KONU, N); boy = r.integers(5, 40, N); sat = np.repeat(np.arange(N, dtype=np.int32), boy)
sut = np.where(r.random(len(sat)) < .7, konu[sat] * 50 + r.integers(0, 50, len(sat)), r.integers(0, V, len(sat))).astype(np.int32); deg = r.random(len(sat)).astype(np.float32) + .1
Z = (r.normal(size=(KONU, 24))[konu] + r.normal(0, .5, (N, 24))).astype(np.float32); Z /= np.linalg.norm(Z, axis=1, keepdims=True)
taslak = M["Taslak"](sat, sut, deg, V, N, r.random(V) > .05, r)

tam = taslak(np.arange(N)); q = np.array([5999, 0, 17, 17]); assert np.array_equal(taslak(q), tam[q]), "istenen satırlar tam taslakla aynı olmalı"

def kume(X, k):
    C = X[np.random.default_rng(1).choice(len(X), k, replace=False)]
    for _ in range(8):
        e = (X @ C.T).argmax(1); T = np.stack([np.bincount(e, X[:, i], k) for i in range(X.shape[1])], 1).astype(np.float32); C = T / (np.linalg.norm(T, axis=1, keepdims=True) + 1e-9)
    return (X @ C.T).argmax(1), C
ayni = lambda a, b: np.mean([len(set(x) & set(y)) / n for x, y in zip(a.tolist(), b.tolist())])
K = M["kesin"](Z, taslak, n); s = np.arange(0, N, 7); assert np.array_equal(M["kesin"](Z, taslak, n, s), K[s]), "örnek sorular tam aramayla aynı olmalı"
N2 = 50000; Zb, sb, ub, db = np.tile(Z, (9, 1))[:N2], *(np.concatenate([x + (N * q if k else 0) for q in range(9)]) for x, k in ((sat, 1), (sut, 0), (deg, 0))); m = sb < N2; tb = M["Taslak"](sb[m], ub[m], db[m], V, N2, np.ones(V, bool), r)
puan = lambda k, s: np.array([(.5 * Zb[k[i]] @ Zb[s[i]] + .8 * tb(k[i]) @ tb(s[i:i+1])[0]) for i in range(len(s))]); s2 = np.array([3, 19999, 20000, 49999])   # kopyalarda eşit puan çoktur: numaralar değil puanlar karşılaştırılır
a, b = M["kesin"](Zb, tb, n, s2), M["kesin"](Zb, tb, n, s2, tam=0); assert np.allclose(puan(a, s2), puan(b, s2), atol=1e-5) and (b != s2[:, None]).all() and all(len(set(x)) == n for x in b.tolist()), "dilimli kesin arama"
hepsi = M["yaklasik"](Z, taslak, n, kume, aday=N, boy=200); assert ayni(hepsi, K) > .99, ayni(hepsi, K)   # bütün hücrelere bakınca yalnızca yuvarlama farkı kalır
az = M["yaklasik"](Z, taslak, n, kume, aday=1500, boy=200); print(f"dörtte bir aday ile %{100 * ayni(az, K):.1f}"); assert ayni(az, K) > .9
for k in (K, hepsi, az):
    assert k.shape == (N, n) and k.min() >= 0 and k.max() < N and (k != np.arange(N)[:, None]).all() and all(len(set(x)) == n for x in k.tolist()), "kendisi, yinelenen ya da geçersiz komşu"
# yarısı birbirinin aynısı olan ve tek hücreye yığılan veri de bozmamalı
Z2 = Z.copy(); Z2[:N // 2] = Z[0]; k = M["yaklasik"](Z2, taslak, n, kume, aday=100, boy=200); assert (k != np.arange(N)[:, None]).all()
print("komsu: bütün denemeler geçti")
