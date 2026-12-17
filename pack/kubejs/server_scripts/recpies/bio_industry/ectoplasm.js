// 灵质冷凝：从塔顶向下计层，前两层产物各回流 1 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:fractionation_tower',
    temperature: 'chilled',
    gas_ingredients: [
      { amount: 4000, ingredient: { gas: 'createcraftedbeginning:energized_ethereal_air' } }
    ],
    ingredients: [
      { item: 'creaturefeature:ectoplasm' },
      { item: 'creaturefeature:remnant' },
      { item: 'creaturefeature:dream_silk' },
      { item: 'creaturefeature:dream_silk' },
      { item: 'minecraft:soul_sand' }
    ],
    processing_time: 200,
    results: [],
    layer_outputs: [
      { layer: 1, item: { id: 'creaturefeature:ectoplasm', count: 3 } },
      { layer: 2, item: { id: 'creaturefeature:remnant', count: 2 } },
      { layer: 3, gas: { id: 'createcraftedbeginning:ethereal_air', amount: 1000 } }
    ]
  }).id('ccbsmp:bio_industry/ectoplasm')
})
