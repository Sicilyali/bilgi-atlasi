// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Araştırma sorguları ölçümü: node test/olcum.mjs [ayar|sinama|hepsi] [ayrinti]   (önce test/yargi.mjs çalışmalı)
// Etiketler yapay zekâ aracıyla hazırlanmış sözcük ölçütlerinden üretilir: ön etikettir, uzman yargısı değildir ve sözcük temelli yöntemleri kayırabilir.
import fs from 'node:fs';
import { SORGULAR, yari } from './sorgular.mjs';
import { olc, ort } from './arastirma.mjs';
import { bul, ESKI } from './yukle.mjs';
const Y = JSON.parse(fs.readFileSync(new URL('../veri/olcum-yargi.json', import.meta.url))), h = process.argv[2] || 'ayar', y = o => `P@10 ${o.p.toFixed(3)}  nDCG@10 ${o.ndcg.toFixed(3)}  MRR ${o.mrr.toFixed(3)}`;
const l = []; for (const s of SORGULAR) if (h === 'hepsi' || yari(s) === h) { const t = performance.now(), r = await bul(s[0]); l.push({ s, n: r.length, ms: performance.now() - t, o: olc(r.map(i => ESKI[i]), Y[s[0]]) }); }
console.log(h, l.length, 'sorgu  ', y(ort(l.map(x => x.o))));
for (const t of new Set(SORGULAR.map(s => s[1]))) { const a = l.filter(x => x.s[1] === t); console.log(' ', t.padEnd(6), String(a.length).padStart(2), y(ort(a.map(x => x.o)))); }
const e = l.filter(x => !x.s[3]); console.log('  insan yargısı gerekmeyen', e.length, y(ort(e.map(x => x.o)))); const ms = l.map(x => x.ms).sort((a, b) => a - b); console.log('  süre ortanca', ms[ms.length >> 1].toFixed(0), 'ms, en uzun', ms.at(-1).toFixed(0), 'ms');
if (process.argv[3]) for (const x of l) console.log(x.o.p.toFixed(1), String(x.n).padStart(6), x.s[0]);
