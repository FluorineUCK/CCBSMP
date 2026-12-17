// 永恒牛排：蓄风室空闲时投喂，进入永久劲风。再次投喂会按 CCB 的创造模式规则切换状态。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:wind_charging',
    action: 'cycle_creative',
    priority: 100,
    ingredients: [
      { item: 'artifacts:eternal_steak' }
    ],
    results: []
  }).id('ccbsmp:wind_charging/eternal_steak')
})
