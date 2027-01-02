// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Bağlantı yolu: iki kayıt arasında en ucuz zincir. Sayfadan bağımsızdır, test/yol.mjs aynı kodu dener.
// Bağ türleri ayrı tutulur: 'atif' (gerçek), 'yazar' (OpenAlex yazar kimliği aynı), 'benzer' (hesaplanmış)
export const TURLER = ['atif', 'yazar', 'benzer'];
// bedel: gerçek bağ hesaplanmış bağdan ucuzdur. Herkesin bağlandığı kayıtlar (yöntem kitapları) ve çok yayınlı yazarlar pahalıdır,
// yoksa her yol aynı birkaç kayıttan geçer
// Zayıf benzerlik pahalıdır. Aynı yazarın iki çalışması konuca çok uzaksa aynı adlı iki kişi karışmış olabilir, o da pahalıdır
export const ZAYIF = .5;
const bBenzer = c => 1.4 + 3.5 * (1 - c), bYazar = (c, k) => 1.2 + .25 * Math.log(k) + 5 * Math.max(0, ZAYIF - c), ara = atif => .45 * Math.log1p(atif / 4);

// yol/q.bin (parca.py): kayıt başına başlangıç (u32), sonra bağlar: [aradaki fark << 2 | tür] [yakınlık] ve ortak yazarda [yazar] [çalışma sayısı]
export function baglar(h, n, i, kayit) {   // h: parça, n: parçadaki kayıt sayısı, i: parçadaki sırası, kayit: kendi numarası
  const b = new Uint32Array(h, 0, n + 1), u = new Uint8Array(h, 4 * n + 4), l = []; let p = b[i], j = kayit, atif = 0;
  const sayi = () => { let v = 0, k = 1, x; do { x = u[p++]; v += (x & 127) * k; k *= 128; } while (x & 128); return v; };
  for (let ilk = true; p < b[i + 1]; ilk = false) {
    const v = sayi(), t = v % 4, d = Math.floor(v / 4); j += ilk && d & 1 ? -(d + 1) / 2 : ilk ? d / 2 : d; const c = u[p++], guc = c < 50 ? (c - 50) / 50 : (c - 50) / 200;
    if (t === 0) { atif++; l.push({ j, t, guc, w: 1 }); } else if (t === 1) { const y = sayi(); l.push({ j, t, guc, w: bYazar(guc, u[p++]), y }); } else l.push({ j, t, guc, w: bBenzer(guc) });
  }
  return { l, ara: ara(atif) };
}

class Kuyruk {
  h = []; get bas() { return this.h[0]; }
  koy(u, i) { const H = this.h; let k = H.length; H.push(null); while (k) { const p = k - 1 >> 1; if (H[p][0] <= u) break; H[k] = H[p]; k = p; } H[k] = [u, i]; }
  al() { const H = this.h, t = H[0], s = H.pop(); if (H.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= s[0]) break; H[k] = H[c]; k = c; } H[k] = s; } return t; }
}

// İki uçtan birden aranır (çift yönlü Dijkstra); yalnızca sırası gelen kayıtların parçaları iner.
// V: { n, boy: parçadaki kayıt sayısı, hazir(q): inmiş parça ya da undefined, yukle([q…]): parçaları indirir }
// turler: Set; kacin: önceki yollarda kullanılan ara kayıtlar; birak(): true dönerse arama bırakılır
// Sonuç: [{ i }, { i, tur, guc, yazar? }, …], yol yoksa null, bırakıldıysa undefined. guc: iki kaydın metin yakınlığı
const TOPLU = 32;   // bir seferde istenen parça
export async function yolBul(V, a, b, turler = new Set(TURLER), kacin = new Set(), birak = () => false) {
  if (a === b) return null;
  const izin = TURLER.map(t => turler.has(t)), parca = i => i / V.boy | 0, kur = x => { const y = new Kuyruk(); y.koy(0, x); return { x, y, uz: new Map([[x, { u: 0 }]]), bit: new Map() }; };
  const A = kur(a), B = kur(b); let en = Infinity, orta = -1;
  const bulus = (i, bedel) => { const p = A.uz.get(i), q = B.uz.get(i); if (p && q && p.u + q.u + bedel < en) { en = p.u + q.u + bedel; orta = i; } };   // bedel: kaydın kendi bedeli, uçlarda 0
  for (;;) {
    for (const t of [A, B]) while (t.y.bas && t.bit.has(t.y.bas[1])) t.y.al();
    if (!A.y.bas || !B.y.bas || A.y.bas[0] + B.y.bas[0] >= en) break;   // bundan sonra bulunacak hiçbir yol daha ucuz olamaz
    const t = A.y.bas[0] <= B.y.bas[0] ? A : B, o = t === A ? B : A, q = parca(t.y.bas[1]);
    if (!V.hazir(q)) {   // sıradaki kayıtların eksik parçaları da birlikte istenir
      const g = new Map([[q, -1]]), ust = en - (A.y.bas[0] + B.y.bas[0]);   // ust: bundan uzaktaki kayda sıra gelmez
      for (const y of [A.y, B.y]) for (const [u, i] of y.h) { const p = parca(i); if (u - y.bas[0] < ust && !(g.get(p) <= u) && !V.hazir(p)) g.set(p, u); }
      const l = [...g].sort((x, y) => x[1] - y[1]).slice(0, TOPLU).map(x => x[0]);
      await V.yukle(l); if (birak()) return; continue;
    }
    const [u, i] = t.y.al(), k = baglar(V.hazir(q), Math.min(V.boy, V.n - q * V.boy), i - q * V.boy, i), kendi = i === a || i === b ? 0 : k.ara + (kacin.has(i) ? 6 : 0); t.bit.set(i, kendi); bulus(i, kendi);
    const t0 = u + (i === t.x ? 0 : kendi);
    for (const x of k.l) if (izin[x.t] && !t.bit.has(x.j) && t0 + x.w < (t.uz.get(x.j)?.u ?? Infinity)) { t.uz.set(x.j, { u: t0 + x.w, onc: i, x }); t.y.koy(t0 + x.w, x.j); if (o.bit.has(x.j)) bulus(x.j, o.bit.get(x.j)); }
  }
  if (orta < 0) return null;
  const adim = (i, x) => ({ i, tur: TURLER[x.t], guc: x.guc, ...(x.t === 1 && { yazar: x.y }) }), r = [];
  for (let i = orta; i !== a; i = A.uz.get(i).onc) r.unshift(adim(i, A.uz.get(i).x));
  for (let i = orta; i !== b;) { const { onc, x } = B.uz.get(i); r.push(adim(onc, x)); i = onc; }
  return [{ i: a }, ...r];
}
