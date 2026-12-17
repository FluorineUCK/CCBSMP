// 神秘肉：每批消耗 1 件样本，产出 3 件，回流 1 件后净增 2 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    gas_ingredients: [
      { amount: 2000, ingredient: { gas: 'createcraftedbeginning:spore_air' } }
    ],
    ingredients: [
      { item: 'creaturefeature:vertigo_chunk' },
      { item: 'minecraft:rotten_flesh' },
      { item: 'minecraft:brown_mushroom' }
    ],
    processing_time: 120,
    results: [
      { id: 'creaturefeature:vertigo_chunk', count: 3 }
    ]
  }).id('ccbsmp:bio_industry/vertigo_chunk')
})
