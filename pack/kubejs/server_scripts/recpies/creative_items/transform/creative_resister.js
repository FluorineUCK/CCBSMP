ServerEvents.recipes(event=> {
    event.shapeless(
        'powergrid:creative_resistor',
        'electroenergetics:creative_resistor'
    ).id("ccbsmp:creative/resister_transform_1")

    event.shapeless(
        'electroenergetics:creative_resistor',
        'powergrid:creative_resistor'
    ).id("ccbsmp:creative/resister_transform_2")
})