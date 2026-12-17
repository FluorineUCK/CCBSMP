// ff0 玩偶：任意颜色羊毛注入 1000 单位高能自然空气。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:gas_injection',
    gas_ingredients: [
      { amount: 10000, ingredient: { gas: 'createcraftedbeginning:energized_natural_air' } }
    ],
    ingredients: [
      { tag: 'minecraft:wool' }
    ],
    results: [
      {
        id: 'kaleidoscope_doll:custom_doll',
        count: 1,
        components: { 'kaleidoscope_doll:custom_doll_id': 'geometry.test.ff0' }
      }
    ]
  }).id('ccbsmp:kaleidoscope_doll/ff0')
})
