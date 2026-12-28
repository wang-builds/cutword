'use strict';
const assert = require('node:assert/strict');
const Cuts = require('./engine.js');
const { csv } = require('./exports.js');
const { read, align } = require('./retime.js');
const cue = (start, end, text = '•') => ({ start, end, text });
function test(name, fn) { fn(); console.log('ok -', name); }

test('Seconds CSV: BOM, metadata, marker, multiline quoted label, empty first start', () => {
  const s = read('\uFEFFStart,End,Name,Color\r\n,4,"引号""和逗号,\n第二行",pink\r\n5,,Marker,red\r\n7,12,Last,');
  assert.deepEqual(s.parts, [{start:0,end:4000000,offset:0},{start:7000000,end:12000000,offset:4000000}]);
  assert.equal(s.markerCount, 1);
  assert.equal(s.length, 9000);
  assert.equal(s.nonLinear, false);
  assert.ok(!JSON.stringify(s).includes('pink'));
  assert.equal(read(csv([{start:0,end:4000},{start:7000,end:12000}])).length,9000);
});

test('Adjacent segments are not cuts; clips and reordered repetitions are independent', () => {
  const kept = read('0,1\n1,4\n7,12');
  const subtitles = [cue(500,2000),cue(3800,7100),cue(4000,7000),cue(6000,8000),
    cue(7000,8400),cue(9250,10000),cue(12000,15000)];
  const {lines,dropped}=align(subtitles,kept);
  assert.equal(dropped,2);
  assert.deepEqual(lines.map(c=>[c.start,c.end,c.index,c.review]), [
    [500,2000,0,false],[3800,4000,1,true],[4000,4100,1,true],[4000,5000,3,true],
    [4000,5400,4,false],[6250,7000,5,false]
  ]);
  const shuffled=read('7,12\n0,4\n0,4');
  assert.ok(shuffled.nonLinear);
  const result=align([cue(500,2000),cue(9000,13000)],shuffled);
  assert.deepEqual(result.lines.map(c=>[c.start,c.end,c.index,c.part]),[[2000,5000,1,0],[5500,7000,0,1],[9500,11000,0,2]]);
  assert.deepEqual(Cuts.parse(Cuts.serialize(result.lines)).map(c=>c.start),[2000,5500,9500]);
});

test('Use cumulative microseconds, not independently rounded clip lengths',()=>{
  const list=read(Array(1000).fill('0.31,0.333333333333333,').join('\n'));
  assert.equal(list.length,23333);
  const out=align([cue(0,1000)],list);
  assert.equal(out.lines.at(-1).end,list.length);
  assert.ok(out.lines.slice(1).every((c,i)=>out.lines[i].end===c.start));
  const small=align([cue(0,2000)],read('1.9998,5.001'));
  assert.equal(small.tiny,1);
  assert.equal(small.lines.length,0);
});

test('Fail closed on ambiguous segments or excessive output',()=>{
  for(const text of ['', '0,', ',,', 'Start,End,Name\n0,5', '0;2;label','-1,2',
   '0,NaN','0,3:44', '2,1', '0,0.0001','0,360000', '0,4,un"closed', '0,4,"unclosed',
   '3,5,"tag"x', '5,,Ignored', '1,2,3,4', '0,2,\0','0,3,\uFFFD','0,200000\n0,200000','0,3,'.repeat(260),
   '0,1\n'.repeat(10001), ' '.repeat(1000001)]) assert.throws(()=>read(text),Error);
  assert.throws(()=>align([cue(5,90),cue(2,4)],read('0,5')),/badCue/);
  assert.throws(()=>align([cue(0,1000,'N'.repeat(9000))],read('0,1\n'.repeat(1000))),/largeOutput/);
  assert.throws(()=>align(Array(100).fill(cue(0,1000)),read('0,1\n'.repeat(600))),/tooMany/);
});

test('Seeded reference check: two tracks, overlaps, shuffled and repeated clips',()=>{
  let seed=167;
  function random(limit){seed= (Math.imul(seed,1664525)+1013904223)>>>0;return seed%limit}
  for(let trial=0;trial<350;trial++){
    const ss=Array.from({length:1+random(22)},()=>{let a=random(250);return [a,a+1+random(16)]});
    const s=read(ss.map(([a,b])=>a/1000+','+b/1000).join('\n'));
    for(let track=0;track<2;track++){
      const tc=Array.from({length:random(50)},()=>{const a=random(250);return cue(a,a+1+random(100))}).sort((a,b)=>a.start-b.start);
      // Expand the kept input to its individual millisecond positions.
      const ticks=ss.flatMap(([a,b])=>Array.from({length:b-a},(_,k)=>k+a));
      const expected=[];
      tc.forEach((c,i)=>{
        let active=null;
        ticks.forEach((t,j)=>{
          if(t<c.start||t>=c.end){active=null;return}
          if(!active||ticks[j-1]+1!==t){active=[j,j+1,i];expected.push(active)}
          else active[1]=j+1;
        });
      });
      expected.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
      const out=align(tc,s);
      assert.deepEqual(out.lines.map(c=>[c.start,c.end,c.index]),expected);
      assert.ok(out.lines.every(c=>c.end<=ticks.length&&c.review===(c.end-c.start<tc[c.index].end-tc[c.index].start)));
    }
  }
});
