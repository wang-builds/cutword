'use strict';

const assert = require('node:assert/strict');
const CutFiles = require('./exports.js');

const keep = Object.freeze([
  Object.freeze({ start: 0, end: 1500, label: 'Private text' }),
  Object.freeze({ start: 2394, end: 3012 }),
  Object.freeze({ start: 3012, end: 3600001 })
]);
assert.equal(CutFiles.csv(keep), '0.000,1.500,Keep 001\n2.394,3.012,Keep 002\n3.012,3600.001,Keep 003\n');
const single = [{ start: 1200, end: 4500 }];
assert.equal(CutFiles.csv(single), '1.200,4.500,Keep 001\n');
for (const invalid of [
  undefined, [], [null], [{ start: 3, end: 3 }], [{ start: 500, end: 300 }],
  [{ start: -1, end: 100 }], [{ start: '0', end: 99 }], [{ start: 0, end: NaN }],
  [{ start: 0.5, end: 30 }], [{ start: 0, end: Infinity }],
  [{ start: 0, end: Number.MAX_SAFE_INTEGER }],
  [{ start: 0, end: 2 }, { start: 1, end: 10 }],
  [{ start: 500, end: 800 }, { start: 0, end: 400 }],
  [{ start: '0;movie=not-allowed', end: 30 }]
]) {
  assert.throws(() => CutFiles.csv(invalid), RangeError);
  assert.throws(() => CutFiles.filter(invalid, true), RangeError);
}

for (const audio of [true, false]) {
  const cmd = CutFiles.command(audio);
  assert.match(cmd, /^ffmpeg -n -i input\.mp4 -filter_complex_script cut\.ffscript -map "\[vout\]"/);
  assert.match(cmd, / edited\.mp4$/);
  assert.equal(cmd.includes('-map "[aout]"'), audio);
  assert.equal(cmd.includes(' -an '), !audio);
  for (const ranges of [single, keep]) {
    const graph = CutFiles.filter(ranges, audio);
    assert.equal((graph.match(/\[vout\]/g) || []).length, 1);
    assert.equal((graph.match(/\[aout\]/g) || []).length, Number(audio));
    assert.equal((graph.match(/atrim=/g) || []).length, audio ? ranges.length : 0);
    assert.equal(graph.includes('[0:a:0]'), audio);
    assert.equal(graph.includes('concat='), audio && ranges.length > 1);
    assert.doesNotMatch(graph, /Private text/);
  }
}
assert.match(CutFiles.filter(single, true), /trim=start=1\.200:end=4\.500/);
assert.match(CutFiles.filter(keep, false), /gte\(pts,2394000\)\*lt\(pts,3012000\)/);
assert.match(CutFiles.filter(keep, false), /if\(lt\(PTS,2394000\),0,/);
console.log('CutFiles OK: numeric boundaries, CSV, fixed file names, audio selection, single and multiple ranges.');

// Optional integration test: node exports.test.cjs <existing-22s-or-longer-AV.mp4> <work-dir>
// The caller supplies a 30 fps, zero-start, H.264/AAC sample. The source is never modified.
// A fresh test directory is created below work-dir and removed on completion.
if (process.argv.length > 2) {
  const fs = require('node:fs');
  const path = require('node:path');
  const { execFileSync } = require('node:child_process');
  const source = fs.realpathSync(process.argv[2]);
  const cwd = fs.mkdtempSync(path.join(fs.realpathSync(process.argv[3]), 'cutfiles-'));
  const run = (binary, args) => execFileSync(binary, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    const sets = [
      [{ start: 1200, end: 4500 }],
      [{ start: 1357, end: 3452 }, { start: 10008, end: 12300 }, { start: 13587, end: 14444 }],
      Array.from({length: 40}, (_, i) => ({ start: 500 * i + 7, end: 500 * i + 244 }))
    ];
    for (const audio of [true, false]) {
      const input = path.join(cwd, 'input.mp4');
      if (audio) fs.symlinkSync(source, input);
      else run('ffmpeg', ['-n', '-i', source, '-map', '0:v:0', '-c:v', 'copy', '-an', 'input.mp4']);
      for (const set of sets) {
        const file = path.join(cwd, 'edited.mp4');
        const expected = set.reduce((sum, p) => sum + p.end - p.start, 0) / 1000;
        fs.writeFileSync(path.join(cwd, 'cut.ffscript'), CutFiles.filter(set, audio));
        const cmd = CutFiles.command(audio).replaceAll('"', '').split(' ');
        const encode = () => run(cmd[0], cmd.slice(1));
        encode();
        const info = JSON.parse(run('ffprobe', ['-v', 'error', '-of', 'json', '-show_entries',
          'stream=codec_type,codec_name,duration,start_time', 'edited.mp4']));
        assert.deepEqual(info.streams.map(s => s.codec_name), audio ? ['h264', 'aac'] : ['h264']);
        for (const stream of info.streams) {
          assert.ok(Math.abs(Number(stream.start_time)) < 0.001);
          const tolerance = stream.codec_type === 'audio' ? 0.01 : 2 / 30;
          assert.ok(Math.abs(Number(stream.duration) - expected) < tolerance, JSON.stringify(info));
        }
        run('ffmpeg', ['-v', 'error', '-xerror', '-i', 'edited.mp4', '-f', 'null', '-']);
        const original = fs.readFileSync(file);
        assert.throws(encode, /already exists/i);
        assert.deepEqual(fs.readFileSync(file), original);
        console.log({ audio, parts: set.length, expected, seconds: info.streams.map(s => s.duration) });
        fs.unlinkSync(file);
      }
      fs.unlinkSync(input);
    }
  } finally {
    fs.rmSync(cwd, {recursive:true, force:true});
  }
}
