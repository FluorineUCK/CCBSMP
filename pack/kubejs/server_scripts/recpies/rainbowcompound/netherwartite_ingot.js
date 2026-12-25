// 下界疣合金：三色蛙明灯、四道整席、三种酒与普通急迫药水。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/netherwartite_ingot' })

  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    temperature: 'heated',
    temperature_matching: 'compatible',
    gas_ingredients: [
      { amount: 1000, ingredient: { gas: 'createcraftedbeginning:energized_ultrawarm_air' } }
    ],
    ingredients: [
      { item: 'minecraft:ochre_froglight' },
      { item: 'minecraft:verdant_froglight' },
      { item: 'minecraft:pearlescent_froglight' },
      { item: 'mynethersdelight:roast_stuffed_hoglin' },
      { item: 'mynethersdelight:magma_cake_block' },
      { item: 'farmersdelight:rice_roll_medley_block' },
      { item: 'farmersdelight:shepherds_pie_block' },
      { item: 'brewinandchewin:steel_toe_stout' },
      { item: 'brewinandchewin:withering_dross' },
      { item: 'brewinandchewin:red_rum' },
      {
        type: 'neoforge:components',
        items: 'minecraft:potion',
        strict: false,
        components: { 'minecraft:potion_contents': { potion: 'createrancher:haste' } }
      }
    ],
    processing_time: 120,
    results: [
      { id: 'rainbowcompound:netherwartite_ingot', count: 8 }
    ]
  }).id('ccbsmp:industry/netherwartite_feast')
})
