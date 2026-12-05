ServerEvents.recipes(event=> {
  event.custom({
    type: 'createcraftedbeginning:reactor_kettle',
    ingredients: [
      { item: 'createcraftedbeginning:anchor_flare' },
      { item: 'createcraftedbeginning:creative_ice_cream' }
    ],
    gas_results: [
      {
        id: 'createcraftedbeginning:creative_air',
        amount: 200
      }
    ],
    temperature: 'superheated',
    processing_time: 200
  }).id('ccbsmp:creative/air');
})