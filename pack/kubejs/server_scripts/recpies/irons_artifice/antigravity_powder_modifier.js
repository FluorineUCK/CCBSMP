ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:antigravity_powder_modifier' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:antigravity_powder_modifier',
    'creaturefeature:vertigo_chunk',
    [
      create.deploying(wip, [wip, 'irons_artifice:clockwork_components']),
      create.deploying(wip, [wip, 'createcraftedbeginning:end_alloy']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:energized_ethereal_air', 1000),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/antigravity_powder_modifier')
})
