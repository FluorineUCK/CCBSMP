// A.P.E.X. 基座：转速表和应力表均可使用。
ServerEvents.recipes(event => {
  event.remove({ id: 'create_riftborne:apex_base' })

  event.shaped(
    'create_riftborne:apex_base',
    [
      'GEK',
      'MCM',
      'SNS'
    ],
    {
      G: 'createcraftedbeginning:airtight_regulator_pump',
      E: 'rainbowcompound:radiance_mechanism',
      K: 'creaturefeature:thingamabob',
      M: ['create:speedometer', 'create:stressometer'],
      C: 'create_riftborne:corrupted_shard',
      S: 'create:sturdy_sheet',
      N: 'createcraftedbeginning:end_casing'
    }
  )
    .id('ccbsmp:industry/apex_base')
})
