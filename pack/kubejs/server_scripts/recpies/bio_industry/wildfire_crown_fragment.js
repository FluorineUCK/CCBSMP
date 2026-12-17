// 下界精华分馏：从塔底向上计层，前两层产物各回流 1 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:fractionation_tower',
    temperature: 'superheated',
    gas_ingredients: [
      { amount: 6000, ingredient: { gas: 'createcraftedbeginning:energized_ultrawarm_air' } }
    ],
    ingredients: [
      { item: 'friendsandfoes:wildfire_crown_fragment' },
      { item: 'creaturefeature:fiendish_essence' },
      { item: 'creaturefeature:blitz_rod' },
      { item: 'creaturefeature:blitz_rod' },
      { item: 'species:wicked_wax' },
      { item: 'species:wicked_wax' },
      { item: 'minecraft:magma_cream' },
      { item: 'minecraft:magma_cream' }
    ],
    processing_time: 300,
    results: [],
    layer_outputs: [
      { layer: 1, item: { id: 'friendsandfoes:wildfire_crown_fragment', count: 2 } },
      { layer: 2, item: { id: 'creaturefeature:fiendish_essence', count: 4 } },
      { layer: 3, item: { id: 'create:cinder_flour', count: 2 } },
      { layer: 4, gas: { id: 'createcraftedbeginning:ultrawarm_air', amount: 1500 } }
    ]
  }).id('ccbsmp:bio_industry/wildfire_crown_fragment')
})
