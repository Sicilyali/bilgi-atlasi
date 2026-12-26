// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Arama puanı: sayfadan bağımsızdır, test/arama.mjs aynı kodu ölçer
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const katla = m => m.replace(/[Iİ]/g, 'i').toLowerCase().replace(/[çğıöşüâîû]/g, h => HARF[h]).normalize('NFKD').replace(/\p{M}/gu, '');
// tek başına konu belirtmeyen sözcükler
const DUR = new Set('ve veya ya da de ki ile icin bir bu olan olarak uzerine uzerinde uzerindeki arasinda arasindaki gore the of and in for to an with by from'.split(' '));
export const sozcukler = m => { const l = katla(m).match(/[a-z0-9]{2,}/g) || [], k = l.filter(w => !DUR.has(w)); return k.length ? k : l; };

// D: { n, baslik, yazar (katlanmış, başında boşluk), terim: Map, anlam: { buy, t, d }, boyut }
export function puanla(m, D, AGIR = 1.4) {
  const { n: N, boyut: B, anlam: A } = D, sz = sozcukler(m), q = new Float32Array(B), puan = new Float32Array(N); let bilinen = 0;
  if (!sz.length) return puan;
  for (const w of sz) { const i = D.terim.get(w.slice(0, 6)); if (i == null) continue; bilinen++; for (let k = 0; k < B; k++) q[k] += A.t[i * B + k] / 127 * A.buy[i]; }
  const boy = Math.hypot(...q) || 1, kk = sz.map(w => ' ' + w.slice(0, 6)), n = kk.length, tam = ' ' + sz.join(' ');
  D.uzun ||= Float32Array.from({ length: N }, (_, i) => { let u = 0; for (let k = i * B; k < i * B + B; k++) u += A.d[k] * A.d[k]; return Math.sqrt(u || 1); });
  // hangi sözcük hangi başlıkta: bit bit tutulur; seyrek geçen sözcük daha çok şey söyler
  const var_ = new Uint32Array(N), ag = kk.slice(0, 32).map((w, j) => { let c = 0; for (let i = 0; i < N; i++) if (D.baslik[i].includes(w)) { var_[i] |= 1 << j; c++; } return Math.log(1 + N / (1 + c)); }), top = ag.reduce((a, b) => a + b, 0);
  for (let i = 0; i < N; i++) {
    let b = 0, c = 0; if (var_[i]) for (let j = 0; j < ag.length; j++) if (var_[i] >>> j & 1) b += ag[j];
    const y = kk.every(w => D.yazar[i].includes(w));
    if (bilinen) { for (let k = 0, o = i * B; k < B; k++) c += A.d[o + k] * q[k]; c /= boy * D.uzun[i]; }
    const p = Math.max(0, c) + AGIR * b / top + (y ? 1.5 : 0) + (b && D.baslik[i].includes(tam) ? .5 : 0);
    if (p > .75 || c >= .55) puan[i] = p;   // tek bir yaygın sözcüğün tutması yetmez
  }
  return puan;
}
