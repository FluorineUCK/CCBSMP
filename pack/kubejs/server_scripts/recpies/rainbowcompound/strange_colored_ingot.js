// 奇怪的彩色锭：八种支线合金各一锭。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:strange_colored_ingot' })

  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'superchilled',
    temperature_matching: 'compatible',
    ingredients: [
      { item: 'rainbowcompound:blazeite_ingot' },
      { item: 'rainbowcompound:frostite_ingot' },
      { item: 'rainbowcompound:glowstoneite_ingot' },
      { item: 'rainbowcompound:slimeite_ingot' },
      { item: 'rainbowcompound:netherwartite_ingot' },
      { item: 'rainbowcompound:warpedite_ingot' },
      { item: 'rainbowcompound:enderite_ingot' },
      { item: 'rainbowcompound:chorusite_ingot' }
    ],
    processing_time: 120,
    results: [
      { id: 'rainbowcompound:strange_colored_ingot', count: 1 }
    ]
  }).id('ccbsmp:industry/strange_colored_ingot')
})
