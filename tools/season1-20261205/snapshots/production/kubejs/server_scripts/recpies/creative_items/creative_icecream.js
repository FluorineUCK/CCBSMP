ServerEvents.recipes(event=> {
    event.shaped(
    'createcraftedbeginning:creative_ice_cream', 
    [
        'BCD',
        'HKE', 
        'GAF'
    ],
    {
        A: 'immortalers_delight:gelpitaya_icepop',
        B: 'createcraftedbeginning:milk_ice_cream',  
        C: 'createcraftedbeginning:ice_cream',
        D: 'createcraftedbeginning:builders_tea_ice_cream',
        E: 'createcraftedbeginning:amethyst_ice_cream',
        F: 'createcraftedbeginning:honey_ice_cream',
        G: 'createcraftedbeginning:chocolate_ice_cream',
        H: 'createcraftedbeginning:golden_ice_cream',
        K: 'kaleidoscope_end:ender_dragon_tea_bag'
    }).id("ccbsmp:creative/icecream")
})