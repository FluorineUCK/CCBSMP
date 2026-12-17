// All IDs refer to the physical promo prints, never to a role or a translated name.
function buildPromosV2(A,enter) {
  var prefix='buddycards:buddycard_'
  function key(c){return c && c.id.slice(0,prefix.length)===prefix?c.id.slice(prefix.length):''}
  function alive(c){return c && c.power>0}
  function wounded(c){return alive(c) && c.power<c.base}
  function opt(v,l){return {value:v,label:l}}
  function ask(x,text,opts,may,seen){
    if(!opts.length)return -1
    if(may)opts=opts.concat([opt(-1,'放弃')])
    return A.pick(x,x.side,text,opts,seen)
  }
  function square(x,i){return opt(i,['左','中','右'][i%3]+' · '+(x.s.board[i]?A.name(x.s.board[i]):'空格'))}
  function slot(x,text,ids,may,seen){return ask(x,text,ids.map(function(i){return square(x,i)}),may,seen)}
  function yes(x,text,seen){return ask(x,text,[opt(1,'发动')],true,seen)===1}
  function note(x,msg,t,other,n){A.log(x,A.name(x.card)+'：'+msg,t||'effect',x.card,n||0,other)}
  function heal(x,i){var c=x.s.board[i],before=c.power;if(A.heal(x,i,2))note(x,'为'+A.name(c)+'恢复 '+(c.power-before)+' 点力量','promoHeal',c,c.power-before)}
  function cheap(c,n){return c && A.baseCost(c)<=n}
  function rework(x){
    var b=x.s.board,p=x.s.players[x.side],top=p.deck.slice(0,3),pairs=[]
    if(!top.length)return
    var seen='库顶（从上到下）：'+top.map(A.name).join('、');A.notice(x,x.side,seen)
    var slots=A.slots(x.side).filter(function(i){return i!==x.self && alive(b[i]) && cheap(b[i],3)})
    var opts=[];top.forEach(function(c,i){if(cheap(c,4))opts.push(opt(i,(i+1)+' · '+A.name(c)))})
    while(pairs.length<2 && opts.length && slots.length){
      var k=ask(x,seen+'；选择下一张登场牌或完成返工',opts,true,top);if(k===-1)break
      var i=slot(x,'替换哪张友军？',slots,false,top)
      pairs.push({c:top[k],slot:i});opts=opts.filter(function(o){return o.value!==k});slots.splice(slots.indexOf(i),1)
    }
    // Reserve all pairs before the first on-play can draw, move or fill a slot.
    pairs.forEach(function(q){p.deck.splice(p.deck.indexOf(q.c),1)})
    pairs.forEach(function(q){var old=b[q.slot];b[q.slot]=null;p.deck.push(A.reset(old));note(x,'将'+A.name(old)+'置于库底','effect',old)})
    pairs.forEach(function(q){
      if(b[q.slot]){p.deck.push(q.c);return}
      enter({s:x.s,side:x.side,self:q.slot,card:q.c,tx:x.tx})
      // Finish this deployment before rewarding it. A mover keeps the bonus;
      // a skipped, exhausted or transferred unit cannot pass it to an occupant.
      var j=A.locate(x.s,q.c.uid)
      if(j>=0 && A.side(j)===x.side && alive(b[j])){
        b[j].power+=2;note(x,A.name(b[j])+' +2','promoBuff',b[j],2)
      }
    })
  }
  function play(x){
    var b=x.s.board,i=x.self,j=A.opp(i),c=x.card,p=x.s.players[x.side],adj=A.adj(i),t,ally
    var hurt=adj.filter(function(k){return wounded(b[k])})
    switch(key(c)){
    case 'holiday1':
      if(alive(b[j]) && yes(x,'一起打盹：使双方陷入睡眠？')){c.status=b[j].status='sleep';note(x,'与'+A.name(b[j])+'一起陷入睡眠','effect',b[j])}break
    case 'holiday2':if(wounded(b[j]))A.damage(x,j,1);break
    case 'holiday3':
      if(alive(b[j]) && p.hand.length<3){t=slot(x,'披床单出逃：收回哪张友军？',hurt,true)
        if(t>=0){ally=b[t];A.removeToHand(x,t,x.side);note(x,'将'+A.name(ally)+'返回手牌','effect',ally)}}break
    case 'holiday5':
      if(x.s.players[1-x.side].hand.length>p.hand.length && A.draw(x,x.side))note(x,'抽一张牌','promoDraw');break
    case 'bpc2':
      t=slot(x,'换班疗养：与哪张友军换位？',hurt,true)
      if(t>=0){b[i]=b[t];b[t]=c;heal(x,i)}break
    case 'bpc3':
      if(yes(x,'床头留灯：睡下，为其他友军疗伤？')){
        c.status='sleep';note(x,'陷入睡眠');A.slots(x.side).forEach(function(k){if(k!==i && wounded(b[k]))heal(x,k)})
      }break
    case 'bpc5':rework(x);break
    case 'bpc6':
      if(!alive(b[j]))break
      t=slot(x,'送风入阵：将敌军推到哪里？',A.adj(j).filter(function(k){return !b[k]}),true)
      if(t>=0){b[t]=b[j];b[j]=null;note(x,'推开'+A.name(b[t]),'effect',b[t])
        var a=A.opp(t);if(alive(b[a]))A.damage({s:x.s,side:x.side,self:a,card:b[a],tx:x.tx},t,1)}
      break
    }
  }
  function death(x){
    var b=x.s.board,adj=A.adj(x.self).filter(function(i){return alive(b[i])}),p=x.s.players[x.side]
    if(!adj.length)return
    if(key(x.card)==='holiday4'){
      var i=slot(x,'留一块炭：强化哪张友军？',adj,false),n=A.tagged(b[i],'fire')?2:1
      b[i].power+=n;note(x,A.name(b[i])+'获得 '+n+' 点力量','promoBuff',b[i],n)
    }else if(key(x.card)==='holiday6' && p.deck.length){
      var c=p.deck[0],msg='杯底留香：库顶是'+A.name(c);A.notice(x,x.side,msg)
      // Pin the chosen card across the ordinary death recycle/shuffle.
      var bottom=yes(x,msg+'，置于库底？',[c]);return {card:c,bottom:bottom}
    }
  }
  function active(s,i){var c=s.board[i];return key(c)==='bpc4' && c.leverTurn!==s.turn && A.side(i)===s.active &&
    A.adj(i).some(function(j){return alive(s.board[j])}) && s.players[s.active].hand.some(function(f){return A.baseCost(f)===1})}
  function activate(x){
    var p=x.s.players[x.side],b=x.s.board,opts=[]
    p.hand.forEach(function(c,h){if(A.baseCost(c)===1)opts.push(opt(h,A.name(c)))})
    var h=ask(x,'换轨手柄：选择置底的 1 费手牌',opts,false)
    var t=slot(x,'与哪张相邻友军换位？',A.adj(x.self).filter(function(j){return alive(b[j])}),false)
    p.deck.push(A.reset(p.hand.splice(h,1)[0]));x.card.leverTurn=x.s.turn;b[x.self]=b[t];b[t]=x.card;note(x,'换轨手柄：与'+A.name(b[x.self])+'换位','effect',b[x.self])
  }
  function observers(s,i){return A.adj(i).filter(function(j){return key(s.board[j])==='bpc1' && alive(s.board[j])}).map(function(j){return s.board[j].uid})}
  function afterKill(x,ids,killer){
    ids.forEach(function(uid){var b=x.s.board,i=A.locate(x.s,uid),k=A.locate(x.s,killer)
      if(i<0||k<0||A.side(i)!==A.side(k)||!alive(b[i])||!alive(b[k])||b[i].scareTurn===x.s.turn||!alive(b[A.opp(i)]))return
      b[i].scareTurn=x.s.turn;A.damage({s:x.s,self:i,side:A.side(i),card:b[i],tx:x.tx},A.opp(i),1)
    })
  }
  return {play:play,death:death,active:active,activate:activate,observers:observers,afterKill:afterKill}
}
