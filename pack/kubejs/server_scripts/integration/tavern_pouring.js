function bncTavernGetApi() {
    if (!global.CCBSMPBncTavern
        || global.CCBSMPBncTavern.source !== 'startup'
        || !global.CCBSMPBncTavern.registerTankardPouringRecipe) {
        console.error('[B&C Tavern Compat] Missing startup global API. Restart the game/server so startup_scripts/integration/brewinandchewin_tavern_global.js is loaded.')
        return null
    }

    return global.CCBSMPBncTavern
}

function bncTavernRecipeJson(recipe) {
    return JSON.parse(String(recipe.json))
}

function bncTavernItemId(stackJson) {
    if (!stackJson) return ''
    return String(stackJson.id || stackJson.item || '')
}

function bncTavernRecipeNamespace(recipeId) {
    var separator = recipeId.indexOf(':')
    return separator < 0 ? '' : recipeId.substring(0, separator)
}

ServerEvents.recipes(function(event) {
    var compat = bncTavernGetApi()
    if (!compat) return

    compat.resetTankardPouringRecipes()

    event.forEachRecipe({ type: 'brewinandchewin:keg_pouring' }, function(recipe) {
        var recipeId = String(recipe.id)
        var namespace = bncTavernRecipeNamespace(recipeId)
        if (namespace !== 'brewinandchewin') return

        var json = bncTavernRecipeJson(recipe)
        if (!json.fluid || !json.output) return

        var fluidId = String(json.fluid.id || '')
        var outputId = bncTavernItemId(json.output)
        var containerId = bncTavernItemId(json.container)

        if (!fluidId || outputId !== fluidId) return
        if (containerId && containerId !== compat.carrier) return

        compat.registerTankardPouringRecipe(fluidId, Number(json.fluid.amount || 250), outputId)
    })
})
