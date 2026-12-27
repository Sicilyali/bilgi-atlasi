// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Kaydedilenler: kayıtlar, notlar, klasörler ve okuma durumu. Sayfadan bağımsızdır, test/liste.mjs dener.
// Tarayıcıda iki anahtar: 'harita-kayit' (0.4.0'dan beri aynı biçim, eski sürümler de okur) ve 'harita-ek' (notlar, klasörler, durumlar, karşılaştırma tablosu, izlenen konular)
export const NOT_UZUN = 5000, AD_UZUN = 60, HUCRE_UZUN = 3000, KONU_UZUN = 300;
export const DURUMLAR = ['okunacak', 'okunuyor', 'okundu'];   // biri seçilir; "kaynakçada kullanılacak" bundan ayrı bir işarettir
export const SUTUNLAR = ['yontem', 'alan', 'bulgu'];   // tabloda kullanıcının doldurduğu sütunlar; boş başlar, uygulama içlerine bir şey yazmaz
const W = /^W\d{1,15}$/, metin = m => typeof m === 'string' ? m.replace(/\r\n?/g, '\n').trim() : '';
export const klasorAdi = m => metin(m).replace(/\s+/g, ' ').slice(0, AD_UZUN).trim();
const coz = m => { try { return JSON.parse(m); } catch { return null; } }, dizi = x => Array.isArray(x) ? x : [];
const hucreler = o => Object.fromEntries(SUTUNLAR.map(a => [a, metin(o?.[a]).slice(0, HUCRE_UZUN)]).filter(x => x[1])), TARIH = /^\d{4}-\d\d-\d\d$/;
export const konuAdi = m => metin(m).replace(/\s+/g, ' ').slice(0, KONU_UZUN).trim();

// { kayit: Set kimlik, not: Map kimlik → metin, klasor: Map ad → Set kimlik, durum: Map kimlik → DURUMLAR'dan biri, kaynak: Set kimlik,
//   tablo: Map kimlik → { yontem, alan, bulgu } (sırası tablonun sırasıdır), konu: Map izlenen konu → en son bakılan verinin tarihi }
export function listeOku(kayit, ek) {
  const e = coz(ek) || {}, L = { kayit: new Set(dizi(coz(kayit)).filter(k => typeof k === 'string')), not: new Map(), klasor: new Map(), durum: new Map(), kaynak: new Set(dizi(e.kaynak)), tablo: new Map(), konu: new Map() };
  for (const k of L.kaynak) if (!L.kayit.has(k)) L.kaynak.delete(k);
  for (const [k, d] of dizi(e.durum).filter(Array.isArray)) if (L.kayit.has(k) && DURUMLAR.includes(d)) L.durum.set(k, d);
  for (const [k, m] of dizi(e.not).filter(Array.isArray)) if (L.kayit.has(k) && metin(m)) L.not.set(k, metin(m));
  for (const [a, l] of dizi(e.klasor).filter(Array.isArray)) if (klasorAdi(a)) L.klasor.set(klasorAdi(a), new Set(dizi(l).filter(k => L.kayit.has(k))));
  for (const [k, o] of dizi(e.tablo).filter(Array.isArray)) if (L.kayit.has(k)) L.tablo.set(k, hucreler(o));
  for (const [m, g] of dizi(e.konu).filter(Array.isArray)) if (konuAdi(m) && TARIH.test(g)) L.konu.set(konuAdi(m), g);
  return L;
}
export const listeYaz = L => [JSON.stringify([...L.kayit]), JSON.stringify({ not: [...L.not], klasor: [...L.klasor].map(([a, l]) => [a, [...l]]), durum: [...L.durum], kaynak: [...L.kaynak], tablo: [...L.tablo], konu: [...L.konu] })];
// yeni kaydedilen çalışma "okunacak" olur; eskiden kaydedilenlerin durumu boş kalır, tahmin edilmez
export function kaydetL(L, k) { if (L.kayit.has(k)) return; L.kayit.add(k); L.durum.set(k, DURUMLAR[0]); }
export const klasorleri = (L, k) => [...L.klasor].filter(x => x[1].has(k)).map(x => x[0]);
export function cikar(L, k) { L.kayit.delete(k); L.not.delete(k); L.durum.delete(k); L.kaynak.delete(k); L.tablo.delete(k); for (const l of L.klasor.values()) l.delete(k); }
export function notYaz(L, k, m) { m = metin(m); if (m) { L.kayit.add(k); L.not.set(k, m); } else L.not.delete(k); }
export function tabloyaEkle(L, k) { kaydetL(L, k); if (!L.tablo.has(k)) L.tablo.set(k, {}); }   // tablodaki her çalışma kaydedilmiştir
export function hucreYaz(L, k, a, m) { if (!L.tablo.has(k) || !SUTUNLAR.includes(a)) return; const o = { ...L.tablo.get(k), [a]: m }; L.tablo.set(k, hucreler(o)); }
// klasör sırası korunur; aynı adlı klasör varsa olmaz
export function adDegis(L, eski, yeni) {
  yeni = klasorAdi(yeni); if (!yeni || (yeni !== eski && L.klasor.has(yeni)) || !L.klasor.has(eski)) return false;
  const l = [...L.klasor]; L.klasor.clear(); for (const [a, x] of l) L.klasor.set(a === eski ? yeni : a, x); return true;
}

// dosya: sürüm 1 yalnızca kimlik taşır (0.5.0–0.6.0), sürüm 2 not ve klasör, sürüm 3 okuma durumu, sürüm 4 (0.9.0) tablo ve izlenen konular ekler; eski sayfalar bilmediği alanı atlar
export const dosyaYap = (L, bilgi = () => ({})) => ({ tur: 'bilgi-atlasi-liste', surum: 4, klasorler: [...L.klasor.keys()], tablo: [...L.tablo].map(([id, o]) => ({ id, ...o })), konular: [...L.konu].map(([konu, tarih]) => ({ konu, tarih })), kayit: [...L.kayit].map(k => { const kl = klasorleri(L, k); return { id: k, ...bilgi(k), ...(L.not.has(k) && { not: L.not.get(k) }), ...(kl.length && { klasor: kl }), ...(L.durum.has(k) && { durum: L.durum.get(k) }), ...(L.kaynak.has(k) && { kaynakcada: true }) }; }) });
const birles = (o, m) => o.includes(m) ? o : m.includes(o) ? m : o + '\n\n' + m;
// var olan listeye ekler, hiçbir şey silmez; iki farklı not varsa ikisi de kalır. Sonuç: dosyadaki kimlikler
export function dosyaEkle(L, v) {
  if (v?.tur !== 'bilgi-atlasi-liste' || !Array.isArray(v.kayit)) throw Error('tür');
  const kl = a => { a = klasorAdi(a); if (a && !L.klasor.has(a)) L.klasor.set(a, new Set()); return a; }, r = [];
  dizi(v.klasorler).forEach(kl);
  for (const x of v.kayit) {
    const k = x?.id; if (typeof k !== 'string' || !W.test(k)) continue; r.push(k); L.kayit.add(k);
    const m = metin(x.not), o = L.not.get(k) || ''; if (birles(o, m)) L.not.set(k, birles(o, m));
    if (DURUMLAR.includes(x.durum) && !L.durum.has(k)) L.durum.set(k, x.durum); if (x.kaynakcada === true) L.kaynak.add(k);   // buradaki durum dosyadakinden önce gelir
    for (const a of dizi(x.klasor).map(kl)) if (a) L.klasor.get(a).add(k);
  }
  for (const x of dizi(v.tablo)) if (typeof x?.id === 'string' && W.test(x.id)) {
    const o = L.tablo.get(x.id) || {}, y = hucreler(x); L.kayit.add(x.id);
    L.tablo.set(x.id, hucreler(Object.fromEntries(SUTUNLAR.map(a => [a, birles(o[a] || '', y[a] || '')]))));
  }
  for (const x of dizi(v.konular)) { const m = konuAdi(x?.konu); if (m && TARIH.test(x.tarih) && !L.konu.has(m)) L.konu.set(m, x.tarih); }
  return r;
}
