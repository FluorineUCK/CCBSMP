ServerEvents.recipes(event=> {
    event.shaped(
    'powergrid:creative_current_source', 
    [
        'BAB',
        'DCD', 
        ' E '
    ],
    {
        A: 'powergrid:vfet',
        B: 'powergrid:creative_resistor',  
        C: 'powergrid:creative_voltage_source',
        D: 'electroenergetics:creative_wire_spool',
        E: 'powergrid:power_gauge'
    }).id("ccbsmp:creative/current_source")
})