// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Kaydedilenler: kayıtlar, notlar, klasörler ve okuma durumu. Sayfadan bağımsızdır, test/liste.mjs dener.
// Tarayıcıda iki anahtar: 'harita-kayit' (0.4.0'dan beri aynı biçim, eski sürümler de okur) ve 'harita-ek' (notlar, klasörler, durumlar)
export const NOT_UZUN = 5000, AD_UZUN = 60;
export const DURUMLAR = ['okunacak', 'okunuyor', 'okundu'];   // biri seçilir; "kaynakçada kullanılacak" bundan ayrı bir işarettir
const W = /^W\d{1,15}$/, metin = m => typeof m === 'string' ? m.replace(/\r\n?/g, '\n').trim() : '';
export const klasorAdi = m => metin(m).replace(/\s+/g, ' ').slice(0, AD_UZUN).trim();
const coz = m => { try { return JSON.parse(m); } catch { return null; } }, dizi = x => Array.isArray(x) ? x : [];

// { kayit: Set kimlik, not: Map kimlik → metin, klasor: Map ad → Set kimlik, durum: Map kimlik → DURUMLAR'dan biri, kaynak: Set kimlik }
export function listeOku(kayit, ek) {
  const e = coz(ek) || {}, L = { kayit: new Set(dizi(coz(kayit)).filter(k => typeof k === 'string')), not: new Map(), klasor: new Map(), durum: new Map(), kaynak: new Set(dizi(e.kaynak)) };
  for (const k of L.kaynak) if (!L.kayit.has(k)) L.kaynak.delete(k);
  for (const [k, d] of dizi(e.durum).filter(Array.isArray)) if (L.kayit.has(k) && DURUMLAR.includes(d)) L.durum.set(k, d);
  for (const [k, m] of dizi(e.not).filter(Array.isArray)) if (L.kayit.has(k) && metin(m)) L.not.set(k, metin(m));
  for (const [a, l] of dizi(e.klasor).filter(Array.isArray)) if (klasorAdi(a)) L.klasor.set(klasorAdi(a), new Set(dizi(l).filter(k => L.kayit.has(k))));
  return L;
}
export const listeYaz = L => [JSON.stringify([...L.kayit]), JSON.stringify({ not: [...L.not], klasor: [...L.klasor].map(([a, l]) => [a, [...l]]), durum: [...L.durum], kaynak: [...L.kaynak] })];
// yeni kaydedilen çalışma "okunacak" olur; eskiden kaydedilenlerin durumu boş kalır, tahmin edilmez
export function kaydetL(L, k) { if (L.kayit.has(k)) return; L.kayit.add(k); L.durum.set(k, DURUMLAR[0]); }
export const klasorleri = (L, k) => [...L.klasor].filter(x => x[1].has(k)).map(x => x[0]);
export function cikar(L, k) { L.kayit.delete(k); L.not.delete(k); L.durum.delete(k); L.kaynak.delete(k); for (const l of L.klasor.values()) l.delete(k); }
export function notYaz(L, k, m) { m = metin(m); if (m) { L.kayit.add(k); L.not.set(k, m); } else L.not.delete(k); }
// klasör sırası korunur; aynı adlı klasör varsa olmaz
export function adDegis(L, eski, yeni) {
  yeni = klasorAdi(yeni); if (!yeni || (yeni !== eski && L.klasor.has(yeni)) || !L.klasor.has(eski)) return false;
  const l = [...L.klasor]; L.klasor.clear(); for (const [a, x] of l) L.klasor.set(a === eski ? yeni : a, x); return true;
}

// dosya: sürüm 1 yalnızca kimlik taşır (0.5.0–0.6.0), sürüm 2 not ve klasör, sürüm 3 okuma durumu ekler; eski sayfalar bilmediği alanı atlar
export const dosyaYap = (L, bilgi = () => ({})) => ({ tur: 'bilgi-atlasi-liste', surum: 3, klasorler: [...L.klasor.keys()], kayit: [...L.kayit].map(k => { const kl = klasorleri(L, k); return { id: k, ...bilgi(k), ...(L.not.has(k) && { not: L.not.get(k) }), ...(kl.length && { klasor: kl }), ...(L.durum.has(k) && { durum: L.durum.get(k) }), ...(L.kaynak.has(k) && { kaynakcada: true }) }; }) });
// var olan listeye ekler, hiçbir şey silmez; iki farklı not varsa ikisi de kalır. Sonuç: dosyadaki kimlikler
export function dosyaEkle(L, v) {
  if (v?.tur !== 'bilgi-atlasi-liste' || !Array.isArray(v.kayit)) throw Error('tür');
  const kl = a => { a = klasorAdi(a); if (a && !L.klasor.has(a)) L.klasor.set(a, new Set()); return a; }, r = [];
  dizi(v.klasorler).forEach(kl);
  for (const x of v.kayit) {
    const k = x?.id; if (typeof k !== 'string' || !W.test(k)) continue; r.push(k); L.kayit.add(k);
    const m = metin(x.not), o = L.not.get(k) || ''; if (m && !o.includes(m)) L.not.set(k, m.includes(o) ? m : o + '\n\n' + m);
    if (DURUMLAR.includes(x.durum) && !L.durum.has(k)) L.durum.set(k, x.durum); if (x.kaynakcada === true) L.kaynak.add(k);   // buradaki durum dosyadakinden önce gelir
    for (const a of dizi(x.klasor).map(kl)) if (a) L.klasor.get(a).add(k);
  }
  return r;
}
