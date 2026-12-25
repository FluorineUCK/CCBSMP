ServerEvents.loaded(e => {
  var server = e.server
  var l = server.overworld()
  var run = cmd => server.getCommands().performPrefixedCommand(server.createCommandSourceStack(), cmd)
  var pos = (x,y) => new BlockPos(x,y,0)
  var block = (x,y) => l.getBlockEntity(pos(x,y))
  var item = (name,n) => Item.of('buddycards:'+name,n)
  var check = (v,msg) => { if (!v) throw Error(msg) }
  var fail = er => console.error('CHARGER_FAIL '+er+' line '+er.lineNumber)
  try {
    var D = Java.loadClass('net.minecraft.core.Direction')
    var cap = Java.loadClass('net.neoforged.neoforge.capabilities.Capabilities$ItemHandler').BLOCK
    run('forceload add 0 0 15 15')
    run('fill 0 141 0 15 153 1 minecraft:air')
    var machine = x => {
      run('setblock '+x+' 150 0 buddycards:buddysteel_charger')
      return block(x,150)
    }
    var a=machine(3), b=machine(7), c=machine(11)
    var top=l.getCapability(cap,pos(3,150),D.UP)
    var bot=l.getCapability(cap,pos(3,150),D.DOWN)
    check(top!=null && bot!=null && top.getSlots()==5 && bot.getSlots()==1,'capabilities')
    var base='buddysteel_ingot', out='charged_buddysteel_ingot', scan='creative_scanner'
    var empty=s=>s.isEmpty()
    check(empty(top.insertItem(0,item(base,3),true)) && empty(a.getItem(0)),'simulate input')
    check(!empty(top.insertItem(0,Item.of('minecraft:stone'),false)),'junk')
    check(!empty(bot.insertItem(0,item(base,1),false)),'wrong side')
    check(!empty(top.insertItem(1,item('zylex',1),false)),'wrong slot')
    check(!empty(top.insertItem(0,item(scan,1),false)),'scanner')
    check(empty(top.insertItem(0,item(base,3),false)),'main')
    check(empty(top.extractItem(0,1,false)),'no input extraction')
    check(!empty(top.insertItem(1,item('crimson_luminis',1),false)),'wrong tier')
    check(empty(top.insertItem(1,item('luminis',1),false)),'first')
    check(!empty(top.insertItem(1,item('luminis',1),false)),'balance')
    check(empty(top.insertItem(3,item('luminis',1),false)),'second')
    for(var i=0;i<5;i++)a.setItem(i,Item.of('minecraft:air'))
    for (var center of [out,'perfect_buddysteel_ingot']) {
      check(empty(top.insertItem(0,item(center,1),false)),'tier main')
      for(var i=1;i<5;i++)check(empty(top.insertItem(i,item(i%2?'crimson_luminis':'void_zylex',1),false)),'tier catalyst')
      for(var i=0;i<5;i++)a.setItem(i,Item.of('minecraft:air'))
    }
    console.info('CHARGER_CAP_OK')
    var hopper=(x,y,face,name,n)=>{
      run('setblock '+x+' '+y+' 0 minecraft:hopper[facing='+face+']')
      if(n) block(x,y).setItem(0,item(name,n))
    }
    a.setItem(5,item(scan,1))
    hopper(3,151,'down',base,3)
    hopper(2,150,'east','luminis',6)
    hopper(4,150,'west','zylex',6)
    hopper(3,149,'down','',0)
    for (var be of [b,c]) {
      for(var i=0;i<5;i++)be.setItem(i,item(i==0?base:i%2?'luminis':'zylex',1))
    }
    b.setItem(5,item(scan,1))
    b.setItem(6,item(out,64))
    run('setblock 14 144 0 minecraft:chest')
    for (var y of [146,148,150]) {
      run('setblock 14 '+y+' 0 buddycards:buddysteel_charger')
      var tier=block(14,y)
      tier.setItem(5,item(scan,1))
      hopper(13,y,'east',y==150?'luminis':'crimson_luminis',4)
      hopper(15,y,'west',y==150?'zylex':'void_zylex',4)
    }
    for(var cy of [145,147,149,151])run('setblock 14 '+cy+' 0 create:chute')
    run('setblock 14 152 0 minecraft:chest')
    block(14,152).setItem(0,item(base,2))
    server.scheduleInTicks(110,()=>{
      try {
        check(b.getItem(6).getCount()==64 && b.getItem(0).getCount()==1,'full')
        check(empty(c.getItem(6)) && c.getItem(0).getCount()==1,'missing scanner')
        c.setItem(5,item('buddysteel_scanner',1))
        var down=l.getCapability(cap,pos(7,150),D.DOWN)
        check(down.extractItem(0,2,true).getCount()==2 && b.getItem(6).getCount()==64,'simulate out')
        check(down.extractItem(0,2,false).getCount()==2 && b.getItem(6).getCount()==62,'extract')
        console.info('CHARGER_BLOCKED_OK')
      }catch(er){ fail(er) }
    })
    server.scheduleInTicks(450,()=>{
      try{
        var h=block(3,149).getItem(0)
        console.info('CHARGER_RESULT '+h+' slots '+[0,1,2,3,4,5,6].map(i=>a.getItem(i)).join(','))
        check(h.getCount()==3 && h.id=='buddycards:'+out,'3 crafts')
        check(a.getItem(5).id=='buddycards:'+scan,'scanner retained')
        for(var i of [0,1,2,3,4,6])check(empty(a.getItem(i)),'no leftover')
        check(b.getItem(6).getCount()==63 && empty(b.getItem(0)),'resume')
        check(empty(c.getItem(6)) && c.getItem(0).getCount()==1,'unqualified scanner')
        var result=block(14,144).getItem(0)
        console.info('CHARGER_CASCADE '+result)
        for(var height of [146,148,150]){
          var testBE=block(14,height)
          console.info('CHARGER_TIER '+height+' '+[0,1,2,3,4,5,6].map(i=>testBE.getItem(i)).join(','))
        }
        check(result.id=='buddycards:true_perfect_buddysteel_ingot' && result.getCount()==2,'cascade')
        console.info('CHARGER_DONE')
      }catch(er){ fail(er) }
    })
  }catch(er){ fail(er) }
})

