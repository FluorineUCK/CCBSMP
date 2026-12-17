// 相位流体储罐：使用气密储罐。
ServerEvents.recipes(event => {
  event.remove({ id: 'create_riftborne:phase_fluid_tank' })

  event.shaped(
    'create_riftborne:phase_fluid_tank',
    [
      ' I ',
      'CTC',
      ' I '
    ],
    {
      I: 'create_riftborne:noctite_ingot',
      C: 'create_riftborne:noctite_casing',
      T: 'createcraftedbeginning:airtight_tank'
    }
  )
    .id('ccbsmp:industry/phase_fluid_tank')
})
