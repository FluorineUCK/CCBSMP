// 生物组织分馏：从塔底向上计层，首层产物回流 1 件。
ServerEvents.recipes(event => {
  event.custom({
    type: 'createcraftedbeginning:fractionation_tower',
    temperature: 'heated',
    gas_ingredients: [
      { amount: 4000, ingredient: { gas: 'createcraftedbeginning:energized_natural_air' } }
    ],
    ingredients: [
      { item: 'wildscapes:abomination_tongue' },
      { item: 'species:ghoul_tongue' },
      { item: 'species:ghoul_tongue' },
      { item: 'creaturefeature:minedflayer_goop' },
      { item: 'creaturefeature:bacterium_ball' }
    ],
    processing_time: 200,
    results: [],
    layer_outputs: [
      { layer: 1, item: { id: 'wildscapes:abomination_tongue', count: 2 } },
      { layer: 2, item: { id: 'minecraft:bone_meal', count: 3 } },
      { layer: 3, gas: { id: 'createcraftedbeginning:spore_air', amount: 1000 } }
    ]
  }).id('ccbsmp:bio_industry/abomination_tongue')
})
