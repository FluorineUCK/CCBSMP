ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:mechanical_components' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:mechanical_components',
    'irons_artifice:simple_mechanical_components',
    [
      create.deploying(wip, [wip, 'create:electron_tube']),
      create.deploying(wip, [wip, 'create:brass_sheet']),
      create.deploying(wip, [wip, 'create:cogwheel']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:natural_air', 500),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/mechanical_components')
})
