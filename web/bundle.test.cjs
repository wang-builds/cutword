'use strict';

const assert = require('node:assert/strict');
const zipText = require('./bundle.js');

const files = {
  'primary.srt': '1\r\n00:00:01,000 --> 00:00:03,100\r\n你好，世界 🌏\r\n',
  'second.en-US.vtt': 'WEBVTT\n\n00:01.000 --> 00:03.100\nHello\n',
  'keep.csv': '1.000,3.100,Keep 001\n',
  'cut.ffscript': '[0:v:0]trim=start=1.000:end=3.100,setpts=PTS-STARTPTS[vout]\n',
  'notes.txt': '中文\nMixed Français and cafe\u0301\n',
  'empty.txt': ''
};
const archive = zipText(files);
assert.ok(archive instanceof Uint8Array);
assert.deepEqual(zipText(files), archive);
assert.equal(Buffer.from(zipText({'test.txt':'123456789'})).readUInt32LE(14), 0xcbf43926);
for (const name of ['', '.', '..', '../x', 'dir/x', 'a\\b', '/x', '.x', 'a..b', 'a.', 'C:x',
  'file\n', 'x\0', 'a b', '中文.srt', 'a'.repeat(65), 'PRN.txt', 'cOn', 'NUL.csv', 'LPT1.srt']) {
  assert.throws(() => zipText({ [name]: 'x' }), RangeError, name);
}
for (const obj of [null, 2, 'x', [], new Map(), {'x':undefined}, {'x':[]}, {'x':'\ud812'}]) {
  assert.throws(() => zipText(obj), TypeError);
}
assert.throws(() => zipText({}), RangeError);
assert.throws(() => zipText({'A.txt':'a','a.TXT':'b'}), RangeError);
const full = Object.fromEntries(Array.from({length:24}, (_, i) => ['a' + i, '']));
assert.ok(zipText(full).length > 0);
assert.throws(() => zipText({...full, extra:''}), RangeError);
assert.throws(() => zipText({a:'x'.repeat(16 * 1024 * 1024), b:'y'}), RangeError);
assert.throws(() => zipText({a:'中'.repeat(6 * 1024 * 1024)}), RangeError);
console.log('zipText OK: deterministic archive, CRC, flat names, entry count and UTF-8 size limits.');

// Optional: node bundle.test.cjs <work-dir> checks the archive with the system unzip.
if (process.argv[2]) {
  const fs = require('node:fs');
  const path = require('node:path');
  const {execFileSync} = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(process.argv[2]), 'cutzip-'));
  const file = path.join(dir, 'bundle.zip');
  try {
    fs.writeFileSync(file, archive);
    execFileSync('unzip', ['-t', file]);
    const names = execFileSync('unzip', ['-Z1', file], {encoding:'utf8'});
    assert.deepEqual(names.trim().split(/\r?\n/), Object.keys(files));
    for (const [name, text] of Object.entries(files)) {
      const extracted = execFileSync('unzip', ['-p', file, name]);
      assert.deepEqual(extracted, Buffer.from(text, 'utf8'));
    }
    console.log('System unzip confirms all six names and every byte including CRLF, emoji and empty text.');
  } finally {
    fs.rmSync(dir, {recursive:true, force:true});
  }
}
