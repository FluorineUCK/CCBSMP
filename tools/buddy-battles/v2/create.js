// Pure Create V2 card resolution. No globals other than the factory itself.
function buildCreateV2(api) {
  function number(c) {
    if (!c) return 0
    var m = /^create([1-9][0-9]?)$/.exec(c.id)
    return m ? Number(m[1]) : 0
  }
  function isEngine(c) { return [5,22,34].indexOf(number(c)) >= 0 }
  function isTransmission(c) { return [2,3,12,32,35].indexOf(number(c)) >= 0 }
  function isMachine(c) { return [8,15,16,19,20,28,30,31,33,36].indexOf(number(c)) >= 0 }
  function swap(b,a,z) { var t=b[a]; b[a]=b[z]; b[z]=t }
  function option(value,label) { return {value:value,label:label} }
  function choose(ctx,who,msg,opts,optional) {
    if (!opts.length) return -1
    if (!optional && opts.length===1) return opts[0].value
    if (optional) opts=opts.concat([option(-1,'跳过')])
    return api.pick(ctx,who,msg,opts)
  }
  function place(b,i) {
    return (i<3?'A':'B')+(1+i%3)+' · '+(b[i]?api.name(b[i])+' ('+b[i].power+')':'空槽')
  }
  function target(ctx,msg,slots,optional) {
    return choose(ctx,ctx.side,msg,slots.map(function(i){return option(i,place(ctx.s.board,i))}),optional)
  }
  function handChoice(ctx,who,msg,optional) {
    return choose(ctx,who,msg,ctx.s.players[who].hand.map(function(c,i){return option(i,(i+1)+' · '+api.name(c))}),optional)
  }
  function bottom(p,h) {
    var c=p.hand.splice(h,1)[0];api.reset(c);p.deck.push(c)
  }
  function play(ctx) {
    var s=ctx.s,b=s.board,i=ctx.self,who=ctx.side,c=ctx.card,p=s.players[who],q=s.players[1-who]
    var friends=api.slots(who),adj=api.adj(i),lane=api.opp(i),middle=friends[1]
    function occupied(j){return !!b[j]}
    function vacant(j){return !b[j]}
    var neighbors=adj.filter(occupied),a,z,t,top,opts,wing
    switch(number(c)) {
      case 2:
        if(neighbors.some(function(j){return b[j].cost>=2})){
          c.power++
          api.log(ctx,api.name(c)+' +1','meshBoost',c,1)
        }
        break
      case 3:
        if(neighbors.some(function(j){return b[j].cost===1})) c.power++
        break
      case 4: case 25:
        t=target(ctx,'选择要修复的邻友',neighbors.filter(function(j){
          return b[j].power<b[j].base && occupied(api.opp(j))===(number(c)===4)
        }),false)
        if(t>=0) api.heal(ctx,t,2)
        break
      case 6:
        t=target(ctx,'铆接：强化邻友并耗尽本牌？',neighbors.filter(function(j){return b[j].cost===2}),true)
        if(t>=0){ b[t].power++;api.exhaust(ctx,i) }
        break
      case 7:
        if(friends.filter(occupied).length===1) {
          t=handChoice(ctx,who,'置底哪张手牌并抽一张？',true)
          if(t>=0){bottom(p,t);api.draw(ctx,who)}
        }
        break
      case 9:
        if(friends.some(function(j){return isEngine(b[j])}) && p.deck.length) {
          top=p.deck.slice(0,2);opts=[]
          top.forEach(function(v,h){if(v.cost===1 && p.hand.length<3) opts.push(option(h,'展示并收入 '+api.name(v)))})
          opts.push(option(-1,'按原顺序放回'))
          var peek='库顶（从上往下）：'+top.map(function(v){return api.name(v)}).join('、')
          api.notice(ctx,who,'Bluprint · '+peek)
          t=api.pick(ctx,who,peek,opts,top)
          if(t>=0){api.log(ctx,'Bluprint 展示并收入 '+api.name(top[t]));p.hand.push(p.deck.splice(t,1)[0])}
        }
        break
      case 10:
        t=target(ctx,'选择当前 1 力量的邻友',neighbors.filter(function(j){return b[j].power===1}),false)
        if(t>=0)b[t].power++
        break
      case 11:
        if(i!==middle && b[middle]){
          wing=friends[0]+friends[2]-i
          if(!b[wing] && target(ctx,'将中路友军送到另一翼？',[wing],true)>=0) swap(b,middle,wing)
        }
        break
      case 12: case 18: case 29:
        t=target(ctx,'选择要交换位置的邻友',neighbors.filter(function(j){
          return number(c)===12?isEngine(b[j]):number(c)===18?isTransmission(b[j]):true
        }),true)
        if(t>=0){if(number(c)===29 && api.isNegative(b[t].status))b[t].status='';swap(b,i,t)
          if(number(c)===12){c.power++;api.log(ctx,api.name(c)+' +1','switchBoost',c,1)}
          if(number(c)===18){b[i].insulated=true;api.log(ctx,api.name(c)+' 为 '+api.name(b[i])+' 装上绝缘壳。','shellFit',c,0,b[i])}}
        break
      case 14:
        if(p.hand.length && q.hand.length){
          a=handChoice(ctx,who,'发起交换：将哪张手牌置底？',true)
          if(a>=0){z=handChoice(ctx,1-who,'交换：请选择要置底的手牌',false)
            bottom(p,a);bottom(q,z);api.draw(ctx,who);api.draw(ctx,1-who)}
        }
        break
      case 17:
        if(neighbors.length===2 && b[neighbors[0]].cost!==b[neighbors[1]].cost)api.draw(ctx,who)
        break
      case 21:
        if(!b[lane]){
          t=target(ctx,'将哪张 1 力邻友交给对手？',neighbors.filter(function(j){return b[j].power===1}),true)
          if(t>=0)swap(b,t,lane)
        }
        break
      case 24:
        if(neighbors.length===2 && target(ctx,'交换两翼？',[friends[2]],true)>=0)swap(b,friends[0],friends[2])
        break
      case 27:
        if(i===middle && neighbors.length===1){
          wing=friends[0]+friends[2]-neighbors[0]
          if(target(ctx,'把友军移到另一翼？',[wing],true)>=0)swap(b,neighbors[0],wing)
        }
        break
      case 32:
        t=target(ctx,'移入相邻空槽？',adj.filter(vacant),true)
        if(t>=0){swap(b,i,t)
          if(neighbors.length && target(ctx,'将另一侧友军拉入原槽？',neighbors,true)>=0)swap(b,i,neighbors[0])
        }
        break
    }
  }
  function death(ctx) {
    var i=ctx.self,b=ctx.s.board,n=number(ctx.card),j=api.opp(i)
    if(n===13 && api.adj(i).some(function(k){return !!b[k]}))api.draw(ctx,ctx.side)
    if(n===23 || n===26){
      if(b[j] && b[j].power>0)api.damage(ctx,j,n===23?1:2)
      if(n===26 && b[i]===ctx.card)api.exhaust(ctx,i)
    }
  }
  function previewDrive(s,who,start,blocked) {
    var b=s.board
    if(api.side(start)!==who || !isEngine(b[start]))return []
    var queue=[start],dist={},head=0
    dist[start]=0
    while(head<queue.length){
      var i=queue[head++]
      if(!isEngine(b[i]) && !isTransmission(b[i]))continue
      api.adj(i).concat([api.opp(i)]).forEach(function(j){
        if(dist[j]!==undefined || !b[j])return
        if(b[j].insulated){if(blocked && blocked.indexOf(j)<0)blocked.push(j);return}
        dist[j]=dist[i]+1;queue.push(j)
      })
    }
    return queue.sort(function(a,z){
      return dist[a]-dist[z] || (api.side(a)===who?0:1)-(api.side(z)===who?0:1) || a-z
    })
  }
  function canReorder(s,who,start) {
    return !s.players[who].reorderUsed && previewDrive(s,who,start).some(function(j){
      return api.side(j)===who && number(s.board[j])===36
    })
  }
  function driveMachine(ctx,run) {
    var s=ctx.s,b=s.board,i=ctx.self,c=ctx.card,who=ctx.side,n=number(c),adj=api.adj(i)
    var lane=api.opp(i),hasRedirect=run.redirect[c.uid]!==undefined
    if(hasRedirect)lane=api.locate(s,run.redirect[c.uid])
    function occupied(j){return !!b[j]}
    function vacant(j){return !b[j]}
    function liveLane(){return lane>=0 && api.side(lane)!==who && occupied(lane)}
    var friends=api.slots(who),neighbors=adj.filter(occupied),a,z,t,max,engine=friends[1],wings=[friends[0],friends[2]],targets
    switch(n){
      case 8:
        if(liveLane())api.damage(ctx,lane,1)
        break
      case 15:
        max=0;neighbors.forEach(function(j){max=Math.max(max,b[j].base-b[j].power)})
        if(max>0){
          t=target(ctx,'修复损失最多的邻友',neighbors.filter(function(j){return b[j].base-b[j].power===max}),false)
          api.heal(ctx,t,1)
        }
        break
      case 16:
        c.power+=2
        api.log(ctx,api.name(c)+' +2','driveBoost',c,2)
        break
      case 19:
        if(!b[api.opp(i)]){
          targets=neighbors.map(function(j){return api.opp(j)}).filter(occupied)
          t=target(ctx,'选择邻友正对的敌军',targets,false)
          if(t>=0)api.damage(ctx,t,1)
        }
        break
      case 20:
        if(liveLane())b[lane].power-=Math.min(2,Math.max(0,b[lane].power-b[lane].base))
        break
      case 28:
        if(isEngine(b[engine]) && wings.filter(vacant).length===1){
          t=target(ctx,'把中路引擎移入空翼？',wings.filter(vacant),true)
          if(t>=0)swap(b,engine,t)
        }
        break
      case 30:
        a=target(ctx,'从哪张邻友转移 1 力量？',neighbors.filter(function(j){return b[j].power>=2}),true)
        if(a>=0){
          z=target(ctx,'将力量移给哪张己方单位？',friends.filter(function(j){return j!==a && occupied(j)}),false)
          b[a].power--;b[z].power++
        }
        break
      case 31:
        if(liveLane()){
          api.damage(ctx,lane,2)
          t=api.locate(s,c.uid)
          if(t>=0 && b[t].power>0)api.damage(ctx,t,1)
        }
        break
      case 33:
        if(liveLane()){
          t=target(ctx,'将敌军推向相邻空槽？',api.adj(lane).filter(vacant),true)
          if(t>=0)swap(b,lane,t)
        }
        break
      case 35:
        if(!run.glassUsed && b[api.opp(i)]){
          t=target(ctx,'校准：将哪台未工作的邻机指向镜子正对的敌军？',neighbors.filter(function(j){
            return run.pending[b[j].uid] && [8,20,31,33,36].indexOf(number(b[j]))>=0
          }),true)
          if(t>=0){run.glassUsed=true;run.redirect[b[t].uid]=b[api.opp(i)].uid}
        }
        break
      case 36:
        t=target(ctx,'与邻友换位后开火？',neighbors,true)
        if(t>=0){swap(b,i,t);if(!hasRedirect)lane=api.opp(t)}
        if(liveLane())api.damage(ctx,lane,1)
        break
    }
  }
  // Allowances belong to the player. Reorder replaces only the shared start.
  function driveSlot(p,engine,mode) {
    if(mode==='drive' && number(engine)===34 && !p.stoksUsed)return 'stoksUsed'
    return p.driveUsed?null:'driveUsed'
  }
  function canSelfPower(c){return number(c)===34 && c.power>=2}
  function startDrive(ctx,start,inputIndex,mode) {
    var s=ctx.s,b=s.board,who=ctx.side,p=s.players[who],engine=b[start],alt=inputIndex===-1
    var allowance=driveSlot(p,engine,mode),blocked=[],route=previewDrive(s,who,start,blocked)
    if((mode!=='drive' && mode!=='reorder') || !route.length || s.active!==who || !allowance)return false
    if(mode==='reorder' && !canReorder(s,who,start))return false
    if(alt?!canSelfPower(engine):(!p.hand[inputIndex] || p.hand[inputIndex].cost!==1))return false
    var fromRelay=!alt && isTransmission(p.hand[inputIndex])
    var locked=route.map(function(j){return b[j].uid})
    if(alt)engine.power--;else bottom(p,inputIndex)
    p[allowance]=true
    if(mode==='reorder'){
      p.reorderUsed=true
      var counts=[]
      ;[who,1-who].forEach(function(owner){
        var player=s.players[owner];counts[owner]=player.hand.length
        while(player.hand.length)bottom(player,0)
        api.shuffle(ctx,player.deck)
      })
      ;[who,1-who].forEach(function(owner){for(var k=0;k<counts[owner];k++)api.draw(ctx,owner)})
      api.log(ctx,'Rachet 停线重排；本次没有驱动')
      return true
    }
    api.log(ctx,api.name(engine)+(allowance==='stoksUsed'?' 额外开机，锁定 ':' 开机，锁定 ')+locked.length+' 张牌','drive',engine)
    var shells=b.filter(function(c){return c && c.insulated})
    blocked.forEach(function(j){api.log(ctx,'绝缘壳：本次驱动未接入 '+api.name(b[j])+'。','shellBlock',engine,0,b[j])})
    var run={pending:{},redirect:{},glassUsed:false}
    locked.forEach(function(uid){run.pending[uid]=true})
    locked.forEach(function(uid){
      var j=api.locate(s,uid);delete run.pending[uid]
      if(j>=0)driveMachine({s:s,tx:ctx.tx,side:api.side(j),self:j,card:b[j]},run)
    })
    var now=api.locate(s,engine.uid)
    // Gale rewards the starter only. Use final positions, but never add a new UID to the route.
    if(number(engine)===5 && now>=0 && api.side(now)===who){
      var allies=api.adj(now).filter(function(j){
        return b[j] && b[j].power>0 && locked.indexOf(b[j].uid)>=0
      })
      var recipient=target(ctx,api.name(engine)+' → +2',allies,false)
      if(recipient>=0){
        b[recipient].power+=2
        api.log(ctx,api.name(engine)+' → '+api.name(b[recipient])+' +2','driveBoost',engine,2,b[recipient])
      }
    }
    if(number(engine)===22 && fromRelay && now>=0){
      var owner=api.side(now),endCtx={s:s,tx:ctx.tx,side:owner,self:now,card:engine}
      var t=target(endCtx,'Cirkit：驱动结束，移入相邻空槽？',api.adj(now).filter(function(j){return !b[j]}),true)
      if(t>=0)swap(b,now,t)
    }
    shells.forEach(function(c){delete c.insulated})
    return true
  }
  return {play:play,death:death,previewDrive:previewDrive,startDrive:startDrive,canReorder:canReorder,
    driveSlot:driveSlot,canSelfPower:canSelfPower,isEngine:isEngine,isTransmission:isTransmission,isMachine:isMachine}
}
