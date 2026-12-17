// priority: 100
// requires: buddybattles
// Shared by both physical sides. Only replace the exact shared fallback record, never
// a structurally equal upstream definition or any card outside the two ID ranges.
global.ccbsmpBattleRegister = (series, rows) => {
  var engine = 'com.aelux.buddybattles.engine.'
  var Registry = Java.loadClass(engine + 'CardBattleStatsRegistry')
  var Stats = Java.loadClass(engine + 'CardBattleStats')
  var Events = Java.loadClass(engine + 'BattleEvent')
  var Message = Java.loadClass(engine + 'log.BattleComponent')
  var Component = Java.loadClass('net.minecraft.network.chat.Component')
  var Fallback = Java.loadClass(engine + 'cards.FallbackCards')
  var IdentityMap = Java.loadClass('java.util.IdentityHashMap')
  var sentinels = new IdentityMap()
  sentinels.put(Fallback.FALLBACK, true)
  var max = series === 'create' ? 36 : series === 'delightful' ? 18 : 0
  var seen = {}, pending = []
  var preserved = 0
  rows.forEach(row => {
    var n = row[0], cost = row[1], power = row[2], event = row[3]
    var name = row[4], effect = row[5]
    if (!(n >= 1 && n <= max && n % 1 === 0) || seen[n] ||
        !(cost > 0 && cost % 1 === 0 && power > 0 && power % 1 === 0)) {
      throw new Error('[compat001] Invalid card: ' + series + n)
    }
    seen[n] = true
    var id = series + 'buddycards:buddycard_' + series + n
    var stack = Item.of(id)
    if (stack.isEmpty()) throw new Error('[compat001] Missing item: ' + id)
    var item = stack.getItem()
    var previous = Registry['get(net.minecraft.world.item.ItemStack)'](stack).orElse(null)
    if (previous != null && !sentinels.containsKey(previous)) {
      console.warn('[compat001] Keeping existing battle stats: ' + id)
      preserved++
      return
    }
    var stats
    if (event) {
      if (typeof effect !== 'function' || !name) throw new Error('[compat001] Incomplete ability: ' + id)
      var ability = Events[event].ability(name, (game, self, source, target) => {
        if (effect(game, self, source, target)) {
          var key = 'battles.ability.buddycards.' + name + '.log'
          game.board.addLog(new Message(Component.translatable(key)), self, 'buff')
        }
        // False cancels a Buddy Battles event, including the normal death path.
        return true
      })
      stats = Stats.of(cost, power, ability)
    } else {
      stats = Stats.of(cost, power)
    }
    pending.push([item, stats, !event, id])
  })
  if (!global.ccbsmpPlainBattleStats) global.ccbsmpPlainBattleStats = new IdentityMap()
  pending.forEach(entry => {
    Registry.register(entry[0], entry[1])
    if (entry[2]) global.ccbsmpPlainBattleStats.put(entry[1], entry[3])
  })
  console.info('[compat001] ' + series + ' registered=' + pending.length + ' preserved=' + preserved)
}


