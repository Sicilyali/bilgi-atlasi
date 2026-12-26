// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Arama ölçümü: haritadaki bir kayıttan sorgu üretilir, o kaydın kaçıncı sırada çıktığına bakılır.
// Kullanım: node test/arama.mjs [sorgu sayısı] [tohum]   (web/veri gerekir)
// Bu, "bilinen kaydı bulma" ölçüsüdür; insanların verdiği ilgililik puanı değildir.
import fs from 'node:fs';
const kok = new URL('../web/', import.meta.url), { katla, puanla, sirala } = await import(new URL('arama.js', kok));
const oku = a => fs.readFileSync(new URL('veri/' + a, kok)), J = a => JSON.parse(oku(a)), O = J('ozet.json'), B = J('baslik.json'), f = oku('anlam.bin'), b = f.buffer.slice(f.byteOffset, f.byteOffset + f.length), V = O.terim.length, D = O.boyut;
const V_ = { n: O.n, boyut: D, terim: new Map(O.terim.map((t, i) => [t, i])), baslik: B.b.map(x => ' ' + katla(x)), yazar: B.y.map(x => ' ' + katla(x)), anlam: { buy: new Float32Array(b, 0, V), t: new Int8Array(b, 4 * V, V * D), d: new Int8Array(b, 4 * V + V * D) } };
let toh = +(process.argv[3] || 2026); const rast = n => (toh = (toh * 48271) % 2147483647) % n, cek = (l, n) => { l = [...l]; return Array.from({ length: n }, () => l.splice(rast(l.length), 1)[0]); };
const adet = +(process.argv[2] || 60), BAG = new Set(['ile', 'için', 'veya', 'olarak', 'üzerine', 'göre']), soz = (s, n) => (s.match(/\p{L}+/gu) || []).filter(w => w.length >= n && !BAG.has(w.toLocaleLowerCase('tr')));
const sonuc = { 'üç başlık sözcüğü': [], 'iki başlık, bir özet sözcüğü': [], 'yazar adı, bir başlık sözcüğü': [], 'yazar soyadı, iki başlık sözcüğü': [] };
for (let deneme = 0; Object.values(sonuc).some(l => l.length < adet) && deneme < adet * 20; deneme++) {
  const i = rast(O.n), r = J(`ayrinti/${i / O.dilim | 0}.json`)[i % O.dilim], t = soz(B.b[i], 4), h = katla(B.b[i]), oz = soz(r.o || '', 6).filter(w => !h.includes(katla(w).slice(0, 5))), yz = (r.y[0] || '').replace(/^([^,]+),\s*(.+)$/, '$2 $1').split(/\s+/).filter(w => w.length > 1); if (t.length < 4 || oz.length < 2 || yz.length < 2) continue;
  const [x, y, z] = cek(t, 3), q = { 'üç başlık sözcüğü': `${x} ${y} ${z}`, 'iki başlık, bir özet sözcüğü': `${x} ve ${y} için ${cek(oz, 1)[0]}`, 'yazar adı, bir başlık sözcüğü': `${yz.join(' ')} ${x}`, 'yazar soyadı, iki başlık sözcüğü': `${x} ${y} ${yz.at(-1)}` };
  for (const k in q) { sonuc[k].push(sirala(puanla(q[k], V_)).indexOf(i) + 1 || Infinity); }
}
for (const [k, l] of Object.entries(sonuc)) console.log(`${k}: ${l.length} sorgu, ilk 10'da %${(100 * l.filter(x => x <= 10).length / l.length).toFixed(0)}, ortalama ters sıra ${(l.reduce((a, x) => a + 1 / x, 0) / l.length).toFixed(2)}`);
