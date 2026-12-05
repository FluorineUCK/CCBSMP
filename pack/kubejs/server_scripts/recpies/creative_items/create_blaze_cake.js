ServerEvents.recipes(event=> {
  event.custom({
    type: 'create:filling',
    ingredients: [
      { item: 'immortalers_delight:abc_ookie' },
      {
        type: 'neoforge:single',
        fluid: 'createcraftedbeginning:brimstone',
        amount: 1000
      }
    ],
    results: [
      {
        id: 'create:creative_blaze_cake',
        count: 1,
        chance: 0.05
      }
    ]
  }).id('ccbsmp:filling/creative_blaze_cake');
});