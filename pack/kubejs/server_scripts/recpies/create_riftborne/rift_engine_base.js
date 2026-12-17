// 相跃引擎基座：使用气密调压泵。
ServerEvents.recipes(event => {
  event.remove({ id: 'create_riftborne:rift_engine_base' })

  event.shaped(
    'create_riftborne:rift_engine_base',
    [
      'CLC',
      'IRI',
      'CPC'
    ],
    {
      C: 'create_riftborne:noctite_casing',
      L: 'create_riftborne:spatial_lens',
      I: 'create_riftborne:noctite_ingot',
      R: 'create_riftborne:resonance_coil',
      P: 'createcraftedbeginning:airtight_regulator_pump'
    }
  )
    .id('ccbsmp:industry/rift_engine_base')
})
