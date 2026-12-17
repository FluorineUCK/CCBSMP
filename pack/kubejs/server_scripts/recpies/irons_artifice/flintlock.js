ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:flintlock' })

  event.shapeless('irons_artifice:flintlock', [
    'irons_artifice:simple_mechanical_components',
    'minecraft:glow_ink_sac',
    'minecraft:amethyst_shard',
    'create:rose_quartz'
  ]).id('ccbsmp:irons_artifice/flintlock')
})
