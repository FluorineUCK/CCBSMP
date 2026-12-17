ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:enchanted_bullet_modifier' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:enchanted_bullet_modifier',
    'create_enchantment_industry:super_experience_block',
    [
      create.deploying(wip, [wip, 'irons_artifice:clockwork_components']),
      create.deploying(wip, [wip, 'create:electron_tube']),
      ccbGasInjection(event, wip, 'createcraftedbeginning:energized_natural_air', 1000),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/enchanted_bullet_modifier')
})
