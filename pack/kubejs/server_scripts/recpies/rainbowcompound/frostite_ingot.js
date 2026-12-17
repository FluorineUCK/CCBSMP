// 捕星者：每人限获一次的金奖杯只作资格凭证，每批返还。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/frostite_ingot' })

  event.shapeless(Item.of('rainbowcompound:frostite_ingot', 4), [
    'starcatcher:trophy_gold',
    'numismatics:cog',
    'minecraft:iron_block',
    'minecraft:blue_ice',
    'minecraft:blue_ice',
    'createcraftedbeginning:aerogel_block',
    'creaturefeature:dream_silk'
  ])
    .keepIngredient('starcatcher:trophy_gold')
    .id('ccbsmp:industry/frostite_angler')
})
