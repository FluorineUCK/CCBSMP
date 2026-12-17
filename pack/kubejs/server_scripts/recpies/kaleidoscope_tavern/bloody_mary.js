ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:vodka',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"tag": "c:crops/tomato"},
      {"tag": "c:crops/cabbage"},
      {"item": "minecraft:sweet_berries"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:bloody_mary', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/bloody_mary_from_vodka')
})
