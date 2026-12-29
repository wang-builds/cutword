'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'share.js'),'utf8');

async function verify() {
  for (const isSync of [true, false]) {
    const nav = {};
    const button = {};
    const copy = {focus() { this.focused = true; }};
    const document = {getElementById(id) { assert.equal(id,'share'); return copy; }};
    const ctx = { navigator:nav, document, location:{href:'file:///private/example.mp4'} };
    vm.runInNewContext(source, ctx);
    ctx.setupDemoShare(button, true, isSync);
    assert.equal(button.hidden,true);
    for (const english of [true, false, true]) {
      const calls=[];
      nav.share = async data=>calls.push(data);
      ctx.setupDemoShare(button,english,isSync);
      assert.equal(button.hidden,false);
      assert.equal(calls.length,0);
      await button.onclick();
      assert.equal(calls.length,1);
      const data=calls[0];
      assert.deepEqual(Object.keys(data).sort(),['text','title','url']);
      assert.equal(data.url,'https://wang-builds.github.io/cutword/'+(isSync?'sync.html':'')+(english?'#en':'#zh'));
      for (const label of [data.title,data.text]) assert.match(label,english?/Yang He/:/贺洋/);
      assert.doesNotMatch(JSON.stringify(data),/private|example\.mp4/);
      nav.share = async()=>{throw {name:'AbortError'};};
      await button.onclick();
      assert.equal(button.hidden,false);
      assert.equal(copy.focused,undefined);
    }
    nav.share = async()=>{throw {name:'NotAllowedError'};};
    await button.onclick();
    assert.equal(button.hidden,true);
    assert.equal(copy.focused,true);
    assert.match(copy.textContent,/Copy demo link/);
  }
}
verify().then(()=>console.log('Fixed demo links, language changes, cancellation, permission denial and offline privacy OK.')).catch(e=>{console.error(e);process.exit(1);});
