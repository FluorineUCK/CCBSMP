// Plain JS shared by the Rhino runtime and deterministic Node tests.
function buildFarmV2(api) {
  // Growth is a change of printed face, not a heal, buff, or PLAYED event.
  function crop(c) { return !!c && api.maturePower(c)!=null }
  function hurt(c) { return c.power < c.base }
  function friends(x,except,test) {
    return api.slots(x.side).filter(function(i) {
      var c=x.s.board[i]
      return i!==except && c && c.power>0 && (!test || test(c))
    })
  }
  function opt(value,label) { return {value:value,label:label} }
  function titled(x,i) { return (i%3+1)+' 路 · '+api.name(x.s.board[i]) }
  function choose(x,title,opts,optional,seen) {
    if (!opts.length) return -1
    if (optional) opts.push(opt(-1,'跳过'))
    return api.pick(x,x.side,title,opts,seen)
  }
  function target(x,title,slots,optional) {
    return choose(x,title,slots.map(function(i) { return opt(i,titled(x,i)) }),optional)
  }
  function grow(x,i) {
    var c=x.s.board[i]
    if (!crop(c) || c.mature) return
    var ripe=api.maturePower(c)
    c.power+=ripe-c.base; c.base=ripe; c.mature=true
    api.log(x,api.name(c)+' 已成熟','grow',c)
    if (c.id==='delightful2') {
      var j=target(x,'生菜成熟：为另一张友军恢复 1 力量',friends(x,i,hurt),false)
      if (j!==-1) api.heal(x,j,1)
    }
  }
  function turnStart(x) {
    api.slots(x.side).forEach(function(i) { grow(x,i) })
  }
  function yes(x,title,label) { return choose(x,title,[opt(1,label)],true)===1 }
  function canReplace(s,side,card,slot) {
    if (!card || api.side(slot)!==side) return false
    var ingredient=s.board[slot]
    if (!ingredient || ingredient.power<=0) return false
    var plant=crop(ingredient), ripe=plant && ingredient.mature===true
    switch(card.id) {
    case 'delightful6': return plant && !ingredient.mature
    case 'delightful5': return ripe || ingredient.power===1
    case 'delightful10': return ripe || hurt(ingredient)
    case 'delightful12': return ripe || (!plant && ingredient.cost===1)
    case 'delightful16': return ripe || (ingredient.cost>=2 && hurt(ingredient))
    case 'delightful18': return ripe || (!plant && ingredient.cost>=2)
    default: return false
    }
  }
  function feast(x) {
    var p=x.s.players[x.side]
    if (p.feastUsed || !yes(x,'Steve：双方将整手洗回，各抽三张？','开席')) return
    p.feastUsed=true
    x.s.players.forEach(function(owner) {
      while (owner.hand.length) owner.deck.push(owner.hand.shift())
      api.shuffle(x,owner.deck)
    })
    x.s.players.forEach(function(owner,side) { for(var k=0;k<3;k++) api.draw(x,side) })
    api.log(x,'Steve 开席')
  }
  function replace(x,slot) {
    if (!canReplace(x.s,x.side,x.card,slot)) return false
    var s=x.s, p=s.players[x.side], c=x.card, ingredient=s.board[slot], power=ingredient.power
    if (c.id==='delightful6') {
      api.exhaust(x,slot); s.board[slot]=c; grow(x,slot)
      return true
    }
    var stew=!p.stewUsed && friends(x,slot,function(a){return a.id==='delightful17'}).length>0
      && yes(x,'慢炖：料理结算后，将原料放在自己的牌库顶？','保留原料')
    if (stew) { p.stewUsed=true; s.board[slot]=null }
    else api.exhaust(x,slot)
    s.board[slot]=c
    api.log(x,api.name(c)+' 下厨，原料：'+api.name(ingredient),'cook',c,0,ingredient)
    var j
    switch(c.id) {
    case 'delightful5': c.power++; break
    case 'delightful10':
      j=target(x,'汤：为另一张受损友军恢复最多 2 力量',friends(x,slot,hurt),false)
      if(j!==-1) api.heal(x,j,2)
      break
    case 'delightful12':
      j=api.opp(slot); if(power===1 && s.board[j]) api.damage(x,j,1)
      break
    case 'delightful16':
      var bottom=power===1 && p.deck.length>0 && p.hand.length<3
        && yes(x,'Rattat：改从库底抽牌？','从库底抽')
      api.draw(x,x.side,bottom); break
    case 'delightful18': feast(x); break
    }
    if(stew) {
      api.reset(ingredient); p.deck.unshift(ingredient)
      api.log(x,'慢炖：'+api.name(ingredient)+' 回到牌库顶')
    }
    return true
  }
  function death(x) {
    var c=x.card, p=x.s.players[x.side]
    if (!c || !c.mature) return
    switch(c.id) {
    case 'delightful3':
      if(p.hand.length<=2) api.draw(x,x.side)
      break
    case 'delightful8':
      if(x.s.players[1-x.side].hand.length<3 && yes(x,'分莓：把这张幼苗给对手，然后你抽一张？','分莓')
        && api.removeToHand(x,x.self,1-x.side)) api.draw(x,x.side)
      break
    case 'delightful11':
      var slots=friends(x,x.self)
      if(slots.length!==2) break
      var low=Math.min(x.s.board[slots[0]].power,x.s.board[slots[1]].power)
      var j=target(x,'Tatamidachi：为力量较低的友军 +1',slots.filter(function(i){return x.s.board[i].power===low}),false)
      x.s.board[j].power++
      break
    }
  }
  function compost(x) {
    var deck=x.s.players[x.side].deck
    if(!deck.length) return
    // Pick the potential feedstock before looking. Declining the crop, or
    // finding none, never exhausts it and never reorders the viewed cards.
    var slot=target(x,'堆肥：选择一张 1 力友军，查看库顶两张',friends(x,x.self,function(c){return c.power===1}),true)
    if(slot===-1) return
    var top=deck.slice(0,2), opts=[]
    top.forEach(function(c,i){ if(crop(c)) opts.push(opt(i,api.name(c))) })
    var seen=top.map(function(c){return api.name(c)}).join('、')
    api.notice(x,x.side,'堆肥查看（由顶向下）：'+seen)
    var j=choose(x,'库顶：'+seen+'；展示并种入一株作物？',opts,true,top)
    if(j===-1) return
    var seed=deck.splice(j,1)[0]
    api.exhaust(x,slot); api.reset(seed); x.s.board[slot]=seed
    api.log(x,'堆肥：展示并种下 '+api.name(seed))
  }
  function play(x) {
    var c=x.card, s=x.s, p=s.players[x.side], j, opp=api.opp(x.self)
    switch(c.id) {
    case 'delightful4':
      // A damaged seedling may legally be chosen for either operation.
      var opts=[]
      friends(x,-1).forEach(function(i) {
        var ally=s.board[i]
        if(crop(ally) && !ally.mature) opts.push(opt(i,'催熟 · '+titled(x,i)))
        if(hurt(ally)) opts.push(opt(i+6,'恢复 · '+titled(x,i)))
      })
      j=choose(x,'Milky：催熟幼苗或恢复 1 力量',opts,false)
      if(j>=6) api.heal(x,j-6,1)
      else if(j!==-1) grow(x,j)
      break
    case 'delightful7':
      if(!s.board[opp]) break
      j=target(x,'煎制：使另一张 1 力友军正常死亡？',friends(x,x.self,function(a){return a.power===1}),true)
      if(j!==-1) {
        var uid=s.board[j].uid
        api.damage(x,j,1)
        if(api.locate(s,uid)===-1 && s.board[opp]) api.damage(x,opp,1)
      }
      break
    case 'delightful9':
      if(p.deck.length && yes(x,'Choco：抽牌前先洗自己的牌库？','洗牌')) api.shuffle(x,p.deck)
      api.draw(x,x.side); break
    case 'delightful14': compost(x); break
    case 'delightful15':
      if(!p.deck.length || !p.hand.length || !api.adj(x.self).some(function(i){return s.board[i] && s.board[i].animal})) break
      j=choose(x,'翻袋取粮：选择一张手牌置顶，然后从库底抽一张',p.hand.map(function(a,i){return opt(i,api.name(a))}),true)
      if(j!==-1) { p.deck.unshift(p.hand.splice(j,1)[0]); api.draw(x,x.side,true) }
      break
    }
  }
  return {play:play, death:death, turnStart:turnStart, canReplace:canReplace, replace:replace}
}
