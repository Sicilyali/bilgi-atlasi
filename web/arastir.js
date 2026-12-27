// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Araştırmaya başla: arama sonucunu okunacak öbeklere ayırır. Sayfadan bağımsızdır, test/arastir.mjs dener.
import { enIyi } from './arama.js?v=41';
export const HAVUZ = 100, YAKIN = 5;   // öbekler en ilgili 100 kayıttan kurulur; "yakın tarihli" son beş yıldır

// puan: kayıt başına ilgi; H: { YIL, KONU, tez(i), alinan(i): veri kümesi içinde kaç çalışma atıf yapıyor, sonYil }
export function grupla(puan, H) {
  let havuz = enIyi(puan, HAVUZ); const orta = puan[havuz[Math.min(4, havuz.length - 1)]] || 0; havuz = havuz.filter(i => puan[i] >= .4 * orta);   // tek bir tam eşleşme ötekileri elemesin
  const ilgili = havuz.slice(0, 8), gor = new Set(ilgili), kalan = f => havuz.filter(i => !gor.has(i) && f(i));
  const yakin = kalan(i => H.YIL[i] > H.sonYil - YAKIN).slice(0, 5); yakin.forEach(i => gor.add(i));
  const tezler = kalan(H.tez).slice(0, 5);
  // sık atıf alan: burada yineleme serbest; en az iki atıf ister, tek atıf "sık" değildir
  const atif = havuz.filter(i => H.alinan(i) > 1).sort((a, b) => H.alinan(b) - H.alinan(a) || puan[b] - puan[a]).slice(0, 5);
  const konular = say(havuz, i => [H.KONU[i]]).filter(x => x[1] > 1).slice(0, 6);
  return { havuz, ilgili, yakin, atif, tezler, konular };
}
// izlenen konu: gun (veri kümesine eklendiği gün) son bakıştan sonraysa ve konuyla en ilgili kayıtlara göre zayıf kalmıyorsa yenidir.
// Eşik gruplamadakinden (.4) yüksek: bildirimde konu dışı bir çalışma, eksik kalan bir çalışmadan daha rahatsız edicidir
export function yeniler(puan, gun, son) { const ilk = enIyi(puan, 5), esik = .7 * (puan[ilk.at(-1)] || 0), l = []; for (let i = 0; i < gun.length; i++) if (gun[i] > son && puan[i] > 0 && puan[i] >= esik) l.push(i); return l.sort((a, b) => puan[b] - puan[a] || a - b); }
// yazar kimlikleri OpenAlex'ten gelir; yalnızca ada bakılarak birleştirme yapılmaz
export const yazarSay = (havuz, kayit) => say(havuz, i => kayit[i]).filter(x => x[1] > 1).slice(0, 8);
function say(l, f) { const m = new Map(); l.forEach((i, q) => { for (const k of new Set(f(i))) { const e = m.get(k); e ? e[1]++ : m.set(k, [k, 1, q]); } }); return [...m.values()].sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x.slice(0, 2)); }
