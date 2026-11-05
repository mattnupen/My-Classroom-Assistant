'use strict';
// Run: node --test local-tools/lib/sheet-read.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { readSheetRows, _csvValue } = require('./sheet-read.js');

const ROOT = path.join(__dirname, '..', '..');
const asFile = (name, buf) => ({ name, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) });
const csvFile = (name, text) => asFile(name, Buffer.from(text, 'utf8'));

test('reads the sample gradebook CSV like a spreadsheet does', async () => {
  const rows = await readSheetRows(asFile('g.csv', fs.readFileSync(path.join(ROOT, 'sandbox/fictional-gradebook.csv'))));
  assert.strictEqual(rows.length, 24);
  assert.deepStrictEqual(rows[0], { Student: 'Ali Ahmadi', Period: 'P1', 'Vocab Quiz 1 (10)': 9, 'Reading Response Ch 1-3 (15)': 14, 'Character Map (20)': 18, 'Vocab Quiz 2 (10)': 8, 'Theme Essay Outline (25)': 22, 'Reading Response Ch 4-6 (15)': 13, 'Theme Essay Draft (50)': 45, 'Peer Review (10)': 9 });
  assert.strictEqual(rows[2]['Reading Response Ch 1-3 (15)'], 'Missing');
});

test('an .xlsx gives the same rows as its CSV, with nothing downloaded', async () => {
  const fromCsv = await readSheetRows(asFile('g.csv', fs.readFileSync(path.join(ROOT, 'sandbox/fictional-gradebook.csv'))));
  const fromXlsx = await readSheetRows(asFile('g.xlsx', fs.readFileSync(path.join(ROOT, 'sandbox/fictional-gradebook.xlsx'))));
  assert.deepStrictEqual(fromXlsx, fromCsv);
});

test('CSV details: quotes, BOM, blank rows, duplicate and empty headers', async () => {
  const rows = await readSheetRows(csvFile('t.csv', '﻿Name,Score,,Score\r\n"Lee, Ann", 9 ,x,"multi\nline ""q"""\r\n,,,\r\nBo,Missing,,\r\n'));
  assert.deepStrictEqual(rows, [
    { Name: 'Lee, Ann', Score: 9, __EMPTY: 'x', Score_1: 'multi\nline "q"' },
    { Name: 'Bo', Score: 'Missing', __EMPTY: '', Score_1: '' }
  ]);
});

test('tabs and semicolons work too', async () => {
  assert.deepStrictEqual(await readSheetRows(csvFile('t.tsv', 'Name\tA\nAl\t1\n')), [{ Name: 'Al', A: 1 }]);
  assert.deepStrictEqual(await readSheetRows(csvFile('t.csv', 'Name;A\nAl;2\n')), [{ Name: 'Al', A: 2 }]);
});

test('cell values: numbers, percents, thousands, booleans, text', () => {
  assert.strictEqual(_csvValue('89%'), 0.89);
  assert.strictEqual(_csvValue('1,234'), 1234);
  assert.strictEqual(_csvValue('-3.5'), -3.5);
  assert.strictEqual(_csvValue('TRUE'), true);
  assert.strictEqual(_csvValue('EX'), 'EX');
  assert.strictEqual(_csvValue(''), '');
});

test('old .xls files get a plain message', async () => {
  await assert.rejects(readSheetRows(csvFile('old.xls', 'x')), /download it as CSV/);
});

test('every inline copy matches this file', () => {
  const canon = fs.readFileSync(path.join(__dirname, 'sheet-read.js'), 'utf8');
  const block = s => { const a = s.indexOf('// ===== BEGIN canonical sheet-read'); const e = '// ===== END canonical sheet-read ====='; return a < 0 ? null : s.slice(a, s.indexOf(e, a) + e.length); };
  const want = block(canon);
  const copies = ['student-cards', 'parent-messages', 'gradebook-analytics', 'class-pulse', 'badges', 'random-groups'].map(n => path.join(__dirname, '..', n + '.html'));
  copies.push(path.join(ROOT, 'skills/teacher-app-builder/references/sheet-read.js'));
  for (const f of copies) assert.strictEqual(block(fs.readFileSync(f, 'utf8')), want, f);
});
