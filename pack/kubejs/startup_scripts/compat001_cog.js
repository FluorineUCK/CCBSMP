// requires: buddybattles
// requires: createbuddycards
StartupEvents.postInit(() => {
  var engine = 'com.aelux.buddybattles.engine.'
  var Registry = Java.loadClass(engine + 'CardBattleStatsRegistry')
  var Game = Java.loadClass(engine + 'BattleGame')
  global.ccbsmpBattleRegister('create', [[3, 2, 2, 'PLAYED', 'ccbsmp_gear_mesh', (game, self) => {
    var adjacent = Game.adjacent(self)
    for (var i = 0; i < adjacent.length; i++) {
      var neighbor = game.getCard(adjacent[i])
      if (neighbor.isEmpty()) continue
      var other = Registry['get(net.minecraft.world.item.ItemStack)'](neighbor).orElse(null)
      if (other == null || other.cost() != 1) continue
      game.turnPower[self] += 1
      game.updatePower(self)
      return true
    }
    return false
  }]])
})


