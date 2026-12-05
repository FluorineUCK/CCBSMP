'powergrid:fe_inverter'
'electroenergetics:converter'
ServerEvents.recipes(event=> {
    event.shapeless(
        'powergrid:creative_voltage_source',
        [
            'powergrid:fe_inverter',
            'anvilcraft:creative_generator'
        ]
    ).id("ccbsmp:creative/voltage_source")
    
    event.shapeless(
        'electroenergetics:creative_battery',
        [
            'electroenergetics:converter',
            'anvilcraft:creative_generator'
        ]
    ).id("ccbsmp:creative/creative_battery")
})