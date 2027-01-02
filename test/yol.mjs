// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Bağlantı yolu denemesi: rastgele kayıt çiftlerinde yol bulunur, her adım ayrı dosyalardan doğrulanır ve yolun gerçekten
// en ucuzu olduğu, bütün ağı tek yönde tarayan yalın bir aramayla karşılaştırılır.
// Kullanım: node test/yol.mjs [çift sayısı] [tohum] [örnek yazdır]   (web/veri gerekir)
import { yolBul, baglar, TURLER, ZAYIF } from '../web/yol.js';
import { O, N, B, J, oku } from './yukle.mjs';
const BOY = O.dilimYol, atb = new Uint32Array(oku('atif.bin')), cift = new Set(); for (let q = 0; q < atb.length; q += 2) cift.add(atb[q] + ',' + atb[q + 1]);
const HAM = Array.from({ length: Math.ceil(N / BOY) }, (_, q) => oku(`yol/${q}.bin`)), AG = []; for (let i = 0; i < N; i++) { const q = i / BOY | 0; AG.push(baglar(HAM[q], Math.min(BOY, N - q * BOY), i - q * BOY, i)); }
// bütün ağ: her bağ iki yönde ve aynı bedelle olmalı, sayılar ayrı dosyalarla tutmalı
let bozuk = 0; const say = [0, 0, 0], ben = new Set(), at = new Set(); AG.forEach(({ l }, i) => { for (const x of l) { say[x.t]++; const g = AG[x.j]?.l.find(y => y.j === i && y.t === x.t); if (!g || g.w !== x.w || g.y !== x.y || x.j === i) bozuk++; } });
B.kom.forEach((l, i) => l.forEach(j => ben.add(Math.min(i, j) * N + Math.max(i, j)))); for (let q = 0; q < atb.length; q += 2) at.add(Math.min(atb[q], atb[q + 1]) * N + Math.max(atb[q], atb[q + 1]));
if (bozuk || say[0] !== 2 * at.size || say[2] !== 2 * ben.size) { console.error('ağ bozuk', bozuk, say, at.size, ben.size); process.exit(1); } console.log(`ağ tutarlı: ${say[0] / 2} atıf, ${say[1] / 2} ortak yazar, ${say[2] / 2} benzerlik bağı`);
// karşılaştırma: a'dan başlayıp bütün ağı tarar
function enUcuz(a, b, izin, kacin) {
  const uz = new Float64Array(N).fill(Infinity), bit = new Uint8Array(N), kova = []; uz[a] = 0; kova[0] = [a];   // kovalar .05 genişliğinde
  for (let k = 0; k < kova.length; k++) for (let l = kova[k]; l?.length;) { const i = l.pop(); if (bit[i] === 1 && uz[i] >= (enUcuz.son[i] ?? Infinity)) continue; bit[i] = 1; enUcuz.son[i] = uz[i]; if (i === b) continue; const t = uz[i] + (i === a ? 0 : AG[i].ara + (kacin.has(i) ? 6 : 0)); for (const x of AG[i].l) if (izin.has(TURLER[x.t]) && t + x.w < uz[x.j] - 1e-12) { uz[x.j] = t + x.w; const q = Math.floor(uz[x.j] / .05); (kova[q] ||= []).push(x.j); } }
  return uz[b];
}
const bedel = (y, kacin) => y.slice(1).reduce((t, x, q) => t + AG[y[q].i].l.find(z => z.j === x.i && TURLER[z.t] === x.tur).w + (q ? AG[y[q].i].ara + (kacin.has(y[q].i) ? 6 : 0) : 0), 0);
const dogru = (p, x) => x.tur === 'atif' ? cift.has(p.i + ',' + x.i) || cift.has(x.i + ',' + p.i) : x.tur === 'yazar' ? B.q[p.i].includes(x.yazar) && B.q[x.i].includes(x.yazar) : B.kom[p.i].includes(x.i) || B.kom[x.i].includes(p.i);
let toh = +(process.argv[3] || 2026); const rast = n => (toh = (toh * 48271) % 2147483647) % n, adet = +(process.argv[2] || 100), pay = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, l.length * p | 0)] ?? 0;
const ciftler = Array.from({ length: adet }, () => [rast(N), rast(N)]).filter(([a, b]) => a !== b); let hata = 0;
const ara = async (a, b, tur, kacin) => { const v = new Map(); let tur_ = 0; const y = await yolBul({ n: N, boy: BOY, hazir: q => v.get(q), yukle: async l => { tur_++; for (const q of l) v.set(q, HAM[q]); } }, a, b, new Set(tur), kacin); return { y, parca: v.size, bayt: [...v.values()].reduce((t, h) => t + h.byteLength, 0), tur: tur_ }; };
for (const [ad, tur] of [['bütün bağlar', TURLER], ['atıf ve yazar', ['atif', 'yazar']], ['yalnızca atıf', ['atif']]]) {
  const uz = [], mb = [], pr = [], bekle = [], say = { atif: 0, yazar: 0, benzer: 0 }, sik = new Map(); let zayif = 0, yanlis = 0, pahali = 0, baska = 0;
  const denet = (r, a, b, kacin) => { const y = r.y, e = (enUcuz.son = {}, enUcuz(a, b, new Set(tur), kacin)); if (!y) { if (e < Infinity) pahali++; return; }
    if (y[0].i !== a || y.at(-1).i !== b || new Set(y.map(x => x.i)).size !== y.length || y.slice(1).some((x, q) => !dogru(y[q], x) || !tur.includes(x.tur))) yanlis++; if (Math.abs(bedel(y, kacin) - e) > 1e-6) pahali++; };
  for (const [a, b] of ciftler) {
    const r = await ara(a, b, tur, new Set()), y = r.y; denet(r, a, b, new Set()); mb.push(r.bayt / 1e6); pr.push(r.parca); bekle.push(r.tur); if (!y) continue;
    y.slice(1).forEach(x => { say[x.tur]++; if (x.tur !== 'atif' && x.guc < ZAYIF) zayif++; }); uz.push(y.length - 1); y.slice(1, -1).forEach(x => sik.set(x.i, (sik.get(x.i) || 0) + 1));
    const k = new Set(y.slice(1, -1).map(x => x.i)), z = await ara(a, b, tur, k); denet(z, a, b, k); if (z.y.map(x => x.i).join() !== y.map(x => x.i).join()) baska++;
  }
  const s = [...sik].sort((a, b) => b[1] - a[1])[0]; hata += yanlis + pahali;
  console.log(`${ad}: ${uz.length}/${ciftler.length} çiftte yol, ortanca ${pay(uz, .5)} adım (en çok ${Math.max(0, ...uz)}), adımlar ${JSON.stringify(say)}, zayıf ${zayif}, ikinci yol ${baska}, yanlış ${yanlis}, en ucuzu değil ${pahali}; inen ortanca ${pay(mb, .5).toFixed(1)} MB (onda biri ${pay(mb, .9).toFixed(1)} üstü), ${pay(pr, .5)} parça, ${pay(bekle, .5)} bekleyiş` + (s ? `; en sık ara kayıt ${s[1]} yolda: ${B.b[s[0]].slice(0, 50)}` : ''));
}
if (process.argv[4]) for (const [a, b] of ciftler.slice(0, +process.argv[4])) { console.log('\n● ' + B.b[a]); for (const x of ((await ara(a, b, TURLER, new Set())).y || []).slice(1)) console.log(`   ${x.tur} ${x.guc.toFixed(2)}${x.yazar != null ? ' (' + J(`yazar/${x.yazar / O.dilimY | 0}.json`)[x.yazar % O.dilimY][0] + ')' : ''} → ${B.b[x.i]}`); }
if (hata) { console.error('bağlantı yolu hatalı'); process.exit(1); }
