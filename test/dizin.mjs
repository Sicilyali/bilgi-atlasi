// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Arama dizini denetimi: node test/dizin.mjs   (web/veri gerekir). dizin.py ile arama.js aynı kökü üretmeli; dizinden cümle çıkmamalı
import assert from 'node:assert/strict';
import { D, N, B, modul } from './yukle.mjs';
const X = D.dizin; assert.equal(X.n, N); assert.equal(X.kay.length, X.bas.at(-1)); assert.equal(X.ad.length, X.kok.length);
for (let j = 0; j < X.kok.length; j++) for (let r = X.bas[j] + 1; r < X.bas[j + 1]; r++) if (X.kay[r] <= X.kay[r - 1]) assert.fail('sıra ' + X.kok[j]);
assert.ok(X.kay.every(i => i < N) && X.duz.every(v => v > 0 && v < 16)); assert.ok(X.kok.every(k => k.length <= 5));
const son = new Uint32Array(N), var_ = (j, i) => { let a = X.bas[j], b = X.bas[j + 1]; while (a < b) { const o = a + b >> 1; X.kay[o] < i ? a = o + 1 : b = o; } return X.kay[a] === i; }; let yok = 0;
B.b.forEach((b, i) => { for (const w of modul.duzle(b).match(/[a-z0-9]{2,}/g) || []) { const j = X.no.get(modul.kokle(w)); if (j == null || !var_(j, i)) yok++; } }); assert.equal(yok, 0);
for (const i of X.kay) son[i]++; console.log('dizin: kayıt başına kök ortalaması', (X.kay.length / N).toFixed(1), 'en çok', Math.max(...son.subarray(0, 60000)), '- bütün denemeler geçti');
