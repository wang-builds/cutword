// Resolve sidecar captions against retained source ranges in playback order.
// Work in integer microseconds until each *output* timestamp is written.
const Retime = (() => {
  'use strict';
  const maxDuration = 359999999000;
  const maxRows = 10000;
  const maxCues = 50000;
  const maxChars = 4000000;

  function fail(code, row = 0) {
    const err = new Error(code + (row ? ' (' + row + ')' : ''));
    err.code = code;
    err.row = row;
    throw err;
  }

  // Read the first three columns. Quoted labels and newer tag columns may
  // contain delimiters or newlines. They are never included in any output.
  function* csv(source) {
    if (typeof source !== 'string' || source.length > 1000000) fail('csvSize');
    const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    if (/[\0\uFFFD]/.test(text)) fail('encoding');
    let i = 0, row = 1;
    while (i < text.length) {
      const startLine = row;
      const fields = [];
      let count = 0;
      while (true) {
        if (++count > 256) fail('columns', startLine);
        let value = '';
        if (text[i] === '"') {
          i++;
          while (true) {
            const next = text.indexOf('"', i);
            if (next < 0) fail('quotes', startLine);
            const part = text.slice(i, next);
            row += (part.match(/\n/g) || []).length;
            if (count <= 3) value += part;
            i = next + 1;
            if (text[i] !== '"') break;
            i++;
            if (count <= 3) value += '"';
          }
          while (text[i] === ' ' || text[i] === '\t') i++;
          if (i < text.length && text[i] !== ',' && text[i] !== '\n') fail('quotes', startLine);
        } else {
          const from = i;
          while (i < text.length && text[i] !== ',' && text[i] !== '\n') {
            if (text[i] === '"') fail('quotes', startLine);
            i++;
          }
          if (count <= 3) value = text.slice(from, i);
        }
        if (count <= 3) fields.push(value.trim());
        if (i >= text.length) break;
        if (text[i++] === '\n') { row++; break; }
      }
      if (count !== 1 || fields[0]) yield { fields, count, row: startLine };
    }
  }

  function stamp(value, row) {
    const m = /^(\d{1,6})(?:\.(\d{1,20}))?$/.exec(value);
    if (!m) fail('seconds', row);
    const digits = (m[2] || '').padEnd(7, '0');
    const us = Number(m[1]) * 1000000 + Number(digits.slice(0, 6)) + Number(digits[6] >= '5');
    if (us > maxDuration) fail('duration', row);
    return us;
  }

  function read(source) {
    let markerCount = 0, inputCount = 0, columns = 0, nonLinear = false, total = 0;
    const parts = [];
    for (const { fields, count, row } of csv(source)) {
      const [a, b, name] = fields;
      if (!columns && !inputCount && !markerCount && /^start$/i.test(a) && /^end$/i.test(b) &&
          (count === 2 || /^name$/i.test(name))) {
        columns = count;
        continue;
      }
      if (count < 2 || (columns ? count !== columns : count > 3)) fail('columns', row);
      if (!a && !b) fail('seconds', row);
      const start = a ? stamp(a, row) : 0;
      if (!b) { markerCount++; continue; }
      if (++inputCount > maxRows) fail('tooMany');
      const end = stamp(b, row);
      if (end - start < 1000) fail('length', row);
      const last = parts[parts.length - 1];
      if (last && last.end > start) nonLinear = true;
      if (last && last.end === start) last.end = end;
      else parts.push({ start, end, offset: total });
      total += end - start;
      if (total > maxDuration) fail('duration', row);
    }
    if (!parts.length) fail('noRanges');
    return { parts, inputCount, markerCount, nonLinear, length: Math.round(total / 1000) };
  }

  function align(track, timeline) {
    if (track.length > maxCues) fail('tooMany');
    // Store the maximum end within each subtree. A long overlapping cue must
    // not hide a short one, and a repeated clip must get its own review.
    let size = 1;
    while (size < track.length) size *= 2;
    const ends = new Float64Array(size * 2);
    for (let i = 0; i < track.length; i++) {
      const c = track[i];
      if (!Number.isInteger(c.start) || !Number.isInteger(c.end) || c.start < 0 ||
          (i && c.start < track[i - 1].start) || c.end <= c.start ||
          c.end * 1000 > maxDuration || typeof c.text !== 'string') fail('badCue', i + 1);
      ends[size + i] = c.end * 1000;
    }
    for (let i = size - 1; i; i--) ends[i] = Math.max(ends[i * 2], ends[i * 2 + 1]);
    const used = new Set(), lines = [];
    let chars = 0, tiny = 0;
    function visit(node, from, to, range, part) {
      if (from >= track.length || ends[node] <= range.start || track[from].start * 1000 >= range.end) return;
      if (to - from > 1) {
        const mid = (from + to) >> 1;
        visit(node * 2, from, mid, range, part);
        visit(node * 2 + 1, mid, to, range, part);
        return;
      }
      if (lines.length + tiny >= maxCues) fail('tooMany');
      const cue = track[from];
      const lo = Math.max(cue.start * 1000, range.start);
      const hi = Math.min(cue.end * 1000, range.end);
      const start = Math.round((lo - range.start + range.offset) / 1000);
      const end = Math.round((hi - range.start + range.offset) / 1000);
      if (start >= end) { tiny++; return; }
      chars += cue.text.length;
      if (chars > maxChars) fail('largeOutput');
      used.add(from);
      lines.push({ start, end, text: cue.text, index: from, part,
        review: lo !== cue.start * 1000 || hi !== cue.end * 1000 });
    }
    timeline.parts.forEach((p, i) => visit(1, 0, size, p, i));
    return { lines, dropped: track.length - used.size, tiny };
  }

  return Object.freeze({ read, align });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Retime;
