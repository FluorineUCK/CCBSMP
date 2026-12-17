// 相跃引擎稳定器：使用终末合金板。
ServerEvents.recipes(event => {
  event.remove({ id: 'create_riftborne:rift_engine_stabilizer' })

  event.shaped(
    'create_riftborne:rift_engine_stabilizer',
    [
      'CSC',
      'IRI',
      'CSC'
    ],
    {
      C: 'create_riftborne:noctite_casing',
      I: 'create_riftborne:noctite_ingot',
      R: 'create_riftborne:resonance_coil',
      S: 'createcraftedbeginning:end_alloy_sheet'
    }
  )
    .id('ccbsmp:industry/rift_engine_stabilizer')
})
