// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Veri gerektirmeyen denemeler: arama puanı, numara tanıma, çeviri eksikleri.   Kullanım: node test/birim.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
const kok = new URL('../web/', import.meta.url), { katla, duzle, sozcukler, kokle, duzelt, ara, neden, puanla, sirala, enIyi, dizinAc, kimlikAra, doiOzet } = await import(new URL('arama.js', kok)), { EN } = await import(new URL('dil.js', kok));

// küçük bir yapay harita; dizin, dizin.py'nin yazdığı biçimde kurulur
function dizinYap(l) { const g = new Map(); l.forEach((m, i) => { for (const k of new Set((duzle(m).match(/[a-z0-9]{2,}/g) || []).map(kokle))) g.has(k) ? g.get(k).push(i) : g.set(k, [i]); }); const kok = [...g.keys()].sort(), f = [], dz = []; for (const k of kok) { let o = -1; for (const i of g.get(k)) { let d = i - o - 1; o = i; dz.push(9); while (d > 127) { f.push(d & 127 | 128); d >>= 7; } f.push(d); } }
  const z = []; for (let i = 0; i < dz.length; i += 2) z.push(dz[i] | (dz[i + 1] || 0) << 4); const b = new Uint8Array([...new Uint8Array(new Uint32Array([l.length, kok.length, f.length, ...kok.map(k => g.get(k).length)]).buffer), ...f, ...z]); return dizinAc(b.buffer, { kok: kok.join(' '), ad: kok.map(() => '-').join(' ') }); }
const kayit = [['Kentsel ısı adası etkisi', 'Ayşe Kaya'], ['Kaya mekaniği deneyleri', 'Ali Demir'], ['Toprak ve su kirliliği', 'Ayşe Kaya; Can Toprak'], ['Isıl işlem', 'Kayahan Er'], ['Adalar ve kentler', ''], ['Son kayıt kentsel', 'Işıl Can']];
const D = { n: kayit.length, baslik: kayit.map(x => ' ' + duzle(x[0])), yazar: kayit.map(x => ' ' + katla(x[1])), dizin: dizinYap(kayit.map(x => x[0])) };
const ilk = q => sirala(puanla(q, D))[0], hepsi = q => sirala(puanla(q, D));
assert.equal(ilk('kentsel ısı adası'), 0); assert.equal(ilk('KENTSEL ISI ADASI'), 0);
assert.equal(ilk('Ayşe Kaya toprak'), 2); assert.deepEqual(hepsi('ayşe kaya').slice(0, 2), [0, 2]);
assert.equal(ilk('son kayıt'), 5);                      // son satır da taranır
assert.ok(ara('"etkisi kaya"', D).tamYok);   // ifade satır sınırını aşmaz
 assert.ok(!hepsi('').length); assert.ok(!hepsi('!!!').length); assert.ok(!hepsi('اللغة').length);
assert.ok(puanla(Array(40).fill('kentsel').join(' '), D).every(Number.isFinite));
// kök: 5 harf, sondaki yumuşama birleşir
assert.equal(kokle('kitabi'), kokle('kitap')); assert.equal(kokle('ekmegi'), kokle('ekmek')); assert.equal(kokle('goc'), 'goc');
// dizin büyük aralıkları da doğru açar; yazım düzeltme yalnızca seyrek sözcükte çalışır
{ const l = Array.from({ length: 400 }, (_, i) => i % 5 ? 'başka konu' : 'matematik öğretimi'); l.push('matamatik'); const X = dizinYap(l), M = { n: l.length, baslik: l.map(x => ' ' + katla(x)), yazar: l.map(() => ' '), dizin: X };
  assert.deepEqual([...X.kay.subarray(X.bas[X.no.get('matem')], X.bas[X.no.get('matem') + 1])], Array.from({ length: 80 }, (_, i) => 5 * i)); assert.equal(X.kok[duzelt('matamatik', X)], 'matem'); assert.equal(duzelt('matematik', X), -1); assert.equal(duzelt('konu', X), -1);
  const S = ara('matamatik', M); assert.equal(sirala(S.puan).length, 81); assert.deepEqual(neden(0, S, M).baslik, ['matem']); assert.deepEqual(enIyi(S.puan, 3), sirala(S.puan).slice(0, 3)); }
// tam ifade: başlıkta geçen varsa yalnızca onlar, yoksa sözcükler
assert.deepEqual(hepsi('"kentsel ısı"'), [0]); assert.ok(ara('"ısı kentsel"', D).tamYok); assert.equal(hepsi('"ısı kentsel"')[0], 0);

assert.deepEqual(sozcukler('Isı ve İklim'), ['isi', 'iklim']); assert.deepEqual(sozcukler('ve ile'), ['ve', 'ile']);
// kesme işareti: ek atılır, sözcüğün parçası birleşir; tek harfler yanındaki sözcükle birlikte tutulur
for (const [a, b] of [["Atatürk'ün eğitimi", 'ataturk egitimi'], ['Türkiye’deki göç', 'turkiye goc'], ["Kur'an'da adalet", 'kuran adalet'], ['Kur’ânî', 'kurani'], ["Mu'tezile", 'mutezile'], ["children's books", 'children books'], ['e-ticaret', 'eticaret ticaret'], ['Z Kuşağı', 'zkusagi kusagi'], ['D vitamini', 'dvitamini vitamini'], ['vitamin D eksikliği', 'dvitamin vitamin d eksikligi'], ['tip 2 diyabet', '2tip tip 2 diyabet'], ['Ankara’ya e-devlet', 'ankara edevlet devlet'], ['a study', 'a study']]) assert.equal(duzle(a), b);
// iki ayrı kişinin adı ve soyadı tek kişi sayılmaz; yaygın bir konu sözcüğü soyadı diye öne geçmez
{ const M = { n: 3, baslik: [' x', ' y', ' z'], yazar: [' ali kaya; can demir', ' ayse er; ali demir', ' '], dizin: dizinYap(['x1', 'y1', 'z1']) }; assert.equal(sirala(puanla('Ali Demir', M))[0], 1);
  const l = Array.from({ length: 80 }, () => 'göç olgusu'), G = { n: 81, baslik: [...l, 'balık'].map(x => ' ' + duzle(x)), yazar: [...l.map(() => ' '), ' sinem goc'], dizin: dizinYap([...l, 'balık']) }, r = sirala(puanla('göç', G)); assert.equal(r.at(-1), 80); assert.equal(r.length, 81); }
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
