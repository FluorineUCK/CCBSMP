ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:simple_mechanical_components' })

  event.shapeless('irons_artifice:simple_mechanical_components', [
    'create:andesite_alloy',
    'create:cogwheel',
    'minecraft:amethyst_shard'
  ]).id('ccbsmp:irons_artifice/simple_mechanical_components')
})
