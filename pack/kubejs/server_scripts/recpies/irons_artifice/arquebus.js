ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:arquebus' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:arquebus',
    'minecraft:echo_shard',
    [
      create.deploying(wip, [wip, 'irons_artifice:clockwork_components']),
      create.deploying(wip, [wip, 'createutilities:void_steel_ingot']),
      create.deploying(wip, [wip, 'creaturefeature:remnant']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:energized_natural_air', 1000),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/arquebus')
})
