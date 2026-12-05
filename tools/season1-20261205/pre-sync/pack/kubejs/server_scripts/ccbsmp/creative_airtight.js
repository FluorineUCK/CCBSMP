// Create Crafted Beginning 0.1.1 / Create 6.0.10 / Minecraft 1.21.1.
ServerEvents.recipes(function (event) {
  // Balance parameters: gas amounts use CCB gas units; duration is base ticks.
  var balance = {
    airYield: 1000,
    airProcessingTicks: 200,
    assemblyLoops: 9,
    gasPerInjection: 1000
  };
  var mod = 'createcraftedbeginning:';
  // One registration table; each recipe owns its complete, mutually exclusive
  // result pool. Weights sum to 100 so each chance is an absolute percentage.
  var containers = [
    {
      name: 'creative_airtight_tank', input: mod + 'airtight_tank',
      results: [
        { id: mod + 'creative_airtight_tank', count: 1, chance: 25 },
        { id: mod + 'airtight_tank', count: 1, chance: 50 },
        { id: mod + 'airtight_sheet', count: 2, chance: 25 }
      ]
    },
    {
      name: 'creative_crate', input: mod + 'sturdy_crate',
      results: [
        { id: 'create:creative_crate', count: 1, chance: 5 },
        { id: mod + 'andesite_crate', count: 1, chance: 70 },
        { id: 'create:sturdy_sheet', count: 2, chance: 25 }
      ]
    },
    {
      name: 'creative_fluid_tank', input: 'create_dragons_plus:levitite_fragile_fluid_tank',
      results: [
        { id: 'create:creative_fluid_tank', count: 1, chance: 10 },
        { id: 'create:fluid_tank', count: 1, chance: 65 },
        { id: 'create:copper_sheet', count: 2, chance: 25 }
      ]
    }
  ];

  event.custom({
    type: mod + 'reactor_kettle',
    ingredients: [
      { item: mod + 'anchor_flare' },
      { item: mod + 'creative_ice_cream' }
    ],
    gas_results: [{ id: mod + 'creative_air', amount: balance.airYield }],
    processing_time: balance.airProcessingTicks,
    temperature: 'superheated'
  }).id('ccbsmp:reactor_kettle/creative_air');

  // Each recipe uses its own input as the progress carrier. Use empty containers
  // and do not place intermediate items: placement can discard assembly progress.
  function registerContainer(recipe) {
    var carrier = recipe.input;
    var total = 0;
    recipe.results.forEach(function (result) {
      if (!(result.chance > 0 && result.chance <= 100) ||
          !(result.count >= 1 && result.count <= 64 && result.count === Math.floor(result.count))) {
        throw new Error('Invalid creative container result: ' + recipe.name);
      }
      total += result.chance;
    });
    if (Math.abs(total - 100) > 0.000001) {
      throw new Error('Creative container weights must sum to 100: ' + recipe.name);
    }
    function installCasing() {
      return {
        type: 'create:deploying',
        ingredients: [{ item: carrier }, { item: mod + 'end_casing' }],
        results: [{ id: carrier }]
      };
    }
    event.custom({
      type: 'create:sequenced_assembly',
      ingredient: { item: carrier },
      transitional_item: { id: carrier },
      loops: balance.assemblyLoops,
      sequence: [
        installCasing(),
        installCasing(),
        {
          type: mod + 'gas_injection',
          ingredients: [{ item: carrier }],
          gas_ingredients: [{
            amount: balance.gasPerInjection,
            ingredient: { gas: mod + 'creative_air' }
          }],
          results: [{ id: carrier }]
        }
      ],
      // One mutually exclusive result; total weight is always 100.
      results: recipe.results.map(function (result) {
        return { id: result.id, count: result.count, chance: result.chance };
      })
    }).id('ccbsmp:sequenced_assembly/' + recipe.name);
  }
  containers.forEach(registerContainer);
});
