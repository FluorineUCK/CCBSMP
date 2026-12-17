ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:clockwork_components' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:clockwork_components',
    'irons_artifice:mechanical_components',
    [
      create.deploying(wip, [wip, 'create:precision_mechanism']),
      create.deploying(wip, [wip, 'createcraftedbeginning:airtight_sheet']),
      create.deploying(wip, [wip, 'rainbowcompound:integrated_circuit']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:energized_natural_air', 1000),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/clockwork_components')
})
