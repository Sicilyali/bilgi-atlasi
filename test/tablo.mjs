// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Tablo dosyaları denemesi: node test/tablo.mjs [klasör]   (veri gerekmez; klasör verilirse dosyalar oraya da yazılır, test/tablo.py onları bağımsız olarak açar)
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { csvYap, xlsxYap } from '../web/tablo.js';
export const S = [['Çalışma', 'Yıl', 'Yöntem'], ['Şehir; "ısı" adası', 2021, 'Anket\nn=120'], ['=1+1', 1999, '-5 °C <b>&'], ['', '', '_x0041_ \u0001😀\ud800']];
const c = csvYap(S); assert.ok(c.startsWith('\ufeff"Çalışma";"Yıl";"Yöntem"\r\n')); assert.ok(c.includes('"Şehir; ""ısı"" adası";2021;"Anket\nn=120"\r\n')); assert.ok(c.includes(`"'=1+1";1999;"'-5 °C`));
for (const x of ['+1', '@a', '\ta']) assert.ok(csvYap([[x]]).includes(`"'${x}"`)); assert.ok(csvYap(S, ',').includes('"Çalışma","Yıl"'));
const x = xlsxYap(S, { ad: 'Karşı/laştırma', genislik: [40, 8, 30] }), m = new TextDecoder().decode(x); assert.equal(m.slice(0, 2), 'PK'); assert.ok(!m.includes('<f>'));   // formül hiç yazılmaz
if (process.argv[2]) { fs.writeFileSync(path.join(process.argv[2], 'd.csv'), c); fs.writeFileSync(path.join(process.argv[2], 'd.xlsx'), x); }
console.log('tablo: bütün denemeler geçti');
