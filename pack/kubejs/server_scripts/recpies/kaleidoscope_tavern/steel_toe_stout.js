ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:strongroot_ale',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:iron_ingot"},
      {"item": "minecraft:crimson_fungus"},
      {"item": "minecraft:nether_wart"},
      {"item": "minecraft:wheat"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:steel_toe_stout', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/steel_toe_stout_from_strongroot_ale')
})
