// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Veri gerektirmeyen denemeler: arama puanı, numara tanıma, çeviri eksikleri.   Kullanım: node test/birim.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
const kok = new URL('../web/', import.meta.url), { katla, sozcukler, puanla, sirala, kimlikAra, doiOzet } = await import(new URL('arama.js', kok)), { EN } = await import(new URL('dil.js', kok));

// küçük bir yapay harita; anlam vektörleri sıfır, puan yalnızca sözcüklerden gelir
const kayit = [['Kentsel ısı adası etkisi', 'Ayşe Kaya'], ['Kaya mekaniği deneyleri', 'Ali Demir'], ['Toprak ve su kirliliği', 'Ayşe Kaya; Can Toprak'], ['Isıl işlem', 'Kayahan Er'], ['Adalar ve kentler', ''], ['Son kayıt kentsel', 'Işıl Can']];
const D = { n: kayit.length, boyut: 1, baslik: kayit.map(x => ' ' + katla(x[0])), yazar: kayit.map(x => ' ' + katla(x[1])), terim: new Map(), anlam: { buy: new Float32Array(0), t: new Int8Array(0), d: new Int8Array(kayit.length) } };
const ilk = q => sirala(puanla(q, D))[0], hepsi = q => sirala(puanla(q, D));
assert.equal(ilk('kentsel ısı adası'), 0); assert.equal(ilk('KENTSEL ISI ADASI'), 0);
assert.equal(ilk('Ayşe Kaya toprak'), 2); assert.deepEqual(hepsi('ayşe kaya').slice(0, 2), [0, 2]);
assert.equal(ilk('son kayıt'), 5);                      // son satır da taranır
assert.ok(!hepsi('adasıkaya').length); assert.ok(!hepsi('').length); assert.ok(!hepsi('!!!').length); assert.ok(!hepsi('اللغة').length);
assert.ok(puanla(Array(40).fill('kentsel').join(' '), D).every(Number.isFinite));
// satırları tek metinde arama, tek tek bakmakla aynı sonucu vermeli: eşleşme satır sınırını aşmaz
for (const w of ['kent', 'ada', 'kaya', 'isi', 'can', 'su', 'er']) { const p = puanla(w, D); kayit.forEach((_, i) => { if (p[i]) assert.ok(D.baslik[i].includes(' ' + w) || D.yazar[i].includes(' ' + w), w + i); if (D.baslik[i].includes(' ' + w)) assert.ok(p[i], w + i); }); }

assert.deepEqual(sozcukler('Isı ve İklim'), ['isi', 'iklim']); assert.deepEqual(sozcukler('ve ile'), ['ve', 'ile']);
assert.deepEqual(kimlikAra('https://doi.org/10.1234/AbC'), { doi: '10.1234/abc' }); assert.deepEqual(kimlikAra('10.1234%2Fabc'), { doi: '10.1234/abc' }); assert.deepEqual(kimlikAra('https://openalex.org/w12345'), { w: 'W12345' }); assert.equal(kimlikAra('kentsel %ısı'), null);
assert.equal(doiOzet('a'), 0xe40c292c);                 // FNV-1a bilinen değeri

// sayfadaki her metnin İngilizcesi olmalı
const js = fs.readFileSync(new URL('harita.js', kok), 'utf8'), eksik = new Set();
for (const m of js.matchAll(/\b_\('((?:[^'\\]|\\.)+)'/g)) if (!(m[1] in EN)) eksik.add(m[1]);
for (const m of js.matchAll(/\b_\([^()']*\? '([^']+)' : '([^']+)'/g)) for (const x of m.slice(1)) if (!(x in EN)) eksik.add(x);
const html = fs.readFileSync(new URL('index.html', kok), 'utf8'); for (const m of html.matchAll(/(?:aria-label|placeholder)="([^"]+)"/g)) if (!(m[1] in EN)) eksik.add(m[1]);
assert.deepEqual([...eksik], []);
console.log('birim: bütün denemeler geçti');
