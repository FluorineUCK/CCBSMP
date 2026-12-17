// 虚空钢锭：幽灵断链与高能自然空气，进入中期气体工业。
ServerEvents.recipes(event => {
  event.remove({ id: 'createutilities:mixing/void_steel_ingot' })

  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'heated',
    temperature_matching: 'compatible',
    gas_ingredients: [
      { amount: 1000, ingredient: { gas: 'createcraftedbeginning:energized_natural_air' } }
    ],
    processing_time: 120,
    ingredients: [
      { item: 'minecraft:netherite_ingot' },
      { item: 'minecraft:ender_pearl' },
      { item: 'species:broken_links' }
    ],
    results: [
      { id: 'createutilities:void_steel_ingot', count: 1 }
    ]
  }).id('ccbsmp:industry/void_steel_ingot')
})
