// lmlawa 玩偶：羊毛打底，机械手每轮消耗 1 幅画，共 99 轮。
ServerEvents.recipes(event => {
  event.custom({
    type: 'create:sequenced_assembly',
    ingredient: { tag: 'minecraft:wool' },
    transitional_item: { id: 'minecraft:white_wool' },
    loops: 99,
    sequence: [
      {
        type: 'create:deploying',
        ingredients: [
          { item: 'minecraft:white_wool' },
          { item: 'minecraft:painting' }
        ],
        results: [
          { id: 'minecraft:white_wool' }
        ]
      }
    ],
    results: [
      {
        id: 'kaleidoscope_doll:custom_doll',
        count: 1,
        components: { 'kaleidoscope_doll:custom_doll_id': 'geometry.test.lmlawa' }
      }
    ]
  }).id('ccbsmp:kaleidoscope_doll/lmlawa')
})
