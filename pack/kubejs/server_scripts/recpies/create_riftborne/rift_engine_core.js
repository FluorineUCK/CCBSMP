// 相跃引擎核心：暗影构件仅用于核心。
ServerEvents.recipes(event => {
  event.remove({ id: 'create_riftborne:rift_engine_core' })

  event.shaped(
    'create_riftborne:rift_engine_core',
    [
      'CDC',
      'SHS',
      'CSC'
    ],
    {
      C: 'create_riftborne:noctite_casing',
      S: 'create_riftborne:noctite_ingot',
      H: 'create_riftborne:rift_heart',
      D: 'rainbowcompound:shadow_mechanism'
    }
  )
    .id('ccbsmp:industry/rift_engine_core')
})
