// 獠牙：每批消耗 1 件样本，产出 2 件，回流 1 件后净增 1 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'heated',
    temperature_matching: 'compatible',
    gas_ingredients: [
      { amount: 3000, ingredient: { gas: 'createcraftedbeginning:natural_air' } }
    ],
    ingredients: [
      { item: 'species:werefang' },
      { item: 'minecraft:bone' },
      { item: 'minecraft:armadillo_scute' }
    ],
    processing_time: 160,
    results: [
      { id: 'species:werefang', count: 2 }
    ]
  }).id('ccbsmp:bio_industry/werefang')
})
