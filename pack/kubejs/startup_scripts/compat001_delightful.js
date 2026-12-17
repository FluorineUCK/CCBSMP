// requires: buddybattles
// requires: delightfulbuddycards
StartupEvents.postInit(() => {
  var engine = 'com.aelux.buddybattles.engine.'
  var Game = Java.loadClass(engine + 'BattleGame')
  var Registry = Java.loadClass(engine + 'CardBattleStatsRegistry')
  var Tags = Java.loadClass(engine + 'CardTags')

  function allies(g, self) {
    var sides = Game.allies(self), result = []
    for (var i = 0; i < sides.length; i++) {
      var slot = sides[i]
      if (!g.getCard(slot).isEmpty() && g.turnPower[slot] > 0) result.push(slot)
    }
    return result // Native order is ascending absolute slot on either side.
  }
  function missing(g, slot) {
    var stats = Registry['get(net.minecraft.world.item.ItemStack)'](g.getCard(slot)).orElse(null)
    return stats == null ? 0 : Math.max(0, stats.power() - g.turnPower[slot])
  }
  function weakest(g, slots) {
    var best = -1
    slots.forEach(s => { if (best < 0 || g.turnPower[s] < g.turnPower[best]) best = s })
    return best
  }
  function wounded(g, slots) {
    var best = -1, deficit = 0
    slots.forEach(s => {
      var m = missing(g, s)
      if (m > deficit) { best = s; deficit = m }
    })
    return best
  }
  function boost(g, slot, n) {
    if (slot < 0 || !n || g.getCard(slot).isEmpty() || g.turnPower[slot] <= 0) return false
    g.turnPower[slot] += n
    g.updatePower(slot)
    return true
  }
  function heal(g, slot, n) {
    return slot >= 0 && boost(g, slot, Math.min(missing(g, slot), n))
  }
  function healPlayer(g, self) {
    var owner = Game.getOwner(self)
    var hp = owner ? g.board.health1 : g.board.health2
    if (hp <= 0 || hp >= 20) return false
    g.damagePlayer(owner, -1)
    return true
  }
  function handCount(g, self) {
    var hand = g.board.getHand(Game.getOwner(self))
    var count = 0
    for (var i = 0; i < hand.length; i++) if (!hand[i].isEmpty()) count++
    return count
  }
  function draw(g, self) { return g.board.tryDrawCard(Game.getOwner(self)) }
  // Native damage handles DAMAGED, DEATH, OBSERVE_DEATH and removal. Do not fire FIGHT.
  // Read the committed state, not just the pending turnPower, after a prevention ability.
  function consume(g, self) {
    var slot = weakest(g, allies(g, self))
    if (slot < 0) return 0
    var before = g.state[slot].power
    g.directAttack(slot, self, 1, false, true)
    if (g.getCard(slot).isEmpty()) return 2
    return g.state[slot].power < before ? 1 : 0
  }
  function row(n, cost, power, event, fn) {
    return [n, cost, power, event, 'ccbsmp_delightful' + n, fn]
  }
  global.ccbsmpBattleRegister('delightful', [
    [1, 1, 2],
    row(2, 1, 1, 'DEATH', (g, s) => heal(g, wounded(g, allies(g, s)), 1)),
    row(3, 1, 1, 'DEATH', (g, s) => handCount(g, s) <= 2 && draw(g, s)),
    row(4, 2, 1, 'PLAYED', (g, s) => heal(g, wounded(g, allies(g, s)), 2)),
    row(5, 1, 1, 'DEATH', (g, s) => {
      var target = weakest(g, allies(g, s))
      return target >= 0 && g.turnPower[target] === 1 && boost(g, target, 1)
    }),
    [6, 1, 2],
    row(7, 2, 2, 'PLAYED', (g, s) => {
      if (!consume(g, s)) return false
      var opposite = Game.opposite(s)
      if (!g.getCard(opposite).isEmpty()) g.directAttack(opposite, s, 1, false, true)
      return true
    }),
    row(8, 1, 1, 'PLAYED', (g, s) => wounded(g, allies(g, s)) >= 0 && healPlayer(g, s)),
    row(9, 2, 2, 'PLAYED', (g, s) => handCount(g, s) === 0 && draw(g, s)),
    row(10, 2, 1, 'PLAYED', (g, s) => {
      var changed = false
      allies(g, s).forEach(slot => { if (heal(g, slot, 1)) changed = true })
      return changed
    }),
    row(11, 2, 2, 'DEATH', (g, s) => {
      var slots = allies(g, s)
      return slots.length === 2 && boost(g, weakest(g, slots), 1)
    }),
    row(12, 3, 3, 'PLAYED', (g, s) => {
      var result = consume(g, s)
      if (!result) return false
      if (result === 2) boost(g, s, 1)
      else healPlayer(g, s)
      return true
    }),
    [13, 2, 3],
    row(14, 2, 1, 'PLAYED', (g, s) => {
      var slots = allies(g, s)
      return slots.length === 1 && !g.returnCard(slots[0]).isEmpty()
    }),
    row(15, 1, 1, 'PLAYED', (g, s) => {
      var pets = allies(g, s).filter(slot => g.getCard(slot)['is(net.minecraft.tags.TagKey)'](Tags.ANIMAL))
      return heal(g, wounded(g, pets), 2)
    }),
    row(16, 3, 2, 'PLAYED', (g, s) => {
      if (!consume(g, s)) return false
      draw(g, s)
      return true
    }),
    row(17, 3, 2, 'PLAYED', (g, s) => {
      var slots = allies(g, s)
      if (slots.length !== 2) return false
      if (missing(g, slots[0]) && missing(g, slots[1])) {
        boost(g, slots[0], 1)
        return boost(g, slots[1], 1)
      }
      return boost(g, weakest(g, slots), 1)
    }),
    row(18, 4, 3, 'PLAYED', (g, s) => {
      var slots = allies(g, s)
      if (slots.length !== 2) return false
      var a = missing(g, slots[0]) > 0, b = missing(g, slots[1]) > 0
      if (a === b) return false
      heal(g, slots[a ? 0 : 1], 3)
      return boost(g, slots[a ? 1 : 0], 1)
    })
  ])
})

