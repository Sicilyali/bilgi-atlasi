// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Ölçüler: P@10 (ilk 10'da ilgili oranı), nDCG@10 (2: başlık ya da anahtar sözcükte, 1: yalnızca özette), MRR
export function olc(sirali, y, k = 10) {
  let ilk = 0, dcg = 0, n = 0; sirali.slice(0, k).forEach((i, q) => { const g = y[i] || 0; if (g) { n++; ilk ||= q + 1; dcg += g / Math.log2(q + 2); } });
  const g = Object.values(y).sort((a, b) => b - a).slice(0, k), id = g.reduce((a, x, q) => a + x / Math.log2(q + 2), 0);
  return { p: n / Math.min(k, g.length), ndcg: dcg / id, mrr: ilk ? 1 / ilk : 0 };
}
export const ort = l => Object.fromEntries(['p', 'ndcg', 'mrr'].map(k => [k, l.reduce((a, x) => a + x[k], 0) / l.length]));
