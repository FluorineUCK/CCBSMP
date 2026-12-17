// 梦丝：每批消耗 1 件样本，产出 4 件，回流 1 件后净增 3 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'chilled',
    temperature_matching: 'compatible',
    gas_ingredients: [
      { amount: 3000, ingredient: { gas: 'createcraftedbeginning:natural_air' } }
    ],
    ingredients: [
      { item: 'creaturefeature:dream_silk' },
      { item: 'minecraft:string' },
      { item: 'minecraft:string' },
      { item: 'minecraft:phantom_membrane' }
    ],
    processing_time: 140,
    results: [
      { id: 'creaturefeature:dream_silk', count: 4 }
    ]
  }).id('ccbsmp:bio_industry/dream_silk')
})
