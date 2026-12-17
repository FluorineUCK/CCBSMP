// 紫颂合金：虚空钢、终末合金与高能灵质空气。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/chorusite_ingot' })

  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'heated',
    temperature_matching: 'compatible',
    gas_ingredients: [
      {
        amount: 1000,
        ingredient: { gas: 'createcraftedbeginning:energized_ethereal_air' }
      }
    ],
    ingredients: [
      { item: 'createcraftedbeginning:end_alloy' },
      { item: 'minecraft:dragon_breath' },
      { item: 'minecraft:popped_chorus_fruit' },
      { item: 'minecraft:popped_chorus_fruit' },
      { item: 'createutilities:void_steel_ingot' }
    ],
    processing_time: 120,
    results: [
      { id: 'rainbowcompound:chorusite_ingot', count: 2 }
    ]
  }).id('ccbsmp:industry/chorusite_batch')
})
