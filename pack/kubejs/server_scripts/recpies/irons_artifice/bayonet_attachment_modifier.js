ServerEvents.recipes(event => {
  event.remove({ id: 'irons_artifice:bayonet_attachment_modifier' })

  const create = event.recipes.create
  const wip = 'create:incomplete_precision_mechanism'

  create.sequenced_assembly(
    'irons_artifice:bayonet_attachment_modifier',
    'minecraft:prismarine_shard',
    [
      create.deploying(wip, [wip, 'irons_artifice:simple_mechanical_components']),
      create.deploying(wip, [wip, 'create:rose_quartz']),
      create.pressing(wip, wip)
    ]
  )
    .transitionalItem(wip)
    .loops(1)
    .id('ccbsmp:irons_artifice/bayonet_attachment_modifier')
})
