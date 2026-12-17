ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'minecraft:water',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"tag": "c:crops/potato"},
      {"item": "minecraft:wheat"},
      {"item": "minecraft:wheat_seeds"}
    ],
    result: { id: 'brewinandchewin:vodka', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/vodka_from_water')
})
