// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Araştırma haritası: bağımlılıksız WebGL2 zihin haritası
import { EN } from './dil.js?v=44';
import { DUR, katla, duzle, ara as puanAra, sirala, enIyi, neden, sozlukAc, ileriCoz, kokle, kimlikAra, doiOzet } from './arama.js?v=44';
import { listeOku, listeYaz, dosyaYap, dosyaEkle, klasorleri, klasorAdi, cikar, notYaz, adDegis, kaydetL, tabloyaEkle, hucreYaz, konuAdi, DURUMLAR, SUTUNLAR, NOT_UZUN, AD_UZUN, HUCRE_UZUN } from './liste.js?v=44';
import { grupla, yazarSay, yeniler, YAKIN } from './arastir.js?v=44';
import { csvYap, xlsxYap } from './tablo.js?v=44';
import { yolBul, TURLER, ZAYIF } from './yol.js?v=44';
const $ = s => document.querySelector(s), kok = document.documentElement;
const KOYU = ['#4de0f5', '#f7cf74', '#58e294', '#ee79c4', '#9d7dfa', '#f68c85', '#b4ea66', '#6b9ff6'];
const ACIK = ['#0a7f95', '#946200', '#11804a', '#b02a80', '#6b45d0', '#bd3f35', '#4f7d0a', '#2b61c4'];
const ALAN = ['Mühendislik', 'Sosyal bilimler', 'Eğitim', 'Sağlık', 'Fen bilimleri', 'Beşerî bilimler', 'Tarım ve çevre', 'Sanat ve tasarım'];
const AZ = matchMedia('(prefers-reduced-motion:reduce)').matches;
let dil = 'tr'; try { dil = localStorage.getItem('harita-dil') === 'en' ? 'en' : 'tr'; } catch { }
const _ = (m, o = {}) => (dil === 'en' ? EN[m] ?? m : m).replace(/\{(\w+)\}/g, (x, k) => o[k] ?? x).replace(/^1 (citation|record|result|joint work|new work|work)s/, '1 $1');
kok.lang = dil; if (dil === 'en') {
  document.title = _(document.title);
  const g = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; n = g.nextNode();) { const m = n.data.trim(); if (EN[m]) n.data = n.data.replace(m, EN[m]); }
  document.querySelectorAll('[aria-label],[placeholder]').forEach(e => { for (const a of ['aria-label', 'placeholder']) if (EN[e.getAttribute(a)]) e.setAttribute(a, EN[e.getAttribute(a)]); });
}
const tr = new Intl.NumberFormat(dil);
const el = (ad, o = {}, ...c) => { const e = document.createElement(ad); for (const k in o) k === 'r' ? e.style.setProperty('--r', o[k]) : k in e ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...c.filter(x => x != null)); return e; };
let RENK = KOYU, koyu = true;
try { koyu = localStorage.getItem('harita-tema') !== 'acik'; } catch { }

// ---------- veri ----------
const bekle = ms => new Promise(r => setTimeout(r, ms));
const al = async (u, t, yine = 1, izle) => { try { const r = await fetch('veri/' + u + (O ? '?s=' + O.surum : ''), O ? {} : { cache: 'no-cache' }); if (!r.ok) throw Error(u + ' ' + r.status); return izle && r.body ? await akis(r, izle) : await r[t](); } catch (h) { if (!yine) throw h; await bekle(700); return al(u, t, yine - 1, izle); } };   // geçici kopmada bir kez daha dener; veri değişince adres de değişir, eski parça önbellekten gelmez
const akis = async (r, izle) => { const o = r.body.getReader(), l = []; let n = 0; for (;;) { const { done, value } = await o.read(); if (done) return new Blob(l).arrayBuffer(); l.push(value); izle(n += value.length); } };
// veri inerken sayfa kullanılabilir görünür: bölüm şimdiden seçilir, o sırada gönderilen arama veri gelince başlar
{ const p = new URLSearchParams(location.hash.slice(1)), m = p.get('m'); kok.dataset.mod = m === 'arastir' || m === 'kitap' ? m : location.hash ? 'harita' : 'arastir'; if (kok.dataset.mod !== 'harita') kok.dataset.gorunum = 'liste'; }
let erken = null; const erkenAl = e => { if (e.type === 'keydown' && (e.target.id !== 'konu' || e.key !== 'Enter' || e.shiftKey || e.isComposing)) return; e.preventDefault(); erken = e.target.form || e.target; $(erken.id === 'ara' ? '#durum' : '#ardurum').textContent = _('Veri iniyor; aramanız birazdan başlayacak.'); };
for (const t of ['submit', 'keydown']) document.addEventListener(t, erkenAl);
let O, bin;
try { O = await al('ozet.json', 'json'); const boy = (O.n + O.konu.length + O.ana.length) * 8 + O.n * 9; let son = 0;
  bin = await al('dugum.bin', 'arrayBuffer', 1, n => { const y = Math.min(80, Math.floor(5 * n / boy) * 20); if (y > son && !erken) $('#durum').textContent = _('Harita yükleniyor, %{n}', { n: son = y }); }); }
catch (h) { $('#durum').textContent = _('Harita verisi yüklenemedi. Bağlantınızı denetleyip sayfayı yenileyin.'); throw h; }
const N = O.n, K = O.konu.length, A = O.ana.length, T = N + K + A;
if (O.bicim !== 2 || bin.byteLength !== T * 8 + N * 9) { $('#durum').textContent = _('Harita dosyaları birbirini tutmuyor. Sayfayı yenileyin; düzelmezse klasörün tamamı yeniden kopyalanmalı.'); throw Error('veri uyuşmuyor'); }
let kay = 0; const oku = (D, n) => { const d = new D(bin, kay, n); kay += d.byteLength; return d; };
const P = oku(Float32Array, T * 2), KONU = oku(Uint16Array, N), YIL = oku(Uint16Array, N), ATIF = oku(Uint16Array, N), GRUP = oku(Uint8Array, N), BAYRAK = oku(Uint8Array, N), IC = oku(Uint8Array, N);   // IC: veri kümesi içinden kaç çalışma atıf yapıyor (en çok 255)
const tez = i => BAYRAK[i] & 1, grupOf = i => i < N ? GRUP[i] : i < N + K ? O.konu[i - N].g : O.ana[i - N - K].g;
const YOG = Math.sqrt(N / 19300);   // yoğunluk: kayıt arttıkça daha derine inilir, noktalar küçülür
// dik ekranda harita yan yatırılır ki adalar ekrana sığsın
const DIK = innerWidth < innerHeight; if (DIK) for (let i = 0; i < T; i++) { const x = P[2 * i]; P[2 * i] = P[2 * i + 1]; P[2 * i + 1] = x; }
let EX = 0, EY = 0; for (let h = 0; h < K; h++) { const r = O.konu[h].r * 1.3; EX = Math.max(EX, Math.abs(P[2 * (N + h)]) + r); EY = Math.max(EY, Math.abs(P[2 * (N + h) + 1]) + r); }
// ---------- parçalar ----------
// Açılışta yalnızca noktaların yeri ve sayıları iner. Başlık, yazar, kurum, komşu ve kaynakça bilgisi 200 kayıtlık parçalardadır; gerekince gelir ve sayfa açık kaldıkça durur
const parcaOnbellek = f => { const m = new Map(); return q => { if (!m.has(q)) { const s = f(q); s.catch(() => m.delete(q)); m.set(q, s); } return m.get(q); }; }, birKez = f => { let v; return () => v ||= f().catch(h => { v = null; throw h; }); };
const PARCA = [], kyt = i => PARCA[i / O.dilimB | 0]?.[i % O.dilimB], kimlik = new Map(), YOK = new Set(), TERS = new Map();   // kimlik: OpenAlex numarası → kayıt (yalnızca bilinenler); YOK: haritada olmadığı kesinleşen numaralar; TERS: başlığı inmeden numarası bilinen kayıtlar
const parcaAl = parcaOnbellek(async q => { const l = await al(`baslik/${q}.json`, 'json'); PARCA[q] = l; l.forEach((x, k) => kimlik.set('W' + x[3], q * O.dilimB + k)); });
const getir = ids => { const q = new Set(); for (const i of ids) if (i < N && !kyt(i)) q.add(i / O.dilimB | 0); return q.size ? Promise.all([...q].map(parcaAl)) : null; };   // null: hepsi zaten burada
const adi = i => kyt(i)?.[0] ?? '…', yazari = i => kyt(i)?.[1] ?? '', kurumu = i => kyt(i)?.[2] ?? [], kimlikOf = i => kyt(i) ? 'W' + kyt(i)[3] : TERS.get(i), komsu8 = i => kyt(i)?.[5] ?? [], kaynakca = i => kyt(i)?.[6] ?? [], atifAlan = i => kyt(i)?.[7] ?? [];
const kimlikParca = parcaOnbellek(q => al(`kimlik/${q}.bin`, 'arrayBuffer'));
async function kimlikCoz(l) {   // numaraların kayıtlarını bulur; parçalar numaraya göre sıralıdır
  const g = new Map(); for (const k of new Set(l)) if (!/^W\d+$/.test(k)) YOK.add(k); else if (!kimlik.has(k) && !YOK.has(k)) { const w = +k.slice(1); let a = 0, b = O.kimlik.length; while (b - a > 1) { const o = a + b >> 1; O.kimlik[o] <= w ? a = o : b = o; } g.has(a) ? g.get(a).push(k) : g.set(a, [k]); }
  await Promise.all([...g].map(async ([q, ks]) => { const h = await kimlikParca(q), n = h.byteLength / 12, W = new Float64Array(h, 0, n), I = new Uint32Array(h, 8 * n); for (const k of ks) { const w = +k.slice(1); let a = 0, b = n; while (a < b) { const o = a + b >> 1; W[o] < w ? a = o + 1 : b = o; } W[a] === w ? (kimlik.set(k, I[a]), TERS.set(I[a], k)) : YOK.add(k); } }));
}
let ATB; const atifYukle = birKez(async () => { ATB = new Uint32Array(await al('atif.bin', 'arrayBuffer')); atifKur(); });   // [atıf yapan, atıf alan] çiftleri: atıf görünümü
let BAG; const bagYukle = birKez(async () => { BAG = new Uint32Array(await al('bag.bin', 'arrayBuffer')); cizgiKur(); });   // en yakın iki komşu: benzerlik çizgileri
let KUR; const kurumYukle = birKez(async () => { const b = await al('kurum.bin', 'arrayBuffer'), n = new Uint8Array(b, 0, N), y = new Uint32Array(N + 1); for (let i = 0; i < N; i++) y[i + 1] = y[i] + n[i]; KUR = { y, l: new Uint32Array(b, N + 3 & ~3) }; });   // kurum süzgeci ve sayılar
const kurumda = (i, k) => { for (let q = KUR.y[i]; q < KUR.y[i + 1]; q++) if (KUR.l[q] === k) return true; return false; };
if (dil === 'en') for (const a of O.ana) a.ad = a.en || a.ad;
const konuAd = h => O.konu[h].ad.join(' · ');
const YMAX = YIL.reduce((a, b) => Math.max(a, b)), YMIN = 1980;
const ayrintiParca = parcaOnbellek(q => al(`ayrinti/${q}.json`, 'json'));
async function ayrintiAl(i) { const [l] = await Promise.all([ayrintiParca(i / O.dilim | 0), getir([i])]), a = l[i % O.dilim]; if (a.i !== kimlikOf(i)) throw Error('parçalar ayrı sürümlerden'); if (/^(dergipark|zenodo|pubmed|doaj|crossref)/i.test(a.d)) a.d = ''; return a; }  // bunlar arşivdir, dergi adı değildir
const yazarParca = parcaOnbellek(q => al(`yazar/${q}.json`, 'json')), yazarAl = async q => { const [ad, , orcid, eser, ort, adet, bag] = (await yazarParca(q / O.dilimY | 0))[q % O.dilimY]; return { ad, orcid, eser, ort, adet, bag }; };   // ort: en sık 25 ortak [yazar, ortak çalışma, ad, ilk çalışması]

// ---------- durum ----------
const s = { mod: 'arastir', nasil: 'konu', konu: '', okuma: null, tablo: false, sekme: 'gorunum', sec: -1, ust: -1, sonuc: null, tum: null, sorgu: '', acik: new Set(ALAN.keys()), tur: 'hepsi', yol: null, klasor: null, kurum: -1, bag: 'benzer', gor: 'ag', yazar: -1, y1: YMIN, y2: YMAX, sinir: 60 };
const depo = () => { try { return listeOku(localStorage.getItem('harita-kayit'), localStorage.getItem('harita-ek')); } catch { return listeOku(); } }; let L_ = depo();   // kaydedilenler: kayıt, not, klasör
const gecer = new Uint8Array(N);       // süzgeçten geçiyor mu
const DURUM = new Float32Array(T);     // 0 gizli … 1 tam

// ---------- WebGL ----------
const cv = $('#gl'), gl0 = cv.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' }), yz = $('#yazi'), c2 = yz.getContext('2d');
// WebGL 2 yoksa harita çizilmez ama araştırma, liste ve kütüphane çalışır: çizim çağrıları boşa gider
const gl = gl0 || new Proxy({}, { get: (o, k) => /^[A-Z]/.test(k) ? 1 : () => 1 });
// ekran kartı sıfırlanırsa (uyku, sürücü, telefonda bellek) harita boş kalmasın: adres korunarak sayfa yenilenir
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); $('#durum').textContent = _('Harita yeniden yükleniyor'); $('#durum').hidden = false; clearTimeout(bt); });
cv.addEventListener('webglcontextrestored', () => { adresYaz(); location.reload(); });
const program = (v, f) => { const p = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, '#version 300 es\nprecision highp float;' + k); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); return new Proxy({ p }, { get: (o, k) => k in o ? o[k] : o[k] = gl.getUniformLocation(p, k) }); };
const ORTAK = `layout(location=0) in vec2 p;layout(location=1) in vec2 m;layout(location=2) in vec3 r;layout(location=3) in float d;uniform vec2 kam,boy;uniform float olc,ac;
vec4 yer(){vec2 q=mix(m,p,ac);vec2 e=(q-kam)*olc/boy*2.;return vec4(e.x,-e.y,0,1);}`;
const nokta = program(ORTAK + `layout(location=4) in float b;uniform float pr,buy,opak,hale;out vec4 c;out float bp;void main(){gl_Position=yer();bp=max(b*buy*pr,1.7*pr);if(hale>0.)bp*=hale;gl_PointSize=d<.01?0.:bp+1.5;c=vec4(r,d*opak);}`,
  `in vec4 c;in float bp;uniform float hale,ak;out vec4 o;void main(){float u=length(gl_PointCoord-.5)*(bp+1.5);float a=smoothstep(bp*.5+.7,bp*.5-.7,u)*c.a;if(hale>0.){float k=max(0.,1.-u/(bp*.5));a=k*k*c.a;}if(a<.004)discard;o=vec4(mix(c.rgb,vec3(1),ak),a);}`);
const cizgi = program(ORTAK + `uniform float say;uniform vec4 tek;out vec4 c;void main(){gl_Position=yer();c=vec4(mix(r,tek.rgb,tek.a),d*d*say);}`, `in vec4 c;out vec4 o;void main(){o=c;}`);
const tampon = () => gl.createBuffer();
const yukle = (b, d, t = gl.STATIC_DRAW) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, t); };
const bag = (b, l, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
const MER = new Float32Array(T * 2); for (let i = 0; i < T; i++) { const h = i < N ? N + KONU[i] : i < N + K ? N + K + O.konu[i - N].ana : i; MER[2 * i] = P[2 * h]; MER[2 * i + 1] = P[2 * h + 1]; }
const BUY = new Float32Array(T); for (let i = 0; i < T; i++) BUY[i] = i < N ? 2.1 + Math.log1p(ATIF[i]) * .75 : i < N + K ? 4.5 + Math.sqrt(O.konu[i - N].say) * .5 : 0;
// Kayıtlar konuya, konunun içinde atıfa göre sıralıdır (parca.py): her konu kesintisiz bir aralıktır, ekranda olmayan konular hiç çizilmez
const ARA = O.konu.map(() => ({ n0: 0, n1: 0, c0: 0, c1: 0, c2: 0 })), KONS = []; for (let i = 0; i < N;) { const h = KONU[i], a = ARA[h], n0 = i; while (i < N && KONU[i] === h) i++; a.n0 = n0; a.n1 = i; KONS.push(h); }
const uyeler = h => Array.from({ length: ARA[h].n1 - ARA[h].n0 }, (_, q) => ARA[h].n0 + q), sirasi = i => { const a = ARA[KONU[i]]; return (i - a.n0) / (a.n1 - a.n0); };   // konusu içindeki atıf sırası (0 en çok): uzaktan yalnızca öne çıkanlar çizilir
let UC, L, L0;   // çizgi uçları: her konuda önce kayıt–konu, sonra (bag.bin gelince) benzerlik; L0'dan sonrası iskelet
function cizgiKur() {
  const say = i => { let n = 0; for (let k = 2 * i; k < 2 * i + 2; k++) { const j = BAG[k]; if (j > i || (BAG[2 * j] !== i && BAG[2 * j + 1] !== i)) n++; } return n; }; let n = 2 * N; if (BAG) for (let i = 0; i < N; i++) n += 2 * say(i);
  UC = new Uint32Array(n + 2 * (O.konubag.length + K)); let c = 0;
  for (const h of KONS) { const a = ARA[h]; a.c0 = c; for (let i = a.n0; i < a.n1; i++) { UC[c++] = i; UC[c++] = N + h; } a.c1 = c; if (BAG) for (let i = a.n0; i < a.n1; i++) for (let k = 2 * i; k < 2 * i + 2; k++) { const j = BAG[k]; if (j > i || (BAG[2 * j] !== i && BAG[2 * j + 1] !== i)) { UC[c++] = i; UC[c++] = j; } } a.c2 = c; }
  L0 = c; for (const [a, b] of O.konubag) { UC[c++] = N + a; UC[c++] = N + b; } O.konu.forEach((k, h) => { UC[c++] = N + h; UC[c++] = N + K + k.ana; }); L = c;
  gl.bindVertexArray(vaoL); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, UC, gl.STATIC_DRAW); gl.bindVertexArray(null);
}
const bP = tampon(), bM = tampon(), bR = tampon(), bD = tampon(), bB = tampon(), lI = tampon(), vI = tampon();
yukle(bP, P); yukle(bM, MER); yukle(bB, BUY);
const vaoN = gl.createVertexArray(), vaoL = gl.createVertexArray();
for (const [v, nk] of [[vaoN, 1], [vaoL, 0]]) { gl.bindVertexArray(v); bag(bP, 0, 2); bag(bM, 1, 2); bag(bR, 2, 3); bag(bD, 3, 1); if (nk) bag(bB, 4, 1); else { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lI); } } cizgiKur();
const aI = tampon(), vaoA = gl.createVertexArray(); gl.bindVertexArray(vaoA); bag(bP, 0, 2); bag(bM, 1, 2); bag(bR, 2, 3); bag(bD, 3, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, aI); gl.bindVertexArray(null); function atifKur() { gl.bindVertexArray(vaoA); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ATB, gl.STATIC_DRAW); gl.bindVertexArray(null); }
const iI = tampon(), vaoI = gl.createVertexArray(); gl.bindVertexArray(vaoI); bag(bP, 0, 2); bag(bM, 1, 2); bag(bR, 2, 3); bag(bD, 3, 1); bag(bB, 4, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iI); gl.bindVertexArray(null);   // öne çıkan kayıtlar: sonuçlar, seçilenin komşuları
const vaoV = gl.createVertexArray(); gl.bindVertexArray(vaoV); bag(bP, 0, 2); bag(bM, 1, 2); bag(bR, 2, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, vI); gl.bindVertexArray(null);
// adalar arası gerçek benzerlik bağları, kavisli çizilir
const YP = [], YH = []; for (const [a, b, n] of O.yay || []) { const [x1, y1, x2, y2] = [P[2 * (N + a)], P[2 * (N + a) + 1], P[2 * (N + b)], P[2 * (N + b) + 1]], e = ((a * 31 + b) % 7 - 3) * .055 + .08, cx = (x1 + x2) / 2 - (y2 - y1) * e, cy = (y1 + y2) / 2 + (x2 - x1) * e; let o = null; for (let q = 0; q <= 18; q++) { const t = q / 18, u = 1 - t, z = [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2, t]; if (o) { YP.push(o[0], o[1], z[0], z[1]); YH.push([a, b, o[2]], [a, b, t]); } o = z; } }
const yB = tampon(), yR = tampon(), vaoY = gl.createVertexArray(); yukle(yB, new Float32Array(YP)); yukle(yR, new Float32Array(YH.length * 3)); gl.bindVertexArray(vaoY); bag(yB, 0, 2); bag(yB, 1, 2); bag(yR, 2, 3); gl.bindVertexArray(null);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
let zemin, parlak = 0;
function temaKur() {
  kok.dataset.tema = koyu ? 'koyu' : 'acik'; $('#tema').textContent = _(koyu ? 'Açık tema' : 'Koyu tema'); RENK = koyu ? KOYU : ACIK;
  const r = RENK.map(rgb), d = new Float32Array(T * 3); for (let i = 0; i < T; i++) { const c = r[grupOf(i)]; d[3 * i] = c[0]; d[3 * i + 1] = c[1]; d[3 * i + 2] = c[2]; }
  const yr = new Float32Array(YH.length * 3); YH.forEach(([a, b, t], q) => { for (let k = 0; k < 3; k++) yr[3 * q + k] = r[O.konu[a].g][k] * (1 - t) + r[O.konu[b].g][k] * t; }); yukle(yR, yr);
  yukle(bR, d); zemin = rgb(getComputedStyle(kok).getPropertyValue('--zemin').trim());
  document.querySelectorAll('#alanlar .renk').forEach((e, g) => e.style.setProperty('--r', RENK[g])); listele(); if (!$('#kart').hidden) s.yazar >= 0 ? yazarAc(s.yazar) : s.sec < 0 && s.yol?.b >= 0 ? yolKart() : kartYenile(); yilCiz(); ciz();
}

// ---------- kamera ----------
let G = innerWidth, Y = innerHeight, pr = 1, kam = { x: 0, y: 0, z: 300 }, z0 = 300, ac = AZ ? 1 : 0, uc_ = null, istek = 0;
const mobil = () => G <= 720, alcak = () => !mobil() && Y <= 520, PW = () => mobil() ? 0 : alcak() ? 290 : G > 1320 ? 372 : 330, UST = () => alcak() ? 92 : 66, ALT = () => alcak() ? 96 : 82;   // stil.css ile aynı ölçüler
const orta = () => mobil() ? [G / 2, 200 + (Y - 200 - (kok.querySelector('#panel').classList.contains('kapali') && $('#kart').hidden ? 160 : Y * .62)) / 2] : [(PW() + G - ($('#kart').hidden ? 0 : 398)) / 2, UST() + (Y - UST() - ALT()) / 2];
const ekran = (x, y) => { const o = kam.o; return [(x - kam.x) * kam.z + o[0], (y - kam.y) * kam.z + o[1]]; };
const dunya = (x, y) => { const o = kam.o; return [(x - o[0]) / kam.z + kam.x, (y - o[1]) / kam.z + kam.y]; };
function boyutla() {
  G = innerWidth; Y = innerHeight; pr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [cv, yz]) { c.width = G * pr; c.height = Y * pr; } gl.viewport(0, 0, cv.width, cv.height);
  const o = kam.o = orta(), eski = z0; z0 = Math.max(110, Math.min((G - PW()) / 2 / EX, (mobil() ? Y - 180 - 120 : Y - UST() - ALT()) / 2 / EY) * .97); kam.z *= z0 / eski; yilCiz(); ciz();
}
const sinirla = z => Math.min(z0 * 90 * YOG, Math.max(z0 * .6, z));
function git(x, y, z, sure = 700) {
  z = sinirla(z); hareket = true; const a = { ...kam }, b = orta(), t0 = performance.now(); if (AZ) sure = 0;
  uc_ = t => { const k = sure ? Math.min(1, (t - t0) / sure) : 1, e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; kam.z = a.z * (z / a.z) ** e; const f = Math.abs(z - a.z) > 1e-3 * a.z ? (1 / a.z - 1 / kam.z) / (1 / a.z - 1 / z) : e; kam.x = a.x + (x - a.x) * f; kam.y = a.y + (y - a.y) * f; kam.o = [a.o[0] + (b[0] - a.o[0]) * e, a.o[1] + (b[1] - a.o[1]) * e]; if (k === 1) { uc_ = null; durdu(); } };
  ciz();
}
function yakin(k, x = kam.o[0], y = kam.o[1]) { uc_ = null; hareket = true; const [a, b] = dunya(x, y); kam.z = sinirla(kam.z * k); const [c, d] = dunya(x, y); kam.x += a - c; kam.y += b - d; ciz(); durdu(); }
let bek; const durdu = () => { clearTimeout(bek); bek = setTimeout(() => { hareket = false; ciz(); adresYaz(); if (s.sekme === 'gorunum' || (s.sekme === 'sayi' && !s.sonuc)) listele(); }, 180); };
function siga(ids) { // verilen kayıtları ekrana sığdır
  const xs = ids.map(i => P[2 * i]).sort((a, b) => a - b), ys = ids.map(i => P[2 * i + 1]).sort((a, b) => a - b), q = (a, f) => a[Math.round((a.length - 1) * f)];
  const [x1, x2, y1, y2] = [q(xs, .08), q(xs, .92), q(ys, .08), q(ys, .92)]; git((x1 + x2) / 2, (y1 + y2) / 2, Math.min(z0 * 14 * YOG, z0 * 1.7 / Math.max(x2 - x1, y2 - y1, .05)));
}

// ---------- süzgeç ve parlaklık ----------
function suz() {
  const acik = ALAN.map((_, g) => s.acik.has(g)); let n = 0; for (let i = 0; i < N; i++) n += gecer[i] = +(acik[GRUP[i]] && (s.tur === 'hepsi' || (s.tur === 'tez') == !!tez(i)) && (s.kurum < 0 || kurumda(i, s.kurum)) && (YIL[i] >= s.y1 || (s.y1 === YMIN)) && YIL[i] <= s.y2);
  sonucSuz(); boya(); listele(); return n;
}
// süzgeç bütün eşleşmelere uygulanır; haritada en ilgili 2000'i parlar
function sonucSuz() { if (!s.tum) return; const l = s.tum.filter(i => gecer[i]); s.adet = l.length; s.sonuc = l.slice(0, 2000); }
const benzer = i => komsu8(i).filter(j => gecer[j]);
const atifli = i => [...new Set([...kaynakca(i), ...atifAlan(i)])].filter(j => gecer[j]);
const komsular = i => i < N ? (s.bag === 'atif' ? atifli(i) : benzer(i)) : i < N + K ? uyeler(i - N) : [];
const yolda = () => s.sec < 0 && s.yol?.l || null;   // ekranda gösterilen yol
let vurgu = new Uint32Array(0), isik = new Uint32Array(0);
function boya() {
  if (s.mod === 'harita' && s.gor === 'ag' && s.sonuc && !BAG) bagYukle().then(boya, h => console.warn(h));
  const yol = yolda(), odak = s.sec >= 0 ? s.sec : yol ? -1 : s.ust, son = !yol && s.sonuc ? new Set(s.sonuc) : null, yak = yol ? new Set(yol.map(x => x.i)) : odak >= 0 ? new Set([odak, ...komsular(odak)]) : null;
  if (yak && odak >= 0 && odak < N) yak.add(N + KONU[odak]);
  for (let i = 0; i < N; i++) DURUM[i] = !gecer[i] && !(yol && yak.has(i)) ? 0 : yak ? (yak.has(i) ? 1 : son?.has(i) ? .45 : .1) : son ? (son.has(i) ? 1 : .09) : .82;
  for (let h = 0; h < K; h++) DURUM[N + h] = !s.acik.has(O.konu[h].g) ? 0 : yak ? (yak.has(N + h) ? 1 : .12) : son ? .15 : 1;
  for (let a = 0; a < A; a++) DURUM[N + K + a] = yak || son ? .1 : .6;
  yukle(bD, DURUM, gl.DYNAMIC_DRAW); isik = Uint32Array.from([...son || [], ...yak || []].filter(i => i < N && DURUM[i])); gl.bindVertexArray(vaoI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, isik, gl.DYNAMIC_DRAW); gl.bindVertexArray(null);
  const v = []; if (odak >= 0) { for (const j of komsular(odak)) if (gecer[j]) v.push(odak, j); if (odak < N && s.bag === 'benzer') v.push(odak, N + KONU[odak]); }
  if (odak < 0 && son && s.bag === 'benzer' && BAG) for (const i of s.sonuc) for (let k = 0; k < 2; k++) { const j = BAG[2 * i + k]; if (son.has(j) && gecer[j]) v.push(i, j); }
  if (odak < 0 && son && s.bag === 'atif' && ATB) for (let q = 0; q < ATB.length; q += 2) if (son.has(ATB[q]) && son.has(ATB[q + 1]) && gecer[ATB[q]] && gecer[ATB[q + 1]]) v.push(ATB[q], ATB[q + 1]);
  vurgu = new Uint32Array(v); gl.bindVertexArray(vaoV); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, vurgu, gl.DYNAMIC_DRAW); gl.bindVertexArray(null); ciz();
}

// ---------- çizim ----------
let acT = 0, hareket = false, cizgiMs = 99; const tekPx = new Uint8Array(4);
function kare(t) {
  istek = 0; if (uc_) uc_(t);
  if (ac < 1) { acT ||= t; const k = Math.min(1, (t - acT) / 1500); ac = 1 - (1 - k) ** 4; if (k === 1) ac = 1; }
  if (s.gor === 'liste') return; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const y = kam.z / z0, ox = kam.x - (kam.o[0] - G / 2) / kam.z, oy = kam.y - (kam.o[1] - Y / 2) / kam.z;
  const ort = p => { gl.useProgram(p.p); gl.uniform2f(p.kam, ox, oy); gl.uniform2f(p.boy, G, Y); gl.uniform1f(p.olc, kam.z); gl.uniform1f(p.ac, ac); };
  ort(cizgi); gl.uniform1f(cizgi.say, Math.min(.42, (koyu ? .15 : .2) / YOG * y ** .45)); const odakli = s.sonuc || s.sec >= 0 || s.ust >= 0 || !!yolda(), gx = G / kam.z / 2, gy = Y / kam.z / 2;
  const gor = []; for (const h of KONS) { const r = O.konu[h].r * 1.6 + .01, i = N + h; if (Math.abs(P[2 * i] - ox) < gx + r && Math.abs(P[2 * i + 1] - oy) < gy + r) gor.push(h); }
  const parca = (tur, b, s_) => { for (let q = 0; q < gor.length;) { const x = b(gor[q]); let son = s_(gor[q]); while (++q < gor.length && b(gor[q]) === son) son = s_(gor[q]); if (son > x) gl.drawElements(tur, son - x, gl.UNSIGNED_INT, 4 * x); } };
  const noktalar = (b, s_) => { for (let q = 0; q < gor.length;) { const x = b(gor[q]); let son = s_(gor[q]); while (++q < gor.length && b(gor[q]) === son) son = s_(gor[q]); if (son > x) gl.drawArrays(gl.POINTS, x, son - x); } };
  const atf = s.bag === 'atif', altin = koyu ? [1, .82, .4] : [.55, .33, 0]; gl.uniform4f(cizgi.tek, 0, 0, 0, 0);
  if (atf && ATB && !(s.sonuc || s.sec >= 0 || yolda()) && !(hareket && cizgiMs > 25)) { gl.bindVertexArray(vaoA); gl.uniform4f(cizgi.tek, ...altin, 1); gl.uniform1f(cizgi.say, Math.min(.4, .11 * y ** .4)); gl.drawElements(gl.LINES, ATB.length, gl.UNSIGNED_INT, 0); gl.uniform4f(cizgi.tek, 0, 0, 0, 0); }
  gl.bindVertexArray(vaoL); // uzaktan yalnız iskelet, ortada kayıt–konu bağları, yakında benzerlik bağları; ağır kartta hareket ederken çizgi yok
  const cizgiVar = !(hareket && cizgiMs > 25);
  const kume = s.gor === 'kume', tane = gor.reduce((a, h) => a + ARA[h].n1 - ARA[h].n0, 0), tavan = Math.min(1, TAVAN / tane), pay = PAY = Math.min(tavan, payi(y));   // görünen nokta ve çizgi sayısı sınırlıdır: kayıt arttıkça kare süresi artmaz
  if (!BAG && !atf && !odakli && !kume && y > 9) bagYukle().then(ciz, h => console.warn(h));
  if (!atf && !odakli && !kume && cizgiVar) { const t1 = performance.now(); parca(gl.LINES, h => ARA[h].c0, y > 11 && gor.reduce((a, h) => a + ARA[h].c2 - ARA[h].c0, 0) < 2 * TAVAN ? h => ARA[h].c2 : h => ARA[h].c0 + 2 * Math.ceil((ARA[h].n1 - ARA[h].n0) * pay)); if (!hareket) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, tekPx); cizgiMs = performance.now() - t1; } }
  if (y < 9 && !atf) { gl.bindVertexArray(vaoY); gl.vertexAttrib1f(3, 1); gl.uniform4f(cizgi.tek, 0, 0, 0, 0); gl.uniform1f(cizgi.say, (odakli ? .05 : koyu ? .3 : .4) * ac); gl.drawArrays(gl.LINES, 0, YP.length / 2); }
  if (y < 12) { gl.bindVertexArray(vaoL); gl.uniform4f(cizgi.tek, 0, 0, 0, 0); gl.uniform1f(cizgi.say, atf ? .08 : kume ? .5 : .2); gl.drawElements(gl.LINES, L - L0, gl.UNSIGNED_INT, 4 * L0); }
  if (vurgu.length) { gl.bindVertexArray(vaoV); if (atf && !((s.sec >= 0 ? s.sec : s.ust) >= N)) gl.uniform4f(cizgi.tek, ...altin, 1); gl.vertexAttrib1f(3, 1); gl.uniform1f(cizgi.say, vurgu.length > 60 ? .3 : .85); gl.drawElements(gl.LINES, vurgu.length, gl.UNSIGNED_INT, 0); }
  const nk = (buy, opak, hale, ak) => { ort(nokta); gl.uniform1f(nokta.pr, pr); gl.uniform1f(nokta.buy, buy); gl.uniform1f(nokta.opak, opak); gl.uniform1f(nokta.hale, hale); gl.uniform1f(nokta.ak, ak); }, bu = buyut();
  if (!kume) { nk(bu, odakli ? 1 : Math.min(1, .8 + y * .03), 0, koyu ? .16 : 0); gl.bindVertexArray(vaoN); noktalar( h => ARA[h].n0, h => ARA[h].n0 + Math.ceil((ARA[h].n1 - ARA[h].n0) * (odakli ? tavan : pay))); if (odakli && tavan < 1 && isik.length) { gl.bindVertexArray(vaoI); gl.drawElements(gl.POINTS, isik.length, gl.UNSIGNED_INT, 0); } }
  gl.bindVertexArray(vaoN); const hb = kume ? bu * 1.7 : bu * .8;
  if (koyu) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE); nk(hb, kume ? .3 : .26, 5, 0); gl.drawArrays(gl.POINTS, N, K); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
  nk(hb, 1, 0, koyu ? .5 : 0); gl.drawArrays(gl.POINTS, N, K); gl.bindVertexArray(null);
  yaziCiz(y); if (uc_ || ac < 1) ciz();
}
// uzaktan her konunun en çok atıf alan kayıtları görünür; yakınlaştıkça hepsi gelir
const TAVAN = 120000; let PAY = 1;
const payi = y => Math.min(1, Math.max(.05, .13 * y ** 1.6 * Math.min(1, 19300 / N * 6)));
const buyut = () => Math.min(4.2, .62 * (z0 / 420) ** .5 * (kam.z / z0) ** .42);
const ciz = () => { istek ||= requestAnimationFrame(kare); };
const YAZI = '"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif';
const KUTU = ['#baslik', '#gorunumler', '#alanlar', '#kart', '#suzgec', '#yakinlik', '#panel'];   // harita yazıları bunların altına girmez
function yaziCiz(y) {
  c2.setTransform(pr, 0, 0, pr, 0, 0); c2.clearRect(0, 0, G, Y); if (ac < .6) return;
  const st = getComputedStyle(kok), renk = st.getPropertyValue('--yazi'), arka = st.getPropertyValue('--zemin'), dolu = KUTU.map(e => $(e)).filter(e => !e.hidden && e.offsetWidth).map(e => [e.offsetLeft - 4, e.offsetTop - 2, e.offsetLeft + e.offsetWidth + 4, e.offsetTop + e.offsetHeight + 2]), yol = yolda(), odak = s.sec >= 0 ? s.sec : yol ? -1 : s.ust;
  c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.lineJoin = 'round';
  const yazdir = (i, satir, px, kalin, alfa, dy, zorla) => {
    const [x, yy] = ekran(P[2 * i], P[2 * i + 1]); if (x < -80 || x > G + 80 || yy < -20 || yy > Y + 20) return false;
    c2.font = `${kalin} ${px}px ${YAZI}`; const w = Math.max(...satir.map(a => c2.measureText(a).width)), h = satir.length * px * 1.2, k = [x - w / 2 - 5, yy + dy - 3, x + w / 2 + 5, yy + dy + h + 3];
    if (!zorla && dolu.some(d => k[0] < d[2] && k[2] > d[0] && k[1] < d[3] && k[3] > d[1])) return false; dolu.push(k); if (!alfa) return true;
    c2.globalAlpha = alfa * Math.min(1, (ac - .6) / .3); c2.lineWidth = 4; c2.strokeStyle = arka; c2.fillStyle = renk;
    satir.forEach((a, q) => { const v = yy + dy + (q + .5) * px * 1.2; c2.strokeText(a, x, v); c2.fillText(a, x, v); }); return true;
  };
  // başlığı henüz inmemiş kayıtlar: yazısı sığacak gibiyse yeri ayrılır ve parçası istenir, gelince yeniden çizilir
  const eksik = new Set(), baslikYaz = (i, on, n, px, kalin, alfa, dy, zorla) => { if (kyt(i)) return yazdir(i, bol(on + adi(i), n), px, kalin, alfa, dy, zorla); if (eksik.size < 60 && yazdir(i, ['x'.repeat(22), 'x'.repeat(14)], px, kalin, 0, dy)) eksik.add(i); };
  const bol = (m, n = 30) => { const r = ['']; for (const w of m.split(' ')) { if ((r.at(-1) + ' ' + w).length > n && r.at(-1)) { if (r.length === 2) { r[1] += '…'; break; } r.push(w); } else r[r.length - 1] += (r.at(-1) ? ' ' : '') + w; } return r; };
  const b = buyut(), sonuk = odak >= 0 || yol ? .28 : s.sonuc ? .45 : 1;
  if (yol) {   // çizgi biçimi de bağın türünü söyler: düz atıf, noktalı ortak yazar, kesikli benzerlik
    yol.slice(1).forEach((x, q) => { const [x1, y1] = ekran(P[2 * yol[q].i], P[2 * yol[q].i + 1]), [x2, y2] = ekran(P[2 * x.i], P[2 * x.i + 1]); c2.globalAlpha = 1; c2.lineCap = 'round'; c2.setLineDash({ atif: [], yazar: [1, 6], benzer: [8, 6] }[x.tur]); for (const [r, w] of [[arka, 6], [st.getPropertyValue('--bag-' + x.tur), 2.8]]) { c2.strokeStyle = r; c2.lineWidth = w; c2.beginPath(); c2.moveTo(x1, y1); c2.lineTo(x2, y2); c2.stroke(); } }); c2.setLineDash([]);
    yol.forEach((x, q) => { const [x1, y1] = ekran(P[2 * x.i], P[2 * x.i + 1]); c2.fillStyle = RENK[GRUP[x.i]]; c2.strokeStyle = renk; c2.lineWidth = 2; c2.beginPath(); c2.arc(x1, y1, q && q < yol.length - 1 ? 5 : 8, 0, 7); c2.fill(); c2.stroke(); });
    [0, yol.length - 1, ...yol.keys()].forEach((q, n) => { if (n < 2 || q && q < yol.length - 1) baslikYaz(yol[q].i, `${q + 1}. `, mobil() ? 20 : 30, n < 2 ? 13.5 : 12, n < 2 ? 600 : 500, 1, 12, n < 2); });
  }
  if (odak >= 0) { if (odak < N) { baslikYaz(odak, '', 30, 14, 600, 1, Math.max(9, BUY[odak] * b / 2 + 6) + 5, true); for (const j of komsular(odak)) baslikYaz(j, '', 30, 12, 400, .95, BUY[j] * b / 2 + 3); } else yazdir(odak, [konuAd(odak - N)], 14, 600, 1, 10, true); }
  if (y < 3.2 && s.gor !== 'kume') { const px = mobil() ? 12 : Math.min(18, 12.5 + y * 2); O.ana.map((a, i) => i).sort((p, q) => O.ana[q].say - O.ana[p].say).forEach(i => yazdir(N + K + i, bol(O.ana[i].ad, 18), px, 650, sonuk * Math.min(1, (3.2 - y) * 2), -px)); }
  const kg = s.gor === 'kume'; if (y > 1.5 || kg) O.konu.map((k, i) => i).filter(i => s.acik.has(O.konu[i].g)).sort((p, q) => O.konu[q].say - O.konu[p].say).forEach(i => yazdir(N + i, O.konu[i].ad.slice(0, y > 3 ? 3 : 2).join(' · ').match(/.+/g) || [''], y > 3.2 ? 14 : 12.5, 550, sonuk * (kg ? 1 : Math.min(1, (y - 1.5) * 2)), BUY[N + i] * b * (kg ? .85 : .4) + 2));
  if (kg) ; else if (yol) ; else if (y > 9 * YOG && odak < 0) { const g = gorunen(3000); for (const i of g) if (!s.sonuc || DURUM[i] === 1) baslikYaz(i, '', 30, 12, 400, Math.min(.9, (y / YOG - 9) / 3), BUY[i] * b / 2 + 2); }
  else if (s.sonuc && odak < 0) for (const i of s.sonuc.slice(0, y > 2.5 ? 40 : 5)) if (gecer[i]) baslikYaz(i, '', 30, 12, 500, 1, BUY[i] * b / 2 + 2);
  if (s.sec >= 0) { const [x, v] = ekran(P[2 * s.sec], P[2 * s.sec + 1]), r = Math.max(9, BUY[s.sec] * b / 2 + 6); c2.globalAlpha = 1; c2.lineWidth = 2.5; c2.strokeStyle = renk; c2.beginPath(); c2.arc(x, v, r, 0, 7); c2.stroke(); }
  c2.globalAlpha = 1; if (eksik.size && !hareket) getir(eksik)?.then(ciz, h => console.warn(h));
}

// ---------- ızgara: imlecin altındaki ve görünen kayıtlar ----------
// gözler kesintisiz tek dizide: göz başlangıçları ve kayıtlar
const HU = .02; let gx0 = 1e9, gy0 = 1e9, gx1 = -1e9, gy1 = -1e9; for (let i = 0; i < N + K; i++) { const x = P[2 * i], y = P[2 * i + 1]; if (x < gx0) gx0 = x; if (x > gx1) gx1 = x; if (y < gy0) gy0 = y; if (y > gy1) gy1 = y; }
const GN = Math.floor((gx1 - gx0) / HU) + 1, GM = Math.floor((gy1 - gy0) / HU) + 1, goz = i => Math.floor((P[2 * i] - gx0) / HU) + GN * Math.floor((P[2 * i + 1] - gy0) / HU), GB = new Uint32Array(GN * GM + 1), GL_ = new Uint32Array(N + K);
for (let i = 0; i < N + K; i++) GB[goz(i) + 1]++; for (let q = 0; q < GN * GM; q++) GB[q + 1] += GB[q]; { const p = GB.slice(); for (let i = 0; i < N + K; i++) GL_[p[goz(i)]++] = i; }
function* gozler(x1, y1, x2, y2) { const u0 = Math.max(0, Math.floor((x1 - gx0) / HU)), u1 = Math.min(GN - 1, Math.floor((x2 - gx0) / HU)), v0 = Math.max(0, Math.floor((y1 - gy0) / HU)), v1 = Math.min(GM - 1, Math.floor((y2 - gy0) / HU)); for (let v = v0; v <= v1; v++) if (u0 <= u1) yield GL_.subarray(GB[u0 + GN * v], GB[u1 + 1 + GN * v]); }
function altinda(x, y, pay = 5) {
  const [a, b] = dunya(x, y), r = 22 / kam.z, z = buyut(), gp = PAY, yol = yolda(), od = s.sonuc || s.sec >= 0 || yol; let en = -1, eu = 1e9;
  for (const l of gozler(a - r, b - r, a + r, b + r)) for (const i of l) {
    if (i < N ? !(gecer[i] || yol?.some(x => x.i === i)) || s.gor === 'kume' || (sirasi(i) > gp && DURUM[i] < .3 + (od ? 0 : 1)) : !DURUM[i]) continue; const d = Math.hypot(P[2 * i] - a, P[2 * i + 1] - b) * kam.z - BUY[i] * z / 2 - (i < N ? 0 : 2); if (d < pay && d < eu) { eu = d; en = i; } }
  return en;
}
// 0–65535 arası ölçüte göre küçükten büyüğe, eşitlikte eldeki sırayla (sayarak sıralama: milyon kayıtta da hızlı)
const diz = (l, f) => { const n = l.length, y = new Uint32Array(65537), r = new Array(n); for (let q = 0; q < n; q++) y[f(l[q]) + 1]++; for (let q = 1; q < 65537; q++) y[q] += y[q - 1]; for (let q = 0; q < n; q++) r[y[f(l[q])]++] = l[q]; return r; };
// atıf sırası bir kez hesaplanır. Eşitler konu sırasıyla değil, dağınık durur: yoksa liste tek konudan başlardı
const ATSIRA = new Uint32Array(N); { const y = new Uint32Array(65537); for (let i = 0; i < N; i++) y[65536 - ATIF[i]]++; for (let q = 1; q < 65537; q++) y[q] += y[q - 1]; let ad = 611953; while (N % ad === 0) ad += 2; for (let q = 0, i = 0; q < N; q++, i = (i + ad) % N) ATSIRA[y[65535 - ATIF[i]]++] = i; }
function gorunen(sinir = 1e9) {   // en çok atıf alandan başlar
  if (s.gor === 'liste') { const r = []; for (const i of ATSIRA) if (gecer[i]) r.push(i); return r; }
  const [x1, y1] = dunya(PW(), 0), [x2, y2] = dunya(G, Y), r = [];
  if (sinir < N) { for (const l of gozler(x1, y1, x2, y2)) for (const i of l) if (i < N && gecer[i] && P[2 * i] > x1 && P[2 * i] < x2 && P[2 * i + 1] > y1 && P[2 * i + 1] < y2) r.push(i); return diz(r, i => 65535 - ATIF[i]).slice(0, sinir); }
  for (let q = 0, i; q < N; q++) if (gecer[i = ATSIRA[q]] && P[2 * i] > x1 && P[2 * i] < x2 && P[2 * i + 1] > y1 && P[2 * i + 1] < y2) r.push(i); return r;
}

// ---------- arama ----------
let ARAMA; const hazirla = birKez(async () => {   // sözlükler iner; kayıt listeleri aranan köklere göre parça parça gelir
  const [b, j, b2, j2] = await Promise.all([al('dizin.bin', 'arrayBuffer'), al('dizin.json', 'json'), al('adlar.bin', 'arrayBuffer'), al('adlar.json', 'json')]), ileri = parcaOnbellek(q => al(`ileri/${q}.bin`, 'arrayBuffer'));
  ARAMA = { n: N, dizin: sozlukAc(b, j, q => al(`dizin/${q}.bin`, 'arrayBuffer')), adlar: sozlukAc(b2, j2, q => al(`adlar/${q}.bin`, 'arrayBuffer')), basliklar: async l => { await getir(l); return l.map(i => duzle(adi(i))); },
    ileri: async i => { const q = i / O.dilim | 0; return ileriCoz(await ileri(q), i % O.dilim, Math.min(O.dilim, N - q * O.dilim)); } };
});
let DOI;
async function kimlikBul(k) {   // DOI ya da OpenAlex numarası → kayıt
  if (k.w) await kimlikCoz([k.w]); if (k.w) return kimlik.has(k.w) ? [kimlik.get(k.w)] : [];
  DOI ||= new Uint32Array(await al('doi.bin', 'arrayBuffer')); const h = doiOzet(k.doi), l = []; for (let i = 0; i < N; i++) if (DOI[i] === h) l.push(i);
  const a = await Promise.all(l.map(ayrintiAl)); return l.filter((_, j) => a[j].doi?.toLowerCase() === k.doi);
}
const kokAd = j => { const a = ARAMA.dizin.ad[j]; return a === '-' ? ARAMA.dizin.kok[j] : a; };
// düzeltilen sözcük ve bulunamayan tam ifade söylenir: kullanıcı neyin arandığını bilsin
const aramaNotu = (S, m) => { const y = yazildigi(m); return [...S.soz.filter(x => x.duz >= 0).map(x => _('“{a}” burada çok az geçiyor; “{b}” de arandı.', { a: y(x.w), b: kokAd(x.duz) })), S.tamYok ? _('Tırnak içindeki ifade hiçbir başlıkta geçmiyor; sözcükler ayrı ayrı arandı.') : S.tam.length ? _('Tam ifade yalnızca başlıklarda arandı.') : ''].filter(Boolean).join(' '); };
const yazildigi = m => { const h = new Map((m.match(/[\p{L}\p{N}]+/gu) || []).map(w => [katla(w), w.toLocaleLowerCase('tr')]));   // aranan biçim → yazılan biçim
  for (const [t, a, b] of m.matchAll(/(?<![\p{L}\p{N}])([\p{L}\p{N}]+)[- '’](?=([\p{L}\p{N}]+))/gu)) for (const k of [katla(a + b), katla(b + a)]) if (!h.has(k)) h.set(k, t + b); return w => h.get(w) || w; };
async function ara(m) {
  s.sorgu = m = m.trim(); if (!m) { $('#durum').hidden = true; s.sonuc = s.tum = null; s.sinir = 60; boya(); sekme('gorunum'); adresYaz(); return; }
  let ids, S; const kb = s.kimlikle = kimlikAra(m);
  bildir(_('Aranıyor'), 0);
  try { if (kb) ids = await kimlikBul(kb); else { await hazirla(); await bekle(20); if (s.sorgu !== m) return; S = await puanAra(m, ARAMA); } } catch (h) { console.error(h); if (s.sorgu === m) bildir(_('Arama verisi yüklenemedi. Yeniden deneyin.')); return; }
  if (s.sorgu !== m) return; $('#durum').hidden = true;
  if (!ids) { const n = aramaNotu(S, m); ids = sirala(S.puan); if (n) bildir(n, 7000); }
  s.tum = ids; sonucSuz(); s.sinir = 60; kapat(false); $('#sira').value = 'ilgi'; sekme('sonuc'); boya(); if (ids.length) siga(ids.slice(0, 40)); adresYaz();
}

// ---------- liste ----------
const altyazi = i => [_(tez(i) ? 'Tez' : 'Makale'), YIL[i], O.kurum[kurumu(i)[0]], ATIF[i] ? _('{n} atıf', { n: tr.format(ATIF[i]) }) : null].filter(Boolean).join(', ');
const ogeYap = i => el('button', { type: 'button', 'data-i': i, className: 'oge' + (i === s.sec ? ' secili' : ''), ...(i === s.sec && { 'aria-current': 'true' }), r: RENK[GRUP[i]], onclick: e => { sec(i, true); if (!e.detail) kartaGec(i); else donus = -1; }, onmouseenter: () => ustu(i), onmouseleave: () => ustu(-1) }, el('i'), el('span', {}, el('b', { textContent: adi(i) }), el('small', { textContent: altyazi(i) })));
const doldur = e => { const i = +e.dataset.i, [b, k] = e.lastChild.children; getir([i])?.then(() => { b.className = ''; b.textContent = adi(i); k.textContent = altyazi(i); }, h => { console.warn(h); b.textContent = _('Başlık yüklenemedi'); }) ?? (b.className = '', b.textContent = adi(i), k.textContent = altyazi(i)); };
const GOZ = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { GOZ.unobserve(x.target); doldur(x.target); } }, { rootMargin: '400px', scrollMargin: '400px' });
const oge = i => { const e = ogeYap(i); if (!kyt(i)) { e.lastChild.firstChild.className = 'bekler'; GOZ.observe(e); } return e; };   // başlığı henüz inmediyse yeri durur; ekrana yaklaşınca iner
const kartaGec = i => { donus = i; $('#kart').focus({ preventScroll: true }); }; let donus = -1;   // klavyeyle açıldıysa hangi kayda dönülecek
const sekmeIsaret = () => document.querySelectorAll('[role=tab]').forEach(t => { const v = t.id === 's-' + s.sekme; t.setAttribute('aria-selected', v); t.tabIndex = v ? 0 : -1; if (v) $('#icerik').setAttribute('aria-labelledby', t.id); });
function sekme(a) { s.sekme = a; s.sinir = 60; sekmeIsaret(); if (mobil() && a !== 'gorunum') panelAc(true); listele(); $('#icerik').scrollTop = 0; }
// s.klasor: null hepsi, '' klasörsüz, yoksa klasör adı
const okumaUyar = (k, d) => !d || (d === 'kaynak' ? L_.kaynak.has(k) : d === 'yok' ? !L_.durum.has(k) : L_.durum.get(k) === d);
const kayitKapsam = (a = s.klasor, d = s.okuma) => klasorKapsam(a).filter(k => okumaUyar(k, d));
const klasorKapsam = a => a ? [...L_.klasor.get(a) || []] : a === '' ? [...L_.kayit].filter(k => !klasorleri(L_, k).length) : [...L_.kayit];
function kapsam() { return s.sekme === 'kayit' ? kayitKapsam().map(k => kimlik.get(k)).filter(i => i != null) : s.sekme === 'sonuc' || (s.sekme === 'sayi' && s.sonuc) ? (s.sonuc || []).filter(i => gecer[i]) : gorunen(); }
// kayıtlar OpenAlex numarasıyla tutulur; 0.4.0'da başlık ve yılla tutulan liste bir kez çevrilir
const sakla = () => { try { const [a, b] = listeYaz(L_); localStorage.setItem('harita-ek', b); localStorage.setItem('harita-kayit', a); return true; } catch { bildir(_('Tarayıcı kaydetmeye izin vermiyor.')); return false; } };
// kaydedilenlerin haritadaki yeri arkada bulunur; o sırada açık olan görünüm bulununca yenilenir
const kayitCoz = () => kimlikCoz(L_.kayit).then(() => { if (s.sekme === 'kayit') listele(); }, h => { console.error(h); bildir(_('Kaydedilenlerin bilgisi yüklenemedi. Sayfayı yenileyin.')); });
async function eskiListe() {   // 0.4.0: başlık ve yılla tutulan liste; bunun için bütün başlıklar bir kez gözden geçirilir ama bellekte tutulmaz
  const ara_ = new Map([...L_.kayit].filter(k => !/^W\d+$/.test(k)).map(k => [katla(k), k])); if (!ara_.size) return; const say = Math.ceil(N / O.dilimB), yer = new Map(); let q = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (q < say) { const b = q++, l = PARCA[b] || await al(`baslik/${b}.json`, 'json'); l.forEach((x, k) => { const e = ara_.get(katla(x[0]) + '|' + YIL[b * O.dilimB + k]); if (e) { yer.set(e, 'W' + x[3]); } }); } }));
  if (yer.size) { L_ = depo(); L_.kayit = new Set([...L_.kayit].map(k => yer.get(k) || k)); sakla(); }
}
// başka sekmede değişirse burada da yenilenir, yoksa son yazan ötekinin notunu silerdi
addEventListener('storage', e => { if (e.key && !/^harita-(kayit|ek)$/.test(e.key)) return; L_ = depo(); kayitCoz(); izlenenYaz(); if (s.klasor && !L_.klasor.has(s.klasor)) s.klasor = null; kayitIsaret(); if (s.sekme === 'kayit') listele(); if (s.sec >= 0 && s.sec < N && !document.activeElement.closest('#kart .kendi')) kartYenile(); });
// kaydedilenler dosyaya alınır, başka tarayıcıda geri yüklenir; haritada bulunmayan kimlikler de korunur
async function listeAl() { if (!L_.kayit.size && !L_.konu.size) return bildir(_('Dışa aktarılacak kayıt yok.'));
  try { await kimlikCoz(L_.kayit); await getir([...L_.kayit].map(k => kimlik.get(k)).filter(i => i != null)); } catch (h) { console.error(h); return bildir(_('Dışa aktarılamadı. Yeniden deneyin.')); }
  indir(JSON.stringify(dosyaYap(L_, k => { const i = kimlik.get(k); return i == null ? {} : { baslik: adi(i), yil: YIL[i] }; }), null, 1), 'bilgi-atlasi-listem.json'); }
function listeYukle() {
  const d = el('input', { type: 'file', accept: '.json,application/json' }); d.onchange = async () => {
    try { if (d.files[0].size > 2e7) throw Error('boyut'); const v = JSON.parse(await d.files[0].text()), n0 = L_.kayit.size, l = dosyaEkle(L_, v), oldu = sakla(); await kimlikCoz(l).catch(h => console.warn(h)); listele(); izlenenYaz();
      const yok = l.filter(k => YOK.has(k)).length; if (oldu) bildir(_('{n} yeni kayıt eklendi.', { n: tr.format(L_.kayit.size - n0) }) + (yok ? ' ' + _('{n} kayıt bu haritada yok.', { n: tr.format(yok) }) : '')); if (s.sec >= 0) kartYenile();
    } catch (h) { console.warn(h); bildir(_('Bu dosya bir Bilgi Atlası listesi değil.')); } }; d.click();
}
const dug = (m, f, o = {}) => el('button', { type: 'button', textContent: m, onclick: f, ...o });
// tek satırlık ad kutusu; f(ad) doğruysa kutu boşalır
const adKutu = (yer, dugme, f, ilk = '') => { const g = el('input', { type: 'text', value: ilk, placeholder: yer, maxLength: AD_UZUN, 'aria-label': yer }), k = el('form', { className: 'adkutu' }, g, el('button', { type: 'submit', textContent: dugme })); k.onsubmit = e => { e.preventDefault(); if (f(klasorAdi(g.value))) g.value = ''; else g.focus(); }; return k; };
const klasorAc = a => { if (!a) return false; if (L_.klasor.has(a)) { bildir(_('Bu adda bir klasör var.')); return false; } L_.klasor.set(a, new Set()); return true; };
// alt: dosya düğmeleri listenin altında durur ki telefonda kayıtlara yer kalsın
function listeDugme() {
  const sec_ = a => { s.klasor = a; s.sinir = 60; listele(); $('#icerik').scrollTop = 0; [...document.querySelectorAll('#icerik .klasor')].find(x => x.getAttribute('aria-pressed') === 'true')?.focus(); };
  const durum_ = d => { s.okuma = d; sec_(s.klasor); document.querySelector(`#icerik [data-okuma="${d ?? ''}"]`)?.focus(); }, okumaCip = (d, m) => { const n = kayitKapsam(s.klasor, d).length; return dug(`${m} (${tr.format(n)})`, () => durum_(d), { className: 'klasor', 'data-okuma': d ?? '', 'aria-pressed': s.okuma === d }); };
  const cip = (a, m) => dug(`${m} (${tr.format(kayitKapsam(a, null).length)})`, () => sec_(a), { className: 'klasor', 'aria-pressed': s.klasor === a }), k = s.klasor, yok = kayitKapsam().filter(x => YOK.has(x)).length;
  return [el('div', { className: 'kayitust' }, s.mod === 'kitap' ? gorunumSec() : null,
    L_.kayit.size ? el('div', { className: 'is okuma', role: 'group', 'aria-label': _('Okuma durumu') }, okumaCip(null, _('Bütün durumlar')), ...['okunacak', 'okunuyor', 'okundu', 'kaynak', ...(L_.durum.size < L_.kayit.size || s.okuma === 'yok' ? ['yok'] : [])].map(d => okumaCip(d, _(DURUM_AD[d])))) : null,
    L_.klasor.size ? el('div', { className: 'is', role: 'group', 'aria-label': _('Klasörler') }, cip(null, _('Tümü')), ...[...L_.klasor.keys()].map(a => cip(a, a)), cip('', _('Klasörsüz'))) : null,
    k ? el('div', { className: 'is' }, adKutu(_('Klasörün adı'), _('Adını değiştir'), a => { if (a === k) return false; if (!adDegis(L_, k, a)) { bildir(_('Bu adda bir klasör var.')); return false; } sakla(); sec_(a); if (s.sec >= 0) kartYenile(); return true; }, k),
      dug(_('Klasörü sil'), () => { if (klasorKapsam(k).length && !confirm(_('“{a}” klasörü silinsin mi? İçindeki kayıtlar ve notlar listede kalır.', { a: k }))) return; L_.klasor.delete(k); sakla(); sec_(null); if (s.sec >= 0) kartYenile(); })) : null,
    L_.kayit.size && !k ? adKutu(_('Yeni klasör'), _('Ekle'), a => { if (!klasorAc(a)) return false; sakla(); sec_(a); if (s.sec >= 0) kartYenile(); return true; }) : null), el('div', { className: 'kayitust' },
    el('div', { className: 'is' }, L_.kayit.size ? dug(_('Listeyi dosyaya al'), listeAl) : null, dug(_('Dosyadan yükle'), listeYukle), s.mod === 'kitap' && kayitKapsam().length ? dug(_('Bu listeyi tabloya ekle'), () => { const n0 = L_.tablo.size; kayitKapsam().forEach(x => tabloyaEkle(L_, x)); if (!sakla()) return; bildir(_('{n} çalışma tabloya eklendi.', { n: tr.format(L_.tablo.size - n0) })); s.tablo = true; s.sinir = 60; listele(); $('#icerik').scrollTop = 0; $('#icerik .tur [aria-pressed=true]')?.focus(); adresYaz(); if (s.sec >= 0) kartYenile(); }) : null),
    yok ? el('p', { className: 'bos', textContent: _('{n} kayıt bu haritada yok.', { n: tr.format(yok) }) }) : null)];
}
const notlu = i => { const e = oge(i), m = L_.not.get(kimlikOf(i)); const d = [DURUM_AD[L_.durum.get(kimlikOf(i))], L_.kaynak.has(kimlikOf(i)) && DURUM_AD.kaynak].filter(Boolean).map(x => _(x)).join(' · '); if (d) e.lastChild.append(el('small', { className: 'durumu', textContent: d })); if (m) e.lastChild.append(el('small', { className: 'notu', textContent: m })); return e; };
const DURUM_AD = { okunacak: 'Okunacak', okunuyor: 'Okunuyor', okundu: 'Okundu', kaynak: 'Kaynakçada kullanılacak', yok: 'Durumu yok' };
function kayitDegis(i) { const d = kimlikOf(i); if (L_.kayit.has(d)) { const dolu = Object.keys(L_.tablo.get(d) || {}).length; if ((L_.not.has(d) || dolu) && !confirm(_(dolu ? 'Bu çalışma listeden çıkarılsın mı? Notunuz ve karşılaştırma tablosuna yazdıklarınız da silinir.' : 'Bu çalışma listeden çıkarılsın mı? Notunuz da silinir.'))) return false; cikar(L_, d); } else kaydetL(L_, d); sakla(); if (s.sekme === 'kayit') listele(); kayitIsaret(); return true; }
// araştırma sonucundaki Kaydet düğmeleri de güncel kalır
const kayitIsaret = () => document.querySelectorAll('[data-kaydet]').forEach(b => { const v = L_.kayit.has(kimlikOf(+b.dataset.kaydet)); b.textContent = _(v ? 'Kaydedildi' : 'Kaydet'); b.setAttribute('aria-pressed', v); });
// kaydın kartındaki klasör ve not bölümü; yalnızca kaydedilmiş çalışmada görünür
function kendi(i) {
  const k = kimlikOf(i), kutu = el('div', { className: 'kendi' }), tazele = () => { if (s.sekme === 'kayit') listele(); };
  const dr = el('div', { className: 'is okuma', role: 'group', 'aria-label': _('Okuma durumu') }), drYaz = () => dr.replaceChildren(...DURUMLAR.map(d => dug(_(DURUM_AD[d]), () => { L_.durum.get(k) === d ? L_.durum.delete(k) : L_.durum.set(k, d); sakla(); drYaz(); [...dr.children][DURUMLAR.indexOf(d)].focus(); tazele(); }, { className: 'klasor', 'aria-pressed': L_.durum.get(k) === d })),
    dug(_(DURUM_AD.kaynak), e => { L_.kaynak.delete(k) || L_.kaynak.add(k); sakla(); e.currentTarget.setAttribute('aria-pressed', L_.kaynak.has(k)); tazele(); }, { className: 'klasor kaynakca', 'aria-pressed': L_.kaynak.has(k) })); drYaz();
  const kl = el('div', { className: 'is', role: 'group', 'aria-label': _('Klasörler') }), klYaz = () => kl.replaceChildren(...[...L_.klasor].map(([a, l]) => dug(a, e => { l.delete(k) || l.add(k); sakla(); e.currentTarget.setAttribute('aria-pressed', l.has(k)); tazele(); }, { className: 'klasor', 'aria-pressed': l.has(k) }))); klYaz();
  const alan = el('textarea', { rows: 3, maxLength: NOT_UZUN, value: L_.not.get(k) || '', 'aria-label': _('Notunuz'), placeholder: _('Bu çalışma için notunuz') }), du = el('p', { className: 'not', role: 'status' });
  alan.oninput = () => { notYaz(L_, k, alan.value); du.textContent = _(sakla() ? 'Not kaydedildi.' : 'Not kaydedilemedi.'); }; alan.onchange = tazele;
  const tb = dug('', () => { if (L_.tablo.has(k)) { if (!tablodanCikar(k)) return; } else tabloyaEkle(L_, k); sakla(); tbYaz(); tazele(); }), tbYaz = () => { const v = L_.tablo.has(k); tb.textContent = _(v ? 'Tablodan çıkar' : 'Karşılaştırma tablosuna ekle'); }; tbYaz();
  kutu.append(el('h3', { textContent: _('Okuma durumu') }), dr, el('h3', { textContent: _('Klasör ve not') }), kl, adKutu(_('Yeni klasör'), _('Ekle'), a => { if (L_.klasor.has(a)) L_.klasor.get(a).add(k); else if (!klasorAc(a)) return false; L_.klasor.get(a).add(k); sakla(); klYaz(); tazele(); return true; }), alan, du, el('div', { className: 'is' }, tb),
    el('p', { className: 'not', textContent: _('Durum, klasör ve notlar yalnızca bu tarayıcıda durur. BibTeX, RIS ve Markdown dosyalarına notunuz da yazılır.') }));
  return kutu;
}
// ---------- karşılaştırma tablosu ----------
// Yöntem, alan ve bulgular boş başlar ve kullanıcı doldurur. OpenAlex'in alanı ipucu olarak ayrı ve kaynağı yazılı gösterilir, hücreye konmaz
const SUTUN_AD = { yontem: 'Yöntem', alan: 'Araştırma alanı', bulgu: 'Bulgular' }, tabloda = () => s.mod === 'kitap' && s.tablo;
const tabloSira = () => { const l = [...L_.tablo.keys()], y = k => YIL[kimlik.get(k)] ?? 0, a = k => ATIF[kimlik.get(k)] ?? -1, sr = $('#sira').value; return sr === 'ilgi' ? l : l.sort(sr === 'atif' ? (p, q) => a(q) - a(p) : sr === 'yeni' ? (p, q) => y(q) - y(p) : (p, q) => (y(p) || 9999) - (y(q) || 9999)); };
function tablodanCikar(k) { if (Object.keys(L_.tablo.get(k) || {}).length && !confirm(_('Bu çalışma tablodan çıkarılsın mı? Yöntem, alan ve bulgular için yazdıklarınız silinir; kayıt ve notunuz listede kalır.'))) return false; L_.tablo.delete(k); return true; }
const gorunumSec = () => el('div', { className: 'tur', role: 'group', 'aria-label': _('Kütüphane görünümü') }, ...[[false, _('Liste')], [true, _('Karşılaştırma tablosu') + ` (${tr.format(L_.tablo.size)})`]].map(([v, m]) => dug(m, () => { if (s.tablo === v) return; s.tablo = v; s.sinir = 60; listele(); $('#icerik').scrollTop = 0; $('#icerik .tur [aria-pressed=true]')?.focus(); adresYaz(); }, { 'aria-pressed': s.tablo === v })));
function tabloCiz(ic) {
  const l = tabloSira(), du = el('p', { className: 'not', role: 'status' }), yazildi = () => { du.textContent = _(sakla() ? 'Tablo bu tarayıcıya kaydedildi.' : 'Tablo kaydedilemedi.'); };
  $('#adet').textContent = _('{n} çalışma', { n: tr.format(l.length) });
  const ids = l.slice(0, s.sinir).map(k => kimlik.get(k)).filter(i => i != null), bek = l.some(k => !kimlik.has(k) && !YOK.has(k)) ? kimlikCoz(l).then(() => 1) : getir(ids);   // yazı alanları bir kez kurulsun diye başlıklar önce beklenir
  if (bek) { bek.then(() => { if (!tabloda()) return; const od = ic.querySelector('.tur')?.contains(document.activeElement); listele(); if (od) ic.querySelector('.tur [aria-pressed=true]')?.focus(); }, h => { console.error(h); const p = ic.querySelector('.bos'); if (p) p.textContent = _('Tablo yüklenemedi. Sayfayı yenileyin.'); }); return ic.replaceChildren(el('div', { className: 'kayitust' }, gorunumSec()), el('p', { className: 'bos', role: 'status', textContent: _('Yükleniyor') })); }
  if (!l.length) return ic.replaceChildren(el('div', { className: 'kayitust' }, gorunumSec()), el('p', { className: 'bos', textContent: _('Tablo boş. Bir çalışmanın kartındaki “Karşılaştırma tablosuna ekle” düğmesini ya da listedeki “Bu listeyi tabloya ekle” düğmesini kullanın.') }));
  const kutu = (k, ad, deger, uzun, yaz, baslik) => { const e = el('textarea', { rows: 3, maxLength: uzun, value: deger, placeholder: _('Siz doldurun'), 'aria-label': `${ad}: ${baslik}` }); e.oninput = () => { yaz(e.value); yazildi(); }; return e; };
  const satir_ = k => {
    const i = kimlik.get(k), b = i == null ? k : adi(i), h = (ad, ...c) => el('td', { 'data-ad': _(ad) }, ...c), hc = L_.tablo.get(k) || {};
    const not = kutu(k, _('Kullanıcı notu'), L_.not.get(k) || '', NOT_UZUN, m => notYaz(L_, k, m), b); not.onchange = () => { if (i != null && s.sec === i) kartYenile(); };
    return el('tr', {}, el('th', { scope: 'row' }, i == null ? el('span', { textContent: b }) : dug(b, e => { sec(i, false); if (!e.detail) kartaGec(i); }, { className: 'ad', 'data-i': i }), el('small', { textContent: i == null ? _('Bu kayıt şu anki veri kümesinde yok.') : [yazari(i), _(tez(i) ? 'Tez' : 'Makale')].filter(Boolean).join(' · ') }),
      dug(_('Tablodan çıkar'), () => { if (!tablodanCikar(k)) return; sakla(); listele(); if (i != null && s.sec === i) kartYenile(); $('#icerik .tur [aria-pressed=true]')?.focus(); }, { className: 'duz', 'aria-label': `${_('Tablodan çıkar')}: ${b}` })),
      h('Yıl', i == null ? '–' : String(YIL[i])), ...SUTUNLAR.map(a => h(SUTUN_AD[a], kutu(k, _(SUTUN_AD[a]), hc[a] || '', HUCRE_UZUN, m => hucreYaz(L_, k, a, m), b), a === 'alan' && i != null ? el('small', { textContent: _('OpenAlex sınıflamasından: {a}', { a: _(ALAN[GRUP[i]]) }) }) : null)), h('Kullanıcı notu', not));
  };
  ic.replaceChildren(el('div', { className: 'kayitust' }, gorunumSec(), el('p', { className: 'not', textContent: _('Yöntem, alan ve bulguları çalışmayı okuyarak siz doldurursunuz; uygulama bu hücrelere bir şey yazmaz ve tahmin yürütmez. Yazdıklarınız yalnızca bu tarayıcıda durur.') }),
    el('div', { className: 'is' }, dug(_('Excel olarak indir'), () => tabloAl('xlsx'), { className: 'ana-dug' }), dug(_('CSV olarak indir'), () => tabloAl('csv'))), du),
    el('div', { className: 'tablo' }, el('table', {}, el('caption', { className: 'gizli', textContent: _('Karşılaştırma tablosu') }), el('thead', {}, el('tr', {}, ...['Çalışma', 'Yıl', 'Yöntem', 'Araştırma alanı', 'Bulgular', 'Kullanıcı notu'].map(m => el('th', { scope: 'col', textContent: _(m) })))), el('tbody', {}, ...l.slice(0, s.sinir).map(satir_)))),
    ...(l.length > s.sinir ? [dug(_('Daha fazla göster'), async e => { const q = s.sinir, d = e.detail; try { await getir(l.slice(q, q + 60).map(k => kimlik.get(k)).filter(i => i != null)); } catch (h) { console.error(h); return bildir(_('Tablo yüklenemedi. Sayfayı yenileyin.')); } s.sinir += 60; listele(); if (!d) ic.querySelectorAll('tbody tr')[q]?.querySelector('button, textarea')?.focus(); }, { className: 'daha' })] : []));
}
async function tabloAl(tur) {
  try {
    await kimlikCoz(L_.tablo.keys()); const l = await Promise.all(tabloSira().map(async k => { const i = kimlik.get(k); return [k, i, i == null ? null : await ayrintiAl(i)]; }));
    const bas = ['Çalışma', 'Yazarlar', 'Yıl', 'Tür', 'Yöntem', 'Araştırma alanı', 'Bulgular', 'Kullanıcı notu', 'Alan (OpenAlex sınıflamasından, otomatik)', 'DOI', 'Bağlantı'].map(m => _(m));
    const sat = l.map(([k, i, a]) => { const h = L_.tablo.get(k) || {}, v = i != null; return [v ? adi(i) : k, v ? a.y.join('; ') : '', v ? YIL[i] : '', v ? _(tez(i) ? 'Tez' : 'Makale') : '', h.yontem || '', h.alan || '', h.bulgu || '', L_.not.get(k) || '', v ? _(ALAN[GRUP[i]]) : '', a?.doi || '', a?.u || 'https://openalex.org/' + k]; });
    if (tur === 'csv') indir(csvYap([bas, ...sat], dil === 'en' ? ',' : ';'), 'karsilastirma-tablosu.csv', 'text/csv;charset=utf-8'); else indir(xlsxYap([bas, ...sat], { ad: _('Karşılaştırma'), genislik: [48, 30, 8, 10, 34, 24, 44, 40, 22, 26, 40] }), 'karsilastirma-tablosu.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    bildir(_('{n} kayıt indirildi.', { n: l.length }));
  } catch (h) { console.error(h); bildir(_('Dışa aktarılamadı. Yeniden deneyin.')); }
}
function listele() {
  if (s.mod === 'arastir') return;   // liste bu bölümde görünmez; başlıkları boşuna inmesin
  $('.arac label').hidden = $('#aktar').hidden = false; if (tabloda()) { $('#aktar').hidden = true; return tabloCiz($('#icerik')); }
  const ic = $('#icerik'), sr = $('#sira').value; let l = kapsam(); $('.arac label').hidden = s.sekme === 'sayi'; $('#aktar').hidden = s.sekme === 'sayi' || s.sekme === 'gorunum';
  $('#adet').textContent = s.sekme === 'sonuc' ? (s.sonuc ? _('{n} sonuç', { n: tr.format(s.adet) }) : '') : _('{n} kayıt', { n: tr.format(l.length) }) + (s.sekme === 'sayi' ? _(s.sonuc ? ', arama sonuçları' : ', görünen bölge') : '');
  if (s.sekme === 'sayi') return sayilar(ic, l);
  if (!l.length) { ic.replaceChildren(...(s.sekme === 'kayit' ? [listeDugme()[0]] : []), el('p', { className: 'bos', textContent: s.sekme === 'kayit' ? L_.kayit.size ? _('Burada kayıt yok.') : _('Henüz kayıt yok. Bir çalışmayı açıp Kaydet düğmesine basın; liste yalnızca bu tarayıcıda durur.') : s.sekme === 'sonuc' ? (s.sonuc && s.kimlikle && !s.tum.length ? _('Bu numara haritada yok. Harita bir örneklemdir; çalışma yine de yayımlanmış olabilir.') : s.sonuc ? _('“{q}” için sonuç yok. Daha genel bir sözcük deneyin veya süzgeçleri açın.', { q: s.sorgu }) : _('Üstteki kutuya bir konu yazın. Örnek: kentsel ısı adası. Yazar adı ekleyebilir ya da doğrudan DOI yazabilirsiniz.')) : _('Bu bölgede kayıt yok. Uzaklaşın veya süzgeçleri açın.') }), ...(s.sekme === 'kayit' ? [listeDugme()[1]] : [])); return; }
  if (sr === 'atif' && s.sekme !== 'gorunum') l = diz(l, i => 65535 - ATIF[i]); else if (sr === 'yeni') l = diz(l, i => 65535 - YIL[i]); else if (sr === 'eski') l = diz(l, i => YIL[i]);
  const [ust, alt] = s.sekme === 'kayit' ? listeDugme() : [];
  ic.replaceChildren(...(ust ? [ust] : []), ...l.slice(0, s.sinir).map(s.sekme === 'kayit' ? notlu : oge), ...(l.length > s.sinir ? [el('button', { type: 'button', className: 'daha', textContent: _('Daha fazla göster'), onclick: e => { const q = s.sinir; s.sinir += 60; listele(); if (!e.detail) ic.querySelectorAll('.oge')[q]?.focus(); } })] : []), ...(alt ? [alt] : []));
}
const say_ = (l, f, n = 65536) => { const c = new Uint32Array(n), r = []; for (const i of l) { const k = f(i); if (k >= 0 && !c[k]++) r.push(k); } return r.map(k => [k, c[k]]).sort((a, b) => b[1] - a[1]); }, kac = (l, f) => { let n = 0; for (const i of l) if (f(i)) n++; return n; };   // f: küçük tamsayı
const cubuk = (ad, n, en, r) => el('div', { className: 'cubuk', ...(r && { r }) }, el('span', { textContent: ad }), el('span', { textContent: tr.format(n) }), (() => { const i = el('i'); i.style.width = n / en * 100 + '%'; return el('div', {}, i); })());
function sayilar(ic, l) {
  if (!l.length) return ic.replaceChildren(el('p', { className: 'bos', textContent: _('Sayılacak kayıt yok.') }));
  if (!KUR) kurumYukle().then(() => { if (s.sekme === 'sayi') listele(); }, h => console.warn(h));
  const ys = Uint16Array.from(l, i => YIL[i]).sort(), k = KUR ? say_(l, i => KUR.y[i] < KUR.y[i + 1] ? KUR.l[KUR.y[i]] : -1).slice(0, 8).map(([a, n]) => [O.kurum[a], n]) : [], g = say_(l, i => GRUP[i]), h = say_(l, i => KONU[i]).slice(0, 8), y5 = say_(l, i => Math.floor(YIL[i] / 5) * 5).sort((a, b) => b[0] - a[0]).slice(0, 8), en = a => Math.max(...a.map(x => x[1]));
  const yuzde = o => new Intl.NumberFormat(dil, { style: 'percent' }).format(o), kutu = (b, t) => el('div', {}, el('b', { textContent: b }), el('span', { textContent: t }));
  ic.replaceChildren(el('div', { className: 'sayilar' }, kutu(ys[ys.length >> 1], _('ortanca yıl')), kutu(yuzde(kac(l, tez) / l.length), _('tez')), kutu(yuzde(kac(l, i => BAYRAK[i] & 2) / l.length), _('açık erişim'))),
    el('h3', { textContent: _('Alanlar') }), ...g.map(([a, n]) => cubuk(_(ALAN[a]), n, en(g), RENK[a])), el('h3', { textContent: _('Kurumlar') }), ...k.map(([a, n]) => cubuk(a, n, en(k))),
    el('h3', { textContent: _('Yıllar') }), ...y5.map(([a, n]) => cubuk(`${a}–${a + 4}`, n, en(y5))), el('h3', { textContent: _('Konular') }), ...h.map(([a, n]) => cubuk(konuAd(a), n, en(h), RENK[O.konu[a].g])));
}

// ---------- kart ----------
let secIs; function sec(i, gitsin) {
  const bu = secIs = {}, bek = i < N && getir([i]); if (bek) return bek.then(() => { if (secIs === bu) return sec(i, gitsin); }, h => { console.error(h); if (secIs === bu) bildir(_('Ayrıntılar yüklenemedi.')); });   // haritadan tıklanan kaydın parçası henüz inmemiş olabilir
  s.sec = i; s.ust = -1; $('#ipucu').hidden = true; kartYenile(); boya(); listeIsaret(); if (s.mod !== 'harita') return adresYaz(); if (mobil()) panelAc(false);
  if (gitsin && i < N) cevre(i); else if (gitsin) git(P[2 * i], P[2 * i + 1], z0 * .7 / O.konu[i - N].r); else if (mobil()) git(P[2 * i], P[2 * i + 1], kam.z, 400); adresYaz();
}
// kaydı ve komşularını birlikte göster (Obsidian'ın "yerel grafiği")
const cevre = i => sigdir([i, ...komsular(i).slice(0, 6)]);
function sigdir(a, uclu) {   // uclu: uçlar da görünmeli, denetimlerin altına girmesin
  const x = a.map(j => P[2 * j]), y = a.map(j => P[2 * j + 1]), [x1, x2, y1, y2] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)], b = orta();
  const gen = mobil() ? G - (uclu ? 130 : 60) : G - 398 - PW() - 140, yuk = mobil() ? uclu ? Math.max(50, (b[1] - 215) * 2) : Math.max(120, (b[1] - 150) * 2) : Math.max(90, Y - 230);
  git((x1 + x2) / 2, (y1 + y2) / 2, Math.min(z0 * 12 * YOG, Math.max(uclu ? 120 : 200, gen) / (x2 - x1 + 1e-6), yuk / (y2 - y1 + 1e-6)));
}
const listeIsaret = () => { if (s.sekme !== 'sayi') { const u = $('#icerik').scrollTop; listele(); $('#icerik').scrollTop = u; } };
function kapat(bo = true) {
  secIs = null;
  if (s.yol?.b >= 0) { if (bo && (s.sec >= 0 || s.yazar >= 0)) { s.sec = s.yazar = donus = -1; yolKart(); boya(); listeIsaret(); adresYaz(); $('#kart').focus({ preventScroll: true }); return; } s.yol = null; }   // yoldan açılan kayıt kapanınca yola dönülür
  s.sec = -1; if (s.yazar >= 0) { s.yazar = -1; } $('#kart').hidden = true; if (bo) { boya(); listeIsaret(); adresYaz(); if (donus >= 0) { ($(`#icerik [data-i="${donus}"]`) || cv).focus(); donus = -1; } } }
const ustBolum = (g, m) => el('div', { className: 'ust', r: RENK[g] }, el('span', { className: 'renk' }), el('span', { textContent: m }), el('button', { type: 'button', className: 'duz', textContent: _('Kapat'), onclick: () => { const d = donus; kapat(); if (d < 0) cv.focus({ preventScroll: true }); } }));
async function kartYenile() {
  const k = $('#kart'), i = s.sec; if (i < 0) return; k.hidden = false; k.scrollTop = 0;
  s.yazar = -1;
  if (i >= N) {
    const h = i - N, u = uyeler(h).filter(j => gecer[j]), ys = u.map(j => YIL[j]).sort((a, b) => a - b), kom = O.konubag.filter(b => b.includes(h)).map(b => b[0] === h ? b[1] : b[0]);
    k.replaceChildren(ustBolum(O.konu[h].g, _('Konu, {a}', { a: O.ana[O.konu[h].ana].ad })), el('h2', { textContent: konuAd(h) }),
      el('p', { className: 'soluk', textContent: ys.length ? _('{n} kayıt, {t} tez, ortanca yıl {y}', { n: tr.format(u.length), t: tr.format(u.filter(tez).length), y: ys[ys.length >> 1] }) : _('{n} kayıt', { n: 0 }) }),
      el('h3', { textContent: _('Öne çıkanlar') }), ...[...u].sort((a, b) => ATIF[b] - ATIF[a]).slice(0, 8).map(oge),
      el('h3', { textContent: _('Komşu konular') }), ...kom.map(j => el('button', { type: 'button', className: 'oge', r: RENK[O.konu[j].g], onclick: () => sec(N + j, true) }, el('i'), el('span', { textContent: konuAd(j) })))); return;
  }
  let benim = kendi(i); const kaydet = el('button', { type: 'button' }), yaz = () => { const v = L_.kayit.has(kimlikOf(i)); benim.hidden = !v; kaydet.textContent = _(v ? 'Kaydedildi' : 'Kaydet'); kaydet.setAttribute('aria-pressed', v); }; yaz();
  kaydet.onclick = () => { if (!kayitDegis(i)) return; if (L_.kayit.has(kimlikOf(i))) { benim.replaceWith(benim = kendi(i)); yaz(); } else kartYenile(); };
  const liste = (ad, not, l) => [el('h3', { textContent: ad }), not && el('p', { className: 'not', textContent: not }), ...l.map(oge)];
  const govde = a => { const od = document.activeElement;   // yazarken ayrıntı gelirse odak not alanında kalsın
    const kay = kaynakca(i), alan = atifAlan(i), yazar = (y, n) => { const k = a.q[n]; return el('button', { type: 'button', className: 'yazar', textContent: y, onclick: () => k >= 0 ? yazarAc(k) : (modAc('harita'), $('#sorgu').value = y, ara(y)) }); };
    k.replaceChildren(...[ustBolum(GRUP[i], altyazi(i)), el('h2', { textContent: adi(i) }), BAYRAK[i] & 4 ? el('p', { className: 'uyari', textContent: _('Geri çekilmiş yayın') }) : null,
      a ? a.y.length ? el('p', {}, ...a.y.flatMap((y, q) => [q ? ', ' : '', yazar(y, q)])) : null : el('p', { textContent: yazari(i) }),
      a?.d ? el('p', { className: 'soluk', textContent: a.d }) : null, el('p', { className: 'soluk', id: 'ozetp', textContent: a ? O.bilgi.ozetsiz ? _('Özeti burada yayımlamıyoruz. Özet ve tam metin için kaynağa gidin.') : a.o : _('Yükleniyor') }),
      a?.doi ? el('p', { className: 'not' }, 'DOI: ', el('a', { href: 'https://doi.org/' + encodeURI(a.doi), target: '_blank', rel: 'noopener noreferrer', textContent: a.doi })) : null,
      el('div', { className: 'is' }, a && /^https?:\/\//.test(a.u) ? el('a', { href: a.u, target: '_blank', rel: 'noopener noreferrer', textContent: _(/^https:\/\/openalex\.org\//.test(a.u) ? 'OpenAlex kaydını aç' : 'Kaynağa git') }) : null, kaydet,
        a ? el('button', { type: 'button', textContent: _('Künyeyi kopyala'), onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(kunye(i, a)); b.textContent = _('Kopyalandı'); } catch { b.textContent = _('Kopyalanamadı'); } } }) : null, a ? aktarSec(() => [i]) : null, s.mod !== 'harita' && gl0 ? dug(_('Haritada göster'), () => { modAc('harita'); if (s.gor !== 'ag') $('[data-gor=ag]').click(); sec(i, true); $('#kart').focus({ preventScroll: true }); }) : null, ...yolDugme(i)), benim,
      ...(kay.length || alan.length || a ? [
        ...liste(_('Kaynakçasında olanlar'), a && (a.n == null ? _('Bu kaydın kaynakça bilgisi henüz indirilmedi.') : a.n ? _('Yayının kaynakçasından alınan gerçek atıf. Haritadakiler: {h}, toplam kaynak: {n}.', { h: kay.length, n: a.n }) : _('OpenAlex bu yayın için kaynakça bilgisi vermiyor.')), kay),
        ...(alan.length ? liste(_('Buna atıf yapanlar'), null, alan) : [])] : []),
      ...liste(_('Benzer çalışmalar'), _('Metin benzerliğiyle hesaplandı, atıf ilişkisi değildir.'), benzer(i)),
      a?.a.length ? el('h3', { textContent: _('Anahtar sözcükler (OpenAlex)') }) : null, a?.a.length ? el('p', { className: 'soluk', textContent: a.a.join(', ') }) : null,
      el('h3', { textContent: _('Konusu') }), el('button', { type: 'button', className: 'oge', r: RENK[O.konu[KONU[i]].g], onclick: () => sec(N + KONU[i], true) }, el('i'), el('span', { textContent: konuAd(KONU[i]) }))].flat().filter(Boolean)); if (benim.contains(od)) od.focus({ preventScroll: true });
  };
  govde(null); try { const a = await ayrintiAl(i); if (s.sec !== i) return; govde(a); } catch (h) { const o = $('#ozetp'); if (s.sec === i && o) o.textContent = _('Ayrıntılar yüklenemedi.'); console.error(h); }
}

// ---------- iki kayıt arasında yol ----------
const YOLP = [], yolParca = parcaOnbellek(async q => { YOLP[q] = await al(`yol/${q}.bin`, 'arrayBuffer'); }), YOLV = { n: N, boy: O.dilimYol, hazir: q => YOLP[q], yukle: l => Promise.all(l.map(yolParca)) };   // kayıtların bağları; arama ilerledikçe iner
const yolDugme = i => { const y = s.yol, d = (m, f, c = '') => el('button', { type: 'button', className: c, textContent: _(m), onclick: f }); return [y && y.b < 0 && y.a !== i ? d('Buraya yol bul', () => yolAc(y.a, i), 'ana') : null, y?.b >= 0 ? d('Yola dön', () => kapat()) : null, !y || y.b >= 0 ? d('Buradan yol bul', () => yolSec(i)) : null].filter(Boolean); };
// başlangıç seçilir; bitiş kaydı açılana kadar arama kutusunun altında durur
function yolSec(i) {
  if (i >= 0) modAc('harita'); const c = $('#yolbar'); s.yol = i < 0 ? null : { a: i, b: -1 }; c.hidden = i < 0; if (i < 0) { if (s.sec >= 0) kartYenile(); return; }
  c.replaceChildren(el('p', {}, el('b', { textContent: _('Yolun başlangıcı') }), adi(i)), el('p', { textContent: _('Şimdi bitiş çalışmasını arayın veya haritadan açın, sonra “Buraya yol bul” düğmesine basın.') }), el('button', { type: 'button', textContent: _('Vazgeç'), onclick: () => { yolSec(-1); $('#sorgu').focus(); } }));
  kapat(); if (!mobil()) $('#sorgu').focus();
}
async function yolAc(a, b, tur = new Set(TURLER), no = 0, gitsin = true) {
  modAc('harita'); const bu = { a, b, tur, no, l: null, durum: 'Yol aranıyor' }, once = s.yol; s.yol = bu; s.sec = s.ust = s.yazar = donus = -1; $('#yolbar').hidden = true; if (s.gor !== 'ag') $('[data-gor=ag]').click(); if (mobil()) panelAc(false); yolKart(); boya(); listeIsaret();
  try {
    const gor = new Set(), kacin = new Set(); let l; for (let q = 0; q <= no; q++) { l = await yolBul(YOLV, a, b, tur, kacin, () => s.yol !== bu); if (s.yol !== bu) return; const k = l?.map(x => x.i).join(); if (!l || gor.has(k)) { if (q) { bildir(_('Başka yol bulunamadı.')); s.yol = once?.l ? once : null; if (s.yol) { yolKart(); boya(); adresYaz(); } else yolAc(a, b, tur); return; } break; } gor.add(k); l.slice(1, -1).forEach(x => kacin.add(x.i)); }
    await getir(l ? l.map(x => x.i) : [a, b]); if (l) await Promise.all(l.slice(1).map(async (x, q) => { x.yad = x.yazar != null ? (await yazarAl(x.yazar)).ad : ''; })); if (s.yol !== bu) return;
    l?.forEach((x, q) => { if (x.tur === 'benzer') ortakSoz(l[q].i, x.i).catch(() => []).then(z => { x.soz = z; if (x.yer) x.yer.textContent = sozYazi(x); }); });   // yol hemen gösterilir, açıklaması ardından dolar
    bu.l = l; bu.durum = l ? '' : 'Seçilen bağ türleriyle bu iki çalışma arasında yol yok.';
  } catch (h) { console.error(h); if (s.yol !== bu) return; bu.durum = 'Yol verisi yüklenemedi. Yeniden deneyin.'; }
  if (s.sec < 0) { yolKart(); $('#kart').focus({ preventScroll: true }); } boya(); if (bu.l && gitsin) sigdir(bu.l.map(x => x.i), true); adresYaz();
}
// iki kaydın başlık, anahtar sözcük ve özet parçasında ortak olan en seyrek sözcükler
async function ortakSoz(i, j) {
  await hazirla();
  const [a, b] = await Promise.all([i, j].map(async k => { const v = await ayrintiAl(k), m = new Map(); for (const w of [adi(k), ...v.a, v.o || ''].join(' ').match(/\p{L}{4,}/gu) || []) { const x = katla(w).slice(0, 6); if (!DUR.has(katla(w)) && !m.has(x)) m.set(x, w); } return m; }));
  const X = ARAMA.dizin, say = w => X.sik[X.no.get(kokle(w))] ?? N;   // kaç kaydın dizininde geçtiği
  return [...a.keys()].filter(w => b.has(w)).map(w => [w, say(w)]).filter(x => x[1] < N * .08).sort((x, y) => x[1] - y[1]).slice(0, 3).map(x => a.get(x[0]));
}
const sozYazi = x => !x.soz ? _('Ortak sözcüklere bakılıyor') : x.soz.length ? _('Ortak sözcükler: {s}', { s: x.soz.join(', ') }) : _('Başlık ve özetteki sözcükler benziyor.');
function yolKart() {
  const y = s.yol, k = $('#kart'), l = y.l, d = (m, f, o = {}) => el('button', { type: 'button', textContent: _(m), onclick: f, ...o }); k.hidden = false; k.scrollTop = 0;
  const neden = (x, q) => {
    const o = l[q].i, zay = x.guc < ZAYIF, p = (...c) => el('div', { className: 'bagi b-' + x.tur }, ...c.filter(Boolean).map((m, n) => el(n ? 'small' : 'b', { textContent: m })));
    if (x.tur === 'atif') return p(_('Gerçek atıf'), _(kaynakca(o).includes(x.i) ? 'Üstteki çalışma alttakini kaynak gösteriyor.' : 'Alttaki çalışma üsttekini kaynak gösteriyor.'));
    if (x.tur === 'yazar') return p(_('Ortak yazar: {a}', { a: x.yad }), zay && _('Konuları uzak; aynı adlı iki kişi karışmış olabilir.'));
    const e = p(_('Hesaplanan benzerlik'), sozYazi(x), zay && _('Zayıf bağ.')); x.yer = e.children[1]; return e;
  };
  const say = t => l.filter(x => x.tur === t).length, AD = { atif: 'Atıf', yazar: 'Ortak yazar', benzer: 'Benzerlik' };
  k.replaceChildren(...[ustBolum(GRUP[y.a], _('Bağlantı yolu')), el('h2', { textContent: l ? _('{n} adımda bağlanıyor', { n: l.length - 1 }) : _(y.durum) }),
    l ? el('p', { className: 'soluk', textContent: _('{a} gerçek atıf, {y} ortak yazar, {b} hesaplanan benzerlik', { a: say('atif'), y: say('yazar'), b: say('benzer') }) }) : null,
    el('div', { className: 'is', role: 'group', 'aria-label': _('Kullanılacak bağlar') }, ...TURLER.map(t => d(AD[t], () => { const u = new Set(y.tur); u.delete(t) || u.add(t); if (u.size) yolAc(y.a, y.b, u); else bildir(_('En az bir bağ türü seçili kalmalı.')); }, { className: 'bagtur b-' + t, 'aria-pressed': y.tur.has(t) }))),
    ...(l ? l.flatMap((x, q) => [q ? neden(x, q - 1) : null, oge(x.i)]) : [y.a, y.b].map(oge)),
    l ? el('div', { className: 'is' }, d('Başka bir yol', () => yolAc(y.a, y.b, y.tur, y.no + 1)), y.no ? d('Önceki yol', () => yolAc(y.a, y.b, y.tur, y.no - 1)) : null, d('Bağlantıyı kopyala', async e => { const b = e.currentTarget; adresYaz(); try { await navigator.clipboard.writeText(location.href); b.textContent = _('Kopyalandı'); } catch { b.textContent = _('Kopyalanamadı'); } }), d('Yoldakileri kaydet', () => { l.forEach(x => kaydetL(L_, kimlikOf(x.i))); if (!sakla()) return; if (s.sekme === 'kayit') listele(); bildir(_('Yoldaki kayıtlar listeye eklendi.')); })) : null,
    el('p', { className: 'not', textContent: _('Yol bir okuma önerisidir, iki çalışmanın birbirini etkilediğini göstermez. Kaynakçalar eksik olduğu için atıf bağları seyrektir. Süzgeçler yola uygulanmaz.') })].filter(Boolean));
}

// ---------- yazar iş birliği ----------
async function yazarAc(q) {
  let y; const once = s.sec; try { y = await yazarAl(q); } catch (h) { console.error(h); bildir(_('Yazar bilgisi yüklenemedi. Yeniden deneyin.')); return; } if (s.sec !== once) return;   // beklerken başka kayıt açıldıysa
  const { ad, orcid, eser, ort } = y, k = $('#kart');
  s.sec = s.ust = -1; if (s.yol?.b >= 0) s.yol = null; s.yazar = q; s.sorgu = ad; $('#sorgu').value = ad; s.tum = [...eser]; sonucSuz(); s.sinir = 60; s.sekme = 'sonuc'; sekmeIsaret();
  k.hidden = false; k.scrollTop = 0;
  k.replaceChildren(...[ustBolum(grupOf(eser[0]), _('Yazar')), el('h2', { textContent: ad }), el('p', { className: 'soluk', textContent: _('Haritada {n} çalışma, {o} ortak yazar', { n: tr.format(eser.length), o: tr.format(y.adet) }) }),
    /^[\dX-]{19}$/.test(orcid) ? el('p', { className: 'not' }, 'ORCID: ', el('a', { href: 'https://orcid.org/' + orcid, target: '_blank', rel: 'noopener noreferrer', textContent: orcid })) : null,
    ort.length ? agCiz(ort.slice(0, 14), y.bag) : null, el('h3', { textContent: _('Birlikte yazdıkları') }),
    ...(ort.length ? ort.map(([o, n, oad, ilk]) => el('button', { type: 'button', className: 'oge', r: RENK[grupOf(ilk)], onclick: () => yazarAc(o) }, el('i'), el('span', {}, el('b', { textContent: oad }), el('small', { textContent: _('{n} ortak çalışma', { n }) })))) : [el('p', { className: 'soluk', textContent: _('Ortak yazar bulunmadı.') })]),
    el('h3', { textContent: _('Çalışmaları') }), ...eser.slice(0, 30).map(oge), el('p', { className: 'not', textContent: _('Yazarlar OpenAlex kimliğiyle eşleştirilir; aynı adlı kişiler karışmış olabilir.') })].filter(Boolean));
  boya(); listele(); if (mobil()) panelAc(false); siga(eser);
}
function agCiz(ort, bag) { // ortada yazar, çevrede ortakları; ortakların kendi aralarındaki bağlar da çizilir
  const NS = 'http://www.w3.org/2000/svg', sv = (a, o, ...c) => { const e = document.createElementNS(NS, a); for (const k in o) e.setAttribute(k, o[k]); e.append(...c); return e; };
  const n = ort.length, yer = ort.map((_, i) => { const t = 2 * Math.PI * i / n - Math.PI / 2; return [170 + 92 * Math.cos(t), 112 + 74 * Math.sin(t)]; });
  const kisa = a => { const p = a.split(' '); const m = p.length > 1 ? p[0][0] + '. ' + p.at(-1) : a; return m.length > 14 ? m.slice(0, 13) + '…' : m; };
  return sv('svg', { viewBox: '0 0 340 224', class: 'ag', 'aria-hidden': 'true' }, ...bag.map(k => { const [a, b] = k.map(x => yer[x]); return sv('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'zayif' }); }),
    ...ort.map(([, m], i) => sv('line', { x1: 170, y1: 112, x2: yer[i][0], y2: yer[i][1], 'stroke-width': Math.min(5, .8 + m * .6) })), sv('circle', { cx: 170, cy: 112, r: 8, class: 'orta' }),
    ...ort.flatMap(([o, m, oad], i) => { const [x, y] = yer[i], c = sv('circle', { cx: x, cy: y, r: Math.min(8, 3.5 + m * .5) }); c.addEventListener('click', () => yazarAc(o)); return [c, sv('text', { x, y: y + (y >= 112 ? 17 : -10), 'text-anchor': 'middle' }, kisa(oad))]; }));
}

// ---------- üç giriş: araştır, haritada keşfet, kütüphanem ----------
function modAc(m, elle) {
  if (elle && m === s.mod) return; const once = s.mod; s.mod = kok.dataset.mod = m; document.querySelectorAll('[data-mod]').forEach(b => b !== kok && (b.dataset.mod === m ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  if (elle) kapat(false);
  if (m === 'harita' && !gl0 && s.gor !== 'liste') { $('[data-gor=liste]').click(); bildir(_('Tarayıcınız WebGL 2 desteklemiyor. Harita çizilemiyor; araştırma, liste ve kütüphane çalışır.'), 9000); }
  kok.dataset.gorunum = m === 'harita' ? s.gor : 'liste';
  if (m === 'kitap') { s.sekme = 'kayit'; s.sinir = 60; sekmeIsaret(); $('#sira').value = 'ilgi'; } $('#sira').options[0].textContent = _(m === 'kitap' ? 'Ekleme sırası' : 'İlgi');
  if (m === 'arastir') nasilAc(s.nasil); if (mobil()) panelAc(m !== 'harita' || s.gor === 'liste');
  if (once !== m) { if (m === 'harita' && s.sekme === 'kayit' && elle) { s.sekme = s.sonuc ? 'sonuc' : 'gorunum'; sekmeIsaret(); } if (m !== 'arastir') { listele(); $('#icerik').scrollTop = 0; } boya(); boyutla(); }
  if (elle) adresYaz();
}
const ORNEK = ['Türkiye’de iklim değişikliğinin tarıma etkisi', 'İzmir’de kentsel ısı adaları', 'Deprem sonrası göç hareketleri', 'Yapay zekânın eğitim üzerindeki etkileri'];
const taslak = { konu: '', benzer: '' };
function nasilAc(n) {
  const k = $('#konu'); if (n !== s.nasil) { taslak[s.nasil] = k.value; k.value = taslak[n]; s.nasil = n; s.konu = ''; $('#ardurum').textContent = ''; $('#izle').replaceChildren(); $('#bulgu').replaceChildren(); kok.classList.remove('bulundu'); }
  const b = n === 'benzer'; document.querySelectorAll('[data-nasil]').forEach(x => x.setAttribute('aria-pressed', x.dataset.nasil === n));
  $('#arbas').textContent = _(b ? 'Benzer araştırmaları bulun' : 'Araştırmaya başlayın'); $('#aracik').textContent = _(b ? 'Kendi başlığınızı, araştırma sorunuzu ya da özetinizi yazın; bu veri kümesindeki yakın çalışmaları gösterelim.' : 'Konunuzu kendi cümlenizle yazın. Türkçe ya da İngilizce olabilir.');
  k.rows = b ? 5 : 2; k.maxLength = b ? 6000 : 300; const ad = _(b ? 'Başlık, araştırma sorusu ya da özet' : 'Araştırma konunuz'); k.placeholder = ad; k.setAttribute('aria-label', ad); $('#konuform button').textContent = _(b ? 'Benzerlerini bul' : 'Kaynakları bul'); $('#gizlilik').hidden = !b; $('#ornek').hidden = b; izlenenYaz();
}
// kaydın neden listede olduğu: aranan sözcük nerede geçiyor
function nedenYaz(i, S, y) {
  const n = neden(i, S, ARAMA.dizin, adi(i)), l = a => { const w = a.slice(0, 8).map(y); return w.filter(x => !w.some(z => z.endsWith('-' + x) || z.endsWith(' ' + x))).slice(0, 6).join(', '); };   // "D vitamini" yazıldıysa ayrıca "vitamini" yazılmaz
  return [n.baslik.length ? _('Başlığında: {s}', { s: l(n.baslik) }) : '', n.ic.length ? _('Anahtar sözcüklerinde ya da özetinde: {s}', { s: l(n.ic) }) : '',
    n.ek.length && (n.baslik.length + n.ic.length < 2) ? _('İlk sonuçlarla ortak kavram: {s}', { s: n.ek.slice(0, 4).join(', ') }) : ''].filter(Boolean).join('. ') || _('Yazar adı eşleşti');
}
const satir = (i, ...neden_) => { const o = oge(i); o.lastChild.append(...neden_.filter(Boolean).map(m => el('small', { className: 'neden', textContent: m }))); const v = L_.kayit.has(kimlikOf(i)); return el('div', { className: 'satir' }, o, el('button', { type: 'button', 'data-kaydet': i, 'aria-pressed': v, textContent: _(v ? 'Kaydedildi' : 'Kaydet'), title: adi(i), onclick: () => { kayitDegis(i); if (s.sec === i) kartYenile(); } })); };
// ---------- izlenen konular ----------
// Konu ve en son bakılan verinin tarihi yalnızca bu tarayıcıda durur. Karşılaştırma da burada yapılır: hesap, e-posta ve sunucu yoktur
const SURUM = O.bilgi.eklendi || O.bilgi.alindi, gunNo = t => Math.round((Date.parse(t) - Date.parse('2020-01-01')) / 864e5), gunAd = t => new Intl.DateTimeFormat(dil, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(t)), YENI = 20;
let GUN; const gunler = () => GUN ||= al('eklendi.bin', 'arrayBuffer').then(b => { if (b.byteLength !== 2 * N) throw Error('eklendi.bin uyuşmuyor'); return new Uint16Array(b); }).catch(h => { GUN = null; throw h; });   // kayıt başına: veri kümesine ilk eklendiği gün
const eskimis = m => L_.konu.has(m) && L_.konu.get(m) < SURUM;
async function yeniBul(m, S) { const g = await gunler(); if (!S) { await hazirla(); await bekle(0); S = await puanAra(m, ARAMA); } return yeniler(S.puan, g, gunNo(L_.konu.get(m))); }
const izleDug = m => { const b = dug('', () => { if (L_.konu.has(m)) { if (eskimis(m) && !confirm(_('Bu konu izlemeden çıkarılsın mı? Henüz bakmadığınız yeni çalışmalar işareti de silinir.'))) return; L_.konu.delete(m); } else { L_.konu.set(m, SURUM); } if (sakla() && L_.konu.has(m)) bildir(_('Konu izleniyor. Veri kümesi güncellendiğinde yeni eklenen çalışmalar burada gösterilir; tercih yalnızca bu tarayıcıda durur.'), 7000); yaz(); izlenenYaz(); }), yaz = () => { const v = L_.konu.has(m); b.textContent = _(v ? 'İzleniyor' : 'Bu konuyu izle'); b.setAttribute('aria-pressed', v); }; yaz(); return b; };
const goruldu = m => { L_.konu.set(m, SURUM); sakla(); izlenenYaz(); };
let izIs; async function izlenenYaz() {
  const bu = izIs = {}, k = $('#izlenen'), du = new Map(); k.hidden = !L_.konu.size || s.nasil !== 'konu'; if (k.hidden) return k.replaceChildren();
  const git_ = m => { $('#konu').value = m; arastir(); };
  k.replaceChildren(el('h3', { textContent: _('İzlediğiniz konular') }), el('ul', {}, ...[...L_.konu].map(([m, t]) => { const p = el('small', { textContent: eskimis(m) ? _('Yeni eklenenlere bakılıyor') : _('Yeni eklenen çalışma yok. Veri tarihi: {t}', { t: gunAd(SURUM) }) }); du.set(m, p);
    return el('li', {}, el('span', {}, dug(m, () => git_(m), { className: 'ad' }), p), dug(_('İzlemeyi bırak'), () => { if (eskimis(m) && !confirm(_('Bu konu izlemeden çıkarılsın mı? Henüz bakmadığınız yeni çalışmalar işareti de silinir.'))) return; L_.konu.delete(m); sakla(); izlenenYaz(); $('#konu').focus(); }, { className: 'duz', 'aria-label': `${_('İzlemeyi bırak')}: ${m}` })); })));
  for (const [m, p] of du) if (eskimis(m)) try { const n = (await yeniBul(m)).length; if (izIs !== bu) return; p.textContent = n ? _('{n} yeni çalışma eklendi', { n: tr.format(n) }) : _('Veri güncellendi ({t}); bu konuda yeni çalışma eklenmedi.', { t: gunAd(SURUM) }); p.className = n ? 'yeni' : ''; await bekle(0); } catch (h) { console.error(h); if (izIs === bu) p.textContent = _('Yeni eklenenlere bakılamadı. Sayfayı yenileyin.'); }
}
async function arastir() {
  const m = $('#konu').value.trim(), b = s.nasil === 'benzer', d = $('#ardurum'), kutu = $('#bulgu'); if (!m) { $('#konu').focus(); return; }
  if (kimlikAra(m)) { modAc('harita', true); $('#sorgu').value = m; return ara(m); }
  s.konu = m; const bu = s.arIs = {}; d.textContent = _('Aranıyor'); kapat(false);
  let S, H; const alinan = i => IC[i];
  try { await hazirla(); await bekle(20); if (s.arIs !== bu) return; S = await puanAra(m, ARAMA); H = grupla(S.puan, { YIL, KONU, tez, alinan, sonYil: YMAX }); await getir(b ? H.havuz.slice(0, 15) : [...H.ilgili, ...H.yakin, ...H.atif, ...H.tezler]); } catch (h) { console.error(h); if (s.arIs === bu) d.textContent = _('Arama verisi yüklenemedi. Yeniden deneyin.'); return; }
  if (s.arIs !== bu) return;
  const km = konuAdi(m), y = yazildigi(m), adet = sirala(S.puan).length, not = b ? '' : aramaNotu(S, m);
  kok.classList.add('bulundu'); adresYaz();
  $('#izle').replaceChildren(...(b ? [] : [izleDug(km)])); let yeni = null; if (!b && eskimis(km)) { try { yeni = await yeniBul(km, S); await getir(yeni.slice(0, YENI)); } catch (h) { console.error(h); } if (s.arIs !== bu) return; }
  if (!adet) { d.textContent = _('Eşleşen kayıt yok. Bu, konuda çalışma olmadığı anlamına gelmez; harita bir örneklemdir. Daha genel sözcükler deneyin.'); kutu.replaceChildren(); return; }
  d.textContent = b ? _('Metninizde öne çıkan sözcükler: {s}', { s: S.soz.map(x => y(x.w)).join(', ') }) : [_('{n} kayıt eşleşti; öne çıkanlar aşağıda.', { n: tr.format(adet) }), not].filter(Boolean).join(' ');
  const bol = (id, ad, acik, l) => l.length ? el('section', { className: 'obek', id: 'o-' + id, 'aria-labelledby': 'b-' + id }, el('h3', { id: 'b-' + id, textContent: ad }), el('p', { className: 'not', textContent: acik }), ...l) : null;
  const nd = i => nedenYaz(i, S, y), hepsi = () => { modAc('harita', true); $('#sorgu').value = m; ara(m); };
  const yeniOb = yeni && bol('yeni', _('Son bakışınızdan beri eklenenler ({n})', { n: tr.format(yeni.length) }), _('{t} tarihinden sonra veri kümesine giren ve bu konuyla eşleşen çalışmalar. Yayın yılı eski olabilir.', { t: gunAd(L_.konu.get(km)) }) + (yeni.length > YENI ? ' ' + _('İlk {n} tanesi gösteriliyor.', { n: YENI }) : ''), [...yeni.slice(0, YENI).map(i => satir(i, nd(i))), el('div', { className: 'is' }, dug(_('Gördüm, işareti kaldır'), () => { goruldu(km); yeniOb.remove(); $('#bulgu .gecis')?.firstChild.remove(); $('#izle button')?.focus(); }))]);
  if (yeni && !yeni.length) goruldu(km);
  const ana = b ? [bol('ilgili', _('Metninize en yakın çalışmalar'), _('Ortak sözcük ve kavramlara göre sıralanır. Bu bir intihal denetimi değildir; özgünlüğü ya da araştırma boşluğunu kanıtlamaz.'), H.havuz.slice(0, 15).map(i => satir(i, nd(i))))] : [
    yeni?.length ? yeniOb : null, bol('ilgili', _('Konuyla en ilgili çalışmalar'), _('Sorgudaki sözcüklerin başlıkta, anahtar sözcüklerde ve özette geçişine göre sıralanır.'), H.ilgili.map(i => satir(i, nd(i)))),
    bol('yakin', _('Yakın tarihli çalışmalar'), _('Son {n} yıldan, konuya en yakın olanlar.', { n: YAKIN }), H.yakin.map(i => satir(i, nd(i)))),
    bol('atif', _('Veri kümesi içinde sık atıf alan çalışmalar'), _('Gerçek kaynakça bağlarıdır. Atıf sayısı nitelik puanı değildir; eski çalışmalar daha çok atıf toplar.'), H.atif.map(i => satir(i, _('Buradaki {n} çalışma kaynakçasında gösteriyor', { n: alinan(i) }), nd(i)))),
    bol('tez', _('Benzer tezler'), _('Yukarıdakilerin dışında, konuya en yakın tezler.'), H.tezler.map(i => satir(i, nd(i))))];
  const yazarYeri = el('div'), yan = [bol('konu', _('İlgili alt konular'), _('En ilgili {n} kaydın toplandığı konular. Konu kümeleri otomatik üretilir.', { n: H.havuz.length }), H.konular.map(([h, n]) => el('button', { type: 'button', className: 'oge', r: RENK[O.konu[h].g], onclick: e => { sec(N + h, false); if (!e.detail) $('#kart').focus({ preventScroll: true }); } }, el('i'), el('span', {}, el('b', { textContent: konuAd(h) }), el('small', { textContent: _('En ilgili {t} kaydın {n} tanesi bu konuda', { n, t: H.havuz.length }) }))))), b ? null : yazarYeri];
  const gec = ana.concat(yan).filter(x => x?.id), git_ = gec.length > 1 ? el('nav', { className: 'is gecis', 'aria-label': _('Sonuç bölümleri') }, ...gec.map(x => dug(x.querySelector('h3').textContent, () => x.scrollIntoView({ behavior: AZ ? 'auto' : 'smooth', block: 'start' }), { className: 'klasor' }))) : null;
  kutu.replaceChildren(...[git_, el('div', { className: 'ana' }, ...ana.filter(Boolean), b ? null : el('div', { className: 'is' }, dug(_('Bütün sonuçları listele ve haritada gör'), hepsi, { className: 'ana-dug' }))), el('div', { className: 'yan' }, ...yan.filter(Boolean))].filter(Boolean));
  if (!b) try {   // yazar numaraları başlık parçalarında, adları yazar parçalarındadır
    await getir(H.havuz); const yl = await Promise.all(yazarSay(H.havuz, i => kyt(i)[4]).map(async ([q, n]) => [q, n, await yazarAl(q)])); if (s.arIs !== bu) return;
    const l = bol('yazar', _('İlgili araştırmacılar'), _('Yazarlar OpenAlex kimliğiyle eşleştirilir; aynı adlı kişiler karışmış olabilir.'), yl.map(([q, n, y]) => el('button', { type: 'button', className: 'oge', r: RENK[grupOf(y.eser[0])], onclick: () => yazarAc(q) }, el('i'), el('span', {}, el('b', { textContent: y.ad }), el('small', { textContent: _('En ilgili {t} kaydın {n} tanesinde yazar', { n, t: H.havuz.length }) })))));
    if (l) { yazarYeri.replaceWith(l); git_?.append(dug(_('İlgili araştırmacılar'), () => l.scrollIntoView({ behavior: AZ ? 'auto' : 'smooth', block: 'start' }), { className: 'klasor' })); } } catch (h) { console.error(h); }
}
document.querySelectorAll('nav [data-mod]').forEach(b => b.onclick = () => modAc(b.dataset.mod, true)); document.querySelectorAll('[data-nasil]').forEach(b => b.onclick = () => { nasilAc(b.dataset.nasil); $('#konu').focus(); adresYaz(); });
$('#konuform').onsubmit = e => { e.preventDefault(); arastir(); }; $('#konu').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && s.nasil === 'konu') { e.preventDefault(); arastir(); } };
$('#konu').onfocus = $('#sorgu').onfocus = () => { hazirla().catch(() => { }); };   // yazmaya başlanınca dizin arkada iner
$('#ornek').append(...ORNEK.map(m => dug(_(m), () => { $('#konu').value = _(m); arastir(); }, { className: 'klasor' })));

// ---------- künye ve dışa aktarma ----------
const kunye = (i, a) => [a.y.join(', '), `(${YIL[i]}).`, adi(i) + (/[.?!…]$/.test(adi(i)) ? '' : '.'), a.d ? a.d + '.' : tez(i) ? `[${_('Tez')}${kurumu(i).length ? ', ' + O.kurum[kurumu(i)[0]] : ''}].` : '', a.u].filter(Boolean).join(' ');
const soyadli = y => { const p = y.trim().split(/\s+/); return p.length > 1 ? p.pop() + ', ' + p.join(' ') : y; };
const BICIM = {
  bib(l) { const OZ = { '\\': '\\textbackslash{}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}' }, k = m => String(m).replace(/[\\~^&%$#_{}]/g, x => OZ[x] || '\\' + x), gor = new Map(); return l.map(([i, a]) => {
    let ad = (katla((a.y[0] || 'anonim').split(' ').at(-1)) + YIL[i] + (katla(adi(i)).match(/[a-z]{4,}/) || [''])[0]).replace(/[^a-z0-9]/g, ''); const n = gor.get(ad) || 0; gor.set(ad, n + 1); if (n) ad += '-' + (n + 1);
    const [c, s_, p1, p2] = a.c, kur = O.kurum[kurumu(i)[0]], f = { title: `{${k(adi(i))}}`, author: a.y.map(y => k(soyadli(y))).join(' and '), year: YIL[i], ...(tez(i) ? { type: 'Tez', institution: kur && k(kur) } : { journal: a.d && k(a.d), volume: c, number: s_, pages: p1 && p1 + (p2 && p2 !== p1 ? '--' + p2 : '') }), doi: a.doi, url: a.u, note: 'OpenAlex ' + a.i, annote: L_.not.has(a.i) && k(L_.not.get(a.i)) };
    return `@${tez(i) ? 'thesis' : 'article'}{${ad},\n` + Object.entries(f).filter(x => x[1]).map(([a, b]) => `  ${a} = {${b}}`).join(',\n') + '\n}'; }).join('\n\n') + '\n'; },
  ris(l) { return l.map(([i, a]) => { const [c, s_, p1, p2] = a.c, kur = O.kurum[kurumu(i)[0]]; return [['TY', tez(i) ? 'THES' : 'JOUR'], ['TI', adi(i)], ...a.y.map(y => ['AU', soyadli(y)]), ['PY', YIL[i]], ...(tez(i) ? [['PB', kur]] : [['JO', a.d], ['VL', c], ['IS', s_], ['SP', p1], ['EP', p2], ['AD', kur]]), ['DO', a.doi], ['UR', a.u], ['N1', 'OpenAlex ' + a.i], ['N1', L_.not.get(a.i)], ...a.a.map(x => ['KW', x])].filter(x => x[1]).map(([a, b]) => `${a}  - ${String(b).replace(/\s+/g, ' ')}`).join('\r\n') + '\r\nER  - \r\n'; }).join('\r\n'); },
  md(l) { const w = j => `- [[${dosyaAd(adi(j))}]] (${YIL[j]})`, j_ = JSON.stringify; const biri = ([i, a]) => [`# ${adi(i)}`, '', kunye(i, a), '', a.d ? '' : null, `Konu: ${konuAd(KONU[i])}`, '', ...(L_.not.has(a.i) ? ['## Notum', '', L_.not.get(a.i), ''] : []), ...(kaynakca(i).length ? ['## Kaynakçasında olanlar (gerçek atıf)', '', ...kaynakca(i).map(w), ''] : []), ...(atifAlan(i).length ? ['## Buna atıf yapanlar (gerçek atıf)', '', ...atifAlan(i).map(w), ''] : []), '## Benzer çalışmalar (metin benzerliği, atıf değil)', '', ...komsu8(i).map(w), ''].filter(x => x != null).join('\n');
    if (l.length > 1) return l.map(biri).join('\n---\n\n'); const [i, a] = l[0];
    return ['---', 'title: ' + j_(adi(i)), 'authors: ' + j_(a.y), 'year: ' + YIL[i], 'type: ' + (tez(i) ? 'tez' : 'makale'), a.doi && 'doi: ' + j_(a.doi), 'url: ' + j_(a.u), 'openalex: ' + a.i, L_.durum.has(a.i) || L_.kaynak.has(a.i) ? 'durum: ' + j_([L_.durum.get(a.i), L_.kaynak.has(a.i) && 'kaynakçada kullanılacak'].filter(Boolean)) : undefined, klasorleri(L_, a.i).length ? 'klasor: ' + j_(klasorleri(L_, a.i)) : undefined, 'tags: ' + j_(O.konu[KONU[i]].ad.map(x => x.replace(/\s+/g, '-'))), '---', '', biri(l[0])].filter(x => x !== undefined && x !== '' || x === '').join('\n'); },
};
const dosyaAd = m => m.replace(/[\\/:*?"<>|#^[\]]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110).trim();
const indir = (m, ad, type = 'text/plain;charset=utf-8') => { const u = URL.createObjectURL(new Blob([m], { type })); el('a', { href: u, download: ad }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
async function aktar(tur, ids) {
  if (!ids.length) return bildir(_('Dışa aktarılacak kayıt yok.')); const n = Math.min(500, ids.length);
  try {
    const l = await Promise.all(ids.slice(0, n).map(async i => [i, await ayrintiAl(i)])); if (tur === 'md') await getir(l.flatMap(([i]) => [...komsu8(i), ...kaynakca(i), ...atifAlan(i)])); const m = BICIM[tur](l);
    indir(m, (n === 1 ? dosyaAd(adi(ids[0])) : 'bilgi-atlasi') + '.' + tur); bildir(_(n < ids.length ? 'İlk {n} kayıt indirildi.' : '{n} kayıt indirildi.', { n }));
  } catch (h) { console.error(h); bildir(_('Dışa aktarılamadı. Yeniden deneyin.')); }
}
const aktarKur = (e, ids) => { e.setAttribute('aria-label', _('Dışa aktar')); e.replaceChildren(...[['', _('Dışa aktar')], ['bib', 'BibTeX'], ['ris', 'RIS (Zotero)'], ['md', 'Markdown (Obsidian)']].map(([v, t]) => el('option', { value: v, textContent: t }))); e.onchange = () => { const t = e.value; e.value = ''; if (t) aktar(t, ids()); }; return e; };
const aktarSec = ids => aktarKur(el('select', {}), ids);

function ustu(i, x, y) {
  if (i === s.ust) { if (i >= 0 && x != null) konumla(x, y); return; } s.ust = i; cv.classList.toggle('ustu', i >= 0); if (s.sec < 0) boya(); else ciz();
  if (i >= 0 && i < N && !kyt(i)) setTimeout(() => { if (s.ust === i) getir([i])?.then(() => { if (s.ust !== i) return; if (s.sec < 0) boya(); ipucu(i); }, h => console.warn(h)); }, 90);   // imleç üstünden geçip gidiyorsa hiçbir şey inmez
  const k = $('#ipucu'); k.hidden = i < 0 || x == null; if (!k.hidden) { ipucu(i); konumla(x, y); }
}
const ipucu = i => $('#ipucu').replaceChildren(i < N ? adi(i) : konuAd(i - N), el('small', { textContent: i < N ? altyazi(i) : _('{n} kayıt', { n: tr.format(O.konu[i - N].say) }) }));
const konumla = (x, y) => { const k = $('#ipucu'); k.style.left = Math.min(x + 14, G - k.offsetWidth - 8) + 'px'; k.style.top = Math.min(y + 16, Y - k.offsetHeight - 8) + 'px'; };
let bt; const bildir = (m, sure = 4000) => { const d = $('#durum'); d.textContent = m; d.hidden = false; clearTimeout(bt); if (sure) bt = setTimeout(() => d.hidden = true, sure); };

// ---------- girdi ----------
const par = new Map(); let bas = null, tasindi = false, ayrik = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); par.set(e.pointerId, [e.clientX, e.clientY]); uc_ = null; if (par.size === 1) { bas = [e.clientX, e.clientY]; tasindi = false; } else { tasindi = true; const [a, b] = [...par.values()]; ayrik = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
cv.addEventListener('pointermove', e => {
  const o = par.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse') ustu(altinda(e.clientX, e.clientY), e.clientX, e.clientY); return; }
  if (!tasindi && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) < (e.pointerType === 'mouse' ? 4 : 9)) return;
  if (!tasindi) { tasindi = true; cv.classList.add('tut'); ustu(-1); }
  hareket = true; const n = par.size; kam.x -= (e.clientX - o[0]) / kam.z / n; kam.y -= (e.clientY - o[1]) / kam.z / n; par.set(e.pointerId, [e.clientX, e.clientY]);
  if (n === 2) { const [a, b] = [...par.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ayrik) yakin(d / ayrik, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ayrik = d; } ciz();
});
const birak = e => { if (!par.delete(e.pointerId)) return; cv.classList.remove('tut'); if (!tasindi && e.type === 'pointerup') { const i = altinda(e.clientX, e.clientY, e.pointerType === 'mouse' ? 5 : 14); i >= 0 ? sec(i, i >= N || (!mobil() && e.clientX > G - 400)) : s.sec >= 0 ? kapat() : 0; } else durdu(); };
cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak); cv.addEventListener('pointerleave', () => { if (!par.size) ustu(-1); });
cv.addEventListener('wheel', e => { e.preventDefault(); yakin(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX, e.clientY); }, { passive: false });
cv.addEventListener('dblclick', e => { const [a, b] = dunya(e.clientX, e.clientY); git(a, b, kam.z * 2.5, 400); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && e.target.closest?.('.kendi, .adkutu')) { $('#kart').hidden ? $('#icerik').focus() : $('#kart').focus({ preventScroll: true }); return; }   // yazarken Esc kartı kapatmaz
  if (e.key === 'Escape') { if (s.sec >= 0) kapat(); else if (s.yazar >= 0 || s.yol?.b >= 0) kapat(); else if (s.yol) yolSec(-1); else if (s.sonuc) { $('#sorgu').value = ''; ara(''); } return; }
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); $(s.mod === 'arastir' ? '#konu' : '#sorgu').focus(); } else if (e.key === '+') yakin(1.4); else if (e.key === '-') yakin(1 / 1.4);
  else if (e.target === cv && e.key.startsWith('Arrow')) { const a = 80 / kam.z; kam.x += e.key === 'ArrowRight' ? a : e.key === 'ArrowLeft' ? -a : 0; kam.y += e.key === 'ArrowDown' ? a : e.key === 'ArrowUp' ? -a : 0; ciz(); durdu(); }
});
$('#arti').onclick = () => git(kam.x, kam.y, kam.z * 1.8, 300); $('#eksi').onclick = () => git(kam.x, kam.y, kam.z / 1.8, 300); $('#tumu').onclick = () => { if (mobil()) panelAc(false); git(0, 0, z0); };
$('#ara').onsubmit = e => { e.preventDefault(); $('#sorgu').blur(); ara($('#sorgu').value); }; $('#sorgu').addEventListener('search', e => { if (!e.target.value && s.sonuc) ara(''); });
$('#sira').onchange = listele; document.querySelectorAll('[role=tab]').forEach((t, q, h) => { t.onclick = () => sekme(t.id.slice(2)); t.onkeydown = e => { const y = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (y) { const n = h[(q + y + h.length) % h.length]; n.focus(); n.click(); } }; });
$('#tema').onclick = () => { koyu = !koyu; try { localStorage.setItem('harita-tema', koyu ? 'koyu' : 'acik'); } catch { } temaKur(); };
function panelAc(a) { $('#panel').classList.toggle('kapali', !a); $('#tutamac').setAttribute('aria-expanded', a); }
$('#tutamac').onclick = () => panelAc($('#panel').classList.contains('kapali'));
$('#alanlar').append(...ALAN.map((a, g) => el('button', { type: 'button', 'aria-pressed': true, onclick: e => { const v = !s.acik.delete(g) && !!s.acik.add(g); e.currentTarget.setAttribute('aria-pressed', v); suz(); } }, el('span', { className: 'renk' }), _(a))));
document.querySelectorAll('[data-tur]').forEach(b => b.onclick = () => { s.tur = b.dataset.tur; document.querySelectorAll('[data-tur]').forEach(x => x.setAttribute('aria-pressed', x === b)); suz(); });

const basliklar = () => { const [b, p] = s.gor === 'kume' ? ['Konular Haritası', 'Her düğüm, benzer çalışmaların oluşturduğu bir konudur'] : s.bag === 'atif' ? ['Çalışmaların Atıf Ağı', 'Kaynakçalardan alınan gerçek atıflar'] : ['Çalışmaların Benzerlik Ağı', 'Türkçe tez ve makalelerin konu temelli bağlantı haritası']; $('#baslik h2').textContent = _(b); $('#baslik p').textContent = _(p); }; basliklar();
document.querySelectorAll('[data-gor]').forEach(b => b.onclick = () => { s.gor = kok.dataset.gorunum = b.dataset.gor; basliklar(); document.querySelectorAll('[data-gor]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (mobil()) panelAc(s.gor === 'liste'); listele(); if (s.gor !== 'liste') { boyutla(); if (s.gor === 'kume') git(0, 0, z0); } });
$('#temizle').onclick = () => { s.tur = 'hepsi'; s.kurum = -1; s.acik = new Set(ALAN.keys()); durdur(); y1.value = YMIN; y2.value = YMAX; $('#kurum').value = -1; document.querySelectorAll('[data-tur]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tur === 'hepsi')); document.querySelectorAll('#alanlar button').forEach(x => x.setAttribute('aria-pressed', true)); yilDegis(); };
document.querySelectorAll('[data-bag]').forEach(b => b.onclick = () => { s.bag = b.dataset.bag; if (s.bag === 'atif') atifYukle().then(boya, h => { console.error(h); bildir(_('Atıf bağları yüklenemedi. Yeniden deneyin.')); }); basliklar(); document.querySelectorAll('[data-bag]').forEach(x => x.setAttribute('aria-pressed', x === b)); boya(); if (s.sec >= 0 && s.sec < N) cevre(s.sec); });
$('#kurum').append(...O.kurum.map((k, i) => [k, i]).sort((a, b) => a[0].localeCompare(b[0], 'tr')).map(([k, i]) => el('option', { value: i, textContent: k }))); $('#kurum').onchange = async e => { const k = +e.target.value; try { await kurumYukle(); } catch (h) { console.error(h); $('#kurum').value = s.kurum; return bildir(_('Kurum bilgisi yüklenemedi. Yeniden deneyin.')); } if (+$('#kurum').value === k) { s.kurum = k; suz(); } };
aktarKur($('#aktar'), kapsam); $('#dil').textContent = dil === 'en' ? 'Türkçe' : 'English'; $('#dil').onclick = () => { try { localStorage.setItem('harita-dil', dil === 'en' ? 'tr' : 'en'); } catch { } location.reload(); };
$('#yontem').onclick = () => { const b = O.bilgi, f = n => tr.format(n || 0), k = $('#kart'); s.sec = -1; s.yazar = -1; if (s.yol?.b >= 0) s.yol = null; boya(); k.hidden = false; k.scrollTop = 0;
  k.replaceChildren(ustBolum(0, _('Yöntem ve kaynaklar')), ...['Kayıtlar OpenAlex veri tabanından alındı (CC0 lisansı). Türkçe olarak işaretlenmiş, özeti bulunan tez ve makalelerden yıllara göre örneklendi; Türkiye’deki bütün yayınları kapsamaz.', 'İndirilen {i} kayıttan {y} yinelenen, {e} eksik ve {en} tümüyle İngilizce kayıt ayıklandı.', 'Benzerlik: başlık ve özetteki sözcüklerden hesaplanır (TF-IDF ve LSA). İki çalışmanın benzer görünmesi birinin ötekine atıf yaptığı anlamına gelmez.', 'Arama: başlık, anahtar sözcükler ve özetteki en ayırt edici sözcükler taranır (BM25); ilk sonuçların ortak kavramları az bir ağırlıkla eklenir. Atıf sayısı sıralamayı etkilemez.', 'Atıf: yayının OpenAlex’teki kaynakça listesidir. Yalnızca iki ucu da haritada olan atıflar çizilir. {k} kayıtta kaynakça alanı indirildi.', 'Konular: benzer kayıtlar otomatik kümelenir (k-ortalama), konu adları başlıklarda en ayırt edici sözcüklerdir. Büyük bölgelerin adlarını biz verdik.', 'Harita: sekiz alan ayrı adalara yerleştirildi. Adaların büyüklüğü kayıt sayısını gösterir; aralarındaki uzaklık okunaklılık içindir. Uzaktan her konunun en çok atıf alan kayıtları görünür, yakınlaştıkça hepsi gelir.', O.bilgi.ozetsiz ? 'Özetler yalnızca hesapta kullanıldı, bu sürümde yayımlanmaz. Her kayıt kaynağına bağlanır.' : 'Yalnızca kısa bir özet parçası gösterilir; tam metin kaynağındadır.', 'Hazırlayan: Yunus Yıldırım, yunusyildirim.net. Kod AGPL-3.0, belgeler CC BY 4.0.'].map(m => el('p', { textContent: _(m, { i: f(b.indirilen), y: f(b.yinelenen), e: f(b.eksik), en: f(b.ingilizce), k: f(b.kaynakcali) }) }))); if (mobil()) panelAc(false); };

// ---------- yıllar ----------
const y1 = $('#yil1'), y2 = $('#yil2'), HIST = new Float32Array(YMAX - YMIN + 1); for (let i = 0; i < N; i++) HIST[Math.max(0, YIL[i] - YMIN)]++; HIST[0] = HIST[1];
for (const y of [y1, y2]) { y.min = YMIN; y.max = YMAX; } y1.value = YMIN; y2.value = YMAX;
function yilCiz() {
  $('#yilyazi').textContent = `${s.y1 === YMIN ? YMIN + ' öncesi' : s.y1}–${s.y2}`.replace(' öncesi–', '–'); const c = $('#yilcizim'), w = c.clientWidth, h = c.clientHeight; if (!w) return; c.width = w * pr; c.height = h * pr;
  const x = c.getContext('2d'), st = getComputedStyle(kok), en = Math.max(...HIST), b = c.width / HIST.length; HIST.forEach((n, i) => { x.fillStyle = st.getPropertyValue(i + YMIN >= s.y1 && i + YMIN <= s.y2 ? '--soluk' : '--cizgi'); const u = n / en * c.height; x.fillRect(i * b, c.height - u, Math.max(1, b - 1), u); });
}
const yilDegis = () => { s.y1 = Math.min(+y1.value, +y2.value); s.y2 = Math.max(+y1.value, +y2.value); yilCiz(); suz(); };
y1.oninput = y2.oninput = () => { durdur(); yilDegis(); };
let oyna = 0; const durdur = () => { clearInterval(oyna); oyna = 0; $('#oynat').textContent = '▶'; $('#oynat').setAttribute('aria-label', _('Yılları oynat')); };
$('#oynat').onclick = () => { if (oyna) return durdur(); y1.value = YMIN; if (+y2.value >= YMAX) y2.value = YMIN; $('#oynat').textContent = '❚❚'; $('#oynat').setAttribute('aria-label', _('Durdur')); yilDegis(); oyna = setInterval(() => { y2.value = +y2.value + 1; yilDegis(); if (+y2.value >= YMAX) durdur(); }, 220); };

// ---------- adres ----------
function adresYaz() { const p = new URLSearchParams({ k: [...(DIK ? [kam.y, kam.x] : [kam.x, kam.y]).map(x => x.toFixed(3)), (kam.z / z0).toFixed(2)].join(',') }); if (s.mod !== 'harita') p.set('m', s.mod); if (s.mod === 'arastir' && s.nasil === 'konu' && s.konu) p.set('a', s.konu); if (tabloda()) p.set('t', '1'); if (s.sorgu) p.set('q', s.sorgu); if (s.yol?.b >= 0) p.set('y', [kimlikOf(s.yol.a), kimlikOf(s.yol.b), TURLER.filter(t => s.yol.tur.has(t)).map(t => t[0]).join(''), s.yol.no].join('.')); if (s.sec >= 0) p.set('s', s.sec < N ? kimlikOf(s.sec) : 'k' + (s.sec - N)); if (!gezi) gecmis('#' + p, icerik(p)); }
// Geri tuşu önceki aramaya, karta ya da bölüme döner. Haritada gezinmek geçmişe yazılmaz; yeni açılan her şey bir adımdır
let gezi = 0, simdi = null, sonAdim = 0; const icerik = p => { p = new URLSearchParams(p); p.delete('k'); return p.toString(); };
function gecmis(tam, ic) {
  try {
    if (simdi !== null && ic !== simdi) {
      if (history.state?.once === ic) { simdi = ic; history.back(); return; }   // kart kapandı: açılmadan önceki adıma dönülür
      if (performance.now() - sonAdim > 600) { history.pushState({ once: simdi }, '', tam); simdi = ic; sonAdim = performance.now(); return; }   // tek tıkla art arda değişenler bir adımdır
    }
    simdi = ic; history.replaceState(history.state, '', tam);
  } catch { }
}
addEventListener('popstate', () => { const p = new URLSearchParams(location.hash.slice(1)); if (icerik(p) === simdi) adresYaz(); else adresAc(p); });
const adr = new URLSearchParams(location.hash.slice(1));
if (mobil()) panelAc(false);
kam.o = orta(); suz(); temaKur(); boyutla(); const k0 = (adr.get('k') || '').split(',').map(Number);
kam.z = z0; if (k0.length === 3 && k0.every(Number.isFinite)) { [kam.x, kam.y] = DIK ? [k0[1], k0[0]] : k0; kam.z = sinirla(k0[2] * z0); }
s.tablo = adr.get('t') === '1'; modAc(['arastir', 'kitap'].includes(adr.get('m')) || !location.hash ? adr.get('m') || 'arastir' : 'harita'); sekmeIsaret(); $('#kunye').textContent = _('{n} Türkçe kayıt, {a} gerçek atıf bağı. Kaynak: OpenAlex (CC0), {t}', { n: tr.format(N), a: tr.format(O.bilgi.atif), t: new Date(O.bilgi.alindi).toLocaleDateString(dil) });
addEventListener('resize', boyutla); $('#durum').hidden = true; listele();
async function adresAc(adr, ilk) {
  const bu = ++gezi, sonra = () => gezi !== bu, m = adr.get('m'), a = adr.get('a') || '', q = adr.get('q') || '';
  try {
    if (!ilk) {
      s.yol = null; s.tablo = adr.get('t') === '1'; $('#yolbar').hidden = true; kapat(false); if (!q && s.sorgu) { $('#sorgu').value = ''; await ara(''); }
      modAc(m === 'arastir' || m === 'kitap' ? m : 'harita'); const [x, y, z] = (adr.get('k') || '').split(',').map(Number); if (s.mod === 'harita' && Number.isFinite(x + y + z)) git(DIK ? y : x, DIK ? x : y, sinirla(z * z0), 300);
      if (s.mod === 'arastir' && !a && s.nasil === 'konu' && s.konu) { s.konu = $('#konu').value = $('#ardurum').textContent = ''; s.arIs = null; $('#izle').replaceChildren(); $('#bulgu').replaceChildren(); kok.classList.remove('bulundu'); }
      boya(); listele();
    }
    if (s.mod === 'arastir' && a && (a !== s.konu || s.nasil !== 'konu')) { nasilAc('konu'); $('#konu').value = a; await arastir(); if (sonra()) return; }
    if (q && q !== s.sorgu) { $('#sorgu').value = q; await ara(q); if (sonra()) return; if (s.mod === 'kitap') sekme('kayit'); }
    const s0 = adr.get('s') || '', y0 = (adr.get('y') || '').split('.'); await kimlikCoz([s0, y0[0], y0[1] || '']); if (sonra()) return; const i0 = kimlik.get(s0) ?? (/^k\d+$/.test(s0) && +s0.slice(1) < K ? N + +s0.slice(1) : -1); // 0.4.0 bağlantıları sıra numarası taşır; bu numara yalnızca o günkü veriyle geçerlidir
    const eski = /^\d+$/.test(s0), i1 = eski && N === 115583 && O.bilgi.alindi === '2026-12-26' && +s0 < N + K ? +s0 < N ? new Uint32Array(await al('sira.bin', 'arrayBuffer'))[+s0] : +s0 : i0;
    const y1_ = kimlik.get(y0[0]), y2_ = kimlik.get(y0[1]), yt = new Set(TURLER.filter(t => (y0[2] || '').includes(t[0])));
    if (y0.length > 1 && (y1_ == null || y2_ == null || y1_ === y2_)) bildir(_('Bağlantıdaki kayıt bu haritada yok.')); else if (y0.length > 1) { await getir([y1_, y2_]); await yolAc(y1_, y2_, yt.size ? yt : new Set(TURLER), Math.min(9, +y0[3] | 0), i1 < 0); }
    if (sonra()) return;
    if (i1 >= 0) await sec(i1, true); else if (s0) bildir(_(eski ? 'Bu bağlantı eski bir sürümden; gösterdiği kayıt bulunamıyor. Çalışmayı başlığıyla arayın.' : 'Bağlantıdaki kayıt bu haritada yok.'));
  } catch (h) { console.error(h); if (!sonra()) bildir(_('Harita verisi yüklenemedi. Bağlantınızı denetleyip sayfayı yenileyin.')); } finally { if (!sonra()) { gezi = 0; simdi = null; adresYaz(); } }
}
for (const t of ['submit', 'keydown']) document.removeEventListener(t, erkenAl); if (erken) { adr.delete('a'); adr.delete('q'); $('#ardurum').textContent = ''; }
eskiListe().catch(h => console.error(h)).then(kayitCoz); await adresAc(adr, true); erken?.requestSubmit();
if (s.mod === 'arastir' && !navigator.connection?.saveData) hazirla().catch(() => { });   // arama sözlükleri kullanıcı konusunu yazarken iner
kok.dataset.hazir = '1'; performance.mark('hazir');
