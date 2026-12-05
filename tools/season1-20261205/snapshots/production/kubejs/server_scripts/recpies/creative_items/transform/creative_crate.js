ServerEvents.recipes(event=> {
    event.shapeless(
        'create:creative_crate',
        'anvilcraft:creative_crate'
    ).id("ccbsmp:creative/crate_transform_1")

    event.shapeless(
        'anvilcraft:creative_crate',
        'create:creative_crate'
    ).id("ccbsmp:creative/crate_transform_2")
})