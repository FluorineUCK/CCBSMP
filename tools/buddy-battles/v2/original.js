// Ability names, trigger and printed stats: buddybattles-1.21.1-0.1.0.jar,
// com.aelux.buddybattles.engine.cards.{Base,Nether,End,Cave}SetCards.register,
// per-card factories & lambda bodies. original.json uses actual registered item
// numbers (factory declaration order differs), Buddycards en_us and animal tag.
function buildOriginalV2(api) {
  var prefix='buddycards:buddycard_'
  function key(c){ return c && c.id.indexOf(prefix)===0 ? c.id.substring(prefix.length) : '' }
  function live(c){return c && c.power>0}
  function report(x,c,msg){api.log(x,api.name(c)+'：'+msg)}
  function buffRow(x,n,animalsOnly){
    var affected=[]
    api.slots(x.side).forEach(function(i){
      var c=x.s.board[i]
      if(i===x.self || !live(c) || (animalsOnly&&!c.animal))return
      c.power+=n;affected.push(api.name(c))
    })
    if(affected.length)report(x,x.card,affected.join('、')+' 力量 +'+n)
  }
  function face(x,n){
    x.s.players[1-x.side].hp-=n;report(x,x.card,'敌方玩家生命 -'+n)
  }
  function toss(x,n){
    var i=api.opp(x.self)
    if(x.s.board[i]) api.damage(x,i,n)
    else face(x,n)
  }
  function draw(x,c,fill){
    var n=0
    while(api.draw(x,x.side)){n++;if(!fill)break}
    if(n)report(x,c,'抽 '+n+' 张牌')
  }
  function bounce(x,i,c){
    if(api.removeToHand(x,i,x.side))report(x,c,'返回手牌')
  }
  function taggedBuff(x,indices,tag,n){indices.forEach(function(i){var c=x.s.board[i];if(live(c)&&api.tagged(c,tag))c.power+=n})}
  // Native hooks share the same transaction as the paid play, including
  // free deployments, damage reactions and choices made by the opposite seat.
  var all=[0,1,2,3,4,5],positive=['strength','regeneration','resistance']
  function row(x){return api.slots(x.side)}
  function others(x){return row(x).filter(function(i){return i!==x.self&&live(x.s.board[i])})}
  function rival(x){return api.opp(x.self)}
  function owner(x){return x.s.players[x.side]}
  function at(x,i){return api.child(x,i,x.s.board[i])}
  function choose(x,a){return a.length?a[Math.floor(api.random(x)*a.length)]:null}
  function once(s,i,event){
    var seen=s.nativeEvents||(s.nativeEvents={}),token=event+i
    if(seen[token])return false
    seen[token]=true;return true
  }
  function trigger(x,event,target){
    var d=api.catalog[x.card.id],index=d.events?d.events.indexOf(event):-1
    if(index<0)return false
    if(!once(x.s,x.self,event))return false
    api.log(x,api.name(x.card)+' · '+d.effects[index]+(target?' → '+api.name(target):''),'effect',x.card,0,target)
    return true
  }
  function add(x,i,n){
    var c=x.s.board[i];if(!c||!n)return
    c.power+=n
    api.log(x,api.name(c)+' +'+n,'promoBuff',x.card,n,c)
  }
  function move(x,i,j){
    var b=x.s.board;if(j==null||!b[i]||b[j])return
    b[j]=b[i];b[i]=null
    api.log(x,api.name(b[j])+' '+(i%3+1)+' → '+(j%3+1),'effect',b[j])
  }
  function moveFirst(x,indices){
    for(var n=0;n<indices.length;n++)if(!x.s.board[indices[n]]){
      move(x,x.self,indices[n]);return indices[n]
    }
    return -1
  }
  function take(deck,match){
    for(var n=0;n<deck.length;n++)if(match(deck[n]))return deck.splice(n,1)[0]
    return null
  }
  function tutor(x,match){
    var pl=owner(x);if(pl.hand.length>=3)return false
    var c=take(pl.deck,match);if(!c)return false
    pl.hand.push(c);api.log(x,api.name(x.card)+' +1','promoDraw',x.card,1)
    return true
  }
  function summon(x,i,c){
    if(!c)return
    if(x.s.board[i]){owner(x).deck.push(c);return}
    api.enter(api.child(x,i,c))
  }
  function fromHand(x,i,noPearl){
    var h=owner(x).hand,c=choose(x,h.filter(function(a){return !noPearl||key(a)!=='end9'}))
    if(c)summon(x,i,h.splice(h.indexOf(c),1)[0])
  }
  function exchange(x){
    var pl=owner(x)
    if(pl.energy<2||!api.removeToHand(x,x.self,x.side))return false
    pl.energy-=2;fromHand(x,x.self,true);return true
  }
  function push(x){var j=rival(x);if(live(x.s.board[j]))api.removeToHand(x,j,1-x.side)}
  function aoe(x,n){
    var b=x.s.board,ids=b.map(function(c){return c&&c.uid})
    ids.forEach(function(uid,i){if(i!==x.self&&uid!=null&&b[i]&&b[i].uid===uid)api.damage(x,i,n)})
    face(x,n)
  }
  function monsters(x){api.pulse(x,api.slots(1-x.side).filter(function(i){return api.tagged(x.s.board[i],'monster')}))}
  function energy(x,n){var pl=owner(x);pl.energy=Math.min(10,Math.max(0,pl.energy+n))}
  function isNether(c){return key(c).indexOf('nether')===0}
  function taggedAlly(x,tag){return others(x).some(function(i){return api.tagged(x.s.board[i],tag)})}
  function power(x){
    var b=x.s.board
    api.adj(x.self).forEach(function(i){
      if(!live(b[i])||!api.tagged(b[i],'redstone'))return
      var y=at(x,i),c=y.card
      if(!trigger(y,'POWERED'))return
      switch(key(c)){
      case 'base14':add(y,i,1);break
      case 'base26':
        // Two emissions hit the same slot; native POWERED is deduplicated.
        if(c.power>=8)api.destroy(y,i);else{add(y,i,1);power(y)}break
      case 'base31':push(y);break
      case 'base34':if(c.power>=10)face(y,10);break
      case 'nether15':if(b[rival(y)])api.damage(y,i,1,true);break
      case 'cave21':energy(y,1);break
      case 'cave25':if(c.power>=10)aoe(y,4);break
      case 'cave27':aoe(y,1);break
      }
    })
  }
  var fees={base18:0,nether14:1,nether20:2,nether22:5,nether24:2,nether25:2,nether26:4,nether27:0,
    end2:1,end9:2,end25:2,cave8:3,cave13:1,cave16:0,cave24:0,cave27:0}
  function active(s,i){
    var c=s.board[i],k=key(c),p=api.side(i),pl=s.players[p]
    if(!live(c)||s.nativeEvents&&s.nativeEvents['ACTIVATED'+i])return false
    if(k==='base7')return api.slots(p).some(function(j){var a=s.board[j];return a&&a.status&&a.status!=='EMPTY'})
    if(k==='end7'||k==='end12')return true
    if(fees[k]==null||pl.energy<fees[k])return false
    switch(k){
    case 'base18':return !c.status
    case 'nether14':case 'nether20':case 'nether24':return live(s.board[api.opp(i)])
    case 'nether22':case 'nether27':return api.slots(p).some(function(j){return i!==j&&live(s.board[j])})
    case 'end2':return pl.hand.length<3&&pl.deck.length>0
    case 'end9':return pl.hand.length<3
    case 'cave24':return pl.hand.length>0
    }
    return true
  }
  function activateMore(x,k){
    var b=x.s.board,pl=owner(x),i=x.self,j=rival(x),c=x.card,a=others(x),v
    if(!trigger(x,'ACTIVATED'))return
    if(k==='end9'){exchange(x);return}
    energy(x,-fees[k])
    switch(k){
    case 'base18':add(x,i,2);c.status='sleep';break
    case 'nether14':case 'nether20':case 'nether24':
      b[j].status=k==='nether24'?'wither':'fire';api.damage(x,j,k==='nether20'?2:1,true);break
    case 'nether22':a.forEach(function(t){b[t].status=choose(x,['poison','weakness','wither'])});break
    case 'nether25':add(x,i,1);break
    case 'nether26':v=choose(x,positive);row(x).forEach(function(t){if(b[t])b[t].status=v});break
    case 'nether27':a.forEach(function(t){add(x,t,api.tagged(b[t],'enchantable')?c.power:1)});api.recycle(x,i);break
    case 'end2':case 'cave8':draw(x,c,false);if(k==='cave8')draw(x,c,false);break
    case 'end25':add(x,i,pl.hand.length);break
    case 'cave13':power(x);break
    case 'cave16':aoe(x,1);break
    case 'cave24':pl.deck.push(pl.hand.splice(Math.floor(api.random(x)*pl.hand.length),1)[0]);api.shuffle(x,pl.deck);energy(x,1);break
    case 'cave27':if(c.status==='sleep'||c.status==='stunned')c.status=''
      else if(fight(x,1)>=0)toss(x,1);break
    }
  }
  function playMore(x){
    var b=x.s.board,c=x.card,k=key(c),a=others(x),r=row(x),pl=owner(x),i=x.self,t
    if(!trigger(x,'PLAYED'))return
    switch(k){
    case 'base6':case 'base19':taggedBuff(x,r,k==='base6'?'enchantable':'food',1);break
    case 'base27':add(x,i,Math.floor(x.s.turn/2));break
    case 'base31':push(x);break
    case 'base33':if(api.random(x)<.1)add(x,i,6);break
    case 'base35':
      // Draw both jobs before any of the free deployments can change the deck.
      var jobs=[]
      r.forEach(function(j){if(!b[j]&&pl.deck.length)jobs.push([j,pl.deck.splice(Math.floor(api.random(x)*pl.deck.length),1)[0]])})
      jobs.forEach(function(q){summon(x,q[0],q[1])});break
    case 'base36':
      var fuel=a.filter(function(j){return !api.tagged(b[j],'metal')})
      add(x,i,2*fuel.length);fuel.forEach(function(j){api.destroy(x,j)});break
    case 'nether10':if(taggedAlly(x,'fungal'))draw(x,c,false);break
    case 'nether12':all.forEach(function(j){if(b[j]&&!api.tagged(b[j],'fire'))b[j].status='fire'});break
    case 'nether19':monsters(x);break
    case 'nether22':r.forEach(function(j){if(b[j])b[j].status=choose(x,positive)});break
    case 'nether23':r.forEach(function(j){if(isNether(b[j]))add(x,j,1)});break
    case 'nether24':case 'end3':case 'end18':c.status='airborne';break
    case 'nether26':a.forEach(function(j){add(x,j,2)});break
    case 'nether27':r.forEach(function(j){if(b[j])add(x,j,c.status==='fire'||api.tagged(b[api.opp(j)],'fire')?4:2)});break
    case 'end14':while(tutor(x,function(d){return key(d)==='end16'})){}break
    case 'end16':r.forEach(function(j){if(key(b[j])==='end16')add(x,j,2)});break
    case 'end17':c.status='resistance';add(x,i,pl.hand.length);break
    case 'end20':c.status='sleep';break
    case 'end24':t=r.filter(function(j){return !b[j]})[0];if(t!=null)fromHand(x,t,false);break
    case 'end26':c.status='airborne';t=choose(x,a);if(t!=null)b[t].status='airborne';break
    case 'end27':c.status='airborne';all.forEach(function(j){if(i!==j)api.destroy(x,j)});break
    case 'cave4':tutor(x,function(d){return key(d)==='cave5'});break
    case 'cave5':a.forEach(function(j){if(key(b[j])!=='cave5')add(x,j,1)});break
    case 'cave7':a.forEach(function(j){b[j].status='regeneration'});break
    case 'cave10':api.slots(1-x.side).forEach(function(j){if(b[j])b[j].status='fire'});break
    case 'cave11':case 'cave14':case 'cave19':
      t=choose(x,a);if(t!=null)b[t].status=k==='cave11'?'strength':k==='cave14'?'resistance':'regeneration';break
    case 'cave18':
      t=a.filter(function(j){return key(b[j])==='cave8'||api.tagged(b[j],'equipment')})[0]
      if(t!=null){api.destroy(x,t);if(b[i]===c)add(x,i,4)}break
    case 'cave22':
      r.forEach(function(j){
        if(b[j])return
        // Keep deterministic synthetic copies distinct from both decks and AI dummies.
        x.s.nextCopy=(x.s.nextCopy||1000000)+1
        summon(x,j,api.make(c.id,x.s.nextCopy))
      });break
    case 'cave23':tutor(x,function(d){return api.tagged(d,'equipment')});break
    }
  }
  function observePlay(x,fromHand){
    var b=x.s.board
    api.slots(1-x.side).forEach(function(i){
      if(!live(b[i]))return
      var y=at(x,i)
      if(!trigger(y,'OBSERVE_ENEMY',x.card))return
      switch(key(y.card)){
      case 'cave2':if(tutor(y,function(c){return key(c)==='cave2'}))owner(y).hp--;break
      case 'cave15':if(b[x.self]===x.card)api.damage(y,x.self,1);break
      case 'cave21':add(y,i,1);break
      case 'cave26':if(b[x.self]===x.card)x.card.status='weakness';break
      }
    })
    if(fromHand)others(x).forEach(function(i){
      var y=at(x,i)
      if(trigger(y,'OBSERVE_ALLY',x.card)){api.draw(y,x.side);api.draw(y,1-x.side)}
    })
  }
  function turnMore(x){
    var c=x.card,k=key(c),i=x.self,j=rival(x),b=x.s.board,even=Math.floor(x.s.turn/2)%2===1
    // 0.1.0 writes regeneration/wither into state then restores turnPower.
    // Mixed poison and sleep keep the established V2 rules.
    if(c.status==='fire'){
      if(api.random(x)<.5)c.status=''
      else if(--c.power<=0){api.die(x,i);return}
    }
    if(!trigger(x,'TURN'))return
    switch(k){
    case 'base23':power(x);break
    case 'base32':if(even&&live(b[j]))api.damage(x,j,2);break
    case 'base34':case 'cave25':
      var dest=moveFirst(x,api.adj(i));if(dest!==-1)add(x,dest,2);break
    case 'nether3':monsters(x);break
    case 'cave20':if(even)power(x);else add(x,i,1);break
    case 'cave24':draw(x,c,false);break
    }
  }
  function fight(x,n){
    var c=x.card,b=x.s.board,i=x.self,j=rival(x),k=key(c)
    if(c.status==='airborne'){
      c.status='';x.s.players[1-x.side].hp-=Math.max(0,c.power)
      api.log(x,api.name(c)+' → '+Math.max(0,c.power),'strike',c,Math.max(0,c.power),null,x.side,i)
      return -1
    }
    // Strength and weakness clear, but native updatePower overwrites their delta.
    if(c.status==='strength'||c.status==='weakness')c.status=''
    if(!trigger(x,'FIGHT',b[j]))return n
    switch(k){
    case 'base25':if(x.side===x.s.active&&live(b[j]))b[j].power--;break
    case 'nether7':if(c.status==='fire'){c.power+=2;n+=2}break
    case 'nether8':if(x.side===x.s.active&&taggedAlly(x,'fungal')){c.power++;n++}break
    case 'nether13':if(b[j])b[j].status='wither';break
    case 'nether21':if(taggedAlly(x,'fire')){face(x,Math.max(0,c.power));return -1}break
    case 'end18':c.status='airborne';break
    case 'cave1':energy(x,1);break
    case 'cave3':c.power=0;break
    }
    return n
  }
  function damaged(x,source){
    var b=x.s.board,c=x.card,k=key(c),src=source&&source!==c?api.locate(x.s,source.uid):-1
    if(!trigger(x,'DAMAGED',source))return
    switch(k){
    case 'base21':break // native state-only +1 is overwritten, just like resistance
    case 'nether11':case 'nether18':case 'base32':case 'end8':
      if(src<0)return
      if(k!=='base32')source.status=k==='end8'?'stunned':'fire'
      if(k==='base32'||k==='nether18')api.damage(x,src,1,true)
      break
    case 'nether17':c.power++;break
    case 'end4':if(c.power>0&&src>=0&&api.side(src)!==x.side)
      moveFirst(x,row(x).filter(function(i){return !b[api.opp(i)]}));break
    case 'end5':tutor(x,function(d){return key(d)==='end5'});break
    case 'end23':owner(x).hp-=2;c.power=Math.max(1,c.power);break
    case 'cave1':energy(x,-1);break
    }
  }
  function prevent(x){
    // A replacement removes the old occupant or saves it in place. Its slot
    // must never be recycled again by the outer death settlement.
    var c=x.card,k=key(c),b=x.s.board,pl=owner(x)
    if(!trigger(x,'DEATH',x.source))return false
    switch(k){
    case 'base35':
      api.adj(x.self).forEach(function(i){if(b[i]){c.power+=b[i].power;api.recycle(x,i)}})
      return c.power>0
    case 'nether23':
      var next=take(pl.deck,isNether)
      if(next){api.recycle(x,x.self);summon(x,x.self,next);return true}
      break
    case 'end22':return exchange(x)
    case 'cave6':if(api.random(x)<.5){c.power=1;return true}break
    case 'base4':taggedBuff(x,row(x),'fire',1);break
    case 'nether5':pl.hp+=2;others(x).forEach(function(i){b[i].status='strength'});break
    case 'nether9':if(x.source&&x.source!==c&&api.locate(x.s,x.source.uid)>=0)x.source.status='sleep';break
    case 'nether16':others(x).forEach(function(i){if(b[i].status==='fire'){b[i].status='';add(x,i,2)}});break
    case 'end10':
      var a=others(x);a.forEach(function(i){add(x,i,1)})
      a.forEach(function(i){move(x,i,choose(x,row(x).filter(function(j){return !b[j]})))});break
    case 'end11':monsters(x);break
    case 'end20':aoe(x,2);break
    case 'end27':pl.hp-=4;break
    }
    return false
  }
  function observeDeath(x){
    var b=x.s.board
    for(var i=0;i<6;i++){
      if(!live(b[i])||i===x.self)continue
      var y=at(x,i),k=key(y.card)
      if(k==='end13'&&(y.side!==x.side||owner(y).hand.length>=3))continue
      if(k==='base36'&&!api.tagged(x.card,'fire'))continue
      if(!trigger(y,'OBSERVE_DEATH',x.card))continue
      if(k==='end13'&&api.removeToHand(y,x.self,y.side))return
      if(k==='nether25'){
        x.card.power=1
        if(--y.card.power<=0)api.die(y,i)
        return
      }
      if(k==='base36')row(y).forEach(function(j){if(j===i||api.tagged(b[j],'metal'))add(y,j,2)})
    }
  }
  function priority(s,i){var k=key(s.board[i]),foe=s.board[api.opp(i)];if(k==='base7')return 5
    if(fees[k]!=null)return 1
    if(k==='end7')return (foe&&foe.power===1)||(!foe&&s.players[1-api.side(i)].hp===1)?8:0
    var n=0;s.board.forEach(function(c,j){if(j!==i&&c&&c.power===1)n+=api.side(i)===api.side(j)?-1:1});return n>0?7:0}
  function activate(x){var s=x.s,k=key(x.card)
    if(fees[k]!=null){activateMore(x,k);return}
    once(s,x.self,'ACTIVATED')
    if(k==='base7'){api.slots(x.side).forEach(function(i){if(s.board[i])s.board[i].status='' });return}
    if(k==='end7')toss(x,1)
    if(k==='end12')api.pulse(x,[0,1,2,3,4,5].filter(function(i){return i!==x.self}))
    var i=api.locate(s,x.card.uid);if(i>=0)api.recycle(x,i)
  }
  function play(x){
    if(api.catalog[x.card.id].events){playMore(x);return}
    switch(key(x.card)){
    case 'base28':x.card.power+=x.s.board.filter(live).length;break
    case 'base29':taggedBuff(x,api.slots(x.side),'enchantable',2);break
    case 'base30':api.damage(x,api.opp(x.self),4);break
    case 'base9':
      var lit=[0,1,2,3,4,5].filter(function(i){return api.tagged(x.s.board[i],'fire')})
      x.s.board.forEach(function(c){if(c&&c.status==='fire')c.status=''});api.pulse(x,lit);break
    case 'base12':buffRow(x,1,true);break
    case 'base20':draw(x,x.card,true);break
    case 'nether1':toss(x,2);break
    // Enrok's actual directAttack argument is 1; the native log icon erroneously says 2.
    case 'end1':if(api.random(x)<0.5)toss(x,1);break
    case 'end19':draw(x,x.card,false);break
    case 'end21':
      var row=api.slots(x.side)
      for(var k=0;k<row.length;k++){
        var i=row[k]
        if(i===x.self || !live(x.s.board[i]))continue
        report(x,x.card,'消灭 '+api.name(x.s.board[i]))
        api.destroy(x,i)
        if(x.s.board[x.self]===x.card){x.card.power+=5;report(x,x.card,'力量 +5')}
        break
      }
      break
    }
  }
  function death(x){
    switch(key(x.card)){
    case 'base11':buffRow(x,2,true);break
    case 'base15':buffRow(x,1,false);break
    case 'base22':x.s.players[x.side].hp+=3;report(x,x.card,'己方玩家恢复 3 生命');break
    case 'nether4':case 'end15':bounce(x,x.self,x.card);break
    case 'cave9':face(x,1);break
    case 'cave17':
      // CardEffects.dealAoeDamage iterates every OTHER occupied slot, then enemy HP.
      for(var i=0;i<6;i++)if(i!==x.self && live(x.s.board[i]))api.damage(x,i,1)
      face(x,1);break
    }
  }
  function kill(x){
    if(trigger(x,'KILL'))x.card.status='regeneration'
    switch(key(x.card)){
    case 'base29':taggedBuff(x,api.slots(x.side),'enchantable',1);break
    case 'base17':draw(x,x.card,false);break
    case 'nether6':x.s.players[x.side].hp++;report(x,x.card,'己方玩家恢复 1 生命');break
    }
  }
  function turnStart(x){
    var start=x.s.board.slice()
    api.slots(x.side).forEach(function(i){
      var c=x.s.board[i]
      if(!live(c)||start[i]!==c)return
      turnMore(at(x,i))
      if(c!==x.s.board[i])return
      switch(key(c)){
      case 'base30':taggedBuff(x,api.adj(i),'metal',1);break
      case 'base13':
        if(api.adj(i).every(function(j){return live(x.s.board[j])})){
          c.power+=2;report(x,c,'相邻友方槽均有牌，力量 +2')
        }
        break
      case 'base16':bounce(x,i,c);break
      case 'nether2':if(c.power<3){c.power=3;report(x,c,'力量恢复至 3')}break
      case 'end6':draw(x,c,false);break
      }
    })
  }
  return {activate:activate,priority:priority,active:active,play:play,death:death,turnStart:turnStart,kill:kill,
    fight:fight,damaged:damaged,prevent:prevent,observeDeath:observeDeath,observePlay:observePlay}
}
