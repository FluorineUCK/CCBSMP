// Post-process BB's actual tooltip components, not rendered English or item lore.
// The build injects BB2_DETAIL_MAP only on the client, never into the rules catalog.
;(function(){
  var Trans=Java.loadClass('net.minecraft.network.chat.contents.TranslatableContents')
  var C=Java.loadClass('net.minecraft.network.chat.Component')
  var nativePrefix='battles.ability.buddycards.', detail=nativePrefix+'ccbsmp_v2_detail_'
  ItemEvents.modifyTooltips(function(e){
    e.modify(/^buddycards:buddycard_(base|nether|end|cave)[0-9]+$/,function(a){a.dynamic('ccbsmp_v2_printed_detail')})
  })
  ItemEvents.dynamicTooltips('ccbsmp_v2_printed_detail',function(e){
    var ids=BB2_DETAIL_MAP[String(e.item.id)]
    // Binder/editor can show the stock face without Shift. Only replace lines
    // BB actually emitted; never synthesize a face on normal inventory hover.
    if(!ids)return
    var matched=[]
    for(var i=0;i<e.lines.size();i++){
      var line=e.lines.get(i),data=line.getContents()
      if(!(data instanceof Trans))continue
      var key=String(data.getKey())
      if(key.indexOf(nativePrefix)!==0)continue
      var suffix=key.substring(nativePrefix.length)
      if(ids.indexOf(suffix.replace(/\.desc$/,''))===-1)continue
      e.lines.set(i,C.translatable(detail+suffix).setStyle(line.getStyle()))
      if(/\.desc$/.test(suffix))matched.push(detail+suffix.slice(0,-5))
    }
    if(matched.length)bb2Explain(e.lines,matched)
  })
})()
