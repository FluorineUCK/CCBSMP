ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:salty_folly',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:wither_rose"},
      {"item": "minecraft:ink_sac"},
      {"item": "minecraft:nether_wart"},
      {"item": "minecraft:bone"}
    ],
    result: { id: 'brewinandchewin:withering_dross', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/withering_dross_from_salty_folly')
})
