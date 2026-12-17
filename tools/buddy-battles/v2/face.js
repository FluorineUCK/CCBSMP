// Shared by the inventory tooltip and server-side virtual item stacks. Never call
// getString() here: the viewer, not the server, supplies the language at render time.
function bb2FaceLines(d,c) {
  var Component=Java.loadClass('net.minecraft.network.chat.Component')
  var icon='item.buddycards.buddycard.'
  var stats=Component.literal(String(c.cost)).append(Component.translatable(icon+'cost'))
    .append(Component.translatable(icon+'number_separator')).append(String(c.power)).append(Component.translatable(icon+'power'))
  if(c.mature)stats.append(' · ').append(Component.translatable('battles.ability.buddycards.ccbsmp_v2_mature'))
  else if(d.maturePower!=null)stats.append(' → '+d.maturePower).append(Component.translatable(icon+'power'))
  var rows=[stats]
  ;(d.faceKeys||['battles.ability.buddycards.ccbsmp_v2_plain']).forEach(function(key){
    rows.push(Component.translatable(key).withColor(0xaaaaaa),Component.translatable(key+'.desc').withColor(0x555555))
  })
  return rows
}
