// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Bağlantı yolu denemesi: rastgele kayıt çiftlerinde yol bulunur, her adım ham veriden ayrıca doğrulanır.
// Kullanım: node test/yol.mjs [çift sayısı] [tohum]   (web/veri gerekir)
import fs from 'node:fs';
const kok = new URL('../web/', import.meta.url), { agKur, yolBul, TURLER, ZAYIF } = await import(new URL('yol.js', kok));
const oku = a => { const f = fs.readFileSync(new URL('veri/' + a, kok)); return f.buffer.slice(f.byteOffset, f.byteOffset + f.length); }, J = a => JSON.parse(fs.readFileSync(new URL('veri/' + a, kok)));
const O = J('ozet.json'), B = J('baslik.json'), Y = J('yazar.json'), N = O.n, T = N + O.konu.length + O.ana.length, bin = oku('dugum.bin'), kom = new Uint32Array(bin, T * 8, N * 8), atb = new Uint32Array(oku('atif.bin'));
const eser = new Map(); Y.kayit.forEach((l, i) => new Set(l).forEach(q => eser.has(q) ? eser.get(q).push(i) : eser.set(q, [i])));
const V = O.terim.length, anlam = new Int8Array(oku('anlam.bin'), 4 * V + V * O.boyut), t = performance.now(), G = agKur({ n: N, kom, atb, yazar: Y.kayit, eser, anlam, boyut: O.boyut }); console.log(`ağ kuruldu: ${(performance.now() - t).toFixed(0)} ms`);
const cift = new Set(); for (let q = 0; q < atb.length; q += 2) cift.add(atb[q] + ',' + atb[q + 1]);
const dogru = (p, x) => x.tur === 'atif' ? cift.has(p.i + ',' + x.i) || cift.has(x.i + ',' + p.i) : x.tur === 'yazar' ? Y.kayit[p.i].includes(x.yazar) && Y.kayit[x.i].includes(x.yazar) : kom.subarray(8 * p.i, 8 * p.i + 8).includes(x.i) || kom.subarray(8 * x.i, 8 * x.i + 8).includes(p.i);
let toh = +(process.argv[3] || 2026); const rast = n => (toh = (toh * 48271) % 2147483647) % n, adet = +(process.argv[2] || 100), ort = l => [...l].sort((a, b) => a - b)[l.length >> 1];
const ciftler = Array.from({ length: adet }, () => [rast(N), rast(N)]).filter(([a, b]) => a !== b);
for (const [ad, tur] of [['bütün bağlar', TURLER], ['atıf ve yazar', ['atif', 'yazar']], ['yalnızca atıf', ['atif']]]) {
  const uz = [], ms = [], say = { atif: 0, yazar: 0, benzer: 0 }, ara = new Map(); let zayif = 0, yanlis = 0, baska = 0;
  for (const [a, b] of ciftler) {
    const t0 = performance.now(), y = yolBul(G, a, b, new Set(tur)); ms.push(performance.now() - t0); if (!y) continue;
    if (y[0].i !== a || y.at(-1).i !== b || new Set(y.map(x => x.i)).size !== y.length) yanlis++;
    y.slice(1).forEach((x, q) => { say[x.tur]++; if (x.tur !== 'atif' && x.guc < ZAYIF) zayif++; if (!dogru(y[q], x) || !tur.includes(x.tur)) yanlis++; }); uz.push(y.length - 1); y.slice(1, -1).forEach(x => ara.set(x.i, (ara.get(x.i) || 0) + 1));
    const z = yolBul(G, a, b, new Set(tur), new Set(y.slice(1, -1).map(x => x.i))); if (z && z.map(x => x.i).join() !== y.map(x => x.i).join()) baska++;
  }
  const sik = [...ara].sort((a, b) => b[1] - a[1])[0]; console.log(`${ad}: ${uz.length}/${ciftler.length} çiftte yol, ortanca ${ort(uz)} adım (en çok ${Math.max(0, ...uz)}), adımlar ${JSON.stringify(say)}, zayıf ${zayif}, ikinci yol ${baska}, yanlış adım ${yanlis}, ortanca ${ort(ms)?.toFixed(0)} ms` + (sik ? `, en sık ara kayıt ${sik[1]} yolda: ${B.b[sik[0]].slice(0, 50)}` : ''));
}
if (process.argv[4]) for (const [a, b] of ciftler.slice(0, +process.argv[4])) { console.log('\n● ' + B.b[a]); for (const x of (yolBul(G, a, b) || []).slice(1)) console.log(`   ${x.tur} ${x.guc.toFixed(2)}${x.yazar != null ? ' (' + Y.yazar[x.yazar][0] + ')' : ''} → ${B.b[x.i]}`); }
