ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:egg_grog',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:ominous_bottle"},
      {"item": "minecraft:turtle_egg"},
      {"item": "minecraft:fermented_spider_eye"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:dread_nog', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/dread_nog_from_egg_grog')
})
