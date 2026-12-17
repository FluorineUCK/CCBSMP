ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:venom_capsule_modifier' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:venom_capsule_modifier',
    'creaturefeature:bacterium_ball',
    [
      create.deploying(wip, [wip, 'irons_artifice:mechanical_components']),
      create.deploying(wip, [wip, 'createcraftedbeginning:airtight_sheet']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:natural_air', 500),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/venom_capsule_modifier')
})
