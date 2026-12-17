// 彩虹化合物：光暗材料在气密反应釜合流。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/rainbow_compound' })

  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'heated',
    temperature_matching: 'compatible',
    gas_ingredients: [
      {
        amount: 2000,
        ingredient: { gas: 'createcraftedbeginning:energized_ethereal_air' }
      }
    ],
    ingredients: [
      { item: 'rainbowcompound:obsidianite_ingot' },
      { item: 'create:refined_radiance' },
      { item: 'create:refined_radiance' },
      { item: 'create:shadow_steel' },
      { item: 'create:shadow_steel' },
      { item: 'minecraft:netherite_block' },
      { item: 'minecraft:netherite_block' },
      { item: 'rainbowcompound:haunted_membrane' }
    ],
    processing_time: 120,
    results: [
      { id: 'rainbowcompound:rainbow_compound', count: 1 }
    ]
  }).id('ccbsmp:industry/rainbow_compound')
})
