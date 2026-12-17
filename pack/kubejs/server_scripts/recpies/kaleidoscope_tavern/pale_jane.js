ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:rice_wine',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:honey_bottle"},
      {"item": "farmersdelight:tree_bark"},
      {"item": "minecraft:lily_of_the_valley"},
      {"item": "minecraft:sugar"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:pale_jane', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/pale_jane_from_rice_wine')
})
