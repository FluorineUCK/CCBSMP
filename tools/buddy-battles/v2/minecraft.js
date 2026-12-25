// Accepted target duels only. No air-use listener, challenge list, presets or command.
// Session.beginGame is reached AFTER the native handler has verified the entity, accepted
// the mutual player challenge / cooldown, selected the NPC deck and opened its BattleMenu.
var bb2NativeInput
var bb2SendView=function(p,v){p.sendData('ccbsmp_bb2_view',{json:JSON.stringify(v)})}
;(function(){
  var S=Java.loadClass('com.aelux.buddybattles.session.BattleSession'),matches={},views={},epoch=Date.now().toString(36),serial=0
  function key(p){return String(p.profile.getId())}
  function sid(session){return String(session.sessionId)}
  function send(p,text){p.tell(Text.literal(text))}
  function visible(p){var v=views[key(p)];return !!v && v.menu===p.containerMenu && bb2NativeOwns(p)}
  function cards(part){
    // Native getDeck is the canonical accepted deck, not necessarily the box currently
    // held (PvP challenger is snapshotted); Villager/MobParticipant cache their selection.
    var a=part.getDeck(),ids=[],extension=false,missing=''
    for(var i=0;i<a.length;i++){
      var id=String(a[i].id),m=/^(create|delightful)buddycards:buddycard_\1([1-9][0-9]*)$/.exec(id)
      if(m){id=m[1]+m[2];extension=true}
      if(BB2.catalog[id] && BB2.catalog[id].promo)extension=true
      if(!Object.prototype.hasOwnProperty.call(BB2.catalog,id)&&!missing)missing=id
      ids.push(id)
    }
    return {ids:ids,extension:extension,missing:missing}
  }
  function render(m,seat,page,filter,preview){
    var p=m.people[seat],s=m.state;if(!p||!bb2NativeOwns(p))return
    if(!bb2NativeTable(p,s,seat))return
    var menu=p.containerMenu,revision=epoch+'-'+(++serial),handlers={},n=0,turn=s.pending?s.pending.side:s.active
    var v={v:1,mode:'battle',menu:Number(menu.containerId),key:revision,side:seat,title:'',dialog:false,buttons:[],plays:[],activates:[],endId:'',quitId:''}
    function add(fn){var id='a'+(++n);handlers[id]=fn;return id}
    function button(t,fn){v.buttons.push({label:String(t),id:add(fn)})}
    function back(){render(m,seat)}
    function dialog(t){v.dialog=true;v.title=String(t)}
    function move(a){advance(m,BB2.act(s,a))}
    if(s.winner==null){
      v.quitId=add(function(){render(m,seat,'quit')})
      if(page==='quit'){
        dialog('确认认输？');button('认输',function(){s.winner=1-seat;advance(m,s)});button('继续对局',back)
      }else if(page==='preview'){
        dialog('确认驱动线路');v.detail=BB2.preview(s,preview)
        button('确认支付并结算',function(){move(preview)});button('取消',back)
      }else if(turn===seat){
        if(s.pending){
          dialog(s.pending.prompt)
          s.pending.options.forEach(function(o){button(o.label,function(){advance(m,BB2.choose(s,seat,o.value))})})
        }else{
          var engines={}
          BB2.legal(s).forEach(function(a){
            if(a.type==='play'||a.type==='replace'){v.plays.push({hand:a.hand,slot:a.slot,id:add(function(){move(a)})});return}
            if(a.type==='end'){v.endId=add(function(){move(a)});return}
            if(a.type==='activateNative'){v.activates.push({slot:a.slot,id:add(function(){move(a)})});return}
            if(a.type==='drive'||a.type==='reorder'){
              if(!engines[a.slot]){engines[a.slot]=true;v.activates.push({slot:a.slot,id:add(function(){render(m,seat,'engine',a.slot)})})}
              if(page==='engine'&&filter===a.slot)button(a.label,function(){render(m,seat,'preview',null,a)})
            }
          })
          if(page==='engine'){dialog('选择驱动材料与线路');button('取消',back)}
        }
      }
    }
    var memo=s.players[seat].privateLog||[];if(memo.length)v.privateNote=memo[memo.length-1]
    views[key(p)]={session:m.session,menu:menu,key:revision,h:handlers};bb2SendView(p,v)
  }
  bb2NativeInput=function(p,menu,revision,id){
    var v=views[key(p)]
    if(!v||!visible(p)||v.session.isEnded()||Number(v.menu.containerId)!==Number(menu)||v.key!==String(revision)||!Object.prototype.hasOwnProperty.call(v.h,String(id)))return false
    var fn=v.h[String(id)];v.h={}
    try{fn()}catch(err){
      console.error('对局操作异常：'+err);if(!v.session.isEnded())v.session.interrupt()
    }return true
  }
  // Hotai suppresses both participant ticks for V2-owned sessions. Keep
  // headless proxy games off the synchronous human-response path.
  var queue=[],guarded={}
  function isProxy(part){return part.isAI() && typeof part.hexxybuddyProxyValid==='function'}
  function validate(m){
    for(var i=0;i<m.proxies.length;i++)
      if(!m.proxies[i].hexxybuddyProxyValid())return false
    return true
  }
  ServerEvents.tick(function(e){
    // /reload replaces network handlers but never fires ServerEvents.loaded.
    // Wait for the live generation's first server tick, not script evaluation.
    if(!battleServer)bind(e.server,true)
    // Native AI does not tick during a V2 human's turn either.
    Object.keys(guarded).forEach(function(id){
      var m=matches[id]
      if(!m || m.session.isEnded()){delete guarded[id];return}
      try{if(validate(m))return}catch(err){console.error('Proxy check: '+err)}
      m.session.interrupt()
    })
    if(!queue.length)return
    var budget=Math.min(4,queue.length),until=Date.now()+5
    for(var i=0;i<budget;i++){
      if(i && Date.now()>=until)break
      var id=queue.shift(),m=matches[id]
      if(!m||m.session.isEnded())continue
      try{
        if(!validate(m)){
          m.session.interrupt();continue
        }
        var s=m.state=aiStep(m,m.state)
        if(s.winner==null)queue.push(id)
        else advance(m,s)
      }catch(err){
        console.error('Proxy AI: '+err)
        if(!m.session.isEnded())m.session.interrupt()
      }
    }
  })
  // Lock the opponent's tier at acceptance. Never use translated or custom names.
  var battleServer,index
  function npcLevel(part){
    if(!part.isAI())return null
    if(typeof part.getVillager==='function'){
      var rank=part.getVillager().getVillagerData().getLevel()
      return rank<=1?1:rank<=3?2:3
    }
    if(!battleServer || typeof part.getParticipantId!=='function' ||
       typeof part.hexxybuddyProxyValid==='function')return null
    // MobParticipant exposes its UUID, not the mob. One indexed lookup per dimension.
    var mob=battleServer.getEntityByUUID(part.getParticipantId())
    if(!mob)return null
    var type=String(mob.type)
    return type==='minecraft:piglin'?2:type==='buddycards:enderling'?3:null
  }
  function aiStep(m,s){return BB2.ai(s,m.levels[s.pending?s.pending.side:s.active])}
  function advance(m,s){
    m.state=s
    var n=0
    while(s.winner==null && !m.people[s.pending?s.pending.side:s.active]){
      if(++n>256)throw Error('NPC 单次行动未终止')
      s=m.state=aiStep(m,s)
    }
    if(s.winner!=null){
      if(s.winner===-1)m.session.interrupt()
      else m.session.end(s.winner===0)
      return
    }
    m.people.forEach(function(p,i){if(p)render(m,i)})
  }
  function ended(session){
    var id=sid(session),m=matches[id];if(!m)return
    index.forget(session)
    delete guarded[id]
    delete matches[id]
    if(m.state.winner==null)m.state.winner=-1
    m.people.forEach(function(p,i){if(!p)return
      try{
        // The native participant already sent the ordinary end/interrupt notice and the
        // NPC has already applied native loot/AI restoration. Send the correct final board.
        if(bb2NativeOwns(p)){bb2NativeTable(p,m.state,i);bb2SendView(p,{v:1,mode:'closed'})}
      }finally{delete views[key(p)];bb2NativeRelease(p)}
    })
  }
  function begin(session){
    var a=cards(session.p1),b=cards(session.p2)
    var first=npcLevel(session.p1),second=npcLevel(session.p2)
    var proxies=[session.p1,session.p2].filter(isProxy)
    // Two real proxies are a supported pairing even with two base-only decks.
    if(!a.extension&&!b.extension&&!first&&!second&&proxies.length!==2)return false
    var people=[session.p1.isAI()?null:session.p1.getPlayer(),session.p2.isAI()?null:session.p2.getPlayer()]
    var headless=!people[0]&&!people[1]
    if(headless && !proxies.length)return false
    if(a.missing||b.missing||!a.ids.length||!b.ids.length){
      people.forEach(function(p){if(p)send(p,'对方或己方牌组含尚未移植的卡（'+(a.missing||b.missing||'空牌组')+'）；本局沿用 Buddy Battles 原版规则，扩展牌不使用工坊/下厨新效果。')})
      return false
    }
    var m
    try{
      m={session:session,people:people,proxies:proxies,levels:[first||3,second||3],state:BB2.newGame(a.ids,b.ids,Math.floor(Math.random()*2147483646)+1,true,
        [String(session.p1.getDisplayName().getString()),String(session.p2.getDisplayName().getString())])}
      people.forEach(function(p,i){if(p)bb2NativeAdopt(p,i,session)})
      matches[sid(session)]=m
      index.track(session)
      if(headless){
        queue.push(sid(session))
      }else{
        if(proxies.length)guarded[sid(session)]=true
        advance(m,m.state)
      }
      return true
    }catch(err){
      console.error('原生对局初始化失败：'+err)
      index.forget(session)
      delete guarded[sid(session)]
      delete matches[sid(session)];people.forEach(function(p){if(p){delete views[key(p)];bb2NativeRelease(p);bb2SendView(p,{v:1,mode:'closed'})}})
      // Never award loot for an adapter error. Let the accepted session clean up naturally.
      session.interrupt();return true
    }
  }
  function bind(server,reload){
    if(battleServer)return
    bb2RefreshCatalog()
    index=bb2SessionIndex(server)
    // The old stop callback must release its own menus before it is replaced.
    index.retire(reload)
    S.ccbsmpSetHooks(begin,ended)
    battleServer=server
    console.info('[BB2] hooks bound: '+(reload?'reload':'startup')+' '+epoch)
  }
  ServerEvents.loaded(function(e){bind(e.server,false)})
  ServerEvents.unloaded(function(){
    try{
      Object.keys(matches).forEach(function(k){var m=matches[k];if(m&&!m.session.isEnded())m.session.interrupt()})
    }finally{
      S.ccbsmpSetHooks(null,null)
      matches={};views={};queue=[];guarded={};battleServer=null
    }
  })
  NetworkEvents.dataReceived('ccbsmp_bb2_input',function(e){var t=e.data;bb2NativeInput(e.player,t.getInt('menu'),t.getString('key'),t.getString('id'))})
  PlayerEvents.loggedOut(function(e){
    var p=e.player,v=views[key(p)]
    if(v&&!v.session.isEnded())v.session.interrupt()
    delete views[key(p)];bb2NativeRelease(p)
  })
})()

