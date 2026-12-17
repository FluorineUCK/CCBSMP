// Server-only adapter for the registered Buddy Battles BattleMenu/BattleScreen protocol.
// The only transport substitutions are for FakePlayer testing. No real inventory stack
// enters the snapshot, and no opponent hand identity, deck or private log is serialized.

var bb2NativeSend=function(p,payload){
  Java.loadClass('net.neoforged.neoforge.network.PacketDistributor').sendToPlayer(p,payload)
}
var bb2NativePayload,bb2NativeTable,bb2NativeRelease,bb2NativeOwns,bb2NativeAdopt
;(function(){
  var base='com.aelux.buddybattles.',NativeMenu=Java.loadClass(base+'menu.BattleMenu')

  var Manager=Java.loadClass(base+'session.BattleSessionManager'),Packet=Java.loadClass(base+'network.BattleSyncPayload')
  var View=Java.loadClass(base+'engine.BoardSnapshot$PlayerView'),Status=Java.loadClass(base+'engine.BattleStatusEffect')
  var Icons=Java.loadClass(base+'engine.log.TextureBattleIcon'),Collections=Java.loadClass('java.util.Collections')
  var Stack=Java.loadClass('net.minecraft.world.item.ItemStack'),List=Java.loadClass('java.util.ArrayList')
  var Ints=Java.loadClass('java.util.stream.IntStream'),Tag=Java.loadClass('net.minecraft.nbt.CompoundTag')
  var Components=Java.loadClass('net.minecraft.core.component.DataComponents'),Custom=Java.loadClass('net.minecraft.world.item.component.CustomData')
  var viewers={}
  function display(c,compact){
    if(!c)return Stack.EMPTY
    var series=/^(create|delightful)\d+$/.exec(c.id),id=series?series[1]+'buddycards:buddycard_'+c.id:c.id
    var st=Item.of(id);if(compact)return st
    var d=BB2.catalog[c.id],tag=new Tag()
    tag.putInt('ccbsmp_v2_cost',c.cost);st.set(Components.CUSTOM_DATA,Custom.of(tag))
    // Use the real Buddycard item/art; keep the physical collection completely separate.
    if(d){var rows=bb2FaceLines(d,c)
      if(c.insulated){var C=Java.loadClass('net.minecraft.network.chat.Component'),k='battles.ability.buddycards.ccbsmp_v2_create18'
        rows.push(C.translatable(k).withColor(0xaaaaaa),C.translatable(k+'.desc').withColor(0x555555))}
      st=st.withLore(rows)}
    return st
  }
  function frame(s,seat,compact){
    var mine=s.players[seat],other=s.players[1-seat],board=[],power=[],status=[],hand=[]
    var i
    for(i=0;i<6;i++){
      var c=s.board[i];board.push(display(c,compact));power.push(c?c.power:0)
      status.push(c&&c.status?Status.valueOf(String(c.status).toUpperCase()).ordinal():Status.EMPTY.ordinal())
    }
    for(i=0;i<3;i++)hand.push(display(mine.hand[i],compact))
    var snap=new View(s.players[0].hp,s.players[1].hp,s.players[0].energy,s.players[1].energy,board,power,status,hand,other.hand.length,s.active===0)
    return snap
  }
  var CardIcon=Java.loadClass(base+'engine.log.BuddycardBattleIcon'),art={}
  function picture(id){if(!art[id]){var m=/^(create|delightful)\d+$/.exec(id)
    art[id]=CardIcon.create(Item.of(m?m[1]+'buddycards:buddycard_'+id:id))}return art[id]}
  function symbols(e,seat){
    var a=new List(),sp=e.owner===seat?Icons.playerSpacerIcon:Icons.opponentSpacerIcon
    if(e.card)a.add(picture(e.card))
    switch(e.type){
      case 'opening':for(var i=0;i<e.n;i++)a.add(Icons.drawIcon);break
      case 'draw':a.add(sp);a.add(Icons.drawIcon);a.add(sp);break
      case 'energy':a.add(Icons.energyIcon(e.n));break
      case 'promoDraw':a.add(Icons.drawIcon);break
      case 'meshBoost':case 'switchBoost':case 'driveBoost':case 'promoBuff':a.add(Icons.addIcon(e.n));break
      case 'promoHeal':a.add(Icons.healIcon(e.n));break
      case 'play':a.add(Icons.playIcon);break
      case 'shellFit':case 'shellBlock':a.add(Icons.dividerIcon);break
      case 'attackStart':a.add(Icons.invisibleSpacerIcon);a.add(Icons.startAttackIcon);a.add(Icons.invisibleSpacerIcon);break
      case 'strike':case 'damage':a.add(Icons.damageIcon(e.n));break
      case 'death':a.add(Icons.deathIcon);break
      case 'win':a.add(Icons.winIcon);break
      case 'wait':a.add(Icons.questionIcon);break
      default:a.add(Icons.powerIcon);break
    }
    if(e.other)a.add(picture(e.other));return a
  }
  // Buddy Battles draws icons in the panel and reads recentLog[row] on hover.
  // Keep text and icons at their original absolute indices when old replay snapshots expire.
  bb2NativePayload=function(s,seat,history){
    if(seat!==0 && seat!==1)throw Error('V2：无效座位')
    var v=frame(s,seat),h=v.myHand(),b=v.board(),hist=history||[],seen=hist.seen||0,total=s.logSeq||0
    var key=JSON.stringify([s.turn,s.active,s.players.map(function(p){return [p.hp,p.energy,p.hand.length]}),s.board,s.players[seat].hand,s.pending?s.pending.prompt:null,s.winner,total])
    function row(text,e,state){var ix=e.type==='strike'&&e.src>=0&&e.src<6?e.src:-1
      hist.push({v:state===s?v:frame(state,seat),compact:frame(state,seat,true),src:ix,animation:ix===-1?'':'attack',icons:symbols(e,seat),text:String(text)})}
    var first=Math.max(seen,total-s.log.length),i
    for(i=first;i<total;i++){
      var pos=i-total+s.log.length,e=s.events[pos];row(s.log[pos],e,i===total-1?s:e.frame||s)
    }
    if(s.winner!=null && !hist.finished){
      row(s.winner===-1?'平局':(s.winner===seat?'胜利':'落败'),{type:'win',owner:s.winner},s);hist.finished=true
    }else if(i===first && key!==hist.key){
      row(s.pending?'等待效果选择':'行动结算',{type:s.pending?'wait':'effect',owner:s.active},s)
    }
    hist.seen=total;hist.key=key
    var logs=new List(),abilities=new List(),views=new List(),icons=new List()
    hist.forEach(function(x,i){if(i<hist.length-4)x.v=x.compact
      logs.add(x.text);abilities.add(x.animation);views.add(x.v);icons.add(x.icons)})
    // List<Integer>, not Rhino JS Doubles: the native packet codec casts each element.
    var src=Ints.range(0,hist.length).map(function(i){return hist[i].src}).boxed().toList()
    return new Packet(v.health1(),v.health2(),v.energy1(),v.energy2(),Math.min(5,s.turn),s.turn,s.active===0,seat===0,
      h[0],h[1],h[2],b[0],b[1],b[2],b[3],b[4],b[5],v.power(),v.status(),v.opponentHandCount(),logs,src,abilities,views,icons,
      s.winner!=null,s.winner===seat,s.winner===-1)
  }
  function key(p){return String(p.profile.getId())}
  bb2NativeOwns=function(p){var x=viewers[key(p)];return !!(x && x.menu===p.containerMenu)}
  bb2NativeRelease=function(p){delete viewers[key(p)]}
  bb2NativeAdopt=function(p,seat,session){
    var registered=Manager.INSTANCE.get(p.profile.getId()).orElse(null)
    if(!session || registered!==session || !(p.containerMenu instanceof NativeMenu))throw Error('原生对局或牌桌已失效。')
    viewers[key(p)]={menu:p.containerMenu,seat:seat,session:session,history:[]}
  }
  bb2NativeTable=function(p,s,seat){
    var x=viewers[key(p)]
    if(!x || x.menu!==p.containerMenu || x.seat!==seat)return false
    var registered=Manager.INSTANCE.get(p.profile.getId()).orElse(null)
    // Native end() unregisters just before its terminal hook; allow the last result
    // only on the exact same menu whose session just ended.
    if(registered!==x.session && !(registered===null && x.session.isEnded() && s.winner!=null))return false
    bb2NativeSend(p,bb2NativePayload(s,seat,x.history));return true
  }
  PlayerEvents.loggedOut(function(e){bb2NativeRelease(e.player)})
})()






