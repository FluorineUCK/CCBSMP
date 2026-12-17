// 虚空冷凝：从塔顶向下计层，前两层产物各回流 1 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:fractionation_tower',
    temperature: 'superchilled',
    gas_ingredients: [
      { amount: 8000, ingredient: { gas: 'createcraftedbeginning:energized_ethereal_air' } }
    ],
    ingredients: [
      { item: 'species:broken_links' },
      { item: 'creaturefeature:murky_pearl' },
      { item: 'creaturefeature:ectoplasm' },
      { item: 'creaturefeature:ectoplasm' },
      { item: 'creaturefeature:living_glass_shards' },
      { item: 'creaturefeature:living_glass_shards' },
      { item: 'minecraft:ender_pearl' },
      { item: 'minecraft:ender_pearl' }
    ],
    processing_time: 400,
    results: [],
    layer_outputs: [
      { layer: 1, item: { id: 'species:broken_links', count: 3 } },
      { layer: 2, item: { id: 'creaturefeature:murky_pearl', count: 2 } },
      { layer: 3, item: { id: 'createcraftedbeginning:chorus_flower_powder', count: 2 } },
      { layer: 4, gas: { id: 'createcraftedbeginning:ethereal_air', amount: 2000 } }
    ]
  }).id('ccbsmp:bio_industry/broken_links')
})
