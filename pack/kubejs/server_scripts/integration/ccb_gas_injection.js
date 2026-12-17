// CCB 的注气步骤没有 CreateJS 简写。仅用于序列装配，前后都是同一在制品。
function ccbGasInjection(event, wip, gas, amount) {
  return event.custom({
    type: 'createcraftedbeginning:gas_injection',
    ingredients: [{ item: wip }],
    gas_ingredients: [
      { ingredient: { gas: gas }, amount: amount }
    ],
    results: [{ id: wip }]
  })
}
