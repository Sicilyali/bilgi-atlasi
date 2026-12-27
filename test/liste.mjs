// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Not ve klasör denemesi: node test/liste.mjs   (veri gerekmez)
import assert from 'node:assert/strict';
import { listeOku, listeYaz, dosyaYap, dosyaEkle, notYaz, cikar, adDegis, klasorleri, klasorAdi, kaydetL } from '../web/liste.js';
const bos = () => listeOku(null, null);
// eski liste (yalnızca kimlikler) ve bozuk veri
assert.deepEqual([...listeOku('["W1","W2"]', null).kayit], ['W1', 'W2']);
for (const x of ['{', 'null', '3', '{"not":5,"klasor":{"a":1}}', '{"not":[["W9","yok"],3],"klasor":[["",["W1"]],["a",7]]}']) { const L = listeOku('["W1"]', x); assert.equal(L.not.size, 0); assert.equal(L.kayit.size, 1); }
assert.equal(listeOku('{}', '{}').kayit.size, 0);
// yaz → oku aynı kalır; tuhaf klasör adları da
const L = listeOku('["W1","W2","W3"]', null); notYaz(L, 'W1', 'ilk satır\r\nikinci <b>&'); for (const a of ['__proto__', 'constructor', 'Tez  2. bölüm']) L.klasor.set(klasorAdi(a), new Set(['W1']));
assert.deepEqual(listeOku(...listeYaz(L)), L); assert.deepEqual(klasorleri(L, 'W1'), ['__proto__', 'constructor', 'Tez 2. bölüm']);
// dosya → boş liste aynı; iki kez yüklemek bir şeyi çoğaltmaz; farklı not silinmez
const d = JSON.parse(JSON.stringify(dosyaYap(L, k => ({ baslik: k })))), M = bos(); assert.equal(dosyaEkle(M, d).length, 3); assert.deepEqual(M, L); dosyaEkle(M, d); assert.deepEqual(M, L);
notYaz(M, 'W1', 'benim notum'); dosyaEkle(M, d); assert.equal(M.not.get('W1'), 'benim notum\n\nilk satır\nikinci <b>&'); dosyaEkle(M, d); assert.equal(M.not.get('W1').split('ilk satır').length, 2);
// sürüm 1 dosyası, bozuk satırlar, yabancı dosya
const E = bos(); assert.deepEqual(dosyaEkle(E, { tur: 'bilgi-atlasi-liste', surum: 1, kayit: [{ id: 'W5' }, null, { id: 'x' }, { id: 7 }, { id: 'W6', not: 4, klasor: 'a' }] }), ['W5', 'W6']); assert.equal(E.klasor.size + E.not.size, 0);
for (const v of [null, [], {}, { tur: 'baska', kayit: [] }, { tur: 'bilgi-atlasi-liste' }]) assert.throws(() => dosyaEkle(bos(), v));
// ad değiştirme sırayı korur, var olan adı ezmez; çıkarma notu ve klasör üyeliğini de alır
assert.equal(adDegis(L, 'constructor', '__proto__'), false); assert.equal(adDegis(L, 'constructor', '  '), false); assert.equal(adDegis(L, 'constructor', 'Yöntem'), true); assert.deepEqual([...L.klasor.keys()], ['__proto__', 'Yöntem', 'Tez 2. bölüm']);
cikar(L, 'W1'); assert.equal(L.not.size, 0); assert.deepEqual(klasorleri(L, 'W1'), []); assert.equal(L.klasor.size, 3); notYaz(L, 'W2', '  '); assert.equal(L.not.size, 0);
// okuma durumu: yeni kayıt okunacak olur, eski kayda durum uydurulmaz; bozuk değer atılır; dosyadaki durum buradakini ezmez
{ const O = listeOku('["W1","W2"]', '{"durum":[["W1","okundu"],["W2","bitti"],["W9","okundu"]],"kaynak":["W1","W9"]}'); assert.deepEqual([...O.durum], [['W1', 'okundu']]); assert.deepEqual([...O.kaynak], ['W1']);
  kaydetL(O, 'W3'); kaydetL(O, 'W1'); assert.equal(O.durum.get('W3'), 'okunacak'); assert.equal(O.durum.get('W1'), 'okundu'); assert.deepEqual(listeOku(...listeYaz(O)), O);
  const f = JSON.parse(JSON.stringify(dosyaYap(O))), Y = listeOku('["W1"]', '{"durum":[["W1","okunuyor"]]}'); dosyaEkle(Y, f); assert.equal(Y.durum.get('W1'), 'okunuyor'); assert.equal(Y.durum.get('W3'), 'okunacak'); assert.ok(Y.kaynak.has('W1')); assert.equal(Y.durum.has('W2'), false);
  cikar(O, 'W1'); assert.equal(O.kaynak.size + O.durum.size, 1); }
console.log('liste: bütün denemeler geçti');
