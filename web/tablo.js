// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Karşılaştırma tablosunun dosyaları: satırlar → CSV ya da Excel (.xlsx). Bağımlılığı yoktur, sayfadan bağımsızdır; test/tablo.mjs dener.
// satirlar: [[hücre, …], …]; ilk satır başlıktır. Sayılar sayı, gerisi düz metin olarak yazılır.

// Excel, = + - @ ile başlayan CSV hücresini formül sayar; başına kesme işareti konur (OWASP önerisi)
const guvenli = m => /^[=+\-@\t\r]/.test(m) ? "'" + m : m;
// Türkçe Excel noktalı virgül, İngilizce Excel virgül bekler; baştaki işaret (BOM) Türkçe harflerin doğru açılmasını sağlar
export const csvYap = (satirlar, ayrac = ';') => '\ufeff' + satirlar.map(s => s.map(h => typeof h === 'number' ? h : '"' + guvenli(String(h ?? '')).replace(/"/g, '""') + '"').join(ayrac)).join('\r\n') + '\r\n';

const HUCRE = 32767;   // Excel'in hücre sınırı
// XML'in kabul etmediği denetim harfleri ve eşsiz vekil harfler atılır; Excel'in _x0041_ kaçışı düz metin kalır
const xml = m => String(m ?? '').replace(/\r\n?/g, '\n').slice(0, HUCRE).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '')
  .replace(/_(?=x[0-9a-f]{4}_)/gi, '_x005F_').replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
const sutun = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26);
const BAS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', ANA = `xmlns="${NS}spreadsheetml/2006/main"`;

export function xlsxYap(satirlar, { ad = 'Tablo', genislik = [] } = {}) {
  const hucre = (h, y, x) => { const r = `r="${sutun(x)}${y + 1}" s="${y ? 2 : 1}"`; return typeof h === 'number' ? `<c ${r}><v>${h}</v></c>` : h ? `<c ${r} t="inlineStr"><is><t xml:space="preserve">${xml(h)}</t></is></c>` : `<c ${r}/>`; };
  const n = satirlar[0].length, son = sutun(n - 1) + satirlar.length;
  return zip([
    ['[Content_Types].xml', `<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', `<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<workbook ${ANA} xmlns:r="${NS}officeDocument/2006/relationships"><sheets><sheet name="${xml(ad.replace(/[\\/?*[\]:']/g, ' ').slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<styleSheet ${ANA}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${[1, 0].map(f => `<xf numFmtId="0" fontId="${f}" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>`).join('')}</cellXfs></styleSheet>`],
    // ilk satır yerinde kalır, başlıklarda süzme düğmesi olur
    ['xl/worksheets/sheet1.xml', `<worksheet ${ANA}><dimension ref="A1:${son}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${Array.from({ length: n }, (_, i) => `<col min="${i + 1}" max="${i + 1}" width="${genislik[i] || 20}" customWidth="1"/>`).join('')}</cols><sheetData>${satirlar.map((s, y) => `<row r="${y + 1}">${s.map((h, x) => hucre(h, y, x)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${son}"/></worksheet>`],
  ].map(([a, m]) => [a, new TextEncoder().encode(BAS + m)]));
}

// ---------- sıkıştırmasız ZIP ----------
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1; return n; });
const crc = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(dosyalar) {
  const p = [], dizin = []; let yer = 0;
  const kayit = (imza, ...a) => { const b = new DataView(new ArrayBuffer(4 + a.reduce((t, x) => t + x[0], 0))); b.setUint32(0, imza, true); let k = 4; for (const [n, v] of a) { n === 2 ? b.setUint16(k, v, true) : b.setUint32(k, v, true); k += n; } return new Uint8Array(b.buffer); };
  for (const [ad, b] of dosyalar) {
    const a = new TextEncoder().encode(ad), ortak = [[2, 20], [2, 0], [2, 0], [2, 0], [2, 0x21], [4, crc(b)], [4, b.length], [4, b.length], [2, a.length], [2, 0]];   // tarih yazılmaz: 1 Ocak 1980
    const y = kayit(0x04034b50, ...ortak); p.push(y, a, b); dizin.push(kayit(0x02014b50, [2, 20], ...ortak, [2, 0], [2, 0], [2, 0], [4, 0], [4, yer]), a); yer += y.length + a.length + b.length;
  }
  const db = dizin.reduce((t, x) => t + x.length, 0); p.push(...dizin, kayit(0x06054b50, [2, 0], [2, 0], [2, dosyalar.length], [2, dosyalar.length], [4, db], [4, yer], [2, 0]));
  const s = new Uint8Array(p.reduce((t, x) => t + x.length, 0)); let k = 0; for (const x of p) { s.set(x, k); k += x.length; } return s;
}
