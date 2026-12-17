// One writer inside the original BattleTooltipHandler after its BattleScreen /
// DeckboxScreen / BinderScreen / Shift test. All other inventory hovers are untouched.
function bb2Explain(out, keys) {
  var seen={}, terms=[], prefix='battles.ability.buddycards.ccbsmp_v2_term_'
  ;(keys||[]).forEach(function(k){
    ;(BB2_GLOSSARY[k]||[]).forEach(function(t){
      if(!seen[t]){seen[t]=true;terms.push(t)}
    })
  })
  if(!terms.length)return
  var Screen=Java.loadClass('net.minecraft.client.gui.screens.Screen')
  var C=Java.loadClass('net.minecraft.network.chat.Component')
  if(!Screen.hasControlDown())terms=['ctrl']
  terms.forEach(function(t){out.add(C.translatable(prefix+t).withColor(0xaaaaaa))})
}
;(function(){
  var Faces=Java.loadClass('com.aelux.buddybattles.client.BattleTooltipHandler')
  var Components=Java.loadClass('net.minecraft.core.component.DataComponents')
  var Battle=Java.loadClass('com.aelux.buddybattles.client.BattleScreen')
  var Screen=Java.loadClass('net.minecraft.client.gui.screens.Screen')
  function key(raw){
    var m=/^(create|delightful)buddycards:buddycard_\1([1-9][0-9]*)$/.exec(raw)
    return m?m[1]+m[2]:raw
  }
  Faces.ccbsmpSetFace(function(e){
    var st=e.getItemStack(),data=st.get(Components.CUSTOM_DATA),lore=null
    if(data && data.copyTag().contains('ccbsmp_v2_cost'))lore=st.get(Components.LORE)
    var raw=String(st.id),k=key(raw),d=BB2_CARDS[k]
    // Outside battle, every catalogued item previews its V2 printed face on Shift.
    var inBattle=Client.screen instanceof Battle
    // A mixed deck can fall back to the stock engine (e.g. an unported NPC ability).
    // Its displayed stacks have no snapshot marker: matching item ID alone is not proof.
    if(!lore && (inBattle||!d))return false
    // BB internally treats the editor and collector binder as 'relevant' too.
    // Outside BattleScreen, claim without writing so the ordinary item hover survives
    // and the legacy handler does not replace it with long, potentially obsolete combat text.
    if(!inBattle && !Screen.hasShiftDown())return true
    var out=e.getToolTip(),name=out.isEmpty()?st.getHoverName():out.get(0)
    out.clear();out.add(name)
    if(lore)out.addAll(lore.lines())
    else bb2FaceLines(d,d).forEach(function(line){out.add(line)})
    bb2Explain(out,d ? d.faceKeys : [])
    return true
  })
})()
