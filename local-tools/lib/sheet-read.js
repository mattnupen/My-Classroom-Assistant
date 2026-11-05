'use strict';
/* ============================================================================
 * sheet-read.js — CANONICAL spreadsheet reader for the Class Tools apps.
 * DEV SOURCE-OF-TRUTH + NODE TEST TARGET ONLY. Never loaded at runtime.
 * Its body is pasted INLINE into each app that reads a gradebook, so every
 * app stays one file that works offline, from a double-click, inside the
 * Claude app, or anywhere else, with nothing downloaded. Keep every inline
 * copy BYTE-IDENTICAL to the block below (grep banner: "BEGIN canonical sheet-read").
 *
 * readSheetRows(file) -> Promise<rows>, where rows matches what the apps used
 * to get from SheetJS's XLSX.utils.sheet_to_json(firstSheet, { defval: '' }):
 * one object per non-blank row, keyed by the first row's headers; numbers come
 * back as numbers ("89%" as 0.89), everything else as text, blanks as ''.
 * Reads .csv / .tsv / .txt and .xlsx. Old .xls files get a plain message.
 * ==========================================================================*/

// ===== BEGIN canonical sheet-read (byte-identical to lib/sheet-read.js) =====
function readSheetRows(file) {
  const name = String((file && file.name) || '').toLowerCase();
  if (/\.(xls|ods|numbers)$/.test(name)) {
    return Promise.reject(new Error('That kind of spreadsheet can\'t be opened here. In your gradebook, download it as CSV (or open it and choose Save As, then CSV), and drop that in instead.'));
  }
  return _sheetBytes(file).then(buf => {
    const bytes = new Uint8Array(buf);
    const isZip = bytes.length > 3 && bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04;
    if (isZip) return _xlsxGrid(bytes).then(_gridToRows);
    if (bytes.length > 7 && bytes[0] === 0xD0 && bytes[1] === 0xCF) {
      throw new Error('That looks like an older Excel file. In your gradebook, download it as CSV (or open it and choose Save As, then CSV), and drop that in instead.');
    }
    let text = new TextDecoder('utf-8').decode(bytes);
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    return _gridToRows(_csvGrid(text));
  });
}

function _sheetBytes(file) {
  if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Couldn\'t open that file.'));
    r.readAsArrayBuffer(file);
  });
}

// CSV/TSV text -> array of rows of strings. Handles quotes, "" escapes, and
// newlines inside quotes. The delimiter is whichever of , ; or tab the header uses most.
function _csvGrid(text) {
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const count = ch => firstLine.split(ch).length - 1;
  const delim = [',', '\t', ';'].reduce((best, ch) => count(ch) > count(best) ? ch : best, ',');
  const grid = [];
  let row = [], field = '', inQuotes = false, i = 0;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"' && field === '') { inQuotes = true; i++; continue; }
    if (c === delim) { row.push(field); field = ''; i++; continue; }
    if (c === '\r' || c === '\n') {
      row.push(field); grid.push(row); row = []; field = '';
      if (c === '\r' && text[i + 1] === '\n') i++;
      i++; continue;
    }
    field += c; i++;
  }
  if (field !== '' || row.length) { row.push(field); grid.push(row); }
  return grid.map(r => r.map(_csvValue));
}

// A CSV cell the way a spreadsheet sees it: numbers and percents become numbers.
function _csvValue(s) {
  const t = s.trim();
  if (t === '') return '';
  if (/^[-+]?(\d+(\.\d*)?|\.\d+)([eE][-+]?\d+)?$/.test(t)) return Number(t);
  if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) return Number(t.replace(/,/g, ''));
  const pct = t.match(/^([-+]?(\d+(\.\d*)?|\.\d+))\s*%$/);
  if (pct) return Number(pct[1]) / 100;
  if (/^true$/i.test(t)) return true;
  if (/^false$/i.test(t)) return false;
  return s;
}

// Grid -> row objects keyed by the first row, like sheet_to_json with defval ''.
function _gridToRows(grid) {
  const isBlank = r => !r || r.every(v => v === '' || v == null);
  let start = 0;
  while (start < grid.length && isBlank(grid[start])) start++;
  if (start >= grid.length) return [];
  const width = grid.reduce((w, r) => Math.max(w, r ? r.length : 0), 0);
  const seen = {};
  const headers = [];
  for (let c = 0; c < width; c++) {
    const raw = grid[start][c];
    let h = (raw === '' || raw == null) ? '__EMPTY' : String(raw);
    if (seen[h] != null) { seen[h]++; h = h + '_' + seen[h]; } else seen[h] = 0;
    headers.push(h);
  }
  const rows = [];
  for (let r = start + 1; r < grid.length; r++) {
    if (isBlank(grid[r])) continue;
    const obj = {};
    for (let c = 0; c < width; c++) {
      const v = grid[r][c];
      obj[headers[c]] = (v == null) ? '' : v;
    }
    rows.push(obj);
  }
  return rows;
}

// .xlsx -> grid of the first sheet. An .xlsx is a zip of XML files; the
// browser's own DecompressionStream unzips it, so nothing is downloaded.
function _xlsxGrid(bytes) {
  const files = _zipEntries(bytes);
  const text = path => files[path] ? _inflate(bytes, files[path]).then(b => new TextDecoder('utf-8').decode(b)) : Promise.resolve('');
  return Promise.all([text('xl/workbook.xml'), text('xl/_rels/workbook.xml.rels'), text('xl/sharedStrings.xml')]).then(([wb, rels, ss]) => {
    const first = (wb.match(/<(?:\w+:)?sheet\b[^>]*>/) || [''])[0];
    const rid = (first.match(/\br:id="([^"]+)"/) || first.match(/\bid="([^"]+)"/) || [])[1];
    let target = '';
    if (rid) {
      const rel = (rels.match(new RegExp('<Relationship\\b[^>]*\\bId="' + rid + '"[^>]*>')) || [''])[0];
      target = (rel.match(/\bTarget="([^"]+)"/) || [])[1] || '';
    }
    let path = target ? (target.startsWith('/') ? target.slice(1) : 'xl/' + target.replace(/^\.\//, '')) : '';
    if (!files[path]) path = Object.keys(files).filter(p => /^xl\/worksheets\/[^/]+\.xml$/.test(p)).sort()[0];
    if (!path) throw new Error('Couldn\'t find a sheet in that file.');
    const strings = [];
    (ss.match(/<si\b[\s\S]*?<\/si>/g) || []).forEach(si => {
      const noPhonetic = si.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
      strings.push((noPhonetic.match(/<t\b[^>]*>[\s\S]*?<\/t>/g) || []).map(t => _xmlText(t.replace(/^<t\b[^>]*>|<\/t>$/g, ''))).join(''));
    });
    return text(path).then(sheet => {
      const grid = [];
      const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
      let m, nextRow = 0, nextCol = 0, lastRow = -1;
      while ((m = cellRe.exec(sheet))) {
        const attrs = m[1], inner = m[2] || '';
        const ref = (attrs.match(/\br="([A-Z]+)(\d+)"/) || []);
        let row, col;
        if (ref[1]) {
          col = ref[1].split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
          row = Number(ref[2]) - 1;
        } else {
          row = nextRow; col = nextCol;
        }
        if (row !== lastRow) { lastRow = row; }
        nextRow = row; nextCol = col + 1;
        const type = (attrs.match(/\bt="([^"]+)"/) || [])[1] || 'n';
        const v = (inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/) || [])[1];
        let value = '';
        if (type === 's') value = v != null ? (strings[Number(v)] != null ? strings[Number(v)] : '') : '';
        else if (type === 'inlineStr') value = (inner.match(/<t\b[^>]*>[\s\S]*?<\/t>/g) || []).map(t => _xmlText(t.replace(/^<t\b[^>]*>|<\/t>$/g, ''))).join('');
        else if (type === 'str' || type === 'e') value = v != null ? _xmlText(v) : '';
        else if (type === 'b') value = v === '1';
        else value = (v != null && v !== '') ? Number(v) : '';
        (grid[row] = grid[row] || [])[col] = value;
      }
      for (let r = 0; r < grid.length; r++) grid[r] = grid[r] || [];
      return grid;
    });
  });
}

function _xmlText(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos);/gi, (all, e) => {
    const k = e.toLowerCase();
    if (k === 'lt') return '<'; if (k === 'gt') return '>'; if (k === 'amp') return '&';
    if (k === 'quot') return '"'; if (k === 'apos') return '\'';
    return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
  });
}

// The zip's table of contents: { 'xl/workbook.xml': { method, offset, size } }.
function _zipEntries(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('That file looks damaged. Try downloading it from your gradebook again.');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const out = {};
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const size = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), commentLen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const fname = new TextDecoder('utf-8').decode(bytes.subarray(p + 46, p + 46 + nameLen));
    out[fname] = { method, size, local };
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

function _inflate(bytes, entry) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const start = entry.local + 30 + dv.getUint16(entry.local + 26, true) + dv.getUint16(entry.local + 28, true);
  const data = bytes.subarray(start, start + entry.size);
  if (entry.method === 0) return Promise.resolve(data);
  if (entry.method !== 8 || typeof DecompressionStream === 'undefined') {
    return Promise.reject(new Error('This browser can\'t open Excel files. In your gradebook, download it as CSV instead, and drop that in.'));
  }
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Response(stream).arrayBuffer().then(b => new Uint8Array(b));
}
// ===== END canonical sheet-read =====

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { readSheetRows, _csvGrid, _gridToRows, _csvValue };
}
