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
      name: 'airtight_tank', input: mod + 'airtight_tank',
      results: [
        { id: mod + 'creative_airtight_tank', count: 1, chance: 10 },
        { id: mod + 'airtight_tank', count: 1, chance: 65 },
        { id: mod + 'airtight_sheet', count: 2, chance: 25 }
      ]
    },
    {
      name: 'gas_canister', input: mod + 'gas_canister',
      results: [
        { id: mod + 'creative_gas_canister', count: 1, chance: 10 },
        { id: mod + 'gas_canister', count: 1, chance: 65 },
        { id: mod + 'airtight_sheet', count: 4, chance: 25 }
      ]
    },
    {
      name: 'crate', input: mod + 'sturdy_crate',
      results: [
        { id: 'create:creative_crate', count: 1, chance: 1 },
        { id: mod + 'andesite_crate', count: 1, chance: 70 },
        { id: 'create:sturdy_sheet', count: 2, chance: 29 }
      ]
    },
    {
      name: 'fluid_tank', input: 'create_dragons_plus:levitite_fragile_fluid_tank',
      results: [
        { id: 'create:creative_fluid_tank', count: 1, chance: 2 },
        { id: 'create:fluid_tank', count: 1, chance: 70 },
        { id: 'create:copper_sheet', count: 2, chance: 28 }
      ]
    },
    {
      name: 'surgical_kit', input: 'create_biotech:surgical_kit',
      results: [
        { id: 'create_biotech:creative_surgical_kit', count: 1, chance: 10 },
        { id: 'create_biotech:surgical_kit', count: 1, chance: 65 },
        { id: 'create:brown_toolbox', count: 1, chance: 25 }
      ]
    },
    {
      name: 'pg_resistor', input: 'powergrid:power_resistor',
      results: [
        { id: 'powergrid:creative_resistor', count: 1, chance: 10 },
        { id: 'powergrid:power_resistor', count: 1, chance: 65 },
        { id: 'powergrid:conductive_casing', count: 1, chance: 25 }
      ]
    },
    {
      name: 'ee_resistor', input: 'electroenergetics:resistor',
      results: [
        { id: 'electroenergetics:creative_resistor', count: 1, chance: 10 },
        { id: 'electroenergetics:resistor', count: 1, chance: 65 },
        { id: 'electroenergetics:connector', count: 2, chance: 25 }
      ]
    },
    {
      name: 'wire_spool', input: 'electroenergetics:heavily_insulated_wire_spool',
      results: [
        { id: 'electroenergetics:creative_wire_spool', count: 1, chance: 10 },
        { id: 'electroenergetics:heavily_insulated_wire_spool', count: 1, chance: 65 },
        { id: 'electroenergetics:connector', count: 4, chance: 25 }
      ]
    }
  ];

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
    }).id('ccbsmp:creative/' + recipe.name);
  }
  containers.forEach(registerContainer);
});
