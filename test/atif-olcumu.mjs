// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Atıf ölçümü: bir makalenin başlığı (ya da başlığı ve özeti) aranır; gerçekten atıf yaptığı çalışmalar kaçıncı sırada?
// Kullanım: node test/atif-olcumu.mjs [ayar|sinama] [metin]     Etiket gerektirmez; ama kaynakça da ilgililiğin tamamı değildir.
import fs from 'node:fs';
import { D, B, ESKI, modul, oku } from './yukle.mjs';
const E = new Uint32Array(oku('atif.bin')), m = new Map(); for (let q = 0; q < E.length; q += 2) { const l = m.get(E[q]); l ? l.push(E[q + 1]) : m.set(E[q], [E[q + 1]]); }
const h = process.argv[2] || 'ayar', uzun = process.argv[3] === 'metin', M = uzun && JSON.parse(fs.readFileSync(new URL('../veri/olcum-metin.json', import.meta.url)));
const u = [...m].filter(([, l]) => l.length >= 3 && l.length <= 40).sort((a, b) => (ESKI[a[0]] * 2654435761 >>> 0) - (ESKI[b[0]] * 2654435761 >>> 0)), k = h === 'ayar' ? u.slice(0, 250) : u.slice(250, 650);
let r10 = 0, r50 = 0, rr = 0; for (const [i, l] of k) {
  const g = new Set(l), p = await modul.puanla(uzun ? B.b[i] + ' ' + M[ESKI[i]][1] : B.b[i], D); p[i] = 0; const v = modul.sirala(p).slice(0, 50).map(x => g.has(x)), c = a => a.filter(Boolean).length, ilk = v.indexOf(true);
  r50 += c(v) / g.size; r10 += c(v.slice(0, 10)) / Math.min(10, g.size); if (ilk >= 0) rr += 1 / (ilk + 1);
}
console.log(`${h}${uzun ? ' başlık+özet' : ' başlık'}: ${k.length} makale, ilk 10'da ${(r10 / k.length).toFixed(3)}, ilk 50'de ${(r50 / k.length).toFixed(3)}, MRR ${(rr / k.length).toFixed(3)}`);
