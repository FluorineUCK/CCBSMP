ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:musket' })

  event.shapeless('irons_artifice:musket', [
    'irons_artifice:simple_mechanical_components',
    'creaturefeature:dream_silk',
    'minecraft:spyglass',
    'create:polished_rose_quartz'
  ]).id('ccbsmp:irons_artifice/musket')
})
