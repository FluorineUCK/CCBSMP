ServerEvents.recipes(event=> {
  event.custom({
    type: 'create:mechanical_crafting',
    accept_mirrored: false,
    category: 'misc',
    pattern: [
      'CBABABABC',
      'CBABABABC',
      'CBABABABC',
      'CBABABABC',
      'CBABABABC',
      'CBABABABC',
      'CBABABABC',
      'CBABABABC',
      'CBABABABC',
    ],
    key: {
      A: { item: 'minecraft:water_bucket' },
      B: { item: 'create:large_water_wheel' },
      C: { item: 'anvilcraft:transcendium_block' },
    },
    result: {
      id: 'create:creative_motor',
      count: 1
    },
    show_notification: false
  }).id('ccbsmp:creative/motor');
});