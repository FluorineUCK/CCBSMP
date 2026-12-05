const test=require('node:test');
const assert=require('node:assert/strict');
const pests=require('./pests-core.js');
const cfg={enabled:true,entityTypes:['spawn:stickbug'],maxEntitiesPerSweep:500,manualCooldownMillis:300000};
function fixture(){
 const disk={},events=[];let now=1;
 const host={now:()=>now,read:n=>disk[n]??null,write:(n,v)=>{events.push('write:'+n);disk[n]=structuredClone(v)},
 summary:()=>disk['last.json']?{id:disk['last.json'].id,count:disk['last.json'].entries.length}:null,
 rotateLast:()=>{events.push('rotateLast');disk['previous.json']=structuredClone(disk['last.json'])},
 saveSummary:()=>{},
 remove:n=>{events.push('remove:'+n);delete disk[n]},audit:e=>events.push('audit:'+e.type),
 collect:()=>({selected:[{entity:{id:1},record:{uuid:'one',type:'spawn:stickbug',snbt:'{id:"spawn:stickbug"}'}}],scanned:1,protected:0}),
 discard:e=>events.push('discard:'+e.id),flush:()=>events.push('flush'),notice:()=>assert.fail('must be silent')};
 return {host,disk,events,setTime:t=>now=t};
}
test('run is immediate and silent; durable NBT precedes discard; flush precedes completion',()=>{
 const f=fixture(),c=pests.create(f.host,cfg);const r=c.run();
 assert.equal(r.removed,1);assert.equal(c.status().blocked,false);
 assert.ok(f.events.indexOf('write:pending.json')<f.events.indexOf('discard:1'));
 assert.ok(f.events.indexOf('flush')<f.events.indexOf('write:last.json'));
 assert.equal(f.disk['last.json'].entries[0].snbt,'{id:"spawn:stickbug"}');
 assert.equal(f.disk['pending.json'],undefined);
});
test('allowlist protects named/owned/persistent/leashed/riding/tagged mobs and non-mobs',()=>{
 const base={type:'spawn:stickbug',mob:true};
 assert.equal(pests.reason(base,cfg),null);
 for(const field of ['named','owned','persistent','tamed','leashed','riding','passengers','tagged','fromBucket','removed'])
  assert.notEqual(pests.reason({...base,[field]:true},cfg),null,field);
 assert.notEqual(pests.reason({...base,type:'minecraft:cow'},cfg),null);
 assert.notEqual(pests.reason({...base,mob:false},cfg),null);
});
test('named mobs remain excluded regardless of configurable allowlist contents',()=>{
 for(const type of ['spawn:stickbug','minecraft:cow'])
  assert.equal(pests.reason({type,mob:true,named:true},{...cfg,entityTypes:[type]}),'named');
});
test('adapter uses standard logging only and does not use the old user-facing prefix',()=>{
 const text=require('node:fs').readFileSync(require('node:path').join(__dirname,'pests-minecraft.js'),'utf8');
 assert.doesNotMatch(text,/audit\.jsonl|audit\.previous\.jsonl|cfg\.auditRotateBytes/);
 assert.doesNotMatch(text,/\[杀虫\]|\[CCBPests\]/);
 assert.match(text,/console\.info\('\[扫地阿姨\]/);
});
test('players share a durable cooldown, while panel/admin may bypass it',()=>{
 const f=fixture();let c=pests.create(f.host,cfg);c.run(true);
 assert.throws(()=>c.run(true),/冷却/);
 c=pests.create(f.host,cfg);assert.throws(()=>c.run(true),/冷却/);
 c.run(false);f.setTime(300002);assert.equal(c.run(true).removed,1);
});
test('disk failure removes nothing; incomplete removal/save blocks restart retries',()=>{
 for(const where of ['write','discard','flush']){
  const f=fixture();f.host[where]=()=>{throw Error('injected '+where)};
  const c=pests.create(f.host,cfg);assert.throws(()=>c.run());assert.equal(c.status().blocked,true);
  if(where==='write')assert.ok(!f.events.some(e=>e.startsWith('discard')));
  else assert.equal(pests.create(f.host,cfg).status().blocked,true);
 }
});
test('empty scan retains last nonempty archive; configured maximum rejects before removal',()=>{
 const f=fixture(),c=pests.create(f.host,cfg);c.run();const old=structuredClone(f.disk['last.json']);
 f.host.collect=()=>({selected:[],scanned:4,protected:4});assert.equal(c.run().removed,0);assert.deepEqual(f.disk['last.json'],old);
 const g=fixture();g.host.collect=()=>({selected:Array(501).fill({}),scanned:501,protected:0});
 assert.throws(()=>pests.create(g.host,cfg).run(),/上限/);assert.ok(!g.events.some(e=>e.startsWith('discard')));
});

test('core never reads full last and rotates archive through host, retaining only summary',()=>{
 const f=fixture();f.disk['last.json']={id:'old',entries:[{snbt:'x'.repeat(100000)}]};
 const read=f.host.read;f.host.read=n=>{assert.notEqual(n,'last.json');return read(n)};
 const c=pests.create(f.host,cfg);assert.equal(c.status().removed,1);c.run(false);
 assert.equal(f.disk['previous.json'].entries[0].snbt.length,100000);
 assert.ok(f.events.indexOf('rotateLast')<f.events.indexOf('write:last.json'));
});
test('record budget rejects oversized aggregate before removal',()=>{
 const f=fixture();f.host.collect=()=>({selected:[{record:{snbt:'x'.repeat(2000)},entity:{id:1}}],scanned:1,protected:0});
 assert.throws(()=>pests.create(f.host,{...cfg,maxSnapshotBytes:1024}).run(),/上限/);
 assert.ok(!f.events.some(e=>e.startsWith('discard')));
});
test('rotation/summary commit failures leave pending and block reload without reading full archive',()=>{
 for(const operation of ['rotateLast','saveSummary']){
  const f=fixture();f.disk['last.json']={id:'old',entries:[{snbt:'preserve'}]};
  f.host[operation]=()=>{throw Error('injected '+operation)};
  assert.throws(()=>pests.create(f.host,cfg).run(false));
  assert.ok(f.disk['pending.json']);
  f.host.summary=()=>assert.fail('blocked restart must not load archive');
  assert.equal(pests.create(f.host,cfg).status().blocked,true);
 }
});
