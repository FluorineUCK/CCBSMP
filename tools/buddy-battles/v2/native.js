// Keep true native vanilla cards playable without flattening unported native abilities.
// Run after registry bootstrap and data pack tags. All in-memory decks remain rules snapshots.
ServerEvents.loaded(function(){
  var prefix='com.aelux.buddybattles.engine.'
  var R=Java.loadClass(prefix+'CardBattleStatsRegistry'),tags=Java.loadClass(prefix+'CardTags')
  var iter=R.getAllRegisteredItems().iterator(),count=0
  while(iter.hasNext()){
    var item=iter.next(),st=Item.of(item),id=String(st.id)
    if(/^createbuddycards:buddycard_create\d+$|^delightfulbuddycards:buddycard_delightful\d+$/.test(id)||BB2.catalog[id])continue
    var stats=R['get(net.minecraft.world.item.ItemStack)'](st).orElse(null)
    if(!stats||!stats.abilities().isEmpty()||stats.power()<1)continue
    BB2.catalog[id]={name:String(st.getHoverName().getString()),cost:stats.cost(),power:stats.power(),maturePower:null,
      animal:st['is(net.minecraft.tags.TagKey)'](tags.ANIMAL),tags:st['is(net.minecraft.tags.TagKey)'](tags.FIRE)?['fire']:[],rarity:'原生联动',text:'无特殊能力；可按基础费用、标签与当前状态参与联动。'}
    count++
  }
  Object.keys(BB2.catalog).forEach(function(id){var m=/^(create|delightful)\d+$/.exec(id)
    var st=Item.of(m?m[1]+'buddycards:buddycard_'+id:id),d=BB2.catalog[id]
    d.animal=st['is(net.minecraft.tags.TagKey)'](tags.ANIMAL)
    ;[['fire',tags.FIRE],['monster',tags.MONSTER],['animal',tags.ANIMAL],['redstone',tags.REDSTONE],
      ['food',tags.FOOD],['fungal',tags.FUNGAL],['enchantable',tags.ENCHANTABLE],['metal',tags.METAL],['equipment',tags.EQUIPMENT]].forEach(function(k){
      var list=d.tags||(d.tags=[]),ix=list.indexOf(k[0]),has=st['is(net.minecraft.tags.TagKey)'](k[1])
      // V2-only tags survive registry refresh without changing native cards or item tags.
      if(d.v2Tags && d.v2Tags.indexOf(k[0])>=0)has=true
      if(has&&ix<0)list.push(k[0]);else if(!has&&ix>=0)list.splice(ix,1)
    })
  })
  console.info('[BB2] 已接入 '+count+' 张额外的原生白板牌')
})
