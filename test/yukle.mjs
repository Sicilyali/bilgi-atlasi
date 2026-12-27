// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Ölçüm dosyalarının ortak yükleyicisi: harita verisini tarayıcıdaki biçime getirir.
// Başka bir arama modülü (örneğin eski sürüm) karşılaştırmak için: ARAMA=veri/arama-0.7.1.mjs node test/…
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const kok = new URL('../web/', import.meta.url);
export const oku = a => { const f = fs.readFileSync(new URL('veri/' + a, kok)); return f.buffer.slice(f.byteOffset, f.byteOffset + f.length); }, J = a => JSON.parse(fs.readFileSync(new URL('veri/' + a, kok)));
export const modul = await import(process.env.ARAMA ? pathToFileURL(process.env.ARAMA) : new URL('arama.js', kok));
export const O = J('ozet.json'), B = J('baslik.json'), N = O.n;
const { katla } = modul, D = { n: N, boyut: O.boyut, baslik: B.b.map(x => ' ' + (modul.duzle || katla)(x)), yazar: B.y.map(x => ' ' + katla(x)) };
if (modul.dizinAc) D.dizin = modul.dizinAc(oku('dizin.bin'), J('dizin.json'));
else { const b = oku('anlam.bin'), V = O.terim.length, X = O.boyut; D.terim = new Map(O.terim.map((t, i) => [t, i])); D.anlam = { buy: new Float32Array(b, 0, V), t: new Int8Array(b, 4 * V, V * X), d: new Int8Array(b, 4 * V + V * X) }; }
export { D };
export const bul = q => modul.sirala(modul.puanla(q, D));
