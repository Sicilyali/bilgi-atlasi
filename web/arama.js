// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Arama puanı: sayfadan bağımsızdır, test/arama.mjs aynı kodu ölçer
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const katla = m => { m = m.replace(/[Iİ]/g, 'i').toLowerCase().replace(/[çğıöşüâîû]/g, h => HARF[h]); return /[^\x00-\x7f’‘“”–]/.test(m) ? m.normalize('NFKD').replace(/\p{M}/gu, '') : m; };
// Başlık, sorgu ve dizin aynı biçimde bölünür (dizin.py: duzle ile aynı olmalı).
// Kesme işareti: Türkçe ek atılır (Atatürk'ün → ataturk), sözcüğün parçasıysa birleşir (Kur'an → kuran, Mu'tezile → mutezile)
const EK = /^(l[ae]r)?(l[iu]k?|s[iu]z|c[iu])?(s?[iu]n?|[iu]m[iu]z)?(y[iu]|n?[iu]n|n?[iu]|[yn]?[ae]|n?[dt][ae](n|ki|kiler)?|y?l[ae]|c[ae]|y?[dt][iu]r?)?$/, KESME = /([a-z0-9]{2,})['’‘`ʼʿʾʻ]([a-z]+)/g;
// Tek harf anlam taşır: e-ticaret, Z kuşağı, D vitamini / vitamin D, tip 2. Harfli ve yalın biçim birlikte tutulur
const TEK = /(?<![a-z0-9])(tip|type|hepatit|hepatitis|vitamin|omega)[ -]([a-z0-9])(?![a-z0-9])|(?<![a-z0-9'’])([b-hj-np-tv-z]|a(?=[ -](?:vitam|tipi)))[ -]([a-z]{3,})/g;
const kes = (x, a, b) => !/^(kur|vak|kit|mer|ser|def)$/.test(a) && (b.length < 2 || EK.test(b)) ? a + ' ' : a + b;
export function duzle(m) {   // 115 bin başlıkta çalışır: pahalı kurallar yalnızca gerekince denenir
  m = katla(m); if (/['’‘`ʼʿʾʻ]/.test(m)) m = m.replace(KESME, kes).replace(KESME, kes);
  if (/(?:^|[^a-z0-9])[a-z0-9](?:[^a-z0-9]|$)/.test(m)) m = m.replace(TEK, (x, a, b, c, d) => a ? b + a + ' ' + a + ' ' + b : c + d + ' ' + d);
  return m.replace(/[^a-z0-9]+/g, ' ').trim();
}
// tek başına konu belirtmeyen sözcükler
export const DUR = new Set('ve veya ya da de ki ile icin bir bu olan olarak uzerine uzerinde uzerindeki arasinda arasindaki gore the of and in for to an with by from on nasil nedir neden hangi midir how what why which does do are was were about between among hakkinda hakkindaki konusunda konulu ilgili iliskin yonelik ne neler nelerdir midir mudur mi mu yilinda yillarinda yili yillari istiyorum yazacagim yapabilirim ariyorum bulamadim lazim deki daki teki taki'.split(' '));
// başlıklarda çok geçen, konuyu az daraltan sözcükler: aramaya katılır ama az tutar
const AZ = new Set('turkiye turkiyede turkiyenin turkiyedeki turkey turkish etki etkisi etkileri etkilerinin iliski iliskisi effect effects impact impacts ozellikleri sonrasi calisma calismasi arastirma arastirmasi inceleme incelenmesi incelemesi degerlendirilmesi belirlenmesi study analysis'.split(' '));
// uzun metinde aranmayanlar: sayılar, çekimli fiiller (incelenmiştir, azalmaktadır, arttıkça) ve özetlerin kalıp sözcükleri
const BOS = /^\d+$|(m[ae]kt[ae]d[iu]r(lar|ler)?|m[iu]st[iu]r|m[iu]sl[ae]rd[iu]r|[dt][iu]kc[ae]|[ae]c[ae]kt[iu]r)$|^(yapan|yapilan|gorev|ilinde|ilindeki|elde|edilen|sonuc|sonuclar|sonucunda|amac|amaci|amaciyla|kullanilan|kullanilarak|arasinda|bulunan|ilgili|farkli|onemli|olup|uygulanan|calismada|arastirmada|results|used|using|study|between|were|was|this|that|have|has|been|which|significant|significantly)$/;
export const sozcukler = m => { const l = duzle(m).match(/[a-z0-9]{2,}/g) || [], k = l.filter(w => !DUR.has(w)); return k.length ? k : l; };

// ---------- dizin (dizin.py yazar) ----------
// kök: ilk 5 harf; sondaki b/d/g, p/t/k ile birleşir (kitap/kitabı). dizin.py ile aynı olmalı
const YUM = { b: 'p', d: 't', g: 'k' };
export const kokle = w => { const k = w.slice(0, 5); return k.length === 5 && YUM[k[4]] ? k.slice(0, 4) + YUM[k[4]] : k; };
export function dizinAc(bin, { kok, ad }) {
  const [n, K, F] = new Uint32Array(bin, 0, 3), sik = new Uint32Array(bin, 12, K), f = new Uint8Array(bin, 12 + 4 * K, F), z = new Uint8Array(bin, 12 + 4 * K + F), bas = new Uint32Array(K + 1); kok = kok.split(' ');
  for (let j = 0; j < K; j++) bas[j + 1] = bas[j] + sik[j];
  if (kok.length !== K || z.length !== bas[K] + 1 >> 1) throw Error('dizin uyuşmuyor');
  const kay = new Uint32Array(bas[K]), duz = new Uint8Array(bas[K]);
  for (let j = 0, p = 0, r = 0; j < K; j++) for (let i = -1; r < bas[j + 1]; r++) { let d = 0, u = 0, b; do { b = f[p++]; d |= (b & 127) << u; u += 7; } while (b > 127); kay[r] = i += d + 1; duz[r] = r & 1 ? z[r >> 1] >> 4 : z[r >> 1] & 15; }
  return { n, kok, ad: ad.split(' '), no: new Map(kok.map((k, j) => [k, j])), sik, bas, kay, duz };
}
// Dizinde yok denecek kadar az geçen sözcük için bir harf uzaktaki yaygın kökü önerir (eksik, fazla, yanlış ya da yer değiştirmiş harf)
export function duzelt(w, X) {
  const k = kokle(w), d = X.sik[X.no.get(k)] || 0, c = new Set(); if (w.length < 5 || d >= 8 || /\d/.test(w)) return -1;
  for (let i = 0; i < Math.min(w.length, 6); i++) { const a = w.slice(0, i), b = w.slice(i + 1); c.add(a + b); if (b) c.add(a + b[0] + w[i] + b.slice(1)); for (let h = 97; h < 123; h++) { const x = String.fromCharCode(h); c.add(a + x + b); c.add(a + x + w.slice(i)); } }
  let en = -1, ed = Math.max(30, d * 30); for (const x of c) { const s = kokle(x), j = X.no.get(s); if (s === k || s.length < 4 || j == null) continue; const v = X.sik[j] * (s[0] === k[0] ? 1 : .1); if (v > ed) { ed = v; en = j; } }   // ilk harf nadiren yanlış yazılır
  return en;
}

// satırlar tek metinde aranır: yüz bin ayrı aramadan daha hızlı
const bitisik = l => { const b = new Uint32Array(l.length + 1); l.forEach((x, i) => b[i + 1] = b[i] + x.length + 1); return { m: l.join('\n'), b }; };
function tara({ m, b }, w, f) {
  let i = 0; for (let a = m.indexOf(w); a >= 0; a = m.indexOf(w, b[i])) {   // satır başına bir kez bildirir
    let s = i, e = b.length - 1; while (e - s > 1) { const o = s + e >> 1; b[o] <= a ? s = o : e = o; } f(s); i = s + 1; if (i >= b.length - 1) break;
  }
}

// ---------- puan ----------
const K1 = 3, GENIS = 8, ORNEK = 10, UZUN = 15;
const idf = (X, j) => Math.log(1 + (X.n - X.sik[j] + .5) / (X.sik[j] + .5));
// D: { n, baslik (duzle), yazar (katla), dizin }; ikisinin de başında boşluk olur
// Sonuç: puan (kayıt başına), soz: [{ w, j: kökler, duz: düzeltilen kök ya da -1 }], ek: genişletme kökleri, tam: tırnak içindeki ifadeler
export function ara(m, D) {
  const { n: N, dizin: X } = D, puan = new Float32Array(N), tam = [...m.matchAll(/["“”«»]([^"“”«»]+)["“”«»]/g)].map(x => duzle(x[1])).filter(Boolean), bos = { puan, soz: [], ek: [], tam: [], tamYok: false };
  let sz = [...new Set(sozcukler(m))], uzun = sz.length > UZUN; if (!sz.length) return bos;
  if (uzun) {   // uzun metin (özet, araştırma sorusu): yalnızca en ayırt edici sözcükler aranır
    const say = new Map(); for (const w of sozcukler(m)) { const k = kokle(w); say.set(k, (say.get(k) || 0) + 1); } const gor = new Set(), a = w => { const j = X.no.get(kokle(w)); return j == null || BOS.test(w) ? 0 : (1 + Math.log(say.get(kokle(w)))) * idf(X, j); };
    sz = sz.filter(w => { const k = kokle(w); return a(w) && !gor.has(k) && gor.add(k); }).sort((x, y) => a(y) - a(x)).slice(0, UZUN); if (!sz.length) return bos;
  }
  const TB = D.tb ||= bitisik(D.baslik), yalin = new Set(katla(m).match(/[a-z0-9]+/g)), kap = new Float32Array(N), gecici = new Float32Array(N), var_ = new Uint32Array(N), yvar = new Uint32Array(N), ytam = new Uint32Array(N); let top = 0;
  // bir sözcüğün kökleri içinde en çok tutan sayılır; doygunluk K1: aynı sözcüğün üst üste geçmesi giderek az ekler
  const ekle = (kokler, P, bit) => { const l = []; let en = 0; for (const [j, a] of kokler) { const g = idf(X, j) * a; en = Math.max(en, g); for (let r = X.bas[j]; r < X.bas[j + 1]; r++) { const i = X.kay[r], y = g * (K1 + 1) * X.duz[r] / 15; if (!gecici[i]) l.push(i); if (y > gecici[i]) gecici[i] = y; } } for (const i of l) { P[i] += gecici[i]; gecici[i] = 0; if (bit != null) { kap[i] += en; if (bit < 32) var_[i] |= 1 << bit; } } return en; };
  const soz = sz.map((w, b) => { const j = X.no.get(kokle(w)), duz = uzun || !yalin.has(w) ? -1 : duzelt(w, X), a = AZ.has(w) ? .25 : /^(19|20)\d\d$/.test(w) ? .5 : 1, kokler = []; if (j != null) kokler.push([j, a]); if (duz >= 0) kokler.push([duz, .9 * a]); const g = kokler.length ? ekle(kokler, puan, b) : Math.log(N) * a; top += g; return { w, j: kokler.map(x => x[0]), duz, g }; });
  // yazar: her sözcük bir yazar adında bulunuyorsa ya da kalan sözcükleri konu karşılıyorsa
  const n = sz.length, hepsi = n >= 32 ? 0xffffffff : 2 ** n - 1;
  if (!uzun) { const TY = D.ty ||= bitisik(D.yazar); sz.slice(0, 32).forEach((w, b) => { const u = ' ' + w; tara(TY, ' ' + w.slice(0, 6), i => { yvar[i] |= 1 << b; const y = D.yazar[i]; for (let a = y.indexOf(u); a >= 0; a = y.indexOf(u, a + 1)) if (!/[a-z0-9]/.test(y[a + u.length] || '')) { ytam[i] |= 1 << b; break; } }); }); }
  // Bütün ad sözcükleri aynı kişide mi? "Mehmet Kaplan", Mehmet Köse ile Yasemin Kaplan'ın ortak çalışması değildir
  const kisi = (i, l) => D.yazar[i].split(';').some(y => l.every(w => (y + ' ').includes(' ' + w)));
  // Tek sözcük (Deniz, Toprak, Göç) hem soyadı hem konu olabilir: konu olarak yaygınsa yazar eşleşmesi arkada kalır
  let konuMu = false; if (n === 1 && soz[0].j.length) { let a = 0; for (let i = 0; i < N; i++) a += ytam[i] & 1; const t = Math.max(...soz[0].j.map(j => X.sik[j])); konuMu = t >= 50 && 2 * t > a; }
  const ifade = ' ' + duzle(m); let yz_ = false;
  for (let i = 0; i < N; i++) {
    let p = puan[i], k = kap[i]; const yz = ytam[i] & ~var_[i];
    // tek soyadı bir konu sözcüğü de olabilir (Kaya, Toprak), bu yüzden tek başına daha az tutar
    if (var_[i] && yz && (var_[i] | yz) >>> 0 === hepsi) for (let b = 0; b < n; b++) if (yz >>> b & 1) { p += soz[b].g * (yz & (yz - 1) && kisi(i, sz.filter((w, q) => yz >>> q & 1)) ? 2.6 : 1.8); k += soz[b].g; }
    if (p) p = uzun ? p / top : p / top * (k / top);   // sorgunun ne kadarının karşılandığı
    if (n <= 32 && yvar[i] >>> 0 === hepsi && !uzun) { if (konuMu) p = Math.max(p, ytam[i] ? .6 : 0); else if (n > 1 && !kisi(i, sz)) p += 1; else { p += ytam[i] >>> 0 === hepsi ? 4 : 1.5; yz_ = true; } }
    puan[i] = p;
  }
  if (ifade.includes(' ', 1) && !uzun) tara(TB, ifade, i => { puan[i] += .5; });
  // Kavram genişletme: ilk sonuçlarda ortak ve ayırt edici kökler az bir ağırlıkla eklenir. Anahtar sözcükler İngilizce olduğundan diller arasında da köprü kurar
  const ek = [];
  if (!yz_) {
    const ilk = enIyi(puan, ORNEK, .3); if (ilk.length >= 3) {
      const P2 = new Float32Array(N), gor = new Set(soz.flatMap(x => x.j)), is = new Float32Array(N), l = []; for (const i of ilk) is[i] = puan[i];
      for (let j = 0; j < X.sik.length; j++) if (X.sik[j] >= 10 && X.sik[j] < N * .1 && !gor.has(j)) { let v = 0; for (let r = X.bas[j]; r < X.bas[j + 1]; r++) if (is[X.kay[r]]) v += is[X.kay[r]] * X.duz[r]; if (v) l.push([j, v * Math.log(N / X.sik[j])]); }
      l.sort((a, b) => b[1] - a[1] || a[0] - b[0]); let t = 0; for (const [j] of l.slice(0, GENIS)) { ek.push(j); t += ekle([[j, 1]], P2); }
      const a = uzun ? .3 : .4; if (t) for (let i = 0; i < N; i++) if (P2[i]) puan[i] += a * P2[i] / t;
    }
  }
  // sorgunun yarısını karşılamayan ya da en iyiye göre çok zayıf kalan kayıt sonuç sayılmaz
  const en = enIyi(puan, 1, 0)[0], esik = Math.max(.25, Math.min(.35, .2 * (puan[en] || 0))); for (let i = 0; i < N; i++) if (puan[i] < esik) puan[i] = 0;
  let tamYok = false; if (tam.length) { const v = new Uint8Array(N); for (const t of tam) tara(TB, ' ' + t, i => { v[i]++; }); if (v.some(x => x === tam.length)) { for (let i = 0; i < N; i++) puan[i] = v[i] === tam.length ? puan[i] + 1 : 0; } else tamYok = true; }
  return { puan, soz, ek, tam, tamYok };
}
// en yüksek puanlı n kayıt; bütün listeyi sıralamadan
export function enIyi(puan, n, alt = 0) { const l = []; let e = alt; const s = () => { l.sort((a, b) => puan[b] - puan[a] || a - b); if (l.length >= n) { l.length = n; e = puan[l[n - 1]]; } }; for (let i = 0; i < puan.length; i++) if (puan[i] > e && l.push(i) > 4 * n + 50) s(); s(); return l; }
export const puanla = (m, D) => ara(m, D).puan;
// Bir kayıt neden listede: { baslik: başlığında geçen, ic: anahtar sözcüklerinde ya da özetinde geçen, ek: ilk sonuçlarla ortak kavram }
export function neden(i, S, D) {
  const X = D.dizin, varmi = j => { let a = X.bas[j], b = X.bas[j + 1]; while (a < b) { const o = a + b >> 1; X.kay[o] < i ? a = o + 1 : b = o; } return a < X.bas[j + 1] && X.kay[a] === i; };
  const bk = new Set((D.baslik[i].match(/[a-z0-9]{2,}/g) || []).map(kokle)), r = { baslik: [], ic: [], ek: [] }, ad = j => X.ad[j] === '-' ? X.kok[j] : X.ad[j];
  for (const s of S.soz) for (const j of s.j) if (varmi(j)) { (bk.has(X.kok[j]) ? r.baslik : r.ic).push(j === s.duz ? ad(j) : s.w); break; }
  for (const j of S.ek) if (varmi(j)) r.ek.push(ad(j)); return r;
}
// sonuç sırası: sayfa da ölçüm de bunu kullanır; eşit puanda haritadaki kayıt sırası geçerlidir
export const sirala = puan => { const l = []; for (let i = 0; i < puan.length; i++) if (puan[i] > 0) l.push(i); return l.sort((a, b) => puan[b] - puan[a] || a - b); };
// DOI ya da OpenAlex numarası yazıldıysa (bağlantı olarak da) onu ayırır: { doi } | { w } | null
export function kimlikAra(m) {
  m = m.trim(); try { m = decodeURIComponent(m); } catch { } const w = m.match(/^(?:https?:\/\/(?:api\.)?openalex\.org\/(?:works\/)?)?(W\d{4,15})$/i); if (w) return { w: w[1].toUpperCase() };
  const d = m.match(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?(10\.\d{4,9}\/\S+)$/i); return d && { doi: d[1].toLowerCase() };
}
// doi.bin'deki 32 bitlik özet (FNV-1a, UTF-8); 2-hesapla.py ile aynı olmalı. 0: DOI yok
export const doiOzet = d => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(d.toLowerCase())) h = Math.imul(h ^ b, 0x01000193); return h >>> 0; };
