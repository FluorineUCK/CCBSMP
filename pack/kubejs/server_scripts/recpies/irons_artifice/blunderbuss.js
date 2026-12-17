ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:blunderbuss' })

  event.shapeless('irons_artifice:blunderbuss', [
    'irons_artifice:simple_mechanical_components',
    'creaturefeature:carapace',
    'minecraft:slime_ball',
    'create:andesite_alloy'
  ]).id('ccbsmp:irons_artifice/blunderbuss')
})
