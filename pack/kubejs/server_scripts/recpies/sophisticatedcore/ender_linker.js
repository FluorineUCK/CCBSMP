// 仅移除末影链接器的制作配方，保留已有链接器的绑定与清除功能。
ServerEvents.recipes(event => {
  event.remove({ id: 'sophisticatedcore:ender_linker' })
})
