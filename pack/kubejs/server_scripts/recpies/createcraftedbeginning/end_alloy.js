// 终末合金：用气密板替代坚固板。
ServerEvents.recipes(event => {
  event.remove({ id: 'createcraftedbeginning:mixing/end_alloy' })

  event.recipes.create.mixing('2x createcraftedbeginning:end_alloy', [
    'createcraftedbeginning:chorus_flower_powder',
    '#c:plates/brass',
    'createcraftedbeginning:airtight_sheet',
    '#c:ender_pearls'
  ])
    .superheated()
    .id('createcraftedbeginning:mixing/end_alloy')
})
