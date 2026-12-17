// 服务端向 JEI 提供说明页，不注册虚假的激光物品加工配方。
RecipeViewerEvents.addInformation('item', event => {
  const cage = 'createcraftedbeginning:amethyst_capture_cage'
  const tag = JsonIO.read('kubejs/data/createcraftedbeginning/tags/entity_type/amethyst_cage_capturable.json')
  const Component = Java.loadClass('net.minecraft.network.chat.Component')

  tag.values.forEach(id => {
    const rule = JsonIO.read('kubejs/data/ccbsmp/cage_harvest/' + id.replace(':', '/') + '.json')
    if (!rule) return
    const mob = Component.translatable('entity.' + id.replace(':', '.'))
    const result = Item.of(rule.result.id).getHoverName()
    event.add([cage, rule.result.id], [
      mob.copy().append(' → ').append(result).append(' ×' + rule.result.count),
      Component.literal('最低光通量：' + rule.minimum_flux_lm + ' lm'),
      Component.literal('每批耗时：' + rule.processing_ticks / 20 + ' 秒'),
      Component.literal('用紫晶捕捉笼捕获并放置，在笼下放木桶或箱子。用激光照射笼子，样本保留，产物直接存入下方容器。')
    ])
  })
})
