# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""En yakın komşular: kesin ve yaklaşık arama   (2-hesapla.py çağırır, test/komsu.py denetler)

Benzerlik = .5 · anlam (LSA) + .8 · ortak sözcük (1024 kovalı taslak). Kesin arama her kaydı bütün kayıtlarla karşılaştırır,
süresi kayıt sayısının karesiyle artar. Yaklaşık arama kayıtları anlamca yakın hücrelere böler ve her hücreyi yalnızca
kendisine en yakın hücrelerle karşılaştırır. Ardından bulunan komşuların komşularına ve onu komşu seçenlere de bakar: hücre
sınırında kalanların eksiği böyle tamamlanır. Puan aynı puandır; eksik kalan yalnızca hiç bakılmayan komşulardır.
"""
import numpy as np

TASLAK, AGIR_Z, AGIR_K = 1024, .5, .8


class Taslak:
    """Seyrek satırlardan istenen kayıtların sözcük taslağını üretir; tamamı belleğe açılmaz."""
    def __init__(self, sat, sut, deg, V, N, soz, rng):
        self.kova = rng.integers(0, TASLAK, V); self.isa = np.where(soz, rng.choice([-1, 1], V), 0).astype(np.float32)
        self.sut, self.deg, self.uc = sut, deg, np.r_[0, np.cumsum(np.bincount(sat, minlength=N))]

    def __call__(self, ids):
        a, boy = self.uc[ids], self.uc[ids + 1] - self.uc[ids]
        w = np.repeat(a - np.r_[0, np.cumsum(boy[:-1])], boy) + np.arange(boy.sum()); t = self.sut[w]
        K = np.zeros((len(ids), TASLAK), np.float32); np.add.at(K, (np.repeat(np.arange(len(ids)), boy), self.kova[t]), self.deg[w] * self.isa[t])
        K /= np.linalg.norm(K, axis=1, keepdims=True) + 1e-9; return K


def sec(S, n):
    p = np.argpartition(-S, n, axis=1)[:, :n]; v = np.take_along_axis(S, p, 1); o = np.argsort(-v, 1)
    return np.take_along_axis(p, o, 1), np.take_along_axis(v, o, 1)


def kesin(Z, taslak, n, soru=None, tam=250_000):
    """soru verilirse yalnızca o kayıtların komşuları; yaklaşık aramanın isabeti bununla ölçülür"""
    N = len(Z); hepsi = soru is None; soru = np.arange(N) if hepsi else soru; kom = np.zeros((len(soru), n), np.int32)
    K = taslak(np.arange(N)) if N <= tam else None
    if K is not None:
        for a in range(0, len(soru), 1000):
            q = soru[a:a+1000]; q_ = slice(a, a + 1000) if hepsi else q
            S = AGIR_Z * (Z[q_] @ Z.T) + AGIR_K * (K[q_] @ K.T); S[np.arange(len(q)), q] = -1; kom[a:a+1000] = sec(S, n)[0]
        return kom
    Kq, i = taslak(soru), np.arange(len(soru))[:, None]; en = np.full((len(soru), n), -2, np.float32)   # büyük veride yalnızca örnek sorular için; her dilimden en iyi n aday taşınır
    for b in range(0, N, 20_000):
        s = min(N, b + 20_000); S = AGIR_Z * (Z[soru] @ Z[b:s].T) + AGIR_K * (Kq @ taslak(np.arange(b, s)).T)
        w = np.flatnonzero((soru >= b) & (soru < s)); S[w, soru[w] - b] = -1
        S = np.c_[en, S]; p, en = sec(S, n); kom = np.where(p < n, kom[i, np.minimum(p, n - 1)], p - n + b)
    return kom


def yaklasik(Z, taslak, n, kume, aday=20_000, tur=1, boy=400, yaz=lambda *a: None):
    """kume(X, k): (hücre numarası, merkezler). aday: bir hücrenin karşılaştırılacağı kayıt sayısı; tur: komşunun komşusuna bakma sayısı"""
    N = len(Z); H = max(2, N // boy); h, M = kume(Z, H); sira = np.argsort(h, kind="stable"); say = np.bincount(h, minlength=H); bas = np.r_[0, np.cumsum(say)]
    Zs = Z[sira]; Ks = np.zeros((N, TASLAK), np.int8); ol = np.zeros((N, 1), np.float32)   # taslak 4 bayt yerine 1 bayt: milyon kayıtta 5 GB yerine 1,2 GB
    for a in range(0, N, 20_000):
        K = taslak(sira[a:a+20_000]); o = np.abs(K).max(1, keepdims=True).clip(1e-9) / 127; Ks[a:a+20_000] = np.round(K / o); ol[a:a+20_000] = o
    yaz(f"{H} hücre hazır"); kom = np.zeros((N, n), np.int32)   # buradan sonra bütün numaralar hücre sırasındadır
    def bak(a, b, ia):   # a..b arasındaki kayıtları ia ile karşılaştırır; ia sıralıdır ve a..b'yi içerir
        ZA, KA = Zs[ia], Ks[ia].astype(np.float32) * ol[ia]
        for q in range(a, b, 2000):
            r = min(b, q + 2000); S = AGIR_Z * (Zs[q:r] @ ZA.T) + AGIR_K * ((Ks[q:r].astype(np.float32) * ol[q:r]) @ KA.T); S[np.arange(r - q), np.searchsorted(ia, np.arange(q, r))] = -1
            kom[q:r] = ia[sec(S, n)[0]]
    for c in range(H):
        a, b = bas[c], bas[c + 1]
        if a == b: continue
        # hücredeki kayıtların en yakın bulduğu hücreler, oy sayısına göre
        u = Zs[a:b] @ M.T; p = np.argpartition(-u, min(24, H - 1), axis=1)[:, :min(24, H)]; oy = np.bincount(p.ravel(), np.take_along_axis(u, p, 1).ravel().clip(0), H) + 1e-3 * u.mean(0); oy[c] = np.inf
        g = np.argsort(-oy); g = np.sort(g[:max(1, np.searchsorted(np.cumsum(say[g]), min(N, max(aday, n + 1))) + 1)])
        bak(a, b, np.concatenate([np.arange(bas[x], bas[x + 1]) for x in g]))
        if c % 200 == 199: yaz(f"komşu {b}/{N}")
    for t in range(tur):
        eski = kom.copy(); ters = np.argsort(eski.ravel(), kind="stable") // n; tu = np.r_[0, np.cumsum(np.bincount(eski.ravel(), minlength=N))]   # ters: kaydı komşu seçenler
        for c in range(H):
            for a in range(bas[c], bas[c + 1], 500):   # küçük dilim: ortak aday kümesi büyümesin
                b = min(bas[c + 1], a + 500); y = np.unique(np.concatenate([eski[a:b].ravel(), ters[tu[a]:tu[b]]])); bak(a, b, np.unique(np.concatenate([np.arange(a, b), y, eski[y].ravel()])))
            if c % 200 == 199: yaz(f"{t + 1}. tamamlama {b}/{N}")
    son = np.empty_like(kom); son[sira] = sira[kom]; return son
