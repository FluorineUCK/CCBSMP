ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'minecraft:water',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:wheat"},
      {"item": "minecraft:wheat_seeds"},
      {"item": "minecraft:brown_mushroom"}
    ],
    result: { id: 'brewinandchewin:beer', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/beer_from_water')
})
