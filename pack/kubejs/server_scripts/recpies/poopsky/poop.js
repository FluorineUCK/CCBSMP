// Poop Sky 起步：紫晶捕捉笼激光加工。按每份动物粪便独立抽取，未命中不返还。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:laser_processing',
    ingredients: [
      { item: 'createrancher:dung' }
    ],
    results: [
      { id: 'poopsky:poop', count: 1, chance: 0.001 }
    ]
  }).id('ccbsmp:first_poop')
})
