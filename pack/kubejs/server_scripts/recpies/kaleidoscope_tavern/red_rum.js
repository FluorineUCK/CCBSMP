ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:bloody_mary',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:crimson_fungus"},
      {"item": "minecraft:nether_wart"},
      {"item": "minecraft:fermented_spider_eye"},
      {"item": "minecraft:shroomlight"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:red_rum', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/red_rum_from_bloody_mary')
})
