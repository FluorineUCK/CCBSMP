global.CCBSMPBncTavern = {}
global.CCBSMPBncTavern.source = 'startup'

global.CCBSMPBncTavern.tapBlock = 'kaleidoscope_tavern:tap'
global.CCBSMPBncTavern.coasterBlock = 'brewinandchewin:coaster'
global.CCBSMPBncTavern.carrier = 'brewinandchewin:tankard'
global.CCBSMPBncTavern.recipePrefix = 'kubejs:kaleidoscope_tavern/brewing_compat/'

global.CCBSMPBncTavern.tankardPouringByFluid = {}

global.CCBSMPBncTavern.resetTankardPouringRecipes = function() {
  var registry = global.CCBSMPBncTavern.tankardPouringByFluid
  for (var fluidId in registry) {
    if (registry.hasOwnProperty(fluidId)) delete registry[fluidId]
  }
}

global.CCBSMPBncTavern.registerTankardPouringRecipe = function(fluidId, amount, outputId) {
  global.CCBSMPBncTavern.tankardPouringByFluid[String(fluidId)] = {
    amount: Number(amount),
    outputId: String(outputId)
  }
}

global.CCBSMPBncTavern.getTankardPouringRecipe = function(fluidId) {
  return global.CCBSMPBncTavern.tankardPouringByFluid[String(fluidId)] || null
}
