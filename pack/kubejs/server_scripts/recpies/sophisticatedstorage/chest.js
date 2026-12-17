''
ServerEvents.recipes(event => {
    event.shaped(
    'sophisticatedstorage:chest[sophisticatedstorage:wood_type="spruce"]',
    [
      ' A ',
      ' B ',
      '   '
    ],
    {
      A: 'minecraft:spruce_planks',
      B: 'minecraft:chest'
    }
  )
    .id('ccbsmp:industry/chest')
})