// Historical pre-sync local implementation regression; not production snapshot coverage.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.join(__dirname, './season1-20261205/pre-sync/pack/kubejs/server_scripts/ccbsmp/creative_airtight.js');
function recipes() {
  const result = new Map();
  if (fs.existsSync(file)) vm.runInNewContext(fs.readFileSync(file, 'utf8'), {
    ServerEvents: {recipes(fn) { fn({custom(json) {
      return {id(id) { assert.ok(!result.has(id)); result.set(id, JSON.parse(JSON.stringify(json))); }};
    }}); }}
  });
  return result;
}
test('creative air consumes both items and requires superheated processing', () => {
  const r = recipes().get('ccbsmp:reactor_kettle/creative_air');
  assert.ok(r, 'creative air recipe must be registered');
  assert.equal(r.type, 'createcraftedbeginning:reactor_kettle');
  assert.deepEqual(r.ingredients, [
    {item: 'createcraftedbeginning:anchor_flare'},
    {item: 'createcraftedbeginning:creative_ice_cream'}
  ]);
  assert.equal(r.temperature, 'superheated');
  assert.equal(r.processing_time, 200);
  assert.deepEqual(r.gas_results, [{id: 'createcraftedbeginning:creative_air', amount: 1000}]);
  assert.equal((r.results || []).length, 0);
});

test('nine rounds each deploy two casings then inject gas; final outcomes are weighted alternatives', () => {
  const all = recipes(), r = all.get('ccbsmp:sequenced_assembly/creative_airtight_tank');
  assert.ok(r, 'creative tank assembly must be registered');
  assert.equal(all.size, 4);
  assert.equal(r.type, 'create:sequenced_assembly');
  assert.equal(r.loops, 9);
  const tank = 'createcraftedbeginning:airtight_tank';
  assert.deepEqual(r.ingredient, {item: tank});
  assert.equal(r.transitional_item.id, tank);
  assert.equal(r.sequence.length, 3);
  for (const step of r.sequence.slice(0, 2)) {
    assert.equal(step.type, 'create:deploying');
    assert.deepEqual(step.ingredients, [{item: tank}, {item: 'createcraftedbeginning:end_casing'}]);
    assert.deepEqual(step.results, [{id: tank}]);
    assert.notEqual(step.keep_held_item, true);
  }
  const injection = r.sequence[2];
  assert.equal(injection.type, 'createcraftedbeginning:gas_injection');
  assert.deepEqual(injection.ingredients, [{item: tank}]);
  assert.deepEqual(injection.results, [{id: tank}]);
  assert.deepEqual(injection.gas_ingredients, [{amount: 1000, ingredient: {gas: 'createcraftedbeginning:creative_air'}}]);
  assert.equal(r.loops * 2, 18);
  assert.equal(r.loops * injection.gas_ingredients[0].amount, 9000);
  assert.deepEqual(r.results, [
    {id: 'createcraftedbeginning:creative_airtight_tank', count: 1, chance: 25},
    {id: tank, count: 1, chance: 50},
    {id: 'createcraftedbeginning:airtight_sheet', count: 2, chance: 25}
  ]);
  assert.equal(r.results.reduce((sum, x) => sum + x.chance, 0), 100);
});

for (const [name, input, output, weight, fallback, scrap] of [
  ['creative_crate', 'createcraftedbeginning:sturdy_crate', 'create:creative_crate', 5, 'createcraftedbeginning:andesite_crate', 'create:sturdy_sheet'],
  ['creative_fluid_tank', 'create_dragons_plus:levitite_fragile_fluid_tank', 'create:creative_fluid_tank', 10, 'create:fluid_tank', 'create:copper_sheet']
]) test(name + ' shares the nine-round process with its own carrier and probability', () => {
  const r = recipes().get('ccbsmp:sequenced_assembly/' + name);
  assert.ok(r);
  assert.equal(r.loops, 9);
  assert.deepEqual(r.ingredient, {item: input});
  assert.deepEqual(r.transitional_item, {id: input});
  assert.deepEqual(r.sequence.map(x => x.type), ['create:deploying', 'create:deploying', 'createcraftedbeginning:gas_injection']);
  for (const step of r.sequence) {
    assert.deepEqual(step.ingredients[0], {item: input});
    assert.deepEqual(step.results, [{id: input}]);
  }
  for (const step of r.sequence.slice(0, 2)) assert.deepEqual(step.ingredients[1], {item: 'createcraftedbeginning:end_casing'});
  assert.deepEqual(r.sequence[2].gas_ingredients, [{amount: 1000, ingredient: {gas: 'createcraftedbeginning:creative_air'}}]);
  assert.deepEqual(r.results, [
    {id: output, count: 1, chance: weight},
    {id: fallback, count: 1, chance: 75 - weight},
    {id: scrap, count: 2, chance: 25}
  ]);
  assert.equal(r.results.reduce((sum, x) => sum + x.chance, 0), 100);
});
