const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
async function run(){
const source = fs.readFileSync('youtube.response.shadowrocket.js', 'utf8');
const exposed = source.replace('return Ki().catch(l=>{srRecord("error",{error:String(l).slice(0,200)});console.log("[YT-SR r3] ERROR "+String(l));F.exit()})', 'globalThis.testApi={ni,Li,Ir,Gi,qr,d,z,F,ii,Pi,Si,srTranslateLyrics};');
assert.notEqual(source, exposed);
const context = vm.createContext({ console, Uint8Array, ArrayBuffer, TextEncoder, TextDecoder,setTimeout:()=>0,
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
assert.equal(Li({child:{nested:item('pagead')}},cache),true,'inspect unknown fields inside decoded children');
assert.equal(Li({child:{nested:item('ordinary content')}},cache),false);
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
await vm.runInContext(source,live); assert.ok(done?.body instanceof Uint8Array);
assert.deepEqual(Array.from(done.body),Array.from(output));
const diagHistory=JSON.parse(stores.get('YT_SR_DIAG_V1'));
assert.equal(diagHistory.at(-1).stage,'processed');
assert.equal(diagHistory.at(-1).endpoint,'browse');
assert.equal(diagHistory.at(-1).seenItems,2);
assert.equal(diagHistory.at(-1).removedItems,1);
assert.ok(!JSON.stringify(diagHistory).includes('redacted'));
for(const property of ['body','bodyBytes']) for(const representation of [input,input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength),Array.from(input)]) {
  let result;
  await vm.runInContext(source,vm.createContext({console,Uint8Array,ArrayBuffer,TextEncoder,TextDecoder,
    $request:{url:'https://youtubei-att.googleapis.com/youtubei/v1/browse?key=redacted',headers:{}},
    $response:{[property]:representation},$persistentStore:{read:()=>null,write:()=>true},$done:v=>{result=v;},
  }));
  assert.deepEqual(Array.from(result.body),Array.from(output));
}
const requestSource=fs.readFileSync('youtube.request.shadowrocket.js','utf8');
const requestExposed=requestSource.replace('try{Et()}catch(e){console.log("[YT-SR r2] REQUEST ERROR "+String(e));R.exit()}', 'globalThis.requestApi=R;');
assert.notEqual(requestSource,requestExposed);
for(const property of ['body','bodyBytes']) {
  const requestContext=vm.createContext({console,Uint8Array,ArrayBuffer,TextEncoder,TextDecoder,
    $request:{url:'https://youtubei-att.googleapis.com/youtubei/v1/log_event',headers:{},[property]:input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength)},
    $response:{},$persistentStore:{read:()=>null,write:()=>true},$done:()=>{},
  });
  vm.runInContext(requestExposed,requestContext);
  assert.deepEqual(Array.from(requestContext.requestApi.request.bodyBytes),Array.from(input));
}
let malformedResult; const captured=[];
await vm.runInContext(source,vm.createContext({console:{log:line=>captured.push(line)},Uint8Array,ArrayBuffer,TextEncoder,TextDecoder,
  $request:{url:'https://youtubei-att.googleapis.com/youtubei/v1/browse',headers:{}},$response:{body:'unexpected text'},
  $persistentStore:{read:()=>null,write:()=>true},$done:v=>{malformedResult=v;},
}));
assert.equal(Object.keys(malformedResult).length,0);
assert.ok(captured.some(line=>line.includes('[YT-SR r3] ERROR')));
const {Pi,Si,srTranslateLyrics}=context.testApi;
const enhancedPlayer={playabilityStatus:{},captions:{captionTracks:[{languageCode:'en',baseUrl:'https://captions.example/test'}],audioTracks:[{captionTrackIndices:[0]}]}};
Si(enhancedPlayer);Pi(enhancedPlayer,'zh-Hans');
assert.equal(enhancedPlayer.playabilityStatus.pictureInPictureRender.pictureInPictureAbility.active,true);
assert.equal(enhancedPlayer.playabilityStatus.backgroundPlayerRender.backgroundAbility.active,true);
assert.equal(enhancedPlayer.captions.captionTracks.at(-1).languageCode,'zh-Hans');
const lyricsFixture=()=>({responseContext:{metadata:{key:'browse_id',value:'MPLYt_test'}},timedLyricsContent:{runs:[{text:'First line'},{text:'Second line'}],footerLabel:'Test source'}});
let lyrics=lyricsFixture();
F.fetch=async()=>({status:200,body:JSON.stringify([[['第一行\n','First line\n'],['第二行','Second line']],null,'en'])});
assert.equal(await srTranslateLyrics(lyrics,{lyricLang:'zh-Hans'}),true);
assert.equal(lyrics.timedLyricsContent.runs[0].text,'First line\n第一行');
lyrics=lyricsFixture();F.fetch=async()=>({status:500,body:''});
assert.equal(await srTranslateLyrics(lyrics,{lyricLang:'zh-Hans'}),false);
assert.equal(lyrics.timedLyricsContent.runs[0].text,'First line');
F.fetch=async()=>({status:200,body:JSON.stringify([[['合并后的一行','First line Second line']],null,'en'])});
assert.equal(await srTranslateLyrics(lyrics,{lyricLang:'zh-Hans'}),false);
assert.equal(lyrics.timedLyricsContent.runs[0].text,'First line');
lyrics=lyricsFixture();lyrics.responseContext.metadata.value='FEwhat_to_watch';
F.fetch=async()=>{throw new Error('must not translate ordinary browse content')};
assert.equal(await srTranslateLyrics(lyrics,{lyricLang:'zh-Hans'}),false);
const config=fs.readFileSync('YouTube.Shadowrocket.sgmodule','utf8');
const pattern=config.match(/youtube.response.sr = .*?pattern=(.*?),requires-body/)[1];
const regex=new RegExp(pattern);
for(const host of ['youtubei.googleapis.com','youtubei-att.googleapis.com']) for(const endpoint of ['browse','browse?key=example','next','player','search','get_watch','config','log_event','reel/reel_watch_sequence']) assert.ok(regex.test('https://'+host+'/youtubei/v1/'+endpoint));
assert.equal(regex.test('https://other.example/youtubei/v1/browse'),false);
for(const file of ['Shadowrocket.conf','YouTube.Shadowrocket.sgmodule']) {
  const text=fs.readFileSync(file,'utf8');
  assert.ok(/^hostname = .*youtubei-att.googleapis.com/m.test(text));
  assert.ok(/^h2 = true$/m.test(text));
  assert.ok(/youtube.request.shadowrocket.js(?:\?v=20261130-r3)?/.test(text));
  assert.ok(/youtube.response.shadowrocket.js(?:\?v=20261130-r3)?/.test(text));
}
console.log('PASS: binary browse roundtrip, simulated full Shadowrocket invocation, small ads, mixed fields, stale caches, normal videos, Shorts and URL coverage.');
console.log('Real iPhone / live YouTube traffic not tested.');
console.log('PASS: picture-in-picture, background playback, zh-Hans captions, lyrics translation and original-lyrics preservation on failure/misalignment.');
const diagnosticSource=fs.readFileSync('youtube.diagnostics.shadowrocket.js','utf8');
for(const stored of [null,'invalid-json',JSON.stringify([{stage:'processed',endpoint:'browse',error:'<script>bad()</script>',Cookie:'secret-cookie'}])]) {
  let page;
  vm.runInNewContext(diagnosticSource,{$request:{url:'http://example.com/yt-sr-diagnostics'},$persistentStore:{read:()=>stored},$done:value=>{page=value;}});
  assert.equal(page.response.status,200);
  assert.ok(page.response.body.includes('YouTube 本机诊断 r4'));
  assert.ok(!page.response.body.includes('secret-cookie'));
  assert.ok(!page.response.body.includes('<script>bad()'));
  assert.equal(page.response.headers['Cache-Control'],'no-store');
}
let unrelatedPage;
vm.runInNewContext(diagnosticSource,{$request:{url:'http://example.com/other'},$done:value=>{unrelatedPage=value;}});
assert.equal(Object.keys(unrelatedPage).length,0);
console.log('PASS: on-device diagnostics with empty/broken storage, field allowlist, HTML escaping and exact URL scope.');
}
run().catch(error=>{console.error(error.stack);process.exitCode=1});
