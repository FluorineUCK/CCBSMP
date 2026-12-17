ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'minecraft:milk',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"tag": "c:eggs"},
      {"tag": "c:crops/cabbage"},
      {"item": "minecraft:sugar"}
    ],
    result: { id: 'brewinandchewin:egg_grog', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/egg_grog_from_milk')
})
