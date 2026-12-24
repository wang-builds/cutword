// Run: node web/engine.test.cjs
'use strict';
const assert = require('node:assert/strict');
const Cuts = require('./engine.js');
const cue = (start, end, text = '字幕') => ({ start, end, text });
const moved = (index, start, end, review, text = '字幕') => ({ start, end, text, index, review });
const span = (start, end) => ({ start, end });
const right = '00:00:00,000 --> 00:00:01,000';
const later = '00:00:01,000 --> 00:00:02,000';
const max = 359999999;

function test(name, fn) {
  fn();
  console.log('ok -', name);
}

test('integer clocks, limits and display', () => {
  assert.equal(Cuts.time(0), '00:00:00.000');
  assert.equal(Cuts.time(3600123), '01:00:00.123');
  assert.equal(Cuts.time(max), '99:59:59.999');
  for (const n of [-1, 0.01, NaN, Infinity, max + 1, '100']) {
    assert.throws(() => Cuts.time(n), RangeError);
  }
});

test('UTF-8 BOM, CRLF, multiline text, duplicate numbers and same start', () => {
  const source = '\uFEFF1\r\n' + right + '\r\n早上好 🌤\r\n  hello  \r\n\r\n' +
    '1\r\n' + right + '\r\n早上好 🌤\r\n  hello  \r\n\r\n' + later + '\r\n2';
  const c = cue(0, 1000, '早上好 🌤\n  hello  ');
  assert.deepEqual(Cuts.parse(source), [c, c, cue(1000, 2000, '2')]);
  assert.deepEqual(Cuts.parse('42\n' + right + ' X1:20 X2:40 Y1:5 Y2:6\na'), [cue(0, 1000, 'a')]);
});

test('basic WebVTT header, identifiers, comments, settings and timestamp variants', () => {
  const src = '\uFEFFWEBVTT demo\nKind: captions\nLanguage: en\n\n' +
    'NOTE paragraph\nsecond line\n\nabc-4\n00:01.012 --> 00:02.999 align:start position:20%,line-left\n' +
    'A &amp; B\n字幕\n\nNOTE\ncomment\n\n01:01:30.000 --> 99:59:59.999 line:80%\nTest';
  const parsed = Cuts.parse(src);
  assert.deepEqual(parsed, [cue(1012, 2999, 'A &amp; B\n字幕'), cue(3690000, max, 'Test')]);
  for (const f of ['vtt', 'srt']) assert.deepEqual(Cuts.parse(Cuts.serialize(parsed, f)), parsed);
});

test('malformed cues fail with a location, including a bad final block', () => {
  for (const bad of [
    '', '\r\n', 'WEBVTT\n\n', 'no timestamp', '1', '1\n\n' + right + '\nbody',
    right, right + '\n   ', right + '\n\n2\n' + later + '\ntext',
    right + '\nx\n2\n' + later + '\ny', right + '\nx\n\nmissing timing',
    right + '\na\n\n2\n' + later, right + '\nabc\u0000', right + '\nbad\uFFFD',
    '00:00:01,000 --> 00:00:00,999\nx', '00:00:01,000 --> 00:00:01,000\nx',
    '00:00:04,000 --> 100:00:00,000\nx', '00:00:04,000 --> 99:60:00,000\nx',
    '00:00:04,000 --> 00:00:60,000\nx', '00:00:04,000 --> 00:00:13,12\nx',
    '00:00:00,100 -> 00:00:04,002\nx', later + '\ny\n\n' + right + '\nx',
    'WEBVTT\n00:00.000 --> 00:02.000\nx',
    'WEBVTT\n\nNOTE\n00:00.000 --> 00:02.000\nx',
    'WEBVTT\n\n00:00.000 --> 00:02.000 bad settings\nx',
    'WEBVTT\n\n00:00.000 --> 00:02.000\nx<00:01.000>z'
  ]) assert.throws(() => Cuts.parse(bad), /line \d+/i, JSON.stringify(bad));
});

test('union of touching, overlapping, contained and repeated selected cuts', () => {
  const track = [
    cue(10, 40), cue(10, 20), cue(13, 15), cue(20, 30), cue(27, 35),
    cue(29, 36), cue(32, 36), cue(37, 38), cue(50, 60), cue(50, 60)
  ];
  const other = [cue(0, 10), cue(9, 12), cue(10, 35), cue(12, 20), cue(24, 39),
    cue(35, 37), cue(36, 38), cue(37, 38), cue(38, 70)];
  const frozen = JSON.stringify([track, other]);
  const result = Cuts.plan(track, other, new Set([7, 4, 1, 3]), 80);
  assert.deepEqual(result.cuts, [span(10, 35), span(37, 38)]);
  assert.deepEqual(result.keep, [span(0, 10), span(35, 37), span(38, 80)]);
  assert.equal(result.length, 54);
  assert.deepEqual(result.primary, [
    moved(0, 10, 14, true), moved(5, 10, 11, true), moved(6, 10, 11, true),
    moved(8, 24, 34, false), moved(9, 24, 34, false)
  ]);
  assert.deepEqual(result.secondary, [
    moved(0, 0, 10, false), moved(1, 9, 10, true), moved(4, 10, 13, true),
    moved(5, 10, 12, false), moved(6, 11, 12, true), moved(8, 12, 44, false)
  ]);
  assert.equal(JSON.stringify([track, other]), frozen);
});

test('keeps uncovered silence, including either end, even when all subtitles are removed', () => {
  const c = [cue(1, 2), cue(3, 4)];
  const all = new Set([0, 1]);
  assert.deepEqual(Cuts.plan(c, undefined, all, 6), {
    cuts: [span(1, 2), span(3, 4)], keep: [span(0, 1), span(2, 3), span(4, 6)],
    length: 4, primary: [], secondary: []
  });
  assert.deepEqual(Cuts.plan([cue(0, 20), cue(19, 39)], c, all, 39), {
    cuts: [span(0, 39)], keep: [], length: 0, primary: [], secondary: []
  });
  assert.deepEqual(Cuts.plan([], [], new Set(), 0).keep, []);
  const none = Cuts.plan(c, undefined, undefined, 9);
  assert.deepEqual(none.keep, [span(0, 9)]);
  assert.deepEqual(none.primary, [moved(0, 1, 2, false), moved(1, 3, 4, false)]);
});

test('no rounded losses at adjacent millisecond boundaries', () => {
  const track = [cue(0, 1), cue(1, max - 1), cue(max - 1, max)];
  const result = Cuts.plan(track, [cue(0, max)], new Set([0, 2]), max);
  assert.deepEqual(result.primary, [moved(1, 0, max - 2, false)]);
  assert.deepEqual(result.secondary, [moved(0, 0, max - 2, true)]);
  assert.equal(result.length, max - 2);
});

test('bad cue arrays, duration and stale selection are rejected', () => {
  const c = [cue(0, 3)];
  for (const n of [-1, 1, 1.2, NaN, '0']) assert.throws(() => Cuts.plan(c, [], new Set([n]), 4));
  for (const d of [undefined, -9, Infinity, 0.6, 1, max + 1]) assert.throws(() => Cuts.plan(c, [], new Set(), d));
  for (const broken of [[cue(3, 2)], [cue(2, 5)], [cue(2, 3), cue(0, 1)], [cue(1, 2, '')]]) {
    assert.throws(() => Cuts.plan(c, broken, new Set(), 3));
    assert.throws(() => Cuts.plan(broken, c, new Set(), 3));
  }
});

test('export numbering, newlines, clocks, no leaked review metadata', () => {
  const rows = [moved(5, 1234, 2500, true, '中\n文'), moved(8, 2500, 4040, false, 'b')];
  assert.equal(Cuts.serialize(rows, 'srt'),
    '1\n00:00:01,234 --> 00:00:02,500\n中\n文\n\n2\n00:00:02,500 --> 00:00:04,040\nb\n');
  assert.equal(Cuts.serialize(rows, 'vtt'),
    'WEBVTT\n\n00:00:01.234 --> 00:00:02.500\n中\n文\n\n00:00:02.500 --> 00:00:04.040\nb\n');
  assert.equal(Cuts.serialize([], 'srt'), '');
  assert.equal(Cuts.serialize([], 'vtt'), 'WEBVTT\n\n');
  assert.throws(() => Cuts.serialize(rows, 'ass'));
  assert.throws(() => Cuts.serialize([cue(3, 4, 'a\n\nb')]));
});

test('500 deterministic comparisons against a per-millisecond playback mask', () => {
  let seed = 41;
  function rand(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % n;
  }
  const duration = 80;
  const make = () => Array.from({length: rand(12) + 1}, (_, i) => {
    const start = rand(duration);
    return cue(start, start + 1 + rand(duration - start), 'c' + i);
  }).sort((a, b) => a.start - b.start);
  for (let pass = 0; pass < 500; pass++) {
    const a = make(), b = make(), removed = new Set();
    const mask = Array(duration).fill(1);
    a.forEach(({ start, end }, i) => {
      if (rand(3) === 0) {
        removed.add(i);
        mask.fill(0, start, end);
      }
    });
    const oracle = track => track.flatMap(({ start, end, text }, i) => {
      const kept = mask.slice(start, end).filter(Boolean).length;
      const begin = mask.slice(0, start).filter(Boolean).length;
      return kept ? [moved(i, begin, begin + kept, kept !== end - start, text)] : [];
    });
    const p = Cuts.plan(a, b, removed, duration);
    assert.deepEqual(p.primary, oracle(a));
    assert.deepEqual(p.secondary, oracle(b));
    assert.equal(p.length, mask.filter(Boolean).length);
    for (const field of ['keep', 'cuts']) {
      const actual = Array(duration).fill(0);
      for (const r of p[field]) actual.fill(1, r.start, r.end);
      assert.deepEqual(actual, field === 'keep' ? mask : mask.map(v => 1 - v));
    }
  }
});

test('50,000 cues with 25,000 disjoint edits, parse-to-export', () => {
  const rows = Array.from({length: 50000}, (_, i) => cue(i * 2000, i * 2000 + 1500, String(i)));
  const indexes = new Set(Array.from({length: 25000}, (_, i) => i * 2));
  const parsed = Cuts.parse(Cuts.serialize(rows, 'srt'));
  const result = Cuts.plan(parsed, rows, indexes, 100000000);
  assert.equal(result.length, 62500000);
  assert.equal(result.cuts.length, 25000);
  assert.equal(result.primary.length, 25000);
  const restored = Cuts.parse(Cuts.serialize(result.secondary, 'vtt'));
  assert.equal(restored.length, 25000);
  assert.deepEqual(restored[24999], cue(62498000, 62499500, '49999'));
});
