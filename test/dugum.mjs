// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Açılış dosyası: sayfanın okuduğu nokta yerleri ve sayıları hesabın çıktısıyla (veri/tam) karşılaştırılır.
// Kullanım: node test/dugum.mjs   (veri/tam ve web/veri gerekir)
import fs from 'node:fs';
import { VERI_BICIMI, dugumBoy, dugumOku } from '../web/dugum.js';
const ac = a => { const f = fs.readFileSync(new URL('../' + a, import.meta.url)); return f.buffer.slice(f.byteOffset, f.byteOffset + f.length); };
const O = JSON.parse(Buffer.from(ac('web/veri/ozet.json')).toString()), N = O.n, T = N + O.konu.length + O.ana.length, bin = ac('web/veri/dugum.bin'), h = ac('veri/tam/dugum.bin'), yeni = new Uint32Array(ac('web/veri/sira.bin')), at = new Uint32Array(ac('web/veri/atif.bin'));
if (O.bicim !== VERI_BICIMI || bin.byteLength !== dugumBoy(O)) { console.error('dugum: biçim ya da boy tutmuyor'); process.exit(1); }
const V = dugumOku(bin, O), P = new Float32Array(h, 0, 2 * T), q = T * 8 + N * 32, [konu, yil, atif] = [0, 1, 2].map(k => new Uint16Array(h, q + 2 * N * k, N)), [grup, bayrak] = [6, 7].map(k => new Uint8Array(h, q + N * k, N)), ic = new Uint32Array(N); for (let i = 1; i < at.length; i += 2) ic[at[i]]++;
let yanlis = 0, sapma = 0; const fark = (a, b) => { sapma = Math.max(sapma, Math.abs(V.P[2 * a] - P[2 * b]), Math.abs(V.P[2 * a + 1] - P[2 * b + 1])); };
for (let e = 0; e < N; e++) { const i = yeni[e]; fark(i, e); yanlis += V.KONU[i] !== konu[e] || V.YIL[i] !== yil[e] || V.ATIF[i] !== atif[e] || V.GRUP[i] !== grup[e] || V.BAYRAK[i] !== bayrak[e] || V.IC[i] !== Math.min(255, ic[i]); }
for (let i = N; i < T; i++) fark(i, i);
console.log(`dugum: ${N} kayıt, yanlış ${yanlis}, en büyük yer sapması ${sapma.toExponential(1)} (harita 2 birim geniş)`);
if (yanlis || sapma > 6e-6) { console.error('dugum hatalı'); process.exit(1); }
