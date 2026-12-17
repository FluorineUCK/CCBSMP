const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {create} = require('./trash-core.js');

// Run the actual adapter menu functions with Minecraft classes mocked at the boundary.
const source = fs.readFileSync(__dirname + '/trash-minecraft.js', 'utf8');
const menuSource = source.slice(source.indexOf('  function makeData('), source.indexOf('  function closeViewers('));
function fixture(count = 48) {
  let time = 0, gen = 'test', nextId = 0;
  const disk = {}, delivered = [], errors = [];
  const empty = {empty: true};
  const stack = value => ({value, withCustomName(name) { this.name = name; return this; }});
  class Slot {
    constructor() { this.item = empty; this.handlers = []; }
    setItem(item) { this.item = item; }
    setLeftClicked(fn) { this.handlers.push(fn); }
    resetClickHandlers() { this.handlers = []; }
  }
  class Data {
    constructor(player, title) { this.title = title; this.slots = Array.from({length: 90}, () => new Slot()); }
    getSlot(x, y) { return this.slots[x + y * 9]; }
  }
  class Menu {
    constructor(id, data) { this.containerId = id; this.data = data; this.syncs = 0; }
    broadcastChanges() { this.syncs++; }
    getCarried() { return {isEmpty: () => true}; }
  }
  const server = {persistentData: {getString: () => gen}};
  const host = {now: () => time, read: n => disk[n] ? structuredClone(disk[n]) : null,
    write: (n, value) => { disk[n] = structuredClone(value); }, remove: n => { delete disk[n]; },
    audit() {}, notice() {}, prepare() {}, discard() {},
    markDiscarded() { disk['discarded.json'] = disk['pending.json']; delete disk['pending.json']; },
    collect: () => Array.from({length: count}, (_, i) => ({entity: {}, record: {uuid: 'e' + i, snbt: 'e' + i, count: 1}})),
    canReceive: p => !p.full, playerId: p => p.uuid,
    deliver: (p, entry) => { delivered.push(entry.uuid); p.items[1] = preview(entry.uuid); }, savePlayer() {}};
  const core = create(host, {}); core.sweep();
  const rt = {core, server, viewers: {}, cooldown: {}};
  const context = {ChestData: Data, ChestMenu: Menu, MenuProvider: class {constructor(fn) { this.fn = fn; }},
    Text: {of: x => x}, Item: {of: stack}, Stack: {EMPTY: empty}, cfg: {pageSize: 45, claimCooldownMillis: 1000},
    generation: 'test', now: () => time, ensure: () => rt, parseStack: (_, snbt) => stack(snbt),
    report: (_, e) => errors.push(e)};
  vm.createContext(context); vm.runInContext(menuSource, context);
  function preview(value) { return {value, isEmpty: () => false, copy: () => preview(value)}; }
  function player(uuid) {
    const items = {0:preview('held'), 9:preview('main'), 35:preview('last')};
    return {uuid, opens: 0, closed: false, messages: [], containerMenu: {getCarried: () => ({isEmpty: () => true})},
      items, getInventory: () => ({getItem: i => items[i] || {isEmpty: () => true}}),
      getServer: () => server, sendSystemMessage(message) { this.messages.push(message); },
      closeContainer() { this.closed = true; this.containerMenu = null; },
      openMenu(provider) { this.opens++; this.containerMenu = provider.fn(++nextId); }};
  }
  function open(p) { context.openTrash(p, 0); return p.containerMenu; }
  function click(p, index) {
    const data = p.containerMenu.data, slot = data.slots[index];
    const event = {setHandled() {}};
    if (slot.handlers.length) slot.handlers[0](event); else data.anyClicked(event);
  }
  return {player, open, click, core, rt, host, delivered, errors, empty,
    advance() { time += 1001; }, reload() { gen = 'new'; }};
}

test('claim keeps the same window and leaves a hole without moving neighbouring items', () => {
  const f = fixture(), p = f.player('a'), menu = f.open(p);
  f.click(p, 0);
  assert.equal(p.opens, 1);
  assert.equal(p.containerMenu, menu);
  assert.equal(menu.data.slots[0].item, f.empty);
  assert.equal(menu.data.slots[1].item.value, 'e1');
  f.advance(); f.click(p, 0);
  assert.deepEqual(f.delivered, ['e0']);
});

test('paging and repeated refresh clear old handlers and unused slots without reopening', () => {
  const f = fixture(), p = f.player('a'), menu = f.open(p);
  f.click(p, 45); // First-page boundary does not move anything.
  f.click(p, 53);
  assert.equal(menu.data.slots[0].item.value, 'e45');
  assert.equal(menu.data.slots[3].item, f.empty);
  assert.equal(menu.data.slots[3].handlers.length, 0);
  f.click(p, 53); // Last-page boundary.
  for (let i = 0; i < 10; i++) f.click(p, 49);
  assert.equal(menu.data.slots[0].handlers.length, 1);
  f.click(p, 0);
  assert.deepEqual(f.delivered, ['e45']);
  f.click(p, 45);
  assert.equal(menu.data.slots[0].item.value, 'e0');
  assert.equal(p.opens, 1);
  assert.equal(p.containerMenu, menu);
});

test('full inventory preserves preview and allows immediate retry once space is available', () => {
  const f = fixture(), p = f.player('a'), menu = f.open(p);
  p.full = true; f.click(p, 0);
  assert.equal(menu.data.slots[0].item.value, 'e0');
  p.full = false; f.click(p, 0);
  assert.equal(f.delivered.length, 1);
  f.click(p, 0); f.click(p, 1);
  assert.deepEqual(f.delivered, ['e0']);
  assert.equal(p.opens, 1);
});

test('taking one stack does not skip the first stack of the next page', () => {
  const f = fixture(46), p = f.player('a'), menu = f.open(p);
  f.click(p, 0); f.click(p, 53);
  assert.equal(menu.data.slots[0].item.value, 'e45');
  f.click(p, 45);
  assert.equal(menu.data.slots[0].item, f.empty);
  assert.equal(menu.data.slots[1].item.value, 'e1');
  f.click(p, 49);
  assert.equal(menu.data.slots[0].item.value, 'e1');
  assert.equal(menu.data.slots[44].item.value, 'e45');
});

test('readonly inventory preview follows vanilla order and updates after delivery', () => {
  const f = fixture(), p = f.player('a'), menu = f.open(p), slots = menu.data.slots;
  assert.equal(slots[54].item.value, 'main');
  assert.equal(slots[80].item.value, 'last');
  assert.equal(slots[81].item.value, 'held');
  assert.notEqual(slots[81].item, p.items[0]);
  f.click(p, 54); f.click(p, 81);
  assert.deepEqual(f.delivered, []);
  f.click(p, 0);
  assert.equal(slots[82].item.value, 'e0');
  assert.equal(p.items[0].value, 'held');
  f.click(p, 82);
  assert.deepEqual(f.delivered, ['e0']);
});

test('two viewers cannot claim the same record; manual refresh clears stale previews', () => {
  const f = fixture(1), a = f.player('a'), b = f.player('b');
  f.open(a); const menu = f.open(b);
  f.click(a, 0); f.click(b, 0);
  assert.deepEqual(f.delivered, ['e0']);
  f.click(b, 49);
  assert.equal(menu.data.slots[0].item, f.empty);
  assert.equal(menu.data.slots[0].handlers.length, 0);
  assert.equal(b.opens, 1);
});

test('page shrink clamps on explicit refresh; empty batch remains usable', () => {
  const f = fixture(46), p = f.player('a'), menu = f.open(p);
  f.click(p, 53); f.click(p, 0);
  assert.equal(menu.data.slots[0].item, f.empty);
  f.click(p, 49);
  assert.equal(menu.data.slots[0].item.value, 'e0');
  assert.match(menu.data.slots[49].item.name, /1\/1/);
  const e = fixture(0), q = e.player('q'), emptyMenu = e.open(q);
  e.click(q, 49); e.click(q, 53); e.click(q, 45);
  assert.equal(emptyMenu.data.slots[0].item, e.empty);
  assert.equal(q.opens, 1);
});

test('new batch, reload and unresolved transaction reject old menu actions', () => {
  for (const mode of ['batch', 'reload', 'blocked']) {
    const f = fixture(), p = f.player('a'); f.open(p);
    if (mode === 'batch') { f.advance(); f.core.sweep(); }
    if (mode === 'reload') f.reload();
    if (mode === 'blocked') {
      f.host.savePlayer = () => { throw Error('disk failure'); };
      assert.throws(() => f.core.claim(p, f.core.status().batch, 'e1'));
    }
    const before = f.delivered.length;
    f.click(p, 0);
    assert.equal(p.closed, true);
    assert.equal(f.delivered.length, before);
  }
});

test('delivery failure closes menu and preserves the uncertain-claim lock', () => {
  const f = fixture(), p = f.player('a'); f.open(p);
  f.host.savePlayer = () => { throw Error('disk failure'); };
  f.click(p, 0);
  assert.equal(p.closed, true);
  assert.equal(f.core.status().blocked, true);
  assert.equal(f.errors.length, 1);
});

test('callbacks retained from a closed menu cannot operate on a newer menu', () => {
  const f = fixture(), p = f.player('a'), old = f.open(p);
  const callback = old.data.slots[0].handlers[0];
  f.open(p); callback({setHandled() {}});
  assert.equal(f.delivered.length, 0);
  assert.equal(p.closed, false);
});
