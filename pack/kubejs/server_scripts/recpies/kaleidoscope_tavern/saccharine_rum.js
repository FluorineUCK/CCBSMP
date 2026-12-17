ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:mead',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:sweet_berries"},
      {"item": "minecraft:sugar_cane"},
      {"item": "minecraft:melon"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:saccharine_rum', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/saccharine_rum_from_mead')
})
