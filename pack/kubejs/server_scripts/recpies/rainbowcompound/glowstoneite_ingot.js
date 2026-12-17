// 荧石合金：商业与晶体加工，每批消耗一个金齿轮、淬灵晶块与超越经验块。
ServerEvents.recipes(event => {
  event.remove({ id: 'rainbowcompound:create_mixing/glowstoneite_ingot' })

  event.recipes.create.mixing('8x rainbowcompound:glowstoneite_ingot', [
    'numismatics:sun',
    'minecraft:gold_block',
    'minecraft:glowstone',
    'creaturefeature:living_glass_shards',
    'hexcasting:quenched_allay',
    'create_enchantment_industry:super_experience_block'
  ])
    .heated()
    .id('ccbsmp:industry/glowstoneite_optical')
})
