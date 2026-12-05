ServerEvents.recipes(event=> {
  event.custom({
    type: 'create:mechanical_crafting',
    accept_mirrored: false,
    category: 'misc',
    pattern: [
      '  L  ',
      ' PRP ',
      'PRGRP',
      ' PXP ',
      '  C  '
    ],
    key: {
      G: { item: 'anvilcraft:creative_generator' },
      R: { item: 'anvilcraft:ruby_laser' },
      P: { item: 'anvilcraft:ruby_prism' },
      L: { item: 'anvilcraft:lens' },
      X: { item: 'anvilcraft:transcendence_resonator' },
      C: { item: 'createcraftedbeginning:end_casing' }
    },
    result: {
      id: 'anvilcraft:creative_laser',
      count: 1
    },
    show_notification: false
  }).id('ccbsmp:creative/laser');
});