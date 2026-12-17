ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:honey',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:wheat"},
      {"item": "minecraft:wheat_seeds"},
      {"item": "minecraft:sweet_berries"}
    ],
    result: { id: 'brewinandchewin:mead', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/mead_from_honey')

  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'create:honey',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:wheat"},
      {"item": "minecraft:wheat_seeds"},
      {"item": "minecraft:sweet_berries"}
    ],
    result: { id: 'brewinandchewin:mead', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/mead_from_honey/base_create/honey')
})
