// priority: 100
// Migrated from SatisCraft git 2799fb5; pure server-side API, no item registry changes.
// kubejs/startup_scripts/00_sequence_conversion_api.js

global.SEQCONV = global.SEQCONV || {}
global.SEQCONV.recipes = global.SEQCONV.recipes || []

global.SEQCONV.register = function(recipe) {
    if (!recipe) {
        console.error('[SequenceConversion] Tried to register null recipe.')
        return
    }

    if (!recipe.id) {
        console.error('[SequenceConversion] Recipe missing id.')
        return
    }

    if (!recipe.name) {
        recipe.name = recipe.id
    }

    if (!recipe.output) {
        console.error(`[SequenceConversion] Recipe ${recipe.id} missing output.`)
        return
    }

    if (!recipe.outputCount) {
        recipe.outputCount = 1
    }

    if (recipe.acceptForward === undefined) {
        recipe.acceptForward = true
    }

    if (recipe.acceptReverse === undefined) {
        recipe.acceptReverse = true
    }

    if (!recipe.wildcardItem) {
        recipe.wildcardItem = null
    }

    if (!recipe.anchorItem) {
        console.error(`[SequenceConversion] Recipe ${recipe.id} missing anchorItem.`)
        return
    }

    if (!recipe.pattern || recipe.pattern.length != 27) {
        console.error(`[SequenceConversion] Recipe ${recipe.id} has invalid pattern.`)
        return
    }

    if (!recipe.colors || recipe.colors.length <= 0) {
        console.error(`[SequenceConversion] Recipe ${recipe.id} has no colors.`)
        return
    }

    let recipes = global.SEQCONV.recipes || []
    let nextRecipes = []
    let replaced = false

    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i] && recipes[i].id == recipe.id) {
            if (!replaced) {
                nextRecipes.push(recipe)
                replaced = true
            }

            continue
        }

        nextRecipes.push(recipes[i])
    }

    if (!replaced) {
        nextRecipes.push(recipe)
    }

    global.SEQCONV.recipes = nextRecipes

    console.info(`[SequenceConversion] ${replaced ? 'Updated' : 'Registered'} recipe: ${recipe.id}`)
}

global.SEQCONV.getAll = function() {
    return global.SEQCONV.recipes || []
}

global.SEQCONV.getById = function(id) {
    let recipes = global.SEQCONV.getAll()

    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].id == id) {
            return recipes[i]
        }
    }

    return null
}
