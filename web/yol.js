// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Bağlantı yolu: iki kayıt arasında en ucuz zincir. Sayfadan bağımsızdır, test/yol.mjs aynı kodu dener.
// Bağ türleri ayrı tutulur: 'atif' (gerçek), 'yazar' (OpenAlex yazar kimliği aynı), 'benzer' (hesaplanmış)
export const TURLER = ['atif', 'yazar', 'benzer'];
const YAZAR_SINIR = 150;   // bu kadar çok kaydı olan "yazar" büyük olasılıkla karışmış birkaç kişidir

// D: { n, kom: Uint32Array(n*8), atb: [atıf yapan, alan]…, yazar?: { b, l } kaydın yazarları l[b[i]] … l[b[i+1]-1],
//      anlam?: Int8Array(n*boyut), boyut } anlam: LSA vektörleri; bağın ne kadar güçlü olduğu buradan ölçülür
export function agKur({ n, kom, atb, yazar, anlam, boyut }) {
  const uzun = anlam && Float32Array.from({ length: n }, (_, i) => { let u = 0; for (let k = i * boyut; k < i * boyut + boyut; k++) u += anlam[k] * anlam[k]; return Math.sqrt(u || 1); });
  const yakin = (i, j) => { if (!anlam) return .6; let u = 0; for (let k = 0, a = i * boyut, b = j * boyut; k < boyut; k++) u += anlam[a + k] * anlam[b + k]; return u / uzun[i] / uzun[j]; };
  // sıkışık ters liste: anahtar[q] → değer(q)
  const ters = (anahtar, deger, k = n) => { const m = anahtar.length, b = new Uint32Array(k + 1), l = new Uint32Array(m); for (let q = 0; q < m; q++) b[anahtar[q] + 1]++; for (let i = 0; i < k; i++) b[i + 1] += b[i]; const p = b.slice(); for (let q = 0; q < m; q++) l[p[anahtar[q]]++] = deger(q); return { b, l }; };
  let eser; if (yazar) { const sahip = new Uint32Array(yazar.l.length); let en = 0; for (let i = 0; i < n; i++) sahip.fill(i, yazar.b[i], yazar.b[i + 1]); for (const y of yazar.l) if (y >= en) en = y + 1; eser = ters(yazar.l, q => sahip[q], en); }
  return { n, kom, yakin, yazar, eser, atif: ters(atb, q => atb[q ^ 1]), benzer: ters(kom, q => q) };   // eser: yazarın çalışmaları; benzer: kimin komşu listesinde olduğu
}
// bedel: gerçek bağ hesaplanmış bağdan ucuzdur. Herkesin bağlandığı kayıtlar (yöntem kitapları) ve çok yayınlı yazarlar pahalıdır,
// yoksa her yol aynı birkaç kayıttan geçer
// Zayıf benzerlik pahalıdır. Aynı yazarın iki çalışması konuca çok uzaksa aynı adlı iki kişi karışmış olabilir, o da pahalıdır
export const ZAYIF = .5;
const bBenzer = c => 1.4 + 3.5 * (1 - c), bYazar = (c, k) => 1.2 + .25 * Math.log(k) + 5 * Math.max(0, ZAYIF - c), ara = (G, i) => .45 * Math.log1p((G.atif.b[i + 1] - G.atif.b[i]) / 4);

// turler: Set; kacin: önceki yollarda kullanılan ara kayıtlar. guc: iki kaydın metin yakınlığı (0–1). Sonuç: [{ i }, { i, tur, guc, yazar? }, …] ya da null
export function yolBul(G, a, b, turler = new Set(TURLER), kacin = new Set()) {
  if (a === b) return null;
  const { n } = G, uz = new Float64Array(n).fill(Infinity), onc = new Int32Array(n).fill(-1), tr = new Uint8Array(n), yz = new Int32Array(n).fill(-1), bit = new Uint8Array(n), gor = new Set(), H = [];
  const koy = (u, i) => { let k = H.length; H.push([u, i]); while (k) { const p = k - 1 >> 1; if (H[p][0] <= u) break; H[k] = H[p]; k = p; } H[k] = [u, i]; };
  const al = () => { const t = H[0], s = H.pop(); if (H.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= s[0]) break; H[k] = H[c]; k = c; } H[k] = s; } return t; };
  uz[a] = 0; koy(0, a);
  while (H.length) {
    const [u, i] = al(); if (bit[i]) continue; bit[i] = 1; if (i === b) break;
    const t0 = u + (i === a ? 0 : ara(G, i) + (kacin.has(i) ? 6 : 0)), dene = (j, w, t, y = -1) => { if (!bit[j] && t0 + w < uz[j]) { uz[j] = t0 + w; onc[j] = i; tr[j] = t; yz[j] = y; koy(uz[j], j); } };
    if (turler.has('atif')) for (let q = G.atif.b[i]; q < G.atif.b[i + 1]; q++) dene(G.atif.l[q], 1, 0);
    if (turler.has('yazar') && G.yazar) for (let r = G.yazar.b[i]; r < G.yazar.b[i + 1]; r++) { const y = G.yazar.l[r]; if (gor.has(y)) continue; gor.add(y); const l = G.eser.l.subarray(G.eser.b[y], G.eser.b[y + 1]); if (l.length <= YAZAR_SINIR) for (const j of l) if (!bit[j]) dene(j, bYazar(G.yakin(i, j), l.length), 1, y); }
    if (turler.has('benzer')) { const bz = j => { if (!bit[j]) dene(j, bBenzer(G.yakin(i, j)), 2); }; for (let k = 0; k < 8; k++) bz(G.kom[8 * i + k]); for (let q = G.benzer.b[i]; q < G.benzer.b[i + 1]; q++) bz(G.benzer.l[q] >> 3); }
  }
  if (!bit[b]) return null;
  const r = []; for (let i = b; i !== -1; i = onc[i]) r.unshift(i === a ? { i } : { i, tur: TURLER[tr[i]], guc: G.yakin(onc[i], i), ...(yz[i] >= 0 && { yazar: yz[i] }) }); return r;
}
