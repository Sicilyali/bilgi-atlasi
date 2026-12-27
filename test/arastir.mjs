// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Araştırma öbekleri denemesi: node test/arastir.mjs   (veri gerekmez)
import assert from 'node:assert/strict';
import { grupla, yazarSay, yeniler } from '../web/arastir.js';
const n = 60, puan = Float32Array.from({ length: n }, (_, i) => 2 - i * .02), atif = i => i === 40 ? 7 : i === 3 ? 7 : i === 9 ? 2 : i === 5 ? 1 : 0;
const H = { YIL: Array.from({ length: n }, (_, i) => i % 2 ? 2025 : 2001), KONU: Array.from({ length: n }, (_, i) => i < 30 ? 4 : i === 59 ? 9 : 2), tez: i => i % 3 === 0, alinan: atif, sonYil: 2026 }, G = grupla(puan, H);
assert.deepEqual(G.ilgili, [0, 1, 2, 3, 4, 5, 6, 7]); assert.deepEqual(G.yakin, [9, 11, 13, 15, 17]); assert.deepEqual(G.tezler, [12, 18, 21, 24, 27]);   // öbekler birbirini yinelemez
assert.deepEqual(G.atif, [3, 40, 9]);                      // tek atıf sık sayılmaz; eşitlikte ilgi önde
assert.deepEqual(G.konular, [[4, 30], [2, 29]]);           // tek kayıtlık konu gösterilmez
puan[10] = 50; assert.equal(grupla(puan, H).ilgili.length, 8); assert.equal(grupla(new Float32Array(5), H).havuz.length, 0);
assert.deepEqual(yazarSay([0, 1, 2], i => [[7, 7, 8], [8], [9]][i]), [[8, 2]]);   // aynı kayıttaki yinelenen yazar bir kez sayılır
// izlenen konu: yalnızca son bakıştan sonra eklenen ve konuyla yeterince ilgili kayıtlar, ilgi sırasıyla
{ const p = Float32Array.from([1, 2, 0, .9, .1, 1.5, 1, 1]), g = Uint16Array.from([9, 9, 9, 5, 9, 9, 5, 5]); assert.deepEqual(yeniler(p, g, 5), [1, 5, 0]); assert.deepEqual(yeniler(p, g, 9), []); assert.deepEqual(yeniler(new Float32Array(8), g, 0), []); }
console.log('arastir: bütün denemeler geçti');
