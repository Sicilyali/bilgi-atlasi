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

// ---------- dizin (parca.py yazar) ----------
// kök: ilk 5 harf; sondaki b/d/g, p/t/k ile birleşir (kitap/kitabı). dizin.py ile aynı olmalı
const YUM = { b: 'p', d: 't', g: 'k' };
export const kokle = w => { const k = w.slice(0, 5); return k.length === 5 && YUM[k[4]] ? k.slice(0, 4) + YUM[k[4]] : k; };
// Sözlük baştan iner, kayıt listeleri köklere göre bölünmüştür ve gerektikçe gelir. getir(q): q. parça (ArrayBuffer sözü)
export function sozlukAc(bin, { kok, ad }, getir) {
  const u = new Uint32Array(bin), [K, S] = u, sik = u.subarray(2, 2 + K), ilk = u.subarray(2 + 2 * K), bas = new Uint32Array(K); kok = kok ? kok.split(' ') : [];
  if (kok.length !== K || ilk.length !== S) throw Error('dizin uyuşmuyor');
  for (let q = 0; q < S; q++) for (let j = ilk[q], t = 0; j < (q + 1 < S ? ilk[q + 1] : K); j++) { bas[j] = t; t += u[2 + K + j]; }
  const boy = u.subarray(2 + K, 2 + 2 * K), parca = new Map(), bellek = new Map(), hangi = j => { let a = 0, b = S; while (b - a > 1) { const o = a + b >> 1; ilk[o] <= j ? a = o : b = o; } return a; };
  const X = { kok, ad: ad?.split(' '), no: new Map(kok.map((k, j) => [k, j])), sik, hangi,
    // kökleri getirir → Map kök → çözülmüş liste. Son kullanılanlar bellekte kalır; sınır, büyük veride belleğin dolmasını önler
    async al(l, coz) {
      l = [...new Set(l)]; const r = new Map(), eksik = new Map(); for (const j of l) { const v = bellek.get(j); if (v) { bellek.delete(j); bellek.set(j, v); r.set(j, v); } else { const q = hangi(j); eksik.has(q) ? eksik.get(q).push(j) : eksik.set(q, [j]); } }
      await Promise.all([...eksik].map(async ([q, js]) => {
        if (!parca.has(q)) { const s = getir(q); s.catch(() => parca.delete(q)); parca.set(q, s); if (parca.size > 60) parca.delete(parca.keys().next().value); }
        const b = new Uint8Array(await parca.get(q)); for (const j of js) { const v = coz(b.subarray(bas[j], bas[j] + boy[j]), sik[j]); r.set(j, v); bellek.set(j, v); if (bellek.size > 400) bellek.delete(bellek.keys().next().value); }
      })); return r;
    } }; return X;
}
// konu kökü: kay: kayıtlar (artan), duz: düzey 1–15, yer(): başlıkta geçenler → Map kayıt → başlıktaki sıraları
export function kokCoz(b, n) {
  const kay = new Uint32Array(n), duz = new Uint8Array(n), bs = []; let p = 0, i = -1;
  for (let r = 0; r < n; r++) { let d = 0, u = 0, x; do { x = b[p++]; d |= (x & 127) << u; u += 7; } while (x > 127); kay[r] = i += (d >>> 1) + 1; if (d & 1) bs.push(i); }
  for (let r = 0; r < n; r++) duz[r] = r & 1 ? b[p + (r >> 1)] >> 4 : b[p + (r >> 1)] & 15; p += n + 1 >> 1; let y;
  return { kay, duz, yer: () => { if (!y) { y = new Map(); let k = p; for (const i of bs) { const l = []; let x; do { x = b[k++]; l.push(x & 127); } while (x > 127); y.set(i, l); } } return y; } };
}
// yazar adı: kay: kayıtlar, kim: kaçıncı yazarlarda geçtiği (bit)
export function adCoz(b, n) { const kay = new Uint32Array(n), kim = new Uint8Array(n); let p = 0, i = -1; for (let r = 0; r < n; r++) { let d = 0, c = 1, x; do { x = b[p++]; d += (x & 127) * c; c *= 128; } while (x > 127); kay[r] = i += Math.floor(d / 8) + 1; kim[r] = d & 7; } return { kay, kim }; }
// kaydın bütün kökleri (ileri/): [[kök, düzey], …]
export function ileriCoz(bin, r, boy) { const u = new Uint32Array(bin, 0, boy + 1), b = new Uint8Array(bin, 4 * (boy + 1)), l = []; for (let p = u[r], j = -1; p < u[r + 1];) { let d = 0, c = 0, x; do { x = b[p++]; d |= (x & 127) << c; c += 7; } while (x > 127); l.push([j += (d >>> 4) + 1, d & 15]); } return l; }
// Dizinde yok denecek kadar az geçen sözcük için bir harf uzaktaki yaygın kökü önerir (eksik, fazla, yanlış ya da yer değiştirmiş harf)
export function duzelt(w, X) {
  const k = kokle(w), d = X.sik[X.no.get(k)] || 0, c = new Set(); if (w.length < 5 || d >= 8 || /\d/.test(w)) return -1;
  for (let i = 0; i < Math.min(w.length, 6); i++) { const a = w.slice(0, i), b = w.slice(i + 1); c.add(a + b); if (b) c.add(a + b[0] + w[i] + b.slice(1)); for (let h = 97; h < 123; h++) { const x = String.fromCharCode(h); c.add(a + x + b); c.add(a + x + w.slice(i)); } }
  let en = -1, ed = Math.max(30, d * 30); for (const x of c) { const s = kokle(x), j = X.no.get(s); if (s === k || s.length < 4 || j == null) continue; const v = X.sik[j] * (s[0] === k[0] ? 1 : .1); if (v > ed) { ed = v; en = j; } }   // ilk harf nadiren yanlış yazılır
  return en;
}

// ---------- puan ----------
const K1 = 3, GENIS = 8, ORNEK = 10, UZUN = 15;
const idf = (n, X, j) => Math.log(1 + (n - X.sik[j] + .5) / (X.sik[j] + .5));
// Başlıkta art arda geçen sözcükler: köklerin başlıktaki sıralarından bulunur. Ekler ayırt edilmez ("kentsel dönüşüm" / "kentsel dönüşümün")
function ardisik(m, X, T) {
  const l = m.split(' ').map((w, p) => [w, p]).filter(([w]) => w.length > 1 && !DUR.has(w)).map(([w, p]) => [X.no.get(kokle(w)), p]); if (!l.length || l.some(([j]) => j == null)) return [];
  l.sort((a, b) => X.sik[a[0]] - X.sik[b[0]]); const y = l.map(([j]) => T.get(j).yer()), r = [];
  for (const [i, s] of y[0]) if (s.some(a => { const b = a - l[0][1]; return b >= 0 && l.every(([, p], q) => !q || y[q].get(i)?.includes(b + p)); })) r.push(i);
  return r.sort((a, b) => a - b);
}
const DOGRULA = 150;   // tam ifadede bu kadar adaya kadar başlığın kendisine de bakılır; fazlası binlerce başlık indirmek olurdu
// D: { n, dizin (sozlukAc), adlar (sozlukAc), ileri(i) → [[kök, düzey]…] sözü, basliklar(kayıtlar) → duzle'den geçmiş başlıklar sözü }
// Sonuç: puan (kayıt başına), soz: [{ w, j: kökler, duz: düzeltilen kök ya da -1 }], ek: genişletme kökleri, tam: tırnak içindeki ifadeler, T: kullanılan kök listeleri
export async function ara(m, D) {
  const { n: N, dizin: X } = D, puan = new Float32Array(N), tam = [...m.matchAll(/["“”«»]([^"“”«»]+)["“”«»]/g)].map(x => duzle(x[1])).filter(Boolean), bos = { puan, soz: [], ek: [], tam: [], tamYok: false, T: new Map() };
  let sz = [...new Set(sozcukler(m))], uzun = sz.length > UZUN; if (!sz.length) return bos;
  if (uzun) {   // uzun metin (özet, araştırma sorusu): yalnızca en ayırt edici sözcükler aranır
    const say = new Map(); for (const w of sozcukler(m)) { const k = kokle(w); say.set(k, (say.get(k) || 0) + 1); } const gor = new Set(), a = w => { const j = X.no.get(kokle(w)); return j == null || BOS.test(w) ? 0 : (1 + Math.log(say.get(kokle(w)))) * idf(N, X, j); };
    sz = sz.filter(w => { const k = kokle(w); return a(w) && !gor.has(k) && gor.add(k); }).sort((x, y) => a(y) - a(x)).slice(0, UZUN); if (!sz.length) return bos;
  }
  const yalin = new Set(katla(m).match(/[a-z0-9]+/g)), n = sz.length, hepsi = n >= 32 ? 0xffffffff : 2 ** n - 1, ifade = duzle(m);
  const soz = sz.map(w => { const j = X.no.get(kokle(w)), duz = uzun || !yalin.has(w) ? -1 : duzelt(w, X), a = AZ.has(w) ? .25 : /^(19|20)\d\d$/.test(w) ? .5 : 1, l = []; if (j != null) l.push([j, a]); if (duz >= 0) l.push([duz, .9 * a]); return { w, j: l.map(x => x[0]), duz, a, l }; });
  // gereken listeler: sorgudaki kökler ve ilk altı harfi tutan yazar adları (sözlük sıralıdır, bunlar yan yana durur)
  const kokler = soz.flatMap(x => x.j); for (const t of tam) for (const w of t.split(' ')) if (w.length > 1 && !DUR.has(w) && X.no.has(kokle(w))) kokler.push(X.no.get(kokle(w)));
  const Y = D.adlar, basi = w => { let a = 0, b = Y.kok.length; while (a < b) { const o = a + b >> 1; Y.kok[o] < w ? a = o + 1 : b = o; } return a; };
  const adl = uzun ? [] : sz.slice(0, 32).map(w => { const u = w.slice(0, 6), l = []; for (let j = basi(u); j < Y.kok.length && Y.kok[j].startsWith(u); j++) l.push(j); return l; });
  const [T, A] = await Promise.all([X.al(kokler, kokCoz), Y.al(adl.flat(), adCoz)]);

  const kap = new Float32Array(N), gecici = new Float32Array(N), var_ = new Uint32Array(N), yvar = new Uint32Array(N), ytam = new Uint32Array(N); let top = 0;
  // bir sözcüğün kökleri içinde en çok tutan sayılır; doygunluk K1: aynı sözcüğün üst üste geçmesi giderek az ekler
  const ekle = (kokler, P, bit) => { const l = []; let en = 0; for (const [j, a] of kokler) { const g = idf(N, X, j) * a, { kay, duz } = T.get(j); en = Math.max(en, g); for (let r = 0; r < kay.length; r++) { const i = kay[r], y = g * (K1 + 1) * duz[r] / 15; if (!gecici[i]) l.push(i); if (y > gecici[i]) gecici[i] = y; } } for (const i of l) { P[i] += gecici[i]; gecici[i] = 0; if (bit != null) { kap[i] += en; if (bit < 32) var_[i] |= 1 << bit; } } return en; };
  soz.forEach((x, b) => { x.g = x.l.length ? ekle(x.l, puan, b) : Math.log(N) * x.a; top += x.g; });
  // yazar: her sözcük bir yazar adında bulunuyorsa ya da kalan sözcükleri konu karşılıyorsa
  const kim = adl.map(() => new Map());   // sözcük → kayıt → hangi yazarlarda
  adl.forEach((l, b) => { const w = sz[b]; for (const j of l) { const { kay, kim: k } = A.get(j), t = Y.kok[j], on = n > 1 && t.startsWith(w), es = t.startsWith(w) && !/[a-z0-9]/.test(t[w.length] || ''); for (let r = 0; r < kay.length; r++) { const i = kay[r]; yvar[i] |= 1 << b; if (es) ytam[i] |= 1 << b; if (on) kim[b].set(i, kim[b].get(i) | k[r]); } } });
  // Bütün ad sözcükleri aynı kişide mi? "Mehmet Kaplan", Mehmet Köse ile Yasemin Kaplan'ın ortak çalışması değildir
  const kisi = (i, bit) => { let k = 7; for (let b = 0; b < n; b++) if (bit >>> b & 1) k &= kim[b]?.get(i) | 0; return k > 0; };
  // Tek sözcük (Deniz, Toprak, Göç) hem soyadı hem konu olabilir: konu olarak yaygınsa yazar eşleşmesi arkada kalır
  let konuMu = false; if (n === 1 && soz[0].j.length) { let a = 0; for (let i = 0; i < N; i++) a += ytam[i] & 1; const t = Math.max(...soz[0].j.map(j => X.sik[j])); konuMu = t >= 50 && 2 * t > a; }
  let yz_ = false;
  for (let i = 0; i < N; i++) {
    let p = puan[i], k = kap[i]; if (!p && !yvar[i]) continue; const yz = ytam[i] & ~var_[i];
    // tek soyadı bir konu sözcüğü de olabilir (Kaya, Toprak), bu yüzden tek başına daha az tutar
    if (var_[i] && yz && (var_[i] | yz) >>> 0 === hepsi) for (let b = 0; b < n; b++) if (yz >>> b & 1) { p += soz[b].g * (yz & (yz - 1) && kisi(i, yz) ? 2.6 : 1.8); k += soz[b].g; }
    if (p) p = uzun ? p / top : p / top * (k / top);   // sorgunun ne kadarının karşılandığı
    if (n <= 32 && yvar[i] >>> 0 === hepsi && !uzun) { if (konuMu) p = Math.max(p, ytam[i] ? .6 : 0); else if (n > 1 && !kisi(i, hepsi)) p += 1; else { p += ytam[i] >>> 0 === hepsi ? 4 : 1.5; yz_ = true; } }
    puan[i] = p;
  }
  if (ifade.includes(' ') && !uzun) for (const i of ardisik(ifade, X, T)) puan[i] += .5;
  // Kavram genişletme: ilk sonuçlarda ortak ve ayırt edici kökler az bir ağırlıkla eklenir. Anahtar sözcükler İngilizce olduğundan diller arasında da köprü kurar
  const ek = [];
  if (!yz_) {
    const ilk = enIyi(puan, ORNEK, .3).sort((a, b) => a - b); if (ilk.length >= 3) {
      const P2 = new Float32Array(N), gor = new Set(soz.flatMap(x => x.j)), v = new Map(); (await Promise.all(ilk.map(D.ileri))).forEach((l, q) => { for (const [j, d] of l) if (X.sik[j] >= 10 && X.sik[j] < N * .1 && !gor.has(j)) v.set(j, (v.get(j) || 0) + puan[ilk[q]] * d); });
      const l = [...v].map(([j, t]) => [j, t * Math.log(N / X.sik[j])]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, GENIS); for (const [j, x] of await X.al(l.map(x => x[0]), kokCoz)) T.set(j, x);
      let t = 0; for (const [j] of l) { ek.push(j); t += ekle([[j, 1]], P2); }
      const a = uzun ? .3 : .4; if (t) for (let i = 0; i < N; i++) if (P2[i]) puan[i] += a * P2[i] / t;
    }
  }
  // sorgunun yarısını karşılamayan ya da en iyiye göre çok zayıf kalan kayıt sonuç sayılmaz
  const en = enIyi(puan, 1, 0)[0], esik = Math.max(.25, Math.min(.35, .2 * (puan[en] || 0))); for (let i = 0; i < N; i++) if (puan[i] < esik) puan[i] = 0;
  let tamYok = false; if (tam.length) {
    let l = null; for (const t of tam) { const s = new Set(ardisik(t, X, T)); l = l ? l.filter(i => s.has(i)) : [...s]; }
    if (l.length <= DOGRULA) { const b = await D.basliklar(l); l = l.filter((_, q) => tam.every(t => (' ' + b[q]).includes(' ' + t))); }
    if (l.length) { const s = new Set(l); for (let i = 0; i < N; i++) puan[i] = s.has(i) ? puan[i] + 1 : 0; } else tamYok = true;
  }
  return { puan, soz, ek, tam, tamYok, T };
}
// en yüksek puanlı n kayıt; bütün listeyi sıralamadan
export function enIyi(puan, n, alt = 0) { const l = []; let e = alt; const s = () => { l.sort((a, b) => puan[b] - puan[a] || kar(a) - kar(b)); if (l.length >= n) { l.length = n; e = puan[l[n - 1]]; } }; for (let i = 0; i < puan.length; i++) if (puan[i] > alt && puan[i] >= e && l.push(i) > 4 * n + 50) s(); s(); return l; }
export const puanla = async (m, D) => (await ara(m, D)).puan;
// Bir kayıt neden listede: { baslik: başlığında geçen, ic: anahtar sözcüklerinde ya da özetinde geçen, ek: ilk sonuçlarla ortak kavram }. bas: kaydın başlığı
export function neden(i, S, X, bas) {
  const varmi = j => { const k = S.T.get(j).kay; let a = 0, b = k.length; while (a < b) { const o = a + b >> 1; k[o] < i ? a = o + 1 : b = o; } return k[a] === i; };
  const bk = new Set((duzle(bas).match(/[a-z0-9]{2,}/g) || []).map(kokle)), r = { baslik: [], ic: [], ek: [] }, ad = j => X.ad[j] === '-' ? X.kok[j] : X.ad[j];
  for (const s of S.soz) for (const j of s.j) if (varmi(j)) { (bk.has(X.kok[j]) ? r.baslik : r.ic).push(j === s.duz ? ad(j) : s.w); break; }
  for (const j of S.ek) if (varmi(j)) r.ek.push(ad(j)); return r;
}
// sonuç sırası: sayfa da ölçüm de bunu kullanır; eşit puanda
// sıra rastgeleye yakındır, çünkü kayıtlar konuya ve atıfa göre dizilidir ve bu, sonucu etkilememeli
const kar = i => Math.imul(i, 0x9e3779b1) >>> 0;
export const sirala = puan => { const l = []; for (let i = 0; i < puan.length; i++) if (puan[i] > 0) l.push(i); return l.sort((a, b) => puan[b] - puan[a] || kar(a) - kar(b)); };
// DOI ya da OpenAlex numarası yazıldıysa (bağlantı olarak da) onu ayırır: { doi } | { w } | null
export function kimlikAra(m) {
  m = m.trim(); try { m = decodeURIComponent(m); } catch { } const w = m.match(/^(?:https?:\/\/(?:api\.)?openalex\.org\/(?:works\/)?)?(W\d{4,15})$/i); if (w) return { w: w[1].toUpperCase() };
  const d = m.match(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?(10\.\d{4,9}\/\S+)$/i); return d && { doi: d[1].toLowerCase() };
}
// doi.bin'deki 32 bitlik özet (FNV-1a, UTF-8); 2-hesapla.py ile aynı olmalı. 0: DOI yok
export const doiOzet = d => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(d.toLowerCase())) h = Math.imul(h ^ b, 0x01000193); return h >>> 0; };
