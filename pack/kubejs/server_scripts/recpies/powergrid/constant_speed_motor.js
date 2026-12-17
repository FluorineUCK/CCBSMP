// 恒速电机：Species 动能核心、精密构件、气凝胶与集成电路。
ServerEvents.recipes(event => {
  event.remove({ id: 'powergrid:crafting/constant_speed_motor' })

  event.shapeless('powergrid:constant_speed_motor', [
    'powergrid:electric_motor',
    'create:precision_mechanism',
    'species:kinetic_core',
    'createcraftedbeginning:aerogel_block',
    'rainbowcompound:integrated_circuit'
  ])
    .id('ccbsmp:industry/constant_speed_motor')
})
