// 掘心魔黏液：每批消耗 1 件样本，产出 3 件，回流 1 件后净增 2 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'chilled',
    temperature_matching: 'compatible',
    gas_ingredients: [
      { amount: 5000, ingredient: { gas: 'createcraftedbeginning:sculk_air' } }
    ],
    ingredients: [
      { item: 'creaturefeature:minedflayer_goop' },
      { item: 'minecraft:slime_ball' },
      { item: 'minecraft:sculk_vein' }
    ],
    processing_time: 200,
    results: [
      { id: 'creaturefeature:minedflayer_goop', count: 3 }
    ]
  }).id('ccbsmp:bio_industry/minedflayer_goop')
})
