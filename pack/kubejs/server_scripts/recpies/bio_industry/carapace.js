// 甲壳：每批消耗 1 件样本，产出 3 件，回流 1 件后净增 2 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    gas_ingredients: [
      { amount: 2000, ingredient: { gas: 'createcraftedbeginning:natural_air' } }
    ],
    ingredients: [
      { item: 'creaturefeature:carapace' },
      { item: 'minecraft:calcite' },
      { item: 'minecraft:dried_kelp' }
    ],
    processing_time: 100,
    results: [
      { id: 'creaturefeature:carapace', count: 3 }
    ]
  }).id('ccbsmp:bio_industry/carapace')
})
