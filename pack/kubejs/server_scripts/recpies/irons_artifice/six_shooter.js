ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:six_shooter' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:six_shooter',
    'minecraft:clock',
    [
      create.deploying(wip, [wip, 'irons_artifice:mechanical_components']),
      create.deploying(wip, [wip, 'create:electron_tube']),
      create.deploying(wip, [wip, 'creaturefeature:thingamabob']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:natural_air', 500),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/six_shooter')
})
