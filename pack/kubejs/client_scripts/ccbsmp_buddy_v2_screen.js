// requires: buddybattles
// Sidecar controls for a real Buddy Battles BattleScreen. Vanilla matches have no view
// packet: their renderer, inputs, animations, close handling and packet flow stay untouched.
;(function(){
  var Battle=Java.loadClass('com.aelux.buddybattles.client.BattleScreen')
  var Button=Java.loadClass('net.minecraft.client.gui.components.Button')
  var SE='net.neoforged.neoforge.client.event.ScreenEvent$'
  var view=null, bound=null, hand=-1, dragging=false,scroll=0,cache=null
  NetworkEvents.dataReceived('ccbsmp_bb2_view',function(e){
    var v=JSON.parse(String(e.data.getString('json')))
    if(!v||v.mode!=='battle'||v.v!==1||typeof v.key!=='string'||!Array.isArray(v.buttons)){clear();return}
    nativeDrag(bound,-1)
    if(!view||view.menu!==v.menu)bound=null
    view=v;hand=-1;dragging=false;scroll=0;cache=null
  })
  function nativeDrag(sc,h){if(sc && typeof sc.ccbsmpDragHand==='function')sc.ccbsmpDragHand(h)}
  function clear(){nativeDrag(bound,-1);view=null;bound=null;hand=-1;dragging=false;scroll=0;cache=null}
  ClientEvents.loggedOut(clear)
  function active(screen){
    if(!view||!(screen instanceof Battle)||Number(screen.getMenu().containerId)!==view.menu)return false
    if(bound && bound!==screen)return false
    bound=screen;return true
  }
  NativeEvents.onEvent(Java.loadClass(SE+'Closing'),function(e){if(bound && e.getScreen()===bound)clear()})
  function send(id){
    if(id==null || id==='')return
    Client.player.sendData('ccbsmp_bb2_input',{key:view.key,id:String(id),menu:view.menu})
  }
  var promptTooltip=false
  NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.client.event.RenderTooltipEvent$Pre'),function(e){
    // The native screen still hit-tests hidden log rows. Do not display their
    // tooltip through an open modal; the modal's own overflow tooltip is exempt.
    if(!promptTooltip && view && view.dialog && view.buttons.length && active(Client.screen))e.setCanceled(true)
  })
  function detail(){return Array.isArray(view.detail)?view.detail.join(' ｜ '):String(view.detail||'')}
  function lane(x,y,dy){
    if(Math.abs(y-dy)>16)return -1
    for(var i=0;i<3;i++)if(Math.abs(x-(72+26*i))<=12)return i
    return -1
  }
  function targets(){return view.plays||[]}
  function chosen(col){
    var slot=(view.side===1?3:0)+col
    for(var i=0,a=targets();i<a.length;i++)if(a[i].hand===hand&&a[i].slot===slot)return a[i].id
    return null
  }
  function activate(col){
    var slot=(view.side===1?3:0)+col
    for(var i=0,a=view.activates||[];i<a.length;i++)if(a[i].slot===slot)return a[i].id
    return null
  }
  function origin(s){return {x:Math.floor((s.width-284)/2),y:Math.floor((s.height-166)/2)}}
  function hit(b,x,y){return x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h}
  function overVS(x,y){return x>=14&&x<34&&y>=73&&y<93}
  function hover(g,font,str,x,y,width){if(str)g['renderTooltip(net.minecraft.client.gui.Font,java.util.List,int,int)'](font,font['split(net.minecraft.network.chat.FormattedText,int)'](Text.literal(String(str)),Math.min(260,width-24)),x,y)}
  function fit(font,str,w){return font['width(java.lang.String)'](str)<=w?str:font['plainSubstrByWidth(java.lang.String,int)'](str,w-8)+'…'}
  // Temporarily use the *existing* right log area only while an effect asks for input.
  // A normal turn draws zero labels, panels, pagination or buttons outside or inside the mat.
  function dialog(sc,l){
    if(!view.dialog||!view.buttons.length)return null
    if(cache&&cache.wscreen===sc.width&&cache.hscreen===sc.height&&cache.scroll===scroll)return cache
    var font=Client.font,extra=detail(),text=String(view.title||'请选择')
    var full=text+(extra?'：'+extra:'')
    var x=l.x+177,y=l.y+1,w=106,h=164
    var lines=font['split(net.minecraft.network.chat.FormattedText,int)'](Text.literal(full),w-9)
    var shown=Math.min(lines.size(),5),start=y+5+shown*10
    var max=Math.max(1,Math.floor((y+h-start-3)/16)),end=Math.min(view.buttons.length,scroll+max),boxes=[]
    for(var i=scroll;i<end;i++){
      var a=view.buttons[i],b={x:x+2,y:start+(i-scroll)*16,w:w-8,h:15,id:a.id,text:String(a.label)}
      b.widget=Button.builder(Text.literal(fit(font,b.text,b.w-6)),function(){}).bounds(b.x,b.y,b.w,b.h).build();boxes.push(b)
    }
    return cache={x:x,y:y,w:w,h:h,lines:lines,shown:shown,full:full,boxes:boxes,start:start,max:max,scroll:scroll,wscreen:sc.width,hscreen:sc.height}
  }
  NativeEvents.onEvent(Java.loadClass(SE+'Render$Post'),function(e){
    var sc=e.getScreen();if(!active(sc))return
    var l=origin(sc),g=e.getGuiGraphics(),font=Client.font,x=e.getMouseX(),y=e.getMouseY(),d=dialog(sc,l)
    if(d){
      // Stock log ItemStacks write depth; Render.Post by itself is not a foreground layer.
      g.flush()
      var pose=g.pose();pose.pushPose()
      try{
        pose['translate(float,float,float)'](0,0,600)
        g.fill(d.x,d.y,d.x+d.w,d.y+d.h,0xFF181818|0)
        for(var i=0;i<d.shown;i++)g['drawString(net.minecraft.client.gui.Font,net.minecraft.util.FormattedCharSequence,int,int,int,boolean)'](font,d.lines.get(i),d.x+3,d.y+3+i*10,0xFFE0E0E0|0,false)
        var tip=y<d.start&&hit(d,x,y)&&d.shown<d.lines.size()?d.full:''
        d.boxes.forEach(function(b){b.widget.render(g,x,y,e.getPartialTick());if(hit(b,x,y)&&fit(font,b.text,b.w-6)!==b.text)tip=b.text})
        if(d.max<view.buttons.length){
          var sz=d.max*16,th=Math.max(8,Math.floor(sz*d.max/view.buttons.length)),sy=d.start+Math.round((sz-th)*scroll/(view.buttons.length-d.max))
          g.fill(d.x+d.w-4,d.start,d.x+d.w-2,d.start+sz,0xFF474747|0)
          g.fill(d.x+d.w-4,sy,d.x+d.w-2,sy+th,0xFFBEBEBE|0)
        }
        if(tip){promptTooltip=true;try{hover(g,font,tip,x,y,sc.width)}finally{promptTooltip=false}}
        g.flush()
      }finally{pose.popPose()}
    }else if(overVS(x-l.x,y-l.y)){
      var note=String(view.privateNote||detail()||''),help=view.quitId?'右键：认输':''
      hover(g,font,note+(note&&help?' ｜ ':'')+help,x,y,sc.width)
    }
    if(hand>=0 && !d){
      var sx=l.x+72+26*hand;g.renderOutline(sx-12,l.y+126,25,32,0xFFF2BD57|0)
      for(var j=0;j<3;j++)if(chosen(j)!=null)g.renderOutline(l.x+60+26*j,l.y+84,25,32,0xFF88DCB2|0)
    }
  })
  NativeEvents.onEvent(Java.loadClass(SE+'MouseScrolled$Pre'),function(e){
    var sc=e.getScreen();if(!active(sc))return
    var d=dialog(sc,origin(sc))
    if(d && hit(d,e.getMouseX(),e.getMouseY())){
      e.setCanceled(true);scroll=Math.min(Math.max(0,view.buttons.length-d.max),Math.max(0,scroll+(e.getScrollDeltaY()<0?1:-1)));cache=null
    }
  })
  NativeEvents.onEvent(Java.loadClass(SE+'MouseButtonPressed$Pre'),function(e){
    var sc=e.getScreen();if(!active(sc))return
    var l=origin(sc),mx=e.getMouseX(),my=e.getMouseY(),x=mx-l.x,y=my-l.y,left=e.getButton()===0,d=dialog(sc,l)
    if(d){
      e.setCanceled(true);if(left)for(var i=0;i<d.boxes.length;i++){var b=d.boxes[i];if(hit(b,mx,my)){send(b.id);break}}
      return
    }
    if(overVS(x,y)&&e.getButton()===1&&view.quitId){e.setCanceled(true);send(view.quitId);return}
    var h=lane(x,y,142),col=lane(x,y,100),end=x>=145&&x<165&&y>=132&&y<152
    if(h<0 && col<0 && !end)return
    e.setCanceled(true);if(!left)return
    if(end){hand=-1;send(view.endId);return}
    if(h>=0){hand=targets().some(function(a){return a.hand===h})?h:-1;dragging=hand>=0;nativeDrag(sc,hand);return}
    var move=hand>=0?chosen(col):activate(col)
    if(move!=null){hand=-1;send(move)}
  })
  NativeEvents.onEvent(Java.loadClass(SE+'MouseButtonReleased$Pre'),function(e){
    var sc=e.getScreen();if(!active(sc)||!dragging)return
    e.setCanceled(true);dragging=false;nativeDrag(sc,-1)
    var l=origin(sc),col=lane(e.getMouseX()-l.x,e.getMouseY()-l.y,100)
    if(col>=0){var move=chosen(col);if(move!=null){hand=-1;send(move)}}
  })
})()




