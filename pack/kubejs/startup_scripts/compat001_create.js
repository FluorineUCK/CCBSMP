// requires: buddybattles
// requires: createbuddycards
// Three friendly lanes per seat. Engine adjacency is in ascending absolute slot order.
// Cog Sr (#3) is already registered by compat001_cog.js.
StartupEvents.postInit(() => {
  var path = 'com.aelux.buddybattles.engine.'
  var G = Java.loadClass(path + 'BattleGame')
  var R = Java.loadClass(path + 'CardBattleStatsRegistry')
  var Status = Java.loadClass(path + 'BattleStatusEffect')
  var has = (g, i) => i >= 0 && !g.getCard(i).isEmpty()
  var opp = i => G.opposite(i)
  var middle = s => s - s % 3 + 1
  var edge = s => middle(s) !== s
  var far = s => 2 * middle(s) - s
  var stats = stack => R['get(net.minecraft.world.item.ItemStack)'](stack).orElse(null)
  var cost = stack => { var r = stats(stack); return r == null ? -1 : r.cost() }
  var neighbors = (g, s, empty) => {
    var out = [], adj = G.adjacent(s)
    for (var i = 0; i < adj.length; i++) if (has(g, adj[i]) !== !!empty) out.push(adj[i])
    return out
  }
  var first = (arr, pred) => {
    for (var i = 0; i < arr.length; i++) if (pred(arr[i])) return arr[i]
    return -1
  }
  var best = (arr, score) => {
    var winner = -1, top = -Infinity
    for (var i = 0; i < arr.length; i++) {
      var rank = score(arr[i])
      if (rank > top) { winner = arr[i]; top = rank }
    }
    return winner
  }
  var weak = (g, arr) => best(arr, i => -g.turnPower[i])
  var change = (g, i, n) => {
    if (!has(g, i)) return false
    g.turnPower[i] += n
    g.updatePower(i)
    return true
  }
  var hit = (g, s, i, n) => {
    // A dying card can still occupy its slot inside a nested DEATH callback.
    if (!has(g, i) || g.turnPower[i] <= 0 || n <= 0) return false
    g.directAttack(i, s, n, false, true)
    return true
  }
  var move = (g, a, b) => !g.moveCard(a, b).isEmpty()
  var swap = (g, a, b) => { g.swapCards(a, b); return true }
  var draw = (g, s) => g.board.tryDrawCard(G.getOwner(s))
  var row = (n, c, p, effect, event) => [n,c,p,event || 'PLAYED','ccbsmp_create' + n,effect]
  var rows = [
    row(1,1,1,(g,s) => edge(s) && hit(g,s,opp(s),1)),
    [2,1,2],
    row(4,2,2,(g,s) => {
      var t = weak(g,neighbors(g,s))
      return t >= 0 && has(g,opp(t)) && change(g,t,1)
    }),
    row(5,2,1,(g,s) => {
      var t = opp(s), open = neighbors(g,t,true)
      return has(g,t) && open.length === 1 && move(g,t,open[0])
    }),
    row(6,1,1,(g,s) => change(g,first(neighbors(g,s),i => cost(g.getCard(i)) === 2),1)),
    [7,1,2],
    row(8,3,2,(g,s) => hit(g,s,opp(s),first(neighbors(g,s),i => cost(g.getCard(i)) === 1) >= 0 ? 2 : 1)),
    row(9,2,1,(g,s) => !neighbors(g,s).length && g.board.tryTutorCard(G.getOwner(s),stack => cost(stack) === 1)),
    row(10,1,1,(g,s) => {
      var a = neighbors(g,s)
      return a.length === 1 && g.turnPower[a[0]] === 1 && change(g,a[0],1)
    }),
    row(11,2,2,(g,s) => edge(s) && move(g,middle(s),far(s))),
    row(12,2,2,(g,s) => edge(s) && !has(g,middle(s)) && change(g,far(s),1)),
    row(13,2,1,(g,s) => neighbors(g,s).length > 0 && draw(g,s),'DEATH'),
    row(14,2,2,(g,s) => {
      var t = first(neighbors(g,s),i => g.turnPower[i] === 1)
      return t >= 0 && !g.returnCard(t).isEmpty()
    }),
    row(15,3,3,(g,s) => {
      var a = neighbors(g,s)
      return a.length === 2 && change(g,weak(g,a),1)
    }),
    [16,3,4],
    row(17,3,2,(g,s) => {
      var a = neighbors(g,s)
      return a.length === 2 && first(a,i => cost(g.getCard(i)) === 1) >= 0 &&
        first(a,i => cost(g.getCard(i)) >= 2) >= 0 && draw(g,s)
    }),
    [18,2,3],
    row(19,2,2,(g,s) => {
      var t = weak(g,neighbors(g,s).map(opp).filter(i => has(g,i) && g.turnPower[i] > 0))
      return !has(g,opp(s)) && t >= 0 && hit(g,s,t,1)
    }),
    row(20,2,1,(g,s) => {
      var t = opp(s)
      if (!has(g,t) || g.turnPower[t] <= g.turnPower[s] || Status.WEAKNESS.equals(g.state[t].status)) return false
      g.state[t].status = Status.WEAKNESS
      return true
    }),
    row(21,3,2,(g,s) => edge(s) && move(g,opp(middle(s)),opp(s))),
    row(22,2,1,(g,s) => {
      var a = neighbors(g,s)
      if (a.length !== 2) return false
      change(g,a[0],1); return change(g,a[1],1)
    }),
    row(23,2,2,(g,s) => hit(g,s,opp(s),1),'DEATH'),
    row(24,1,1,(g,s) => neighbors(g,s).length === 2 && swap(g,s-1,s+1)),
    [25,1,2],
    row(26,2,1,(g,s) => {
      if (has(g,opp(s))) return hit(g,s,opp(s),1)
      g.damagePlayer(!G.getOwner(s),1); return true
    },'DEATH'),
    row(27,2,2,(g,s) => {
      var a = neighbors(g,s)
      return !edge(s) && a.length === 1 && move(g,a[0],far(a[0]))
    }),
    row(28,2,1,(g,s) => {
      var a = neighbors(g,s)
      return a.length === 2 && first(a,i => !has(g,opp(i))) >= 0 && draw(g,s)
    }),
    row(29,3,2,(g,s) => {
      var t = best(neighbors(g,s),i => cost(g.getCard(i)))
      return t >= 0 && swap(g,s,t)
    }),
    row(30,3,2,(g,s) => {
      var a = neighbors(g,s)
      return a.length === 1 && g.turnPower[a[0]] >= 2 && change(g,a[0],-1) && change(g,s,1)
    }),
    row(31,4,3,(g,s) => hit(g,s,opp(s),neighbors(g,s).length)),
    row(32,2,2,(g,s) => {
      var a = neighbors(g,s)
      if (edge(s) || a.length !== 1) return false
      var dest = far(a[0])
      return move(g,s,dest) && change(g,dest,1)
    }),
    row(33,3,3,(g,s) => {
      var i = weak(g,neighbors(g,s,true).map(opp).filter(j => has(g,j) && g.turnPower[j] > 0))
      return i >= 0 && hit(g,s,i,1)
    },'KILL'),
    row(34,2,2,(g,s) => {
      var a = neighbors(g,s).filter(i => has(g,opp(i)) && g.turnPower[i] < g.turnPower[opp(i)])
      return change(g,weak(g,a),1)
    }),
    row(35,1,1,(g,s) => {
      var t = opp(s)
      if (!has(g,t)) return false
      var r = stats(g.getCard(t))
      if (r == null || g.turnPower[t] <= r.power()) return false
      var open = neighbors(g,t,true)
      if (open.length) return move(g,t,open[0])
      return swap(g,t,weak(g,neighbors(g,t)))
    }),
    row(36,4,3,(g,s) => {
      if (neighbors(g,s).length !== 2) return false
      swap(g,s-1,s+1)
      var t = g.turnPower[s+1] > g.turnPower[s-1] ? s+1 : s-1
      hit(g,s,opp(t),2)
      return true
    })
  ]
  global.ccbsmpBattleRegister('create', rows)
})
