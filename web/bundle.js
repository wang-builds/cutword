// Deterministic ZIP32 archive for a small, flat set of UTF-8 text files.
// STORE only, DOS date 1980-01-01. No paths, original file names or timestamps.
function zipText(files) {
  'use strict';
  const limit = 16 * 1024 * 1024;
  if (!files || typeof files !== 'object' || Array.isArray(files) ||
      ![null, Object.prototype].includes(Object.getPrototypeOf(files))) {
    throw new TypeError('Expected a record of file names and text');
  }
  const keys = Object.keys(files);
  if (!keys.length || keys.length > 24) throw new RangeError('Expected 1–24 text files');
  const encoder = new TextEncoder();
  const seen = new Set();
  let total = 0;
  const entries = keys.map(key => {
    const lower = key.toLowerCase();
    if (key.length > 64 || !/^[A-Za-z0-9][A-Za-z0-9_-]*(?:\.[A-Za-z0-9_-]+)*$/.test(key) ||
        /^(?:con|aux|nul|prn|com[0-9]|lpt[0-9])(?:\.|$)/.test(lower) || seen.has(lower)) {
      throw new RangeError('Invalid or duplicate file name');
    }
    seen.add(lower);
    const text = files[key];
    if (typeof text !== 'string') throw new TypeError('Expected text content');
    if (text.length > limit - total) throw new RangeError('Text exceeds 16 MiB');
    if (/[\uD800-\uDFFF]/u.test(text)) throw new TypeError('Invalid Unicode text');
    const data = encoder.encode(text);
    total += data.length;
    if (total > limit) throw new RangeError('Text exceeds 16 MiB');
    return { name: encoder.encode(key), data };
  });

  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let bit = 0; bit < 8; bit++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
    table[i] = c;
  }
  const size = entries.reduce((n, e) => n + 30 + 46 + 2 * e.name.length, total + 22);
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  let offset = 0;
  function u16(n) { view.setUint16(offset, n, true); offset += 2; }
  function u32(n) { view.setUint32(offset, n, true); offset += 4; }
  function bytes(a) { out.set(a, offset); offset += a.length; }
  function fields(e) {
    u16(20); u16(0x800); u16(0); // version needed, UTF-8, STORE
    u16(0); u16(33);             // DOS time and date
    u32(e.crc); u32(e.data.length); u32(e.data.length);
    u16(e.name.length); u16(0);  // no extra data
  }
  for (const e of entries) {
    let crc = 0xffffffff;
    for (const byte of e.data) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
    e.crc = (crc ^ 0xffffffff) >>> 0;
    e.at = offset;
    u32(0x04034b50); fields(e); bytes(e.name); bytes(e.data);
  }
  const directory = offset;
  for (const e of entries) {
    u32(0x02014b50); u16(20); fields(e);
    u16(0); u16(0); u16(0); u32(0); u32(e.at);
    bytes(e.name);
  }
  const length = offset - directory;
  u32(0x06054b50); u16(0); u16(0); u16(entries.length); u16(entries.length);
  u32(length); u32(directory); u16(0);
  return out;
}
if (typeof module !== 'undefined' && module.exports) module.exports = zipText;
