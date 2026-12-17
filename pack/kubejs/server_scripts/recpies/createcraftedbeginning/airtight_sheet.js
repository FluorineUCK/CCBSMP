// 气密板：甲壳压实路线，保留原生装配。
ServerEvents.recipes(event => {
  event.recipes.create.compacting('4x createcraftedbeginning:airtight_sheet', [
    'creaturefeature:carapace',
    '#c:plates/iron',
    '#c:plates/iron',
    'minecraft:dried_kelp',
    '#c:dusts/crying_obsidian'
  ])
    .id('ccbsmp:industry/airtight_sheet_from_carapace')
})
