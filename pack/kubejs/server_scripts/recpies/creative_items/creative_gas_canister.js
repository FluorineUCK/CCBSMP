ServerEvents.recipes(event=> {
    event.shaped(
    'createcraftedbeginning:creative_gas_canister', 
    [
        ' A ',
        ' A ', 
        '   '
    ],
    {A: 'createcraftedbeginning:creative_airtight_tank'}
    ).id("ccbsmp:creative/gas_canister_craft")
})