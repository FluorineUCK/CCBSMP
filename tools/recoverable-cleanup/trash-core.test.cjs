const test=require('node:test');
const assert=require('node:assert/strict');
const {create}=require('./trash-core.js');
function fixture(){
 const disk={},events=[],notices=[],audit=[]; let now=0;
 const host={now:()=>now,read:n=>disk[n]?structuredClone(disk[n]):null,
 write:(n,x)=>{events.push('write:'+n);disk[n]=structuredClone(x)},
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
test('durable tombstones are prepared before removal even if world flush silently fails',()=>{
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
test('archive precedes removal; world flush precedes making new batch available',()=>{
 const f=fixture();f.host.collect=()=>[item()];const c=create(f.host,{});c.sweep();
 assert.ok(f.events.indexOf('write:pending.json')<f.events.indexOf('discard:item1'));
 assert.ok(f.events.indexOf('flush')<f.events.indexOf('write:last.json'));
 assert.equal(c.available().length,1);assert.equal(f.disk['pending.json'],undefined);
});
test('archive failure removes nothing and retains previous batch',()=>{
 const f=fixture();f.host.collect=()=>[item()];f.host.write=()=>{throw Error('disk full')};
 const c=create(f.host,{});assert.throws(()=>c.sweep(),/disk full/);
 assert.ok(!f.events.some(e=>e.startsWith('discard:')));
});
test('failed world flush leaves pending transaction and blocks recovery across restart',()=>{
 const f=fixture();f.host.collect=()=>[item()];f.host.flush=()=>{throw Error('save failed')};
 const c=create(f.host,{});assert.throws(()=>c.sweep());assert.ok(f.disk['pending.json']);
 const after=create(f.host,{});assert.equal(after.status().blocked,true);assert.equal(after.start(),false);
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
