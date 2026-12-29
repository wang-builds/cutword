'use strict';
const assert = require('node:assert/strict');
const Cuts = require('./engine.js');
const Help = require('./caption-help.js');

const first = '00:00:00,000 --> 00:00:02,000';
const second = '00:00:01,500 --> 00:00:03,000';
const main = '1\n' + first + '\n甲🦦';
const pair = main + '\n2\n' + second + '\n乙';
const vtt = 'WEBVTT\n\n00:00.000 --> 00:02.000\n甲';
const fixtures = [
  [pair, 'joinedNumber', 5, 4],
  ['\uFEFF\n' + pair.replaceAll('\n','\r\n'), 'joinedNumber', 6, 5],
  [main + '\n' + second + '\n乙', 'joined', 4],
  [first + '\n23\n' + second + '\n乙', 'joined', 3],
  [vtt + '\n转场\n00:01.500 --> 00:03.000\n乙', 'joined', 6],
  [first + '\n' + second + '\n乙', 'noBody', 2],
  [main + '\nsecret --> text', 'arrow', 4],
  [main + '\n\n7', 'srtRange', 5],
  ['WEBVTT\n\nid\nno timing', 'vttRange', 4],
  ['00:01,000 --> 00:00:01,500\n甲', 'srtClock', 1],
  ['WEBVTT\n\n00:01,000 --> 00:01.500\n甲', 'vttClock', 3],
  ['WEBVTT --> broken', 'header', 1],
  ['WEBVTT\n00:00.000 --> 00:01.000\n甲', 'headerBlank', 2],
  ['WEBVTT\n\nNOTE hello\n00:00.000 --> 00:01.000\n甲', 'note', 4],
  [vtt + '<00:01.000>', 'karaoke', 4],
  [first + ' extra\n甲','settings',1],
  [first + '\n \n','emptyCue',1],
  [first.replace('02,000','00,000') + '\n甲','duration',1],
  [second + '\n甲\n\n' + first + '\n乙','order',4],
  [main + '\n\0','encoding',4],
  ['\n\n','emptyFile',1]
];

for (const [text, reason, line, jump = line] of fixtures) {
  assert.throws(() => Cuts.parse(text), err => {
    assert.equal(err.captionIssue, reason);
    assert.equal(err.captionLine, line);
    const zh = Help.forTrack(err, '第二轨 · ', false, 'p2');
    assert.equal(zh.pasteId, 'p2');
    assert.equal(zh.jumpLine, jump);
    assert.match(zh.message, new RegExp('第 ' + line + ' 行'));
    assert.doesNotMatch(zh.message, /Line |Cue |secret|甲|🦦/);
    const en = Help.forTrack(err, 'Main · ', true, null);
    assert.ok(en.message.includes(err.message));
    assert.doesNotMatch(en.message, /secret|甲|🦦/);
    assert.match(en.message, /choose it again/);
    assert.equal(en.jumpLine, undefined);
    assert.equal(en.pasteId, undefined);
    const raw = text.replace(/\r\n?/g, '\n');
    const at = Help.offset(raw, jump);
    assert.equal(raw.slice(0, at).split('\n').length, jump);
    assert.ok(at === 0 || raw[at - 1] === '\n');
    return true;
  }, reason);
}
assert.equal(Help.offset('a\nb',50),3);
assert.equal(Help.forTrack(new Error('Pick one source'), 'Main · ', true, 'p1').message, 'Main · Pick one source');
assert.equal(Cuts.parse(main + '\n2\n下一行')[0].text, '甲🦦\n2\n下一行');
assert.equal(Cuts.parse(main + '\n\n2\n' + second + '\n乙').length,2);
assert.equal(Cuts.parse(vtt + '\n\nid\n00:02.100 --> 00:02.700\n乙').length,2);
console.log('ok - ' + fixtures.length + ' caption error cases, two languages, offsets and valid overlapping/multiline cues');
