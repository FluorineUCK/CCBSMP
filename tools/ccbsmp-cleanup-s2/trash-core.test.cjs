const test=require('node:test');
const assert=require('node:assert/strict');
const {create}=require('./trash-core.js');
function fixture(){
 const disk={},events=[],notices=[],audit=[]; let now=0;
 const host={now:()=>now,read:n=>disk[n]?structuredClone(disk[n]):null,
 write:(n,x)=>{events.push('write:'+n);disk[n]=structuredClone(x)},
 markDiscarded:()=>{events.push('removed');disk['discarded.json']=disk['pending.json'];delete disk['pending.json']},
 prepare:xs=>{const index=disk['tombstones.json']||{};for(const x of xs)index[x.record.uuid]=now;host.write('tombstones.json',index)},
 remove:n=>{delete disk[n]},notice:x=>notices.push(x),audit:x=>audit.push(x),
 collect:()=>[],discard:e=>events.push('discard:'+e.uuid),flush:()=>events.push('flush'),
 deliver:(p,e)=>events.push('give:'+e.uuid),canReceive:()=>true,savePlayer:()=>events.push('savePlayer')};
 return {disk,events,notices,audit,host,setTime:t=>now=t};
}
test('10m/5m/10..1 countdown then clean, duplicate start is rejected',()=>{
 const f=fixture(),c=create(f.host,{});
 assert.equal(c.start(),true);assert.equal(c.start(),false);
 f.setTime(300000);c.tick();
 for(let sec=10;sec>=1;sec--){f.setTime(600000-sec*1000);c.tick();c.tick()}
 assert.equal(f.notices.length,12);
 f.setTime(600000);c.tick();
 assert.equal(f.notices.length,13);assert.equal(c.status().countdown,false);
});
test('one shared item is delivered once, including after reloading storage',()=>{
 const f=fixture();f.host.collect=()=>[item()];const c=create(f.host,{});c.sweep();
 const batch=c.status().batch;
 assert.equal(c.claim('Alice',batch,'item1'),true);
 assert.equal(c.claim('Bob',batch,'item1'),false);
 assert.equal(create(f.host,{}).claim('Bob',batch,'item1'),false);
 assert.equal(f.events.filter(x=>x==='give:item1').length,1);
 assert.ok(f.events.indexOf('write:claims.json')<f.events.indexOf('give:item1'));
});
test('full inventory leaves item available; uncertain delivery is locked across reload',()=>{
 const f=fixture();f.host.collect=()=>[item()];const c=create(f.host,{});c.sweep();
 f.host.canReceive=()=>false;assert.equal(c.claim('Alice',c.status().batch,'item1'),false);assert.equal(c.available().length,1);
 f.host.canReceive=()=>true;f.host.deliver=()=>{throw Error('disconnect')};
 assert.throws(()=>c.claim('Alice',c.status().batch,'item1'));
 const restarted=create(f.host,{});assert.equal(restarted.available().length,0);assert.equal(restarted.start(),false);
});
test('uncertain claim freezes other players old menus and all other entries',()=>{
 const f=fixture();f.host.collect=()=>[item('a'),item('b')];const c=create(f.host,{});c.sweep();
 f.host.deliver=()=>{throw Error('save failure')};assert.throws(()=>c.claim('Alice',c.status().batch,'a'));
 assert.equal(c.available().length,0);assert.equal(c.claim('Bob',c.status().batch,'b'),false);
});
test('durable tombstones are prepared before removal',()=>{
 const f=fixture();f.host.collect=()=>[item()];
 f.host.prepare=xs=>f.host.write('tombstones.json',Object.fromEntries(xs.map(x=>[x.record.uuid,1])));
 const c=create(f.host,{});c.sweep();
 assert.ok(f.events.indexOf('write:tombstones.json')<f.events.indexOf('discard:item1'));
 assert.equal(f.disk['tombstones.json'].item1,1);
});
test('old menus cannot claim from a newer batch; countdown can be cancelled',()=>{
 const f=fixture();f.host.collect=()=>[item()];const c=create(f.host,{});c.sweep();const old=c.status().batch;
 f.setTime(100);c.sweep();assert.equal(c.claim('A',old,'item1'),false);
 c.start();c.cancel();f.setTime(1000000);c.tick();assert.equal(c.status().batch,'100');
});
function item(uuid='item1'){return {record:{uuid,dimension:'minecraft:overworld',item:'minecraft:stone',count:3,snbt:'{id:"minecraft:stone",count:3}'},entity:{uuid}}}
function incident(){
 const f=fixture(), created=1797305928045, id=String(created);
 const entries=[1,1,1,2].map((count,i)=>({
   ...item('01234567-89ab-4def-8123-00000000000'+i).record,count,
   snbt:'{id:"minecraft:stone",count:'+count+'}',position:[i,64,1]
 }));
 f.setTime(created+500000);
 f.host.validateRecovery=xs=>{assert.deepEqual(xs,entries)};
 f.disk['pending.json']={schema:1,phase:'prepared',batch:{schema:1,id,created,items:5,entries}};
 f.disk['tombstones.json']=Object.fromEntries(entries.map(e=>[e.uuid,created+90]));
 f.disk['previous-claims.json']={batch:null,entries:{}};
 return {...f,id,entries};
}
test('legacy 4-stack / 5-item pending: inspect, explicitly recover once, then claim normally',()=>{
 const f=incident(), c=create(f.host);
 assert.equal(c.status().blocked,true);
 assert.deepEqual(c.checkRecovery(),{id:f.id,entities:4,items:5,legacy:true,committed:false});
 assert.throws(()=>c.recover('other'));assert.deepEqual(f.events,[]);
 assert.equal(c.recover(f.id).items,5);
 assert.equal(c.status().blocked,false);assert.equal(c.availableCount(),4);
 assert.ok(!f.disk['pending.json']);assert.deepEqual(f.disk['last.json'].entries,f.entries);
 assert.throws(()=>c.recover(f.id));
 assert.ok(!f.events.some(x=>/^(give|discard|flush)/.test(x)));
 assert.equal(c.claim('A',f.id,f.entries[0].uuid),true);
 const reloaded=create(f.host);
 assert.equal(reloaded.availableCount(),3);assert.equal(reloaded.claim('B',f.id,f.entries[0].uuid),false);
});
test('partial removal is never publishable; after all removals an interrupted publication can resume',()=>{
 for(const stage of ['partial','publish','unlock']){
  const f=incident(), batch=f.disk['pending.json'].batch;
  delete f.disk['pending.json'];delete f.disk['tombstones.json'];
  f.setTime(batch.created);
  f.host.collect=()=>batch.entries.map(record=>({record,entity:record}));
  const {write,remove,discard}=f.host;
  if(stage==='partial')f.host.discard=e=>{if(e===batch.entries[1])throw Error(stage);discard(e)};
  if(stage==='publish')f.host.write=(n,x)=>{if(n==='last.json')throw Error(stage);write(n,x)};
  if(stage==='unlock')f.host.remove=()=>{throw Error(stage)};
  assert.throws(()=>create(f.host).sweep(),new RegExp(stage));
  Object.assign(f.host,{write,remove,discard});
  const c=create(f.host);assert.equal(c.status().blocked,true);
  if(stage==='partial'){
   assert.throws(()=>c.recover(f.id));assert.ok(f.disk['pending.json']);assert.equal(c.availableCount(),0);continue;
  }
  assert.ok(f.disk['discarded.json']);
  const result=c.recover(f.id);
  assert.equal(result.legacy,false);assert.equal(result.committed,stage==='unlock');
  assert.equal(create(f.host).availableCount(),4);assert.ok(!f.disk['discarded.json']);
  assert.equal(f.events.filter(e=>e==='write:last.json').length,1);
 }
});
test('recovery rejects corrupt, stale, duplicate, missing or ambiguous evidence without unlocking',()=>{
 for(const corrupt of [
  d=>delete d['tombstones.json'],d=>delete d['tombstones.json'][d['pending.json'].batch.entries[0].uuid],
  d=>d['pending.json'].batch.entries[0].uuid=d['pending.json'].batch.entries[1].uuid,
  d=>d['pending.json'].batch.items++,d=>d['pending.json'].phase='unknown',
  d=>d['discarded.json']=d['pending.json'],
  d=>d['claims.json']={batch:'other',entries:{one:{state:'reserved'}}},
  d=>d['claims.json']={batch:'other',entries:{[d['pending.json'].batch.entries[0].uuid]:{state:'claimed'}}},
  d=>d['last.json']={...d['pending.json'].batch,items:9},
  d=>d['last.json']={...d['pending.json'].batch,id:'newer',created:1797305928050},
  (d,h)=>h.validateRecovery=()=>{throw Error('live UUID or invalid stack')}
 ]){
  const f=incident();corrupt(f.disk,f.host);const c=create(f.host);
  assert.throws(()=>c.recover(f.id),String(corrupt));assert.deepEqual(f.events,[]);assert.ok(f.disk['pending.json']);
  assert.equal(c.status().blocked,true);
 }
});
test('committed batch recovery retains prior claims; failing to unlock can be retried',()=>{
 const f=incident(); f.disk['last.json']=structuredClone(f.disk['pending.json'].batch);
 f.disk['claims.json']={batch:f.id,entries:{[f.entries[0].uuid]:{state:'claimed'}}};
 const c=create(f.host), remove=f.host.remove;
 f.host.remove=()=>{throw Error('io')};assert.throws(()=>c.recover(f.id),/io/);
 assert.equal(c.status().blocked,true);assert.ok(f.disk['pending.json']);
 f.host.remove=remove;c.recover(f.id);
 assert.equal(c.availableCount(),3);assert.equal(c.claim('A',f.id,f.entries[0].uuid),false);
 assert.equal(create(f.host).availableCount(),3);
});
test('archive precedes removal; no world save is needed to publish a batch',()=>{
 const f=fixture();f.host.collect=()=>[item()];const c=create(f.host,{});c.sweep();
 assert.ok(f.events.indexOf('write:pending.json')<f.events.indexOf('discard:item1'));
 assert.ok(!f.events.includes('flush'));
 assert.ok(f.events.indexOf('discard:item1')<f.events.indexOf('write:last.json'));
 assert.equal(c.available().length,1);assert.equal(f.disk['pending.json'],undefined);
});
test('archive failure removes nothing and retains previous batch',()=>{
 const f=fixture();f.host.collect=()=>[item()];f.host.write=()=>{throw Error('disk full')};
 const c=create(f.host,{});assert.throws(()=>c.sweep(),/disk full/);
 assert.ok(!f.events.some(e=>e.startsWith('discard:')));
});
test('failed discard leaves pending transaction and blocks new sweeps across restart',()=>{
 const f=fixture();f.host.collect=()=>[item()];f.host.discard=()=>{throw Error('discard failed')};
 const c=create(f.host,{});assert.throws(()=>c.sweep());assert.ok(f.disk['pending.json']);
 const after=create(f.host,{});assert.equal(after.status().blocked,true);assert.equal(after.start(),false);
});
test('empty sweep preserves last batch, claims and menu, with no persistence calls',()=>{
 const f=fixture(); f.host.collect=()=>[item('a'),item('b')]; const c=create(f.host);
 c.sweep(); const batch=c.status().batch; c.claim('A',batch,'a');
 const before=structuredClone(f.disk), audit=f.audit.length;
 f.setTime(500); f.host.collect=()=>[]; f.events.length=0;
 f.host.beforeReplace=()=>assert.fail('empty sweep closed menu');
 assert.equal(c.sweep().entities,0);
 assert.deepEqual(f.events,[]);assert.deepEqual(f.disk,before);assert.equal(f.audit.length,audit);
 assert.equal(c.status().batch,batch);assert.deepEqual(c.available().map(e=>e.uuid),['b']);
});
test('duplicate entity UUIDs are rejected before preparing or removing anything',()=>{
 const f=fixture(); f.host.collect=()=>[item(),item()];
 assert.throws(()=>create(f.host).sweep(),/UUID/);
 assert.deepEqual(f.events,[]);
});
test('a stale on-disk ledger for an older batch does not mask a newer unclaimed batch',()=>{
 const f=incident();
 f.disk['previous.json']=f.disk['last.json']={schema:1,id:'1234',created:1234,items:0,entries:[]};
 f.disk['previous-claims.json']={batch:'1234',entries:{}};
 f.disk['claims.json']={batch:'1200',entries:{'c0000000-0000-4fff-aaaa-000000000000':{state:'claimed'}}};
 const c=create(f.host);c.recover(f.id);
 assert.equal(c.availableCount(),4);
 assert.equal(create(f.host).availableCount(),4);
});
test('sweep returns summary, keeps immutable record references, and pages only requested entries',()=>{
 const f=fixture(),entries=Array.from({length:110},(_,i)=>item('item'+i));f.host.collect=()=>entries;
 const c=create(f.host,{}),result=c.sweep();
 assert.equal(result.entities,110);assert.equal(result.entries,undefined);
 assert.equal(c.page(2,45).entries.length,20);assert.equal(c.page(2,45).entries[0],entries[90].record);
 assert.equal(c.page(2,45).total,110);assert.equal(c.availableCount(),110);
 c.claim('A',c.status().batch,'item0');assert.equal(c.availableCount(),109);
 assert.equal(c.page(0,45).entries[0].uuid,'item1');
});
test('idle countdown check is constant state and uncertain claims block count and pages',()=>{
 const f=fixture();f.host.collect=()=>[item()];const c=create(f.host,{});c.sweep();
 assert.equal(c.hasCountdown(),false);c.start();assert.equal(c.hasCountdown(),true);c.cancel();
 f.host.deliver=()=>{throw Error('disconnect')};assert.throws(()=>c.claim('A',c.status().batch,'item1'));
 assert.equal(c.availableCount(),0);assert.equal(c.page(0,45).entries.length,0);
 assert.equal(create(f.host,{}).availableCount(),0);
});
