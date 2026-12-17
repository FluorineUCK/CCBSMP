// 彩虹合金板：彩虹化合物一比一辊压。
ServerEvents.recipes(event => {
  event.recipes.create.pressing(
    'kubejs:rainbow_alloy_sheet',
    'rainbowcompound:rainbow_compound'
  )
    .id('ccbsmp:industry/rainbow_alloy_sheet')
})
