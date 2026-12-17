// 诡异疣合金：27 种苍蝇，另加一枚恶兆污秽锭。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/warpedite_ingot' })

  const fly = type => Ingredient.withData('poopsky:fly', {
    'poopsky:fly_type': type
  })

  event.recipes.create.mechanical_crafting(
    '16x rainbowcompound:warpedite_ingot',
    [
      'ABCDE',
      'FGHIJ',
      'KLMNO',
      'PQRST',
      'UVWXY',
      ' Z10 '
    ],
    {
      'A': fly('normal'),
      'B': fly('white'),
      'C': fly('orange'),
      'D': fly('magenta'),
      'E': fly('light_blue'),
      'F': fly('yellow'),
      'G': fly('lime'),
      'H': fly('pink'),
      'I': fly('gray'),
      'J': fly('light_gray'),
      'K': fly('cyan'),
      'L': fly('purple'),
      'M': fly('blue'),
      'N': fly('brown'),
      'O': fly('green'),
      'P': fly('red'),
      'Q': fly('black'),
      'R': fly('dragon_fruit'),
      'S': fly('copper'),
      'T': fly('iron'),
      'U': fly('zinc'),
      'V': fly('gold'),
      'W': fly('glowstone'),
      'X': fly('ender'),
      'Y': fly('emerald'),
      'Z': fly('diamond'),
      '0': fly('netherite'),
      '1': 'poopsky:ominous_filthy_ingot'
    }
  )
    .acceptMirrored(false)
    .id('ccbsmp:industry/warpedite_breeding')
})
