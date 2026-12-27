// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Veri gerektirmeyen denemeler: arama puanı, numara tanıma, çeviri eksikleri.   Kullanım: node test/birim.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
const kok = new URL('../web/', import.meta.url), { katla, duzle, sozcukler, kokle, duzelt, ara, neden, puanla, sirala, enIyi, sozlukAc, kokCoz, kimlikAra, doiOzet } = await import(new URL('arama.js', kok)), { EN } = await import(new URL('dil.js', kok));

// küçük bir yapay harita; dizinler parca.py'nin yazdığı biçimde, tek parça olarak kurulur
const vb = (f, d) => { while (d > 127) { f.push(d & 127 | 128); d >>>= 7; } f.push(d); };
function sozluk(g, blok) { const kok = [...g.keys()].sort(), b = kok.map(k => blok(g.get(k))), h = new Uint32Array([kok.length, 1, ...kok.map(k => g.get(k).size), ...b.map(x => x.length), 0]); return sozlukAc(h.buffer, { kok: kok.join(' '), ad: kok.map(() => '-').join(' ') }, async () => new Uint8Array(b.flat()).buffer); }
function harita(l) {   // l: [başlık, yazarlar][]
  const g = new Map(), y = new Map(), koy = (m, k, i, v) => { m.has(k) || m.set(k, new Map()); m.get(k).set(i, v(m.get(k).get(i))); };
  l.forEach(([b, a = ''], i) => { duzle(b).split(' ').forEach((w, p) => { if (w.length > 1) koy(g, kokle(w), i, x => [...x || [], p]); }); katla(a).split(';').forEach((k, q) => k.split(/\s+/).filter(Boolean).forEach(w => koy(y, w, i, x => x | 1 << Math.min(q, 2)))); });
  const dizin = sozluk(g, m => { const f = [], z = []; let o = -1; for (const i of m.keys()) { vb(f, i - o - 1 << 1 | 1); o = i; } for (let q = 0; q < m.size; q += 2) z.push(q + 1 < m.size ? 153 : 9); return [...f, ...z, ...[...m.values()].flatMap(p => p.map((x, q) => q < p.length - 1 ? x | 128 : x))]; });
  const adlar = sozluk(y, m => { const f = []; let o = -1; for (const [i, k] of m) { vb(f, i - o - 1 << 3 | k); o = i; } return f; });
  return { n: l.length, dizin, adlar, basliklar: async q => q.map(i => duzle(l[i][0])), ileri: async i => dizin.kok.map((k, j) => [j, 9]).filter(([j]) => g.get(dizin.kok[j]).has(i)) };
}
const kayit = [['Kentsel ısı adası etkisi', 'Ayşe Kaya'], ['Kaya mekaniği deneyleri', 'Ali Demir'], ['Toprak ve su kirliliği', 'Ayşe Kaya; Can Toprak'], ['Isıl işlem', 'Kayahan Er'], ['Adalar ve kentler', ''], ['Son kayıt kentsel', 'Işıl Can']];
const D = harita(kayit);
const ilk = async q => (await hepsi(q))[0], hepsi = async q => sirala(await puanla(q, D));
assert.equal(await ilk('kentsel ısı adası'), 0); assert.equal(await ilk('KENTSEL ISI ADASI'), 0);
assert.equal(await ilk('Ayşe Kaya toprak'), 2); assert.deepEqual((await hepsi('ayşe kaya')).slice(0, 2), [0, 2]);
assert.equal(await ilk('son kayıt'), 5);                      // son satır da taranır
assert.ok((await ara('"etkisi kaya"', D)).tamYok);   // ifade satır sınırını aşmaz
 assert.ok(!(await hepsi('')).length); assert.ok(!(await hepsi('!!!')).length); assert.ok(!(await hepsi('اللغة')).length);
assert.ok((await puanla(Array(40).fill('kentsel').join(' '), D)).every(Number.isFinite));
// kök: 5 harf, sondaki yumuşama birleşir
assert.equal(kokle('kitabi'), kokle('kitap')); assert.equal(kokle('ekmegi'), kokle('ekmek')); assert.equal(kokle('goc'), 'goc');
// dizin büyük aralıkları da doğru açar; yazım düzeltme yalnızca seyrek sözcükte çalışır
{ const l = Array.from({ length: 400 }, (_, i) => i % 5 ? 'başka konu' : 'matematik öğretimi'); l.push('matamatik'); const M = harita(l.map(x => [x])), X = M.dizin, m = X.no.get('matem');
  assert.deepEqual([...(await X.al([m], kokCoz)).get(m).kay], Array.from({ length: 80 }, (_, i) => 5 * i)); assert.equal(X.kok[duzelt('matamatik', X)], 'matem'); assert.equal(duzelt('matematik', X), -1); assert.equal(duzelt('konu', X), -1);
  const S = await ara('matamatik', M); assert.equal(sirala(S.puan).length, 81); assert.deepEqual(neden(0, S, X, l[0]).baslik, ['matem']); assert.deepEqual(enIyi(S.puan, 3), sirala(S.puan).slice(0, 3)); }
// tam ifade: başlıkta geçen varsa yalnızca onlar, yoksa sözcükler
assert.deepEqual(await hepsi('"kentsel ısı"'), [0]); assert.ok((await ara('"ısı kentsel"', D)).tamYok); assert.equal(await ilk('"ısı kentsel"'), 0);
// köklerde art arda gelse de yazılışı tutmayan başlık tam ifade sayılmaz; tutan sayılır. Tırnaksız aramada ekli biçim de öne geçer
{ const M = harita([['Kentsel dönüştürme'], ['Kentsel dönüşümün etkisi'], ['Dönüşüm ve kentsel alan'], ['Kentsel alanda dönüşüm']]); assert.deepEqual(sirala(await puanla('"kentsel dönüşüm"', M)), [1]); const p = await puanla('kentsel dönüşüm', M); assert.ok(p[1] > p[2] + .4 && Math.abs(p[2] - p[3]) < 1e-6); }

assert.deepEqual(sozcukler('Isı ve İklim'), ['isi', 'iklim']); assert.deepEqual(sozcukler('ve ile'), ['ve', 'ile']);
// kesme işareti: ek atılır, sözcüğün parçası birleşir; tek harfler yanındaki sözcükle birlikte tutulur
for (const [a, b] of [["Atatürk'ün eğitimi", 'ataturk egitimi'], ['Türkiye’deki göç', 'turkiye goc'], ["Kur'an'da adalet", 'kuran adalet'], ['Kur’ânî', 'kurani'], ["Mu'tezile", 'mutezile'], ["children's books", 'children books'], ['e-ticaret', 'eticaret ticaret'], ['Z Kuşağı', 'zkusagi kusagi'], ['D vitamini', 'dvitamini vitamini'], ['vitamin D eksikliği', 'dvitamin vitamin d eksikligi'], ['tip 2 diyabet', '2tip tip 2 diyabet'], ['Ankara’ya e-devlet', 'ankara edevlet devlet'], ['a study', 'a study']]) assert.equal(duzle(a), b);
// iki ayrı kişinin adı ve soyadı tek kişi sayılmaz; yaygın bir konu sözcüğü soyadı diye öne geçmez
{ const M = harita([['x1', 'Ali Kaya; Can Demir'], ['y1', 'Ayşe Er; Ali Demir'], ['z1']]); assert.equal(sirala(await puanla('Ali Demir', M))[0], 1);
  const G = harita([...Array.from({ length: 80 }, () => ['göç olgusu']), ['balık', 'Sinem Göç']]), r = sirala(await puanla('göç', G)); assert.equal(r.at(-1), 80); assert.equal(r.length, 81); }
assert.deepEqual(kimlikAra('https://doi.org/10.1234/AbC'), { doi: '10.1234/abc' }); assert.deepEqual(kimlikAra('10.1234%2Fabc'), { doi: '10.1234/abc' }); assert.deepEqual(kimlikAra('https://openalex.org/w12345'), { w: 'W12345' }); assert.equal(kimlikAra('kentsel %ısı'), null);
assert.equal(doiOzet('a'), 0xe40c292c);                 // FNV-1a bilinen değeri

// sayfadaki her metnin İngilizcesi olmalı
const js = fs.readFileSync(new URL('harita.js', kok), 'utf8'), eksik = new Set();
for (const m of js.matchAll(/\b_\('((?:[^'\\]|\\.)+)'/g)) if (!(m[1] in EN)) eksik.add(m[1]);
for (const m of js.matchAll(/\b_\([^()']*\? '([^']+)' : '([^']+)'/g)) for (const x of m.slice(1)) if (!(x in EN)) eksik.add(x);
const html = fs.readFileSync(new URL('index.html', kok), 'utf8'); for (const m of html.matchAll(/(?:aria-label|placeholder)="([^"]+)"|<(?:button|p|h2)[^>]*>([^<>]+)<\/(?:button|p|h2)>/g)) if (!((m[1] || m[2]).trim() in EN) && /\p{L}/u.test(m[1] || m[2])) eksik.add((m[1] || m[2]).trim());
for (const m of js.matchAll(/(?:const ORNEK = \[|DURUM_AD = \{|SUTUN_AD = \{|const bas = \[|'tr', \{\}, \.\.\.\[)([^\]}]+)/g)) for (const x of m[1].matchAll(/'([^']+)'/g)) if (!(x[1] in EN)) eksik.add(x[1]);   // değişkenden çevrilenler
eksik.delete('English');   // dil düğmesi
assert.deepEqual([...eksik], []);
console.log('birim: bütün denemeler geçti');
