ServerEvents.recipes(event=> {
  event.custom({
    type: 'create:mechanical_crafting',
    accept_mirrored: false,
    category: 'misc',
    pattern: [
      '   GDDDH',
      '   DACID',
      '   DPFED',
      '   DBPAD',
      '   ODDDG',
      '  O     ',
      ' O      ',
      'O       '
    ],
    key: {
      D: { item: 'create_enchantment_industry:super_experience_block' },
      O: { item: 'minecraft:crying_obsidian' },
      A: { item: 'createcraftedbeginning:airtight_extend_arm' },
      B: { item: 'createcraftedbeginning:airtight_cannon' },
      P: { item: 'spawn:pigment_shifter' },
      C: { item: 'spawn:sunstone' },
      E: { item: 'spawn:moonstone' },
      F: { item: 'createcraftedbeginning:anchor_flare' },
      G: { item: 'anvilcraft:excited_state_void_matter_block' },
      H: { item: 'anvilcraft:transcendence_resonator' },
      I: { item: 'createcraftedbeginning:laser_emitter' }
    },
    result: {
      id: 'simulated:creative_physics_staff',
      count: 1
    },
    show_notification: false
  }).id('ccbsmp:creative/physics_staff');
});