ServerEvents.recipes(event=> {
    event.shapeless(
        'powergrid:creative_voltage_source',
        'electroenergetics:creative_battery'
    ).id("ccbsmp:creative/voltage_source_transform_1")

    event.shapeless(
        'electroenergetics:creative_battery',
        'powergrid:creative_voltage_source'
    ).id("ccbsmp:creative/voltage_source_transform_2")
})