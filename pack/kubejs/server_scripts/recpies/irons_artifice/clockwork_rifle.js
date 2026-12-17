ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:clockwork_rifle' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:clockwork_rifle',
    'minecraft:shulker_shell',
    [
      create.deploying(wip, [wip, 'irons_artifice:clockwork_components']),
      create.deploying(wip, [wip, 'createcraftedbeginning:end_alloy']),
      create.deploying(wip, [wip, 'creaturefeature:vertigo_chunk']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:energized_ethereal_air', 1000),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/clockwork_rifle')
})
