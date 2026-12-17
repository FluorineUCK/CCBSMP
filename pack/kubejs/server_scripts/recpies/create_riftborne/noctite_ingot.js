// 夜影合金锭：机械手持非稳态夜影合金锭，底板为彩虹合金板。
ServerEvents.recipes(event => {
  event.remove({ id: 'create_riftborne:deploying/noctite_ingot' })

  event.recipes.create.deploying('create_riftborne:noctite_ingot', [
    'kubejs:rainbow_alloy_sheet',
    'create_riftborne:unstable_noctite_ingot'
  ])
    .id('create_riftborne:deploying/noctite_ingot')
})
