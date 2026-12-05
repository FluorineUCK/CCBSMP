// Migrated from the original void-conch recipe; center and four anchors use echo shards.
global.SEQCONV.register({
    id: 'dragon_dust',
    name: 'Dragon dust Sequence',
    output: 'kaleidoscope_end:dragon_dust',
    outputCount: 3,
    acceptForward: false,
    acceptReverse: true,
    wildcardItem: 'create:chromatic_compound',

    // [(a-z)||(A-Z)] 会被解释成 anchorItem
    anchorItem: {
    a: 'minecraft:brush',
    b: 'kaleidoscope_end:suspicious_dragon_egg'
    },

    // -1 = empty slot
    //  0+ = colors[(marker + index) % colors.length]
    pattern: [
        4, 4, 5, 6, 'a', 0, 1, 2, 2,
        3, 3, 3, 'a', 'b', 'a', 3, 3, 3,
        2, 2, 1, 0, 'a', 6, 5, 4, 4
    ],

    colors: [
        'minecraft:white_glazed_terracotta',
        'minecraft:light_gray_glazed_terracotta',
        'minecraft:gray_glazed_terracotta',
        'minecraft:black_glazed_terracotta',
        'minecraft:brown_glazed_terracotta',
        'minecraft:red_glazed_terracotta',
        'minecraft:orange_glazed_terracotta',
        'minecraft:yellow_glazed_terracotta',
        'minecraft:lime_glazed_terracotta',
        'minecraft:green_glazed_terracotta',
        'minecraft:cyan_glazed_terracotta',  
        'minecraft:light_blue_glazed_terracotta',
        'minecraft:blue_glazed_terracotta',
        'minecraft:purple_glazed_terracotta',
        'minecraft:magenta_glazed_terracotta',
        'minecraft:pink_glazed_terracotta'
    ]
})