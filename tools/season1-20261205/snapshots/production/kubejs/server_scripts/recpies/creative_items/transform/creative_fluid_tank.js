ServerEvents.recipes(event=> {
    event.shapeless(
        'create:creative_fluid_tank',
        'anvilcraft:creative_fluid_tank'
    ).id("ccbsmp:creative/fluid_tank_transform_1")

    event.shapeless(
        'anvilcraft:creative_fluid_tank',
        'create:creative_fluid_tank'
    ).id("ccbsmp:creative/fluid_tank_transform_2")

    event.shapeless(
        'create_connected:creative_fluid_vessel',
        [
            'create:wrench',
            'create:creative_fluid_tank'
        ]
    ).id("ccbsmp:creative/fluid_tank_torsion_1")

    event.shapeless(
        'create:creative_fluid_tank',
        [
            'create:wrench',
            'create_connected:creative_fluid_vessel'
        ]
    ).id("ccbsmp:creative/fluid_tank_torsion_2")
})