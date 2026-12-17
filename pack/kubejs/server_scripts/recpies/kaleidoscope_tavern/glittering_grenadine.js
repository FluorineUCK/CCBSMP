ServerEvents.recipes(event => {
  event.custom({
    type: 'kaleidoscope_tavern:barrel',
    fluid: 'minecraft:water',
    carrier: { item: 'brewinandchewin:tankard' },
    ingredients: [
      {"item": "minecraft:glow_berries"},
      {"item": "minecraft:glowstone_dust"},
      {"item": "minecraft:glow_ink_sac"}
    ],
    result: { id: 'brewinandchewin:glittering_grenadine', count: 1 }
  }).id('kubejs:kaleidoscope_tavern/brewing_compat/brewinandchewin/fermenting/glittering_grenadine_from_water')
})
