// 末影合金：消耗 4 个完美巴迪钢锭和 1 个真·完美巴迪钢锭，返还勋章。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/enderite_ingot' })

  event.shapeless(Item.of('rainbowcompound:enderite_ingot', 8), [
    'createbuddycards:buddysteel_medal_create',
    'buddycards:true_perfect_buddysteel_ingot',
    'buddycards:perfect_buddysteel_ingot',
    'buddycards:perfect_buddysteel_ingot',
    'buddycards:perfect_buddysteel_ingot',
    'buddycards:perfect_buddysteel_ingot',
    'minecraft:ender_pearl',
    'creaturefeature:murky_pearl'
  ])
    .keepIngredient('createbuddycards:buddysteel_medal_create')
    .id('ccbsmp:industry/enderite_collection')
})
