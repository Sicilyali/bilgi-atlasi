// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Arama puanı: sayfadan bağımsızdır, test/arama.mjs aynı kodu ölçer
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const katla = m => m.replace(/[Iİ]/g, 'i').toLowerCase().replace(/[çğıöşüâîû]/g, h => HARF[h]).normalize('NFKD').replace(/\p{M}/gu, '');
// tek başına konu belirtmeyen sözcükler
export const DUR = new Set('ve veya ya da de ki ile icin bir bu olan olarak uzerine uzerinde uzerindeki arasinda arasindaki gore the of and in for to an with by from'.split(' '));
export const sozcukler = m => { const l = katla(m).match(/[a-z0-9]{2,}/g) || [], k = l.filter(w => !DUR.has(w)); return k.length ? k : l; };

// satırlar tek metinde aranır: yüz bin ayrı aramadan daha hızlı
const bitisik = l => { const b = new Uint32Array(l.length + 1); l.forEach((x, i) => b[i + 1] = b[i] + x.length + 1); return { m: l.join('\n'), b }; };
function tara({ m, b }, w, f) {
  let i = 0; for (let a = m.indexOf(w); a >= 0; a = m.indexOf(w, b[i])) {   // satır başına bir kez bildirir
    let s = i, e = b.length - 1; while (e - s > 1) { const o = s + e >> 1; b[o] <= a ? s = o : e = o; } f(s); i = s + 1; if (i >= b.length - 1) break;
  }
}

// D: { n, baslik, yazar (katlanmış, başında boşluk), terim: Map, anlam: { buy, t, d }, boyut }
export function puanla(m, D, AGIR = 1.4) {
  const { n: N, boyut: B, anlam: A } = D, sz = sozcukler(m), q = new Float32Array(B), puan = new Float32Array(N); let bilinen = 0;
  if (!sz.length) return puan;
  for (const w of sz) { const i = D.terim.get(w.slice(0, 6)); if (i == null) continue; bilinen++; for (let k = 0; k < B; k++) q[k] += A.t[i * B + k] / 127 * A.buy[i]; }
  const boy = Math.hypot(...q) || 1, kk = sz.map(w => ' ' + w.slice(0, 6)), n = kk.length, tam = ' ' + sz.join(' ');
  D.uzun ||= Float32Array.from({ length: N }, (_, i) => { let u = 0; for (let k = i * B; k < i * B + B; k++) u += A.d[k] * A.d[k]; return Math.sqrt(u || 1); });
  // hangi sözcük hangi başlıkta: bit bit tutulur; seyrek geçen sözcük daha çok şey söyler
  const TB = D.tb ||= bitisik(D.baslik), TY = D.ty ||= bitisik(D.yazar), var_ = new Uint32Array(N), yvar = new Uint32Array(N), ytam = new Uint32Array(N);
  const ag = kk.slice(0, 32).map((w, j) => {
    let c = 0; const u = ' ' + sz[j]; tara(TB, w, i => { var_[i] |= 1 << j; c++; });
    tara(TY, w, i => { yvar[i] |= 1 << j; const y = D.yazar[i]; for (let a = y.indexOf(u); a >= 0; a = y.indexOf(u, a + 1)) if (!/[a-z0-9]/.test(y[a + u.length] || '')) { ytam[i] |= 1 << j; break; } });
    return Math.log(1 + N / (1 + c));
  }), top = ag.reduce((a, b) => a + b, 0);
  const hepsi = ag.length === 32 ? 0xffffffff : 2 ** ag.length - 1;
  for (let i = 0; i < N; i++) {
    let b = 0, c = 0; if (var_[i]) for (let j = 0; j < ag.length; j++) if (var_[i] >>> j & 1) b += ag[j];
    // yazar ve konu birlikte yazılmış olabilir: her sözcük ya başlıkta ya da tam olarak yazar adında bulunuyorsa
    // yazar sözcükleri de sayılır. Tek soyadı bir konu sözcüğü de olabilir (Kaya, Toprak), bu yüzden daha az tutar
    const yz = ytam[i] & ~var_[i]; if (var_[i] && yz && (var_[i] | yz) >>> 0 === hepsi) for (let j = 0; j < ag.length; j++) if (yz >>> j & 1) b += (yz & (yz - 1) ? .9 : .6) * ag[j];
    const y = n <= 32 && yvar[i] >>> 0 === hepsi;
    if (bilinen) { for (let k = 0, o = i * B; k < B; k++) c += A.d[o + k] * q[k]; c /= boy * D.uzun[i]; }
    const p = Math.max(0, c) + AGIR * b / top + (y ? 1.5 : 0) + (b && D.baslik[i].includes(tam) ? .5 : 0);
    if (p > .75 || c >= .55) puan[i] = p;   // tek bir yaygın sözcüğün tutması yetmez
  }
  return puan;
}
// sonuç sırası: sayfa da ölçüm de bunu kullanır; eşit puanda haritadaki kayıt sırası geçerlidir
export const sirala = puan => [...puan.keys()].filter(i => puan[i] > .5).sort((a, b) => puan[b] - puan[a] || a - b);
// DOI ya da OpenAlex numarası yazıldıysa (bağlantı olarak da) onu ayırır: { doi } | { w } | null
export function kimlikAra(m) {
  m = m.trim(); try { m = decodeURIComponent(m); } catch { } const w = m.match(/^(?:https?:\/\/(?:api\.)?openalex\.org\/(?:works\/)?)?(W\d{4,15})$/i); if (w) return { w: w[1].toUpperCase() };
  const d = m.match(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?(10\.\d{4,9}\/\S+)$/i); return d && { doi: d[1].toLowerCase() };
}
// doi.bin'deki 32 bitlik özet (FNV-1a, UTF-8); 2-hesapla.py ile aynı olmalı. 0: DOI yok
export const doiOzet = d => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(d.toLowerCase())) h = Math.imul(h ^ b, 0x01000193); return h >>> 0; };
