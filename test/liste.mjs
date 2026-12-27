// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Not ve klasör denemesi: node test/liste.mjs   (veri gerekmez)
import assert from 'node:assert/strict';
import { listeOku, listeYaz, dosyaYap, dosyaEkle, notYaz, cikar, adDegis, klasorleri, klasorAdi, kaydetL, tabloyaEkle, hucreYaz, HUCRE_UZUN } from '../web/liste.js';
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
// karşılaştırma tablosu: boş başlar, yalnızca bilinen sütunlar yazılır, sırası korunur; birleştirmede kimsenin yazdığı silinmez
{ const T = bos(); for (const k of ['W3', 'W1', 'W2']) tabloyaEkle(T, k); assert.deepEqual([...T.tablo], [['W3', {}], ['W1', {}], ['W2', {}]]); assert.ok(T.kayit.has('W3')); assert.equal(T.durum.get('W3'), 'okunacak');
  hucreYaz(T, 'W1', 'yontem', ' Anket\r\n(n=120) '); hucreYaz(T, 'W1', 'puan', '5'); hucreYaz(T, 'W9', 'yontem', 'x'); hucreYaz(T, 'W2', 'bulgu', 'a'.repeat(HUCRE_UZUN + 5)); tabloyaEkle(T, 'W1'); assert.deepEqual(T.tablo.get('W1'), { yontem: 'Anket\n(n=120)' }); assert.equal(T.tablo.get('W2').bulgu.length, HUCRE_UZUN); assert.equal(T.tablo.has('W9'), false);
  T.konu.set('kentsel ısı adaları', '2026-12-26'); assert.deepEqual(listeOku(...listeYaz(T)), T); assert.deepEqual([...listeOku(...listeYaz(T)).tablo.keys()], ['W3', 'W1', 'W2']);
  const f = JSON.parse(JSON.stringify(dosyaYap(T))), Y = bos(); dosyaEkle(Y, f); assert.deepEqual(Y, T); assert.deepEqual([...Y.tablo.keys()], ['W3', 'W1', 'W2']);
  hucreYaz(Y, 'W1', 'yontem', 'Görüşme'); Y.konu.set('kentsel ısı adaları', '2027-02-01'); dosyaEkle(Y, f); dosyaEkle(Y, f); assert.equal(Y.tablo.get('W1').yontem, 'Görüşme\n\nAnket\n(n=120)'); assert.equal(Y.konu.get('kentsel ısı adaları'), '2027-02-01');
  hucreYaz(T, 'W1', 'yontem', ''); assert.deepEqual(T.tablo.get('W1'), {}); cikar(T, 'W1'); assert.equal(T.tablo.has('W1'), false);
  const Z = listeOku('["W1"]', '{"tablo":[["W1",{"yontem":5,"alan":"Kimya","x":1}],["W7",{}],3],"konu":[["a","dün"],["","2026-01-01"],["  b  c ","2026-01-01"]]}'); assert.deepEqual([...Z.tablo], [['W1', { alan: 'Kimya' }]]); assert.deepEqual([...Z.konu], [['b c', '2026-01-01']]); }
console.log('liste: bütün denemeler geçti');
