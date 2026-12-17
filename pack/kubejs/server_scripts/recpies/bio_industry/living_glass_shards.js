// 活性碎片：每批消耗 1 件样本，产出 4 件，回流 1 件后净增 3 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'heated',
    temperature_matching: 'compatible',
    gas_ingredients: [
      { amount: 4000, ingredient: { gas: 'createcraftedbeginning:energized_natural_air' } }
    ],
    ingredients: [
      { item: 'creaturefeature:living_glass_shards' },
      { item: 'minecraft:amethyst_shard' },
      { item: 'minecraft:tinted_glass' }
    ],
    processing_time: 180,
    results: [
      { id: 'creaturefeature:living_glass_shards', count: 4 }
    ]
  }).id('ccbsmp:bio_industry/living_glass_shards')
})
