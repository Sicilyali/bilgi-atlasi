// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Arama dizini denetimi: node test/dizin.mjs   (web/veri gerekir). dizin.py ile arama.js aynı kökü üretmeli; dizinden cümle çıkmamalı
import assert from 'node:assert/strict';
import { D, N, B, modul, O, J, oku } from './yukle.mjs';
const X = D.dizin, K = X.kok.length; assert.equal(X.ad.length, K); assert.ok(X.kok.every(k => k.length <= 5));
const son = new Uint32Array(N), yer = new Map(), ornek = new Map(); let top = 0;   // yer: kayıt başına başlıktaki kökler; ornek: birkaç kaydın bütün kökleri
for (let i = 0; i < N; i += 997) ornek.set(i, []); const bk = Array.from({ length: N }, () => new Set());
for (let j = 0; j < K; j += 300) for (const [k, { kay, duz, yer: y }] of await X.al(Array.from({ length: Math.min(300, K - j) }, (_, q) => j + q), modul.kokCoz)) {
  for (let r = 0; r < kay.length; r++) { const i = kay[r]; if (i >= N || r && i <= kay[r - 1] || !duz[r] || duz[r] > 15) assert.fail('sıra ' + X.kok[k]); son[i]++; ornek.get(i)?.push([k, duz[r]]); } top += kay.length;
  for (const [i, l] of y()) { bk[i].add(k); if (i % 97 === 0) for (const p of l) if (p < 127) assert.equal(modul.kokle(modul.duzle(B.b[i]).split(' ')[p]), X.kok[k]); }
}
B.b.forEach((b, i) => { const s = new Set((modul.duzle(b).match(/[a-z0-9]{2,}/g) || []).map(w => X.no.get(modul.kokle(w)))); if (s.size !== bk[i].size || [...s].some(j => !bk[i].has(j))) assert.fail('başlık ' + b); });
for (const [i, l] of ornek) assert.deepEqual(await D.ileri(i), l.sort((a, b) => a[0] - b[0]));   // iki yönlü dizin birbirini tutar
// yazar adları: JavaScript sırasında ve her ad parçası kendi kaydını bulur
const Y = D.adlar; for (let j = 1; j < Y.kok.length; j++) if (!(Y.kok[j - 1] < Y.kok[j])) assert.fail('ad sırası ' + Y.kok[j]);
for (let i = 0; i < N; i += 997) for (const [k, kisi] of modul.katla(B.y[i]).split(';').entries()) for (const w of kisi.split(/\s+/).filter(Boolean)) { const j = Y.no.get(w), { kay, kim } = (await Y.al([j], modul.adCoz)).get(j), r = kay.indexOf(i); assert.ok(r >= 0 && kim[r] >> Math.min(k, 2) & 1, w); }
// OpenAlex numarası → kayıt, atıflar iki yönlü
for (let i = 0; i < N; i += 997) { let q = O.kimlik.length - 1; while (O.kimlik[q] > B.w[i]) q--; const b = oku(`kimlik/${q}.bin`), n = b.byteLength / 12, r = new Float64Array(b, 0, n).indexOf(B.w[i]); assert.equal(new Uint32Array(b, 8 * n)[r], i); for (const k of B.kay[i]) assert.ok(B.alan[k].includes(i)); }
console.log('dizin: kayıt başına kök ortalaması', (top / N).toFixed(1), 'en çok', Math.max(...son.subarray(0, 60000)), '- bütün denemeler geçti');
