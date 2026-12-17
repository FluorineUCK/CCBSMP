// 生物工业：四个模组的战利品，全部消耗，不另设讨伐证明。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/slimeite_ingot' })

  event.shapeless(Item.of('rainbowcompound:slimeite_ingot', 8), [
    'minecraft:slime_block',
    'createcraftedbeginning:aerogel_block',
    'creaturefeature:ectoplasm',
    'creaturefeature:carapace',
    'creaturefeature:minedflayer_goop',
    'creaturefeature:bacterium_ball',
    'species:ghoul_tongue',
    'friendsandfoes:barnacle_tooth',
    'wildscapes:abomination_tongue'
  ]).id('ccbsmp:industry/slimeite_research')
})
