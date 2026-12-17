// 藤壶齿：每批消耗 1 件样本，产出 3 件，回流 1 件后净增 2 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    gas_ingredients: [
      { amount: 3000, ingredient: { gas: 'createcraftedbeginning:moist_air' } }
    ],
    ingredients: [
      { item: 'friendsandfoes:barnacle_tooth' },
      { item: 'minecraft:bone_block' },
      { item: 'minecraft:prismarine_shard' }
    ],
    processing_time: 120,
    results: [
      { id: 'friendsandfoes:barnacle_tooth', count: 3 }
    ]
  }).id('ccbsmp:bio_industry/barnacle_tooth')
})
