// requires: buddybattles
// Buddy Battles (NORMAL priority) has already emitted the Shift / battle-screen tooltip
// when KubeJS handles ItemTooltipEvent (LOW). Match the component key, never rendered text.
ItemEvents.modifyTooltips(e => {
  e.modify(/^(createbuddycards:buddycard_create|delightfulbuddycards:buddycard_delightful)[0-9]+$/, a => a.dynamic('ccbsmp_plain_battle_card'))
})
ItemEvents.dynamicTooltips('ccbsmp_plain_battle_card', e => {
  if (!global.ccbsmpPlainBattleStats) return
  var R = Java.loadClass('com.aelux.buddybattles.engine.CardBattleStatsRegistry')
  var stats = R['get(net.minecraft.world.item.ItemStack)'](e.item).orElse(null)
  if (!stats || String(global.ccbsmpPlainBattleStats.get(stats)) !== String(e.item.id)) return
  var Translatable = Java.loadClass('net.minecraft.network.chat.contents.TranslatableContents')
  var Component = Java.loadClass('net.minecraft.network.chat.Component')
  for (var i = 0; i < e.lines.size(); i++) {
    var line = e.lines.get(i), data = line.getContents()
    if (data instanceof Translatable && data.getKey() === 'item.buddycards.buddycard.unimplemented') {
      e.lines.set(i, Component.translatable('ccbsmp_compat001.battles.plain').setStyle(line.getStyle()))
    }
  }
})
