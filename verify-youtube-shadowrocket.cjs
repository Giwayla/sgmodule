const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('youtube.response.shadowrocket.js', 'utf8');
const exposed = source.replace('try{Ki()}catch(l){console.log(String(l)),F.exit()}', 'globalThis.testApi={ni,Li,Ir,Gi,qr,d,z,F};');
assert.notEqual(source, exposed);
const context = vm.createContext({ console, Uint8Array, ArrayBuffer, TextEncoder, TextDecoder,
  $request: {url:'https://youtubei.googleapis.com/youtubei/v1/browse',headers:{}},
  $response: {}, $persistentStore:{read:()=>null,write:()=>true}, $done:()=>{},
});
vm.runInContext(exposed, context);
const {ni,Li,Ir,Gi,qr,d,z,F} = context.testApi;
const bytes = value => new TextEncoder().encode(value);
function item(...payloads) {
  const v = {};
  payloads.forEach((payload,i) => {
    const data=bytes(payload); const prefix=[]; let length=data.length;
    do { prefix.push((length&127)|(length>127?128:0)); length>>>=7; } while(length);
    d.onRead('fixture', v, 100+i, 2, new Uint8Array([...prefix,...data]));
  });
  return v;
}
assert.equal(ni(bytes('pagead')),true);
assert.equal(ni(bytes('pagea')),false);
assert.equal(ni(bytes('normal video')),false);
const cache=Gi(); cache.whiteNo.push(100); cache.blackNo.push(101);
assert.equal(Li(item('pagead'),cache),true,'stale whitelist must not hide ad');
assert.equal(Li(item('normal','normal'),cache),false,'stale blacklist must not remove video');
assert.equal(Li(item('normal','pagead'),cache),true,'inspect later unknown fields');
const normal=item('ordinary video'); const ad=item('https://googleads.g.doubleclick.net/pagead/ads');
const feed={richItemContents:[normal,ad]};
assert.equal(Ir(feed,cache),true); assert.equal(feed.richItemContents.length,1); assert.equal(feed.richItemContents[0],normal);
assert.equal(Li({renderInfo:{layoutRender:{eml:'shorts_shelf.eml'}}},cache),false);
assert.equal(Li({renderInfo:{layoutRender:{eml:'inline_injection_entrypoint_layout.eml|variant'}}},cache),true);
// Find the real browse protobuf path to ItemSectionRenderer for a full binary fixture.
function find(type, seen=new Set()) {
  if(type===z) return [];
  if(seen.has(type)||seen.size>15) return null;
  const next=new Set(seen); next.add(type);
  for(const field of type.fields) if(field.kind==='message') {
    const sub=find(field.T(),next); if(sub) return [field,...sub];
  }
  return null;
}
const route=find(qr); assert.ok(route);
const message=qr.create(); let cursor=message;
for(const field of route) { const child=field.T().create(); cursor[field.localName]=field.repeat?[child]:child; cursor=child; }
cursor.richItemContents=[normal,ad];
const input=qr.toBinary(message); const decoded=qr.fromBinary(input);
assert.equal(Ir(decoded,Gi()),true);
const output=qr.toBinary(decoded); const check=qr.fromBinary(output);
let section=check; for(const field of route) section=field.repeat?section[field.localName][0]:section[field.localName];
assert.equal(section.richItemContents.length,1);
let done;
const stores=new Map();
const live=vm.createContext({console,Uint8Array,ArrayBuffer,TextEncoder,TextDecoder,
  $request:{url:'https://youtubei.googleapis.com/youtubei/v1/browse',headers:{}},
  $response:{body:input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength)},
  $persistentStore:{read:k=>stores.get(k),write:(v,k)=>stores.set(k,v)}, $done:v=>{done=v;},
});
vm.runInContext(source,live); assert.ok(done?.body instanceof Uint8Array);
assert.deepEqual(Array.from(done.body),Array.from(output));
const config=fs.readFileSync('YouTube.Shadowrocket.sgmodule','utf8');
const pattern=config.match(/youtube.response.sr = .*?pattern=(.*?),requires-body/)[1];
const regex=new RegExp(pattern);
for(const endpoint of ['browse','browse?key=example','next','player','search','get_watch','config','log_event','reel/reel_watch_sequence']) assert.ok(regex.test('https://youtubei.googleapis.com/youtubei/v1/'+endpoint));
assert.equal(regex.test('https://other.example/youtubei/v1/browse'),false);
console.log('PASS: binary browse roundtrip, simulated full Shadowrocket invocation, small ads, mixed fields, stale caches, normal videos, Shorts and URL coverage.');
console.log('Real iPhone / live YouTube traffic not tested.');
