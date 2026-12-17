ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'brewinandchewin:beer',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"tag": "c:crops/beetroot"},
      {"tag": "c:crops/potato"},
      {"item": "minecraft:brown_mushroom"},
      {"item": "brewinandchewin:jerky"}
    ],
    unit_time: 4800,
    result: { id: 'brewinandchewin:strongroot_ale', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/strongroot_ale_from_beer')
})
