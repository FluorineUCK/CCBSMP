// 烈焰合金：电网、发条构件与高能炽热空气。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/blazeite_ingot' })

  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'heated',
    temperature_matching: 'compatible',
    gas_ingredients: [
      { amount: 1000, ingredient: { gas: 'createcraftedbeginning:energized_ultrawarm_air' } }
    ],
    ingredients: [
      { item: 'wickedified:wicked_wax_block' },
      { item: 'irons_artifice:clockwork_components' },
      { item: 'powergrid:constant_speed_motor' },
      { item: 'creaturefeature:blitz_rod' }
    ],
    processing_time: 120,
    results: [
      { id: 'rainbowcompound:blazeite_ingot', count: 4 }
    ]
  }).id('ccbsmp:industry/blazeite_power')
})
