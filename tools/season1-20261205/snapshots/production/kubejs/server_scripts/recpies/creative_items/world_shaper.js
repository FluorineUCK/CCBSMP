ServerEvents.recipes(function (event) {
  event.custom({
    type: 'create:mechanical_crafting',
    accept_mirrored: false,
    category: 'misc',
    pattern: [
      'ABCD',
      ' E  '
    ],
    key: {
      A: { item: 'createcraftedbeginning:creative_gas_canister' },
      B: { item: 'create:creative_crate' },
      C: { item: 'anvilcraft:spectral_weapon_launcher' },
      D: { item: 'anvilcraft:creative_laser' },
      E: { item: 'simulated:creative_physics_staff' }
    },
    result: {
      id: 'create:handheld_worldshaper',
      count: 1
    },
    show_notification: false
  }).id('ccbsmp:creative/world_shaper');
});