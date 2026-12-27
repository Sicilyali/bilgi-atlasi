// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Ölçüm dosyalarının ortak yükleyicisi: web/veri içindeki parçaları tarayıcının okuduğu gibi okur.
import fs from 'node:fs';
import * as modul from '../web/arama.js';
export { modul };
export const oku = a => { const f = fs.readFileSync(new URL('../web/veri/' + a, import.meta.url)); return f.buffer.slice(f.byteOffset, f.byteOffset + f.length); }, J = a => JSON.parse(fs.readFileSync(new URL('../web/veri/' + a, import.meta.url)));
export const O = J('ozet.json'), N = O.n, B = { b: [], y: [], k: [], w: [], q: [], kom: [], kay: [], alan: [] };
for (let q = 0; q * O.dilimB < N; q++) for (const x of J(`baslik/${q}.json`)) Object.values(B).forEach((l, k) => l.push(x[k]));
// veri/ içindeki ölçüm dosyaları hesap sırasındadır: YENI hesap sırası → sayfa sırası, ESKI tersi
export const YENI = new Uint32Array(oku('sira.bin')), ESKI = new Uint32Array(N); YENI.forEach((y, e) => ESKI[y] = e);
export const okunan = new Set(), ac = a => { okunan.add(a); return oku(a); };   // aramanın indirdiği parçalar
const sozluk = ad => modul.sozlukAc(oku(ad + '.bin'), J(ad + '.json'), async q => ac(`${ad}/${q}.bin`));
export const D = { n: N, dizin: sozluk('dizin'), adlar: sozluk('adlar'), basliklar: async l => l.map(i => modul.duzle(B.b[i])), ileri: async i => modul.ileriCoz(ac(`ileri/${i / O.dilim | 0}.bin`), i % O.dilim, Math.min(O.dilim, N - (i / O.dilim | 0) * O.dilim)) };
export const bul = async q => modul.sirala(await modul.puanla(q, D));
