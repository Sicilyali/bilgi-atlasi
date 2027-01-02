// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Açılış dosyası dugum.bin: noktaların yeri ve sayıları. Yazan: parca.py dugum_yaz(). Sayfadan bağımsızdır, test/dugum.mjs dener.
export const VERI_BICIMI = 3, dugumBoy = O => O.konu.length * 18 + O.ana.length * 8 + 2 + O.n * 9;
// Kayıtlar konuya göre dizilidir: konu numarası konuların sırasından, yer konunun merkezinden hesaplanır
export function dugumOku(bin, O) {
  const N = O.n, K = O.konu.length, A = O.ana.length; let kay = 0; const oku = (D, n) => { const d = new D(bin, kay, n); kay += d.byteLength; return d; };
  const P = new Float32Array(2 * (N + K + A)), KONU = new Uint16Array(N), YIL = new Uint16Array(N), GRUP = new Uint8Array(N), BAYRAK = new Uint8Array(N);
  P.set(oku(Float32Array, 2 * (K + A)), 2 * N); const yay = oku(Float32Array, K), say = oku(Uint32Array, K), dizi = oku(Uint16Array, K), ilk = oku(Uint16Array, 1)[0], ATIF = oku(Uint16Array, N);
  const [xa, ya, xu, yu, yil, gb, IC] = Array.from({ length: 7 }, () => oku(Uint8Array, N));   // konumun alt ve üst baytları, yıl, alan ve bayrak, veri kümesi içinden atıf (en çok 255)
  for (let q = 0, i = 0; q < K; q++) { const h = dizi[q], x = P[2 * (N + h)], y = P[2 * (N + h) + 1], b = yay[h] / 8191;
    for (const son = i + say[q]; i < son; i++) { KONU[i] = h; P[2 * i] = x + ((xa[i] | xu[i] << 8) - 8191) * b; P[2 * i + 1] = y + ((ya[i] | yu[i] << 8) - 8191) * b; YIL[i] = ilk + yil[i]; GRUP[i] = gb[i] & 7; BAYRAK[i] = gb[i] >> 3; } }
  return { P, KONU, YIL, ATIF, GRUP, BAYRAK, IC };
}
