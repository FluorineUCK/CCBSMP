ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'minecraft:water',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"tag": "c:crops/rice"},
      {"item": "minecraft:brown_mushroom"}
    ],
    result: { id: 'brewinandchewin:rice_wine', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/rice_wine_from_water')
})
