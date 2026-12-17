ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:incendiary_tip_modifier' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:incendiary_tip_modifier',
    'friendsandfoes:wildfire_crown_fragment',
    [
      create.deploying(wip, [wip, 'irons_artifice:mechanical_components']),
      create.deploying(wip, [wip, 'creaturefeature:fiendish_essence']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:energized_ultrawarm_air', 500),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/incendiary_tip_modifier')
})
