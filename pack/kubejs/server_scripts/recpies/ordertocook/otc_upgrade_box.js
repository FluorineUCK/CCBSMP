// 保留原配方的图案、其余材料和产量，仅替换 100 oTc 币。
ServerEvents.recipes(event => {
  event.replaceInput(
    { id: 'ordertocook:otc_upgrade_box' },
    'ordertocook:chef_coin_100',
    'numismatics:cog'
  )
})
