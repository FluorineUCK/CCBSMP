// Historical pre-sync local implementation regression; not production snapshot coverage.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pack = path.join(__dirname, './season1-20261205/pre-sync/pack/kubejs');
function fixture() {
  const state = new Map(), queue = []; let spawn;
  const pd = {contains: k => state.has(k), getInt: k => state.get(k) || 0,
    putInt: (k,v) => state.set(k,v), getBoolean: k => !!state.get(k),
    putBoolean: (k,v) => state.set(k,v), getString: k => state.get(k) || '', putString: (k,v) => state.set(k,v)};
  const server = {persistentData: pd, scheduleInTicks: (_,fn) => queue.push(fn)};
  const ctx = {global: {}, console: {info() {}, error() {}},
    Java: {loadClass(name) {
      if (name.endsWith('DataComponents')) return {CONTAINER: 'container'};
      if (name.endsWith('ServerLifecycleHooks')) return {getCurrentServer: () => server};
      return {};
    }},
    Item: {of: (id,count=1) => ({id,count,empty:false})},
    EntityEvents: {spawned(filter,fn) {spawn = fn || filter;}}, ServerEvents: {commandRegistry() {}, loaded() {}}
  };
  vm.createContext(ctx);
  for (const file of ['startup_scripts/ccbsmp_sequence_api.js', 'server_scripts/ccbsmp/sequence_conversion_core.js', 'server_scripts/ccbsmp/sequence_dragon_egg.js']) {
    const p = path.join(pack,file); if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p,'utf8'),ctx);
  }
  const recipe = ctx.global.SEQCONV?.getById('dragon_egg');
  function entity(index=0, reverse=false) {
    const slots = recipe.pattern.map(marker => ({id: typeof marker === 'string' ? recipe.anchorItem[marker] : recipe.colors[((index+(reverse?-marker:marker))%16+16)%16], count:1, empty:false}));
    let alive = true;
    const box = {id:'minecraft:shulker_box',count:1,empty:false,get() {
      return {stream() {return {close() {}, iterator() {let i=0;return {hasNext:()=>i<27,next:()=>slots[i++]};}};}};
    }};
    return {type:'minecraft:item',x:0.5,y:80.5,z:0.5,level:{dimension:'minecraft:overworld'},item:box,slots,
      isAlive:()=>alive,discard(){alive=false;},getItem(){return this.item;},setItem(stack){this.item=stack;}};
  }
  return {recipe,entity,state,ctx,server,emit(e) {spawn({entity:e,server,level:e.level});},flush(){while(queue.length)queue.shift()();}};
}
test('migration registers one egg recipe with all five echo-shard anchors', () => {
  const f=fixture(); assert.ok(f.recipe);
  assert.equal(f.recipe.output,'minecraft:dragon_egg'); assert.equal(f.recipe.outputCount,1);
  assert.equal(f.recipe.pattern[13],'a');
  assert.equal(f.recipe.pattern.filter(x=>x==='a').length,5);
  assert.equal(f.recipe.anchorItem.a,'minecraft:echo_shard');
  assert.equal(f.ctx.global.SEQCONV.getAll().length,1);
});
test('all 16 phases convert in place once and wrap the per-position counter', () => {
  const f=fixture();
  for(let i=0;i<16;i++) {
    const e=f.entity(i);f.emit(e);f.emit(e);f.flush();
    assert.equal(e.item.id,'minecraft:dragon_egg');assert.equal(e.item.count,1);
  }
  assert.equal(f.state.get('sequenceConversion_dragon_egg_minecraft:overworld_0_80_0'),0);
});
test('invalid center, extra ingredient count and reversed order do not convert', () => {
  for(const mode of ['center','count','reverse']) {
    const f=fixture(),e=f.entity(0,mode==='reverse');
    if(mode==='center')e.slots[13]={id:'minecraft:air',count:0,empty:true};
    if(mode==='count')e.slots[0].count=2;
    f.emit(e);f.flush();assert.equal(e.item.id,'minecraft:shulker_box');
  }
});
test('removed entities, stacked boxes and stale callbacks cannot convert', () => {
  for(const mode of ['removed','stacked','reload']) {
    const f=fixture(),e=f.entity();f.emit(e);
    if(mode==='removed')e.discard();
    if(mode==='stacked')e.item.count=2;
    if(mode==='reload')f.server.persistentData.putString('ccb_sequence_generation','new');
    f.flush();assert.equal(e.item.id,'minecraft:shulker_box');
  }
});
test('original chromatic-compound wildcard remains accepted', () => {
  const f=fixture(),e=f.entity();e.slots[0].id='create:chromatic_compound';
  f.emit(e);f.flush();assert.equal(e.item.id,'minecraft:dragon_egg');
});
test('two boxes at the same position share the phase, other positions do not', () => {
  const f=fixture(),a=f.entity(),b=f.entity(),c=f.entity();
  c.x=2.5; f.emit(a);f.emit(b);f.emit(c);f.flush();
  assert.equal(a.item.id,'minecraft:dragon_egg');
  assert.equal(b.item.id,'minecraft:shulker_box');
  assert.equal(c.item.id,'minecraft:dragon_egg');
});
test('recipe reload replaces rather than duplicates the registration', () => {
  const f=fixture();
  vm.runInContext(fs.readFileSync(path.join(pack,'server_scripts/ccbsmp/sequence_dragon_egg.js'),'utf8'),f.ctx);
  assert.equal(f.ctx.global.SEQCONV.getAll().length,1);
});
test('text representations cannot replace a real container component', () => {
  const f=fixture(),e=f.entity();
  e.item.get=()=>null;
  e.item.toString=()=>JSON.stringify(e.slots);
  f.emit(e);f.flush();assert.equal(e.item.id,'minecraft:shulker_box');
});
test('core reload drops removed recipes and invalidates pending callbacks', () => {
  const f=fixture(),e=f.entity();f.emit(e);
  vm.runInContext(fs.readFileSync(path.join(pack,'server_scripts/ccbsmp/sequence_conversion_core.js'),'utf8'),f.ctx);
  assert.equal(f.ctx.global.SEQCONV.getAll().length,0);
  f.flush();assert.equal(e.item.id,'minecraft:shulker_box');
});
