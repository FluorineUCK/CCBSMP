ServerEvents.recipes(event=> {
  event.custom({
    type: 'create:mechanical_crafting',
    accept_mirrored: false,
    category: 'misc',
    pattern: [
      ' BAB BAB ',
      ' BAB BAB ',
      ' BAB BAB ',
      ' BAB BAB ',
      'CBABDBABC',
      ' BAB BAB ',
      ' BAB BAB ',
      ' BAB BAB ',
      ' BAB BAB ',
    ],
    key: {
      A: { item: 'anvilcraft:magnet_block' },
      B: { item: 'minecraft:copper_block' },
      C: { item: 'create:creative_motor' },
      D: { item: 'anvilcraft:infinite_collector' }
    },
    result: {
      id: 'anvilcraft:creative_generator',
      count: 1
    },
    show_notification: false
  }).id('ccbsmp:creative/generator');
});