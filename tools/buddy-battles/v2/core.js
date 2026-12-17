// Plain data + deterministic choice replay. A pending transaction is never committed twice.
var BB2 = (function(catalog) {
  function copy(x){return JSON.parse(JSON.stringify(x))}
  function side(i){return i<3?0:1}
  function slots(p){return p?[3,4,5]:[0,1,2]}
  function adj(i){return slots(side(i)).filter(function(j){return Math.abs(i-j)===1})}
  function opp(i){return (i+3)%6}
  function locate(s,id){for(var i=0;i<6;i++)if(s.board[i]&&s.board[i].uid===id)return i;return -1}
  function name(c){return c?catalog[c.id].name:'空槽'}
  function replayFrame(s){return copy({board:s.board,active:s.active,players:s.players.map(function(p){
    return {hp:p.hp,energy:p.energy,hand:p.hand}
  })})}
  function log(ctx,t,type,unit,n,target,owner,src){
    var s=ctx.s,c=unit||ctx.card;s.log.push(String(t));s.logSeq=(s.logSeq||0)+1
    if(!s.events)s.events=[]
    var e={type:type||'effect',card:c?c.id:null,other:target?target.id:null,n:n||0,owner:owner==null?ctx.side:owner,src:src==null?-1:src}
    if(s.replay)e.frame=replayFrame(s)
    s.events.push(e)
    if(s.log.length>90){s.log.shift();s.events.shift()}
  }
  function notice(ctx,p,t){var a=ctx.s.players[p].privateLog;a.push(String(t));if(a.length>12)a.shift()}
  function rnd(s){s.rng=(1664525*s.rng+1013904223)>>>0;return s.rng/4294967296}
  function shuffle(ctx,a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd(ctx.s)*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  // Usage stamps belong to a physical copy and turn, not to its slot/status.
  function reset(c){var d=catalog[c.id];c.cost=d.cost;c.base=d.power;c.power=d.power;c.mature=false;c.status='';delete c.insulated;return c}
  function make(id,uid){if(!Object.prototype.hasOwnProperty.call(catalog,id))throw Error('V2 不支持该牌：'+id);
    return reset({id:id,uid:uid,animal:catalog[id].animal===true})}
  function exhaust(ctx,i){var c=ctx.s.board[i];ctx.s.board[i]=null;return c}
  function draw(ctx,p,bottom){var pl=ctx.s.players[p];if(!pl.deck.length||pl.hand.length>=3)return false;
    pl.hand.push(bottom?pl.deck.pop():pl.deck.shift());return true}
  function removeToHand(ctx,i,p){var c=ctx.s.board[i],h=ctx.s.players[p].hand;if(!c||h.length>=3)return false;
    h.push(reset(exhaust(ctx,i)));return true}
  function heal(ctx,i,n){var c=ctx.s.board[i];if(!c||c.power<=0||c.power>=c.base||n<=0)return false;c.power=Math.min(c.base,c.power+n);return true}
  // All child effects share this transaction cursor, including enemy-controlled choices and nested deaths.
  function child(ctx,i,c){return {s:ctx.s,side:side(i),self:i,card:c,tx:ctx.tx}}
  function pick(ctx,p,prompt,options,seen){
    if(!options.length)throw Error('无合法选项：'+prompt)
    if(options.length===1)return options[0].value
    var tx=ctx.tx
    if(tx.pos<tx.answers.length){
      var v=tx.answers[tx.pos++]
      if(!options.some(function(o){return o.value===v}))throw Error('选择已失效：'+prompt)
      return v
    }
    tx.question={side:p,prompt:String(prompt),options:copy(options)}
    if(seen)tx.question.seen=seen.map(function(c){return c.id})
    throw STOP
  }
  var STOP={}, BASE='buddycards:buddycard_base'
  function die(ctx,i,source){
    var c=ctx.s.board[i]
    if(!c||c.power>0||ctx.tx.dying.indexOf(c.uid)>=0)return
    ctx.tx.dying.push(c.uid)
    var dc=child(ctx,i,c),pinned
    dc.source=source||null
    if(original&&original.prevent(dc)){ctx.tx.dying.pop();return}
    log(dc,name(c)+' 死亡','death',c,0,null,side(i))
    if(c.id.indexOf('create')===0)create.death(dc)
    else if(c.id.indexOf('delightful')===0)farm.death(dc)
    else if(c.id===BASE+'3'||c.id===BASE+'24')ctx.s.players[side(i)].hp+=2
    else if(c.id===BASE+'10')ctx.s.players[side(i)].hp++
    else if(catalog[c.id].promo)pinned=promo.death(dc)
    else if(original)original.death(dc)
    if(original&&ctx.s.board[i]===c)original.observeDeath(dc)
    // Buddy Battles removeCard → returnToDeck pushes and shuffles. Only ordinary
    // deaths recycle; a death replacement (gift / exhaust) already removed this UID.
    var j=locate(ctx.s,c.uid)
    if(j>=0&&c.power<=0){ctx.s.board[j]=null;var deck=ctx.s.players[side(j)].deck;deck.unshift(reset(c));shuffle(ctx,deck)
      if(pinned){var ix=deck.indexOf(pinned.card);if(ix>=0){deck.splice(ix,1);if(pinned.bottom)deck.push(pinned.card);else deck.unshift(pinned.card)}}}
    ctx.tx.dying.pop()
  }
  function damage(ctx,i,n,raw){var c=ctx.s.board[i];if(!c||c.power<=0||n<=0)return false;c.power-=n;log(ctx,desc(ctx.s,i)+' '+name(c)+' 受到 '+n+' 点伤害','damage',ctx.card,n,c,ctx.side)
    if(original&&!raw)original.damaged(child(ctx,i,c),ctx.card)
    if(ctx.s.board[i]===c&&c.power<=0)die(ctx,i,ctx.card);return true}
  function recycle(ctx,i){var c=exhaust(ctx,i);if(c){var deck=ctx.s.players[side(i)].deck;deck.unshift(reset(c));shuffle(ctx,deck)}}
  // Resolve a simultaneous row/pulse before any of its death triggers fire.
  function pulse(ctx,indices){var dead=[];indices.forEach(function(i){var c=ctx.s.board[i];if(c&&c.power>0&&--c.power===0)dead.push(c.uid)});dead.forEach(function(uid){var i=locate(ctx.s,uid);if(i>=0)die(ctx,i)})}
  function negative(s){return ['fire','sleep','weakness','poison','wither','stunned'].indexOf(String(s).toLowerCase())>=0}
  var api={recycle:recycle,pulse:pulse,tagged:function(c,tag){return !!c&&(catalog[c.id].tags||[]).indexOf(tag)>=0},destroy:function(ctx,i){var c=ctx.s.board[i];if(!c||c.power<=0)return false;c.power=0;die(ctx,i);return true},random:function(ctx){return rnd(ctx.s)},maturePower:function(c){return c&&catalog[c.id]?catalog[c.id].maturePower:null},side:side,slots:slots,adj:adj,opp:opp,locate:locate,name:name,draw:draw,damage:damage,heal:heal,
    exhaust:exhaust,removeToHand:removeToHand,reset:reset,shuffle:shuffle,log:log,notice:notice,pick:pick,isNegative:negative}
  api.baseCost=function(c){return catalog[c.id].cost}
  api.catalog=catalog;api.enter=enter;api.child=child;api.die=die;api.make=make
  var promo=buildPromosV2(api,enter),create=buildCreateV2(api),farm=buildFarmV2(api),original=typeof buildOriginalV2==="function"?buildOriginalV2(api):null
  function checkWin(s){var a=s.players[0].hp<=0,b=s.players[1].hp<=0;if(a||b)s.winner=a&&b?-1:a?1:0}
  function turnStart(ctx){var s=ctx.s,p=s.active,pl=s.players[p];pl.driveUsed=false;pl.stoksUsed=false;var drew=draw(ctx,p)
    log(ctx,'第 '+s.turn+' 回合，'+(s.participantNames?s.participantNames[p]:(p===0?'甲方':'乙方'))+(drew?'抽一张牌。':'未能抽牌。'),'draw',null,0,null,p)
    var bank=pl.energy;pl.energy=Math.min(10,bank+Math.min(5,s.turn))
    log(ctx,(s.participantNames?s.participantNames[p]:(p===0?'甲方':'乙方'))+'获得能量：'+(pl.energy-bank),'energy',null,pl.energy-bank,null,p)
    slots(p).forEach(function(i){var c=s.board[i];if(!c)return
      if(c.id===BASE+'1')c.power++
      if(c.status==='poison'&&c.power>1)c.power--
    })
    var sc={s:s,side:p,self:-1,card:null,tx:ctx.tx};if(original)original.turnStart(sc);farm.turnStart(sc)
  }
  function newGame(deck0,deck1,seed,replay,participantNames){
    var s={rng:Number(seed)>>>0,replay:!!replay,active:0,turn:1,board:[null,null,null,null,null,null],players:[],log:[],winner:null,pending:null}
    if(participantNames)s.participantNames=participantNames.slice(0,2)
    var uid=1,ctx={s:s,side:0,tx:{answers:[],pos:0,dying:[]}}
    ;[deck0,deck1].forEach(function(ids,p){
      if(!ids.length||ids.length>128)throw Error('牌库张数不合法')
      var deck=ids.map(function(id){return make(id,uid++)})
      shuffle(ctx,deck);s.players.push({hand:[],deck:deck,startingList:ids.slice().sort(),hp:20,energy:0,privateLog:[],driveUsed:false,stoksUsed:false,reorderUsed:false,feastUsed:false,stewUsed:false})
      draw(ctx,p);draw(ctx,p)
    })
    log(ctx,'双方抽取起手牌。','opening',null,s.players[0].hand.length+s.players[1].hand.length);turnStart(ctx);return s
  }
  function endTurn(ctx){var s=ctx.s,p=s.active;
    // Snapshot combat damage together. No second attack from moving into another lane during settlement.
    var fallen=[],kills=[]
    function awake(c){if(c.status!=='sleep'&&c.status!=='stunned')return true
      if(c.status==='stunned'){c.status='';log(ctx,name(c)+' · STUNNED','effect',c);return false}
      c.status='';log(ctx,name(c)+' 从睡眠中醒来，跳过此次攻击。','effect',c);return false}
    function kill(i){kills.push({uid:s.board[i].uid,watch:promo.observers(s,i)})}
    if(slots(p).some(function(i){return !!s.board[i]}))log(ctx,'开始攻击。','attackStart')
    function fight(i,c,n){
      if(!awake(c))return -1
      return original?original.fight(child(ctx,i,c),n):n
    }
    function mark(c,attacker,i,hit){
      if(c.power>0||locate(s,c.uid)<0)return
      fallen.push({id:c.uid,source:hit>0?attacker:null})
      if(hit>0&&s.board[i]===attacker)kill(i)
    }
    var starters=s.board.slice()
    slots(p).forEach(function(i){var a=s.board[i],j=opp(i),b=s.board[j];if(!a||a!==starters[i]||a.power<=0)return
      var ap=fight(i,a,a.power)
      if(!b){if(ap>=0){s.players[1-p].hp-=ap;log(ctx,desc(s,i)+' '+name(a)+' 直击对手，造成 '+ap+' 点伤害','strike',a,ap,null,p,i)}
        mark(a,null,j,0);return}
      var bp=b.power
      if(ap>=0){b.power-=ap;log(ctx,name(a)+' 攻击 '+name(b)+'：'+ap,'strike',a,ap,b,p,i)
        if(original)original.damaged(child(ctx,j,b),a)}
      var counter=s.board[j]===b?fight(j,b,bp):-1
      if(counter>=0&&s.board[i]===a){a.power-=counter;log(ctx,name(b)+' 反击 '+name(a)+'：'+counter,'strike',b,counter,a,1-p,j)
        if(original)original.damaged(child(ctx,i,a),b)}
      mark(b,a,i,ap);mark(a,b,j,counter)
    })
    fallen.forEach(function(f){var i=locate(s,f.id);if(i>=0)die(ctx,i,f.source)})
    kills.forEach(function(k){var i=locate(s,k.uid);if(i>=0){if(s.board[i].id===BASE+'5')s.board[i].power++;else if(original&&s.board[i].id.indexOf(':')>=0)original.kill(child(ctx,i,s.board[i]))
      promo.afterKill(ctx,k.watch,k.uid)}})
    checkWin(s);if(s.winner!==null)return
    if(s.players.every(function(pl){return !pl.hand.length&&!pl.deck.length})&&!s.board.some(Boolean)){s.winner=-1;log(ctx,'双方都没有剩余手牌、牌库或场上单位：平局');return}
    if(s.turn>=160){s.winner=-1;log(ctx,'回合上限：平局');return}
    s.turn++;s.active=1-p;turnStart(ctx);delete s.nativeEvents
  }
  function desc(s,i){return (s.participantNames?s.participantNames[side(i)]+' · ':(i<3?'甲':'乙'))+['左','中','右'][i%3]}
  function legal(s){
    if(s.winner!==null||s.pending)return []
    var p=s.active,pl=s.players[p],out=[],home=slots(p)
    pl.hand.forEach(function(c,h){if(c.cost>pl.energy)return
      home.forEach(function(i){var occupied=s.board[i]
        if(!occupied||farm.canReplace(s,p,c,i))out.push({type:occupied?'replace':'play',slot:i,hand:h,label:name(c)+' → '+desc(s,i)+(occupied?'（替换 '+name(occupied)+'）':'')})
      })
    })
    home.forEach(function(i){if(promo.active(s,i)||original&&original.active(s,i))out.push({type:'activateNative',slot:i,label:'发动 '+name(s.board[i])})})
    home.forEach(function(i){var e=s.board[i];if(!e||!create.isEngine(e))return
      var allowance=create.driveSlot(pl,e,'drive')
      if(!allowance)return
      var reorder=!pl.driveUsed&&create.canReorder(s,p,i)
      var inputs=[];pl.hand.forEach(function(c,h){if(c.cost===1)inputs.push(h)})
      if(create.canSelfPower(e))inputs.push(-1)
      inputs.forEach(function(h){var fuel=h<0?'本机 1 力量':name(pl.hand[h])+'置底'
        out.push({type:'drive',slot:i,input:h,label:desc(s,i)+' '+name(e)+(allowance==='stoksUsed'?' 额外开机 · ':' 开机 · ')+fuel})
        if(reorder)out.push({type:'reorder',slot:i,input:h,label:'停线重排 · '+desc(s,i)+' · '+fuel})
      })
    })
    out.push({type:'end',label:'结束出牌并交战'});return out
  }
  function preview(s,a){if(a.type==='reorder')return '停线重排：双方整手洗回、抽回实际洗入数。本次不驱动。'
    if(a.type!=='drive')return ''
    var list=create.previewDrive(s,s.active,a.slot),links=[]
    list.forEach(function(i){var c=s.board[i];if(!create.isEngine(c)&&!create.isTransmission(c))return
      adj(i).concat([opp(i)]).forEach(function(j){
        if(list.indexOf(j)===-1)return
        var k=desc(s,Math.min(i,j))+'↔'+desc(s,Math.max(i,j))
        if(links.indexOf(k)<0)links.push(k)
      })
    })
    return '线路：'+(links.join('、')||'独立引擎')+'；结算顺序：'+list.map(function(i){var c=s.board[i]
      return desc(s,i)+' '+name(c)+(create.isMachine(c)?'〔受驱〕':c.id==='create35'?'〔校准〕':'')
    }).join(' → ')
  }
  function execute(ctx,a){var s=ctx.s,pl=s.players[ctx.side];if(a.type==='end')endTurn(ctx)
    else if(a.type==='activateNative'){ctx.self=a.slot;ctx.card=s.board[a.slot];if(promo.active(s,a.slot))promo.activate(ctx);else original.activate(ctx)}
    else if(a.type==='drive'||a.type==='reorder'){
      ctx.self=a.slot;ctx.card=s.board[a.slot]
      if(create.startDrive(ctx,a.slot,a.input,a.type)===false)throw Error('开机条件不满足')
    }else{
      var c=pl.hand.splice(a.hand,1)[0];pl.energy-=c.cost;ctx.self=a.slot;ctx.card=c
      if(a.type==='replace'){log(ctx,desc(s,a.slot)+' 打出 '+name(c),'play',c,c.cost);farm.replace(ctx,a.slot)}
      else enter(ctx,true)
      if(original&&a.type==='replace')original.observePlay(ctx,true)
    }
    checkWin(s)
  }
  function enter(ctx,fromHand){var c=ctx.card,s=ctx.s,i=ctx.self;s.board[i]=c
        log(ctx,desc(s,i)+' 打出 '+name(c),'play',c,c.cost)
        if(c.id.indexOf('create')===0)create.play(ctx)
        else if(c.id.indexOf('delightful')===0)farm.play(ctx)
        else if(catalog[c.id].promo)promo.play(ctx)
        else if(c.id==='buddycards:buddycard_cave12'&&s.board[opp(i)])s.board[opp(i)].status='poison'
        else if(c.id===BASE+'8')s.players[1-ctx.side].hp--
        else if(c.id===BASE+'2'){if(s.board[opp(i)])damage(ctx,opp(i),1);else s.players[1-ctx.side].hp--}
        else if(original)original.play(ctx)
        if(original)original.observePlay(ctx,fromHand)
  }
  function apply(base,a,answers){
    var s=copy(base),tx={answers:answers,pos:0,question:null,dying:[]}
    try{execute({s:s,side:s.active,self:-1,card:null,tx:tx},a)}
    catch(err){if(err!==STOP)throw err;s.pending=tx.question;s._tx={base:base,action:a,answers:answers}}
    return s
  }
  function act(s,a){
    var key=function(x){return [x.type,x.slot,x.hand,x.input].join(':')}
    var list=legal(s),i;for(i=0;i<list.length;i++)if(key(list[i])===key(a))return apply(s,list[i],[])
    throw Error('非法行动或不在出牌阶段')
  }
  function choose(s,p,v){if(!s.pending||s.pending.side!==p||!s.pending.options.some(function(o){return o.value===v}))throw Error('无权或无效选择')
    return apply(s._tx.base,s._tx.action,s._tx.answers.concat([v]))
  }
  function greedy(s){
    if(s.pending){var opts=s.pending.options;
      // Prefer an actual use over passing; sample alternatives deterministically without reading hidden hands.
      var useful=opts.filter(function(o){return o.value!==-1&&o.value!==false})
      var choices=useful.length?useful:opts
      return {choice:choices[(s.turn+s._tx.answers.length)%choices.length].value}
    }
    var moves=legal(s),best=moves[moves.length-1],high=0
    moves.forEach(function(a){
      var score=0,i=a.slot,c=s.players[s.active].hand[a.hand],other=s.board[opp(i)]
      if(a.type==='play'||a.type==='replace'){
        score=5+c.power+(other&&other.power<=c.power?1.5:0)+(i%3===1?0.2:0)
        var d=catalog[c.id], attack=c.power,defender=other?other.power:0
        // Prefer profitable exchanges, keep fragile seedlings alive, use open lanes for pressure.
        if(other){
          if(attack<defender)score-=2
          if(attack>=defender)score+=Math.min(2,defender)*0.8
        }else score+=Math.min(attack,3)*0.38
        if(d.maturePower!==null&&d.maturePower!==undefined)score+=other&&defender>=attack?-1.4:1.6
        if(a.type==='replace'){
          var mat=s.board[i]
          score-=Math.max(0,mat.power-1)
          if(c.id==='delightful12'&&mat.power===1&&other)score+=2
          if(c.id==='delightful16'&&s.players[s.active].hand.length<3)score+=1.7
        }
        if(c.id==='create5'||c.id==='create22'||c.id==='create34')score+=1
      }else if(a.type==='activateNative'){score=promo.active(s,i)?1:original.priority(s,i)}else if(a.type==='drive'){
        var r=create.previewDrive(s,s.active,i)
        var mine=0,theirs=0;r.forEach(function(j){if(create.isMachine(s.board[j])){if(side(j)===s.active)mine++;else theirs++}})
        score=mine?4+mine-2*theirs:0
      }else if(a.type==='reorder')score=s.players[s.active].hand.length>=2&&s.players[s.active].energy===0?0.8:0
      if(score>high){high=score;best=a}
    })
    return best
  }
  function ai(s){
    if(s.winner!==null)return s
    var a=greedy(s)
    return s.pending?choose(s,s.pending.side,a.choice):act(s,a)
  }
  return {catalog:catalog,name:name,legal:legal,preview:preview,act:act,choose:choose,ai:ai,greedy:greedy,newGame:newGame}
})(BB2_CARDS);
