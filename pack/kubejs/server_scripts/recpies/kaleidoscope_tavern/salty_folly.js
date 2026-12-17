ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:vodka',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:sea_pickle"},
      {"item": "minecraft:dried_kelp"},
      {"item": "minecraft:seagrass"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:salty_folly', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/salty_folly_from_vodka')
})
