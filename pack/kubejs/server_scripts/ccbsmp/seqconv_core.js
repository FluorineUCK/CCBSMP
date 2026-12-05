// priority: 100
// Migrated from All_Create_SatisCraft commit 2799fb5; server-only conversion.
;(() => {
    // Rebuild server recipe registrations on reload, including removed recipes.
    global.SEQCONV.recipes = []
    const GENERATION_KEY = 'ccb_sequence_generation'
    const generation = String(Date.now()) + ':' + String(Math.random())
    const currentServer = Java.loadClass('net.neoforged.neoforge.server.ServerLifecycleHooks').getCurrentServer()
    if (currentServer) currentServer.persistentData.putString(GENERATION_KEY, generation)
    ServerEvents.loaded(event => event.server.persistentData.putString(GENERATION_KEY, generation))
// kubejs/server_scripts/00_sequence_conversion_core.js



    // ============================================================
    // Constants
    // ============================================================

    const SEQ_NOTIFY_KEY = 'sequenceConversionNotify'
    const SEQ_DEBUG_FILTER_KEY = 'sequenceConversionDebugFilter'
    const SEQ_MATCH_FILTER_KEY = 'sequenceConversionMatchFilter'

    const SEQ_DEFAULT_SHULKER_ID = 'minecraft:shulker_box'

    const DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
    const BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')

    const SEQ_SHULKER_BOXES = [
        'minecraft:shulker_box',
        'minecraft:white_shulker_box',
        'minecraft:orange_shulker_box',
        'minecraft:magenta_shulker_box',
        'minecraft:light_blue_shulker_box',
        'minecraft:yellow_shulker_box',
        'minecraft:lime_shulker_box',
        'minecraft:pink_shulker_box',
        'minecraft:gray_shulker_box',
        'minecraft:light_gray_shulker_box',
        'minecraft:cyan_shulker_box',
        'minecraft:purple_shulker_box',
        'minecraft:blue_shulker_box',
        'minecraft:brown_shulker_box',
        'minecraft:green_shulker_box',
        'minecraft:red_shulker_box',
        'minecraft:black_shulker_box'
    ]

    // ============================================================
    // Registry helpers
    // ============================================================

    function isValidRecipe(recipe) {
        if (!recipe) return false
        if (!recipe.id) return false
        if (!recipe.output) return false
        if (!recipe.anchorItem) return false
        if (!recipe.pattern || recipe.pattern.length != 27) return false
        if (!recipe.colors || recipe.colors.length <= 0) return false
        if (recipe.acceptForward === false && recipe.acceptReverse === false) return false

        return true
    }

    function getAllValidRecipes() {
        let source = global.SEQCONV.getAll()
        let list = []

        for (let i = 0; i < source.length; i++) {
            let recipe = source[i]

            if (isValidRecipe(recipe)) {
                list.push(recipe)
            }
        }

        return list
    }

    function getRecipeById(id) {
        return global.SEQCONV.getById(id)
    }

    // ============================================================
    // Persistent settings
    // ============================================================

    function isNotifyEnabled(server) {
        if (!server.persistentData.contains(SEQ_NOTIFY_KEY)) {
            server.persistentData.putBoolean(SEQ_NOTIFY_KEY, false)
        }

        return server.persistentData.getBoolean(SEQ_NOTIFY_KEY)
    }

    function setNotifyEnabled(server, value) {
        server.persistentData.putBoolean(SEQ_NOTIFY_KEY, value)
    }

    function getStringSetting(server, key, fallback) {
        if (!server.persistentData.contains(key)) {
            server.persistentData.putString(key, fallback)
        }

        let value = server.persistentData.getString(key)

        if (!value || value.length == 0) {
            return fallback
        }

        return value
    }

    function setStringSetting(server, key, value) {
        server.persistentData.putString(key, value)
    }

    function getDebugFilter(server) {
        return getStringSetting(server, SEQ_DEBUG_FILTER_KEY, 'all')
    }

    function setDebugFilter(server, value) {
        setStringSetting(server, SEQ_DEBUG_FILTER_KEY, value)
    }

    function getMatchFilter(server) {
        return getStringSetting(server, SEQ_MATCH_FILTER_KEY, 'all')
    }

    function setMatchFilter(server, value) {
        setStringSetting(server, SEQ_MATCH_FILTER_KEY, value)
    }

    function getCandidateRecipes(server) {
        let filter = getMatchFilter(server)

        if (filter == 'all') {
            return getAllValidRecipes()
        }

        let recipe = getRecipeById(filter)

        if (!isValidRecipe(recipe)) {
            return getAllValidRecipes()
        }

        return [recipe]
    }

    function shouldReportRecipe(server, recipe) {
        let filter = getDebugFilter(server)

        if (filter == 'all') return true
        if (!recipe) return false

        return recipe.id == filter
    }

    // ============================================================
    // Sequence logic
    // ============================================================

    function isShulker(id) {
        return SEQ_SHULKER_BOXES.includes(String(id))
    }

    function allowsForward(recipe) {
        return recipe.acceptForward !== false
    }

    function allowsReverse(recipe) {
        return recipe.acceptReverse !== false
    }

    function wildcardItem(recipe) {
        if (!recipe.wildcardItem) return null
        return String(recipe.wildcardItem)
    }

    function normalizeExpectedItem(item) {
        if (item == null) return null

        let id = String(item)

        if (id == 'minecraft:air') return null

        return id
    }

    function wrapSequenceIndex(value, modulo) {
        return ((value % modulo) + modulo) % modulo
    }

    function directionDelta(direction) {
        return direction == 'reverse' ? -1 : 1
    }

    function directionLabel(direction) {
        return direction == 'reverse' ? 'reverse' : 'forward'
    }

    function expectedItemForSlot(recipe, slot, sequenceIndex, direction) {
        let marker = recipe.pattern[slot]

        if (marker == -1) return null
        if (typeof marker === 'string' && /^[A-Za-z]$/.test(marker)) {
            return normalizeExpectedItem(recipe.anchorItem[marker])
        }

        let markerNumber = Number(marker)
        let offset = direction == 'reverse' ? -markerNumber : markerNumber

        return normalizeExpectedItem(recipe.colors[wrapSequenceIndex(sequenceIndex + offset, recipe.colors.length)])
    }

    function buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, direction) {
        let entries = []

        for (let slot = 0; slot < 27; slot++) {
            let expected = expectedItemForSlot(recipe, slot, sequenceIndex, direction)

            if (expected == null) continue

            entries.push(`{item:{count:1,id:"${expected}"},slot:${slot}}`)
        }

        return `${shulkerId}[container=[${entries.join(',')}]]`
    }

    function buildExpectedExamples(recipe, shulkerId, sequenceIndex) {
        let examples = []

        if (allowsForward(recipe)) {
            examples.push(`forward: ${buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'forward')}`)
        }

        if (allowsReverse(recipe)) {
            examples.push(`reverse: ${buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'reverse')}`)
        }

        let wildcard = wildcardItem(recipe)

        if (wildcard != null) {
            examples.push(`wildcard: ${wildcard}`)
        }

        return examples.join('\n')
    }

    function counterKey(recipe, entity) {
        let dim = String(entity.level.dimension)
        let x = Math.floor(entity.x)
        let y = Math.floor(entity.y)
        let z = Math.floor(entity.z)

        return `sequenceConversion_${recipe.id}_${dim}_${x}_${y}_${z}`
    }

    function counterKeyFromPosition(recipe, level, x, y, z) {
        let dim = String(level.dimension)

        return `sequenceConversion_${recipe.id}_${dim}_${Math.floor(x)}_${Math.floor(y)}_${Math.floor(z)}`
    }

    function getSequenceIndex(server, key) {
        if (!server.persistentData.contains(key)) {
            server.persistentData.putInt(key, 0)
        }

        return server.persistentData.getInt(key)
    }

    function setSequenceIndex(server, key, value) {
        server.persistentData.putInt(key, value)
    }

    function moveSequenceIndex(server, key, modulo, delta) {
        let current = getSequenceIndex(server, key)
        let next = wrapSequenceIndex(current + delta, modulo)

        server.persistentData.putInt(key, next)

        return next
    }

    function slotMatchesExpected(recipe, found, expected) {
        if (!found) {
            return false
        }

        if (found.count != 1) {
            return false
        }

        if (found.id == expected) {
            return true
        }

        let wildcard = wildcardItem(recipe)

        return wildcard != null && found.id == wildcard
    }

    function itemStackIsEmpty(stack) {
        if (!stack) return true

        try {
            if (stack.empty) return true
        } catch (e) {}

        try {
            if (stack.isEmpty()) return true
        } catch (e) {}

        return false
    }

    function itemStackId(stack) {
        try {
            if (stack.id) return String(stack.id)
        } catch (e) {}

        try {
            return String(stack.kjs$getId())
        } catch (e) {}

        try {
            return String(BuiltInRegistries.ITEM.getKey(stack.getItem()))
        } catch (e) {}

        return String(stack)
    }

    function itemStackCount(stack) {
        try {
            return Number(stack.count)
        } catch (e) {}

        try {
            return Number(stack.getCount())
        } catch (e) {}

        return 1
    }

    function slotsFromIndexedList(list, source) {
        if (!list) return null

        let size = 0

        try {
            size = Number(list.size())
        } catch (e) {
            return null
        }

        if (size <= 0) return null

        let slots = {}
        let limit = Math.min(size, 27)

        for (let slot = 0; slot < limit; slot++) {
            let item = null

            try {
                item = list.get(slot)
            } catch (e) {
                continue
            }

            if (itemStackIsEmpty(item)) continue

            let id = itemStackId(item)

            if (id == 'minecraft:air') continue

            slots[slot] = {
                id: id,
                count: itemStackCount(item)
            }
        }

        return {
            slots: slots,
            source: source
        }
    }

    function slotsFromIterator(iterator, source) {
        if (!iterator) return null

        let slots = {}
        let slot = 0

        while (slot < 27) {
            let hasNext = false

            try {
                hasNext = iterator.hasNext()
            } catch (e) {
                return null
            }

            if (!hasNext) break

            let item = null

            try {
                item = iterator.next()
            } catch (e) {
                return null
            }

            if (!itemStackIsEmpty(item)) {
                let id = itemStackId(item)

                if (id != 'minecraft:air') {
                    slots[slot] = {
                        id: id,
                        count: itemStackCount(item)
                    }
                }
            }

            slot++
        }

        return {
            slots: slots,
            source: source
        }
    }

    function readContainerSlots(stack) {
        try {
            var contents = stack.get(DataComponents.CONTAINER)
            if (contents) {
                var stream = contents.stream()
                try {
                    var result = slotsFromIterator(stream.iterator(), 'component-stream')
                    if (result) return result
                } finally { stream.close() }
            }
        } catch (e) {}
        return { slots: {}, source: 'none', error: 'could not read actual shulker container' }
    }

    function matchesExpectedDirection(recipe, slots, sequenceIndex, direction, shulkerId) {
        for (let slot = 0; slot < 27; slot++) {
            let expected = expectedItemForSlot(recipe, slot, sequenceIndex, direction)
            let found = slots[slot]

            if (expected == null) {
                if (found) return false
                continue
            }

            if (!slotMatchesExpected(recipe, found, expected)) {
                return false
            }
        }

        return {
            ok: true,
            direction: direction,
            expected: buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, direction)
        }
    }

    function matchesExpectedSequence(recipe, stack, sequenceIndex) {
        let shulkerId = String(stack.id)
        let actual = readContainerSlots(stack)

        if (actual.error && actual.source != 'none') {
            return {
                ok: false,
                error: actual.error,
                expected: buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'forward')
            }
        }

        if (actual.source != 'none') {
            if (allowsForward(recipe)) {
                let forward = matchesExpectedDirection(recipe, actual.slots, sequenceIndex, 'forward', shulkerId)

                if (forward.ok) return forward
            }

            if (allowsReverse(recipe)) {
                let reverse = matchesExpectedDirection(recipe, actual.slots, sequenceIndex, 'reverse', shulkerId)

                if (reverse.ok) return reverse
            }

            return {
                ok: false,
                expected: buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'forward')
            }
        }

        if (wildcardItem(recipe) == null) {
            if (allowsForward(recipe)) {
                let expected = buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'forward')

                try {
                    if (Ingredient.of(expected).test(stack)) {
                        return {
                            ok: true,
                            direction: 'forward',
                            expected: expected
                        }
                    }
                } catch (e) {
                    return {
                        ok: false,
                        error: String(e),
                        expected: expected
                    }
                }
            }

            if (allowsReverse(recipe)) {
                let expected = buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'reverse')

                try {
                    if (Ingredient.of(expected).test(stack)) {
                        return {
                            ok: true,
                            direction: 'reverse',
                            expected: expected
                        }
                    }
                } catch (e) {
                    return {
                        ok: false,
                        error: String(e),
                        expected: expected
                    }
                }
            }

            return {
                ok: false,
                expected: buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'forward')
            }
        }

        return {
            ok: false,
            error: actual.error,
            expected: buildExpectedShulkerString(recipe, shulkerId, sequenceIndex, 'forward')
        }
    }

    // ============================================================
    // Diagnostics
    // ============================================================

    function parseContainerSlotsFromText(text) {
        let slots = {}

        let objects = extractBalancedObjects(String(text))

        for (let i = 0; i < objects.length; i++) {
            let obj = objects[i]

            if (obj.indexOf('slot') < 0 || obj.indexOf('item') < 0) continue

            let slotMatch = /(?:^|[,{]\s*)slot\s*:\s*(\d+)/.exec(obj)
            let itemIndex = obj.indexOf('item')
            let itemText = itemIndex < 0 ? obj : obj.substring(itemIndex)
            let idMatch = /(?:^|[,{]\s*)id\s*:\s*"([^"]+)"/.exec(itemText)
            let countMatch = /(?:^|[,{]\s*)count\s*:\s*(\d+)[bBsSlL]?/.exec(itemText)

            if (!slotMatch || !idMatch) continue

            let id = idMatch[1]

            if (id == 'minecraft:air') continue

            slots[Number(slotMatch[1])] = {
                id: id,
                count: countMatch ? Number(countMatch[1]) : 1
            }
        }

        return slots
    }

    function extractBalancedObjects(text) {
        let objects = []
        let starts = []
        let inString = false
        let escaped = false

        for (let i = 0; i < text.length; i++) {
            let c = text[i]

            if (inString) {
                if (escaped) {
                    escaped = false
                    continue
                }

                if (c == '\\') {
                    escaped = true
                    continue
                }

                if (c == '"') {
                    inString = false
                }

                continue
            }

            if (c == '"') {
                inString = true
                continue
            }

            if (c == '{') {
                starts.push(i)
                continue
            }

            if (c == '}') {
                if (starts.length > 0) {
                    let start = starts.pop()
                    objects.push(text.substring(start, i + 1))
                }
            }
        }

        return objects
    }

    function getMismatchReasonForDirection(recipe, slots, sequenceIndex, direction) {
        let wildcard = wildcardItem(recipe)

        for (let slot = 0; slot < 27; slot++) {
            let expected = expectedItemForSlot(recipe, slot, sequenceIndex, direction)
            let found = slots[slot]

            if (expected == null) {
                if (found) {
                    return `${directionLabel(direction)} slot ${slot}: expected empty, found ${found.id} x${found.count}`
                }

                continue
            }

            if (!found) {
                return `${directionLabel(direction)} slot ${slot}: expected ${expected}, found empty`
            }

            if (found.count != 1) {
                return `${directionLabel(direction)} slot ${slot}: expected count 1, found ${found.count}`
            }

            if (found.id != expected && (wildcard == null || found.id != wildcard)) {
                let wildcardText = wildcard == null ? '' : ` or wildcard ${wildcard}`

                return `${directionLabel(direction)} slot ${slot}: expected ${expected}${wildcardText}, found ${found.id}`
            }
        }

        return `${directionLabel(direction)} comparison found no mismatch`
    }

    function getMismatchReason(recipe, stack, sequenceIndex) {
        let actual = readContainerSlots(stack)

        if (actual.error) {
            return actual.error
        }

        let reasons = []

        if (allowsForward(recipe)) {
            reasons.push(getMismatchReasonForDirection(recipe, actual.slots, sequenceIndex, 'forward'))
        }

        if (allowsReverse(recipe)) {
            reasons.push(getMismatchReasonForDirection(recipe, actual.slots, sequenceIndex, 'reverse'))
        }

        if (reasons.length == 0) {
            return 'recipe accepts neither forward nor reverse order'
        }

        return reasons.join('; ')
    }

    function findBestDebugRecipe(server) {
        let filter = getDebugFilter(server)

        if (filter != 'all') {
            let filtered = getRecipeById(filter)

            if (isValidRecipe(filtered)) {
                return filtered
            }
        }

        let recipes = getAllValidRecipes()

        if (recipes.length > 0) {
            return recipes[0]
        }

        return null
    }

    // ============================================================
    // Messaging
    // ============================================================

    function tellNearest(server, level, x, y, z, msg, color) {
        if (!isNotifyEnabled(server)) return

        let dim = String(level.dimension)

        let json = JSON.stringify({
            text: msg,
            color: color || 'gray'
        })

        server.runCommandSilent(
            `execute in ${dim} positioned ${x} ${y} ${z} run tellraw @p ${json}`
        )
    }

    function tellNearestComponent(server, level, x, y, z, component) {
        if (!isNotifyEnabled(server)) return

        let dim = String(level.dimension)
        let json = JSON.stringify(component)

        server.runCommandSilent(
            `execute in ${dim} positioned ${x} ${y} ${z} run tellraw @p ${json}`
        )
    }

    function notifyExpectedShulker(server, level, x, y, z, recipe, shulkerId, index) {
        if (!isNotifyEnabled(server)) return
        if (!shouldReportRecipe(server, recipe)) return

        let expected = buildExpectedExamples(recipe, shulkerId, index)
        let primary = buildExpectedShulkerString(recipe, shulkerId, index, 'forward')

        tellNearestComponent(server, level, x, y, z, {
            text: `[Required shulker: ${recipe.id} / index ${index}]`,
            color: 'aqua',
            hoverEvent: {
                action: 'show_text',
                contents: expected
            },
            clickEvent: {
                action: 'suggest_command',
                value: `/give @p ${primary}`
            }
        })
    }

    function notifyRecipeCheck(server, level, x, y, z, recipe, index) {
        if (!isNotifyEnabled(server)) return
        if (!shouldReportRecipe(server, recipe)) return

        tellNearest(
            server,
            level,
            x,
            y,
            z,
            `${recipe.name}: checking index ${index} at ${Math.floor(x)}, ${Math.floor(y)}, ${Math.floor(z)}`,
            'gray'
        )
    }

    function notifyRecipeRejected(server, level, x, y, z, recipe, index, reason) {
        if (!isNotifyEnabled(server)) return
        if (!shouldReportRecipe(server, recipe)) return

        tellNearest(
            server,
            level,
            x,
            y,
            z,
            `${recipe.name}: rejected at index ${index}; ${reason}`,
            'red'
        )
    }

    function notifyRecipeAccepted(server, level, x, y, z, recipe, index, direction, next) {
        if (!isNotifyEnabled(server)) return
        if (!shouldReportRecipe(server, recipe)) return

        tellNearest(
            server,
            level,
            x,
            y,
            z,
            `${recipe.name}: accepted ${directionLabel(direction)}. ${recipe.output} spawned. Index ${index} -> ${next}.`,
            'green'
        )
    }

    // ============================================================
    // Entity / item helpers
    // ============================================================

    function getEntityItemStack(entity) {
        try {
            if (entity.item && !entity.item.empty) return entity.item
        } catch (e) {}

        try {
            let s = entity.getItem()
            if (s && !s.empty) return s
        } catch (e) {}

        return null
    }

    function removeEntity(entity) {
        try {
            entity.discard()
            return
        } catch (e) {}

        try {
            entity.kill()
        } catch (e) {}
    }

    function summonItem(server, level, itemId, count, x, y, z) {
        let dim = String(level.dimension)
        let c = count || 1

        let cmd = `execute in ${dim} run summon minecraft:item ${x} ${y} ${z} {Item:{id:"${itemId}",count:${c}}}`

        server.runCommandSilent(cmd)
    }

    // ============================================================
    // Core conversion event
    // ============================================================

    EntityEvents.spawned('minecraft:item', event => {
        let entity = event.entity
        let server = event.server
        let level = event.level

        if (!entity) return
        if (String(entity.type) != 'minecraft:item') return

        const initial = getEntityItemStack(entity)
        if (!initial || !isShulker(initial.id)) return
        server.scheduleInTicks(1, () => {
            if (server.persistentData.getString(GENERATION_KEY) != generation) return
            if (!entity.isAlive()) return
            let stack = getEntityItemStack(entity)

            if (!stack || stack.empty || stack.count != 1) return
            if (!isShulker(stack.id)) return

            let x = entity.x
            let y = entity.y
            let z = entity.z

            let candidates = getCandidateRecipes(server)

            for (let i = 0; i < candidates.length; i++) {
                let recipe = candidates[i]

                let key = counterKey(recipe, entity)
                let index = getSequenceIndex(server, key)

                notifyRecipeCheck(server, level, x, y, z, recipe, index)
                notifyExpectedShulker(server, level, x, y, z, recipe, String(stack.id), index)

                let result = matchesExpectedSequence(recipe, stack, index)

                if (result.error) {
                    notifyRecipeRejected(
                        server,
                        level,
                        x,
                        y,
                        z,
                        recipe,
                        index,
                        `ingredient test error: ${result.error}`
                    )

                    continue
                }

                if (!result.ok) {
                    continue
                }

                // Replace the same live entity: no summon/discard duplication window.
                entity.setItem(Item.of(recipe.output, recipe.outputCount || 1))

                let next = moveSequenceIndex(server, key, recipe.colors.length, directionDelta(result.direction))

                notifyRecipeAccepted(server, level, x, y, z, recipe, index, result.direction, next)

                return
            }

            let debugRecipe = findBestDebugRecipe(server)

            if (debugRecipe) {
                let key = counterKey(debugRecipe, entity)
                let index = getSequenceIndex(server, key)
                let reason = getMismatchReason(debugRecipe, stack, index)

                notifyRecipeRejected(server, level, x, y, z, debugRecipe, index, reason)
                notifyExpectedShulker(server, level, x, y, z, debugRecipe, String(stack.id), index)
            }
        })
    })

    // ============================================================
    // Commands
    // ============================================================

    const StringArgumentType = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
    const IntegerArgumentType = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType')

    function commandServer(source) {
        try {
            if (source.server) return source.server
        } catch (e) {}

        try {
            return Utils.server
        } catch (e) {}

        return null
    }

    function commandPlayer(source) {
        try {
            if (source.player) return source.player
        } catch (e) {}

        return null
    }

    function replySource(source, msg) {
        let player = commandPlayer(source)

        if (player) {
            player.tell(msg)
            return
        }

        let server = commandServer(source)

        if (server) {
            server.tell(msg)
        }
    }

    function sendRequiredToSource(source, recipe, index) {
        let expected = buildExpectedExamples(recipe, SEQ_DEFAULT_SHULKER_ID, index)
        let player = commandPlayer(source)

        if (player) {
            player.tell(`§b[Required shulker: ${recipe.id} / index ${index}]`)
            player.tell(expected)
            return
        }

        replySource(source, `[Required shulker: ${recipe.id} / index ${index}] ${expected}`)
    }

    function listRecipes(source) {
        let recipes = getAllValidRecipes()

        replySource(source, `§7[SequenceConversion] Registered recipes: ${recipes.length}`)

        for (let i = 0; i < recipes.length; i++) {
            let r = recipes[i]
            let orders = []

            if (allowsForward(r)) orders.push('forward')
            if (allowsReverse(r)) orders.push('reverse')

            replySource(
                source,
                `§8- §b${r.id}§7 | ${r.name} | output=${r.output} | colors=${r.colors.length} | orders=${orders.join('/')} | wildcard=${wildcardItem(r) || 'none'}`
            )
        }
    }

    ServerEvents.commandRegistry(event => {
        const { commands: Commands } = event

        event.register(
            Commands.literal('seqconv')
                .requires(source => source.hasPermission(2))

                .then(
                    Commands.literal('notify')
                        .then(
                            Commands.literal('on')
                                .executes(ctx => {
                                    let server = commandServer(ctx.source)
                                    if (!server) return 0

                                    setNotifyEnabled(server, true)
                                    replySource(ctx.source, '§a[SequenceConversion] Notification enabled.')
                                    return 1
                                })
                        )
                        .then(
                            Commands.literal('off')
                                .executes(ctx => {
                                    let server = commandServer(ctx.source)
                                    if (!server) return 0

                                    setNotifyEnabled(server, false)
                                    replySource(ctx.source, '§c[SequenceConversion] Notification disabled.')
                                    return 1
                                })
                        )
                        .then(
                            Commands.literal('status')
                                .executes(ctx => {
                                    let server = commandServer(ctx.source)
                                    if (!server) return 0

                                    let enabled = isNotifyEnabled(server)

                                    replySource(
                                        ctx.source,
                                        enabled
                                            ? '§a[SequenceConversion] Notification is ON.'
                                            : '§c[SequenceConversion] Notification is OFF.'
                                    )

                                    return 1
                                })
                        )
                )

                .then(
                    Commands.literal('list')
                        .executes(ctx => {
                            listRecipes(ctx.source)
                            return 1
                        })
                )

                .then(
                    Commands.literal('debug')
                        .then(
                            Commands.literal('all')
                                .executes(ctx => {
                                    let server = commandServer(ctx.source)
                                    if (!server) return 0

                                    setDebugFilter(server, 'all')
                                    replySource(ctx.source, '§a[SequenceConversion] Debug filter = all.')
                                    return 1
                                })
                        )
                        .then(
                            Commands.argument('recipe_id', StringArgumentType.word())
                                .executes(ctx => {
                                    let server = commandServer(ctx.source)
                                    if (!server) return 0

                                    let id = StringArgumentType.getString(ctx, 'recipe_id')
                                    let recipe = getRecipeById(id)

                                    if (!isValidRecipe(recipe)) {
                                        replySource(ctx.source, `§c[SequenceConversion] Unknown recipe id: ${id}`)
                                        return 0
                                    }

                                    setDebugFilter(server, id)
                                    replySource(ctx.source, `§a[SequenceConversion] Debug filter = ${id}.`)
                                    return 1
                                })
                        )
                )

                .then(
                    Commands.literal('match')
                        .then(
                            Commands.literal('all')
                                .executes(ctx => {
                                    let server = commandServer(ctx.source)
                                    if (!server) return 0

                                    setMatchFilter(server, 'all')
                                    replySource(ctx.source, '§a[SequenceConversion] Match filter = all.')
                                    return 1
                                })
                        )
                        .then(
                            Commands.argument('recipe_id', StringArgumentType.word())
                                .executes(ctx => {
                                    let server = commandServer(ctx.source)
                                    if (!server) return 0

                                    let id = StringArgumentType.getString(ctx, 'recipe_id')
                                    let recipe = getRecipeById(id)

                                    if (!isValidRecipe(recipe)) {
                                        replySource(ctx.source, `§c[SequenceConversion] Unknown recipe id: ${id}`)
                                        return 0
                                    }

                                    setMatchFilter(server, id)
                                    replySource(ctx.source, `§a[SequenceConversion] Match filter = ${id}.`)
                                    return 1
                                })
                        )
                )

                .then(
                    Commands.literal('status')
                        .executes(ctx => {
                            let server = commandServer(ctx.source)
                            if (!server) return 0

                            replySource(ctx.source, '§7[SequenceConversion] Status:')
                            replySource(ctx.source, `§8- notify = ${isNotifyEnabled(server)}`)
                            replySource(ctx.source, `§8- debug filter = ${getDebugFilter(server)}`)
                            replySource(ctx.source, `§8- match filter = ${getMatchFilter(server)}`)
                            replySource(ctx.source, `§8- recipes = ${getAllValidRecipes().length}`)

                            return 1
                        })
                )

                .then(
                    Commands.literal('required')
                        .then(
                            Commands.argument('recipe_id', StringArgumentType.word())
                                .then(
                                    Commands.argument('index', IntegerArgumentType.integer(0, 9999))
                                        .executes(ctx => {
                                            let id = StringArgumentType.getString(ctx, 'recipe_id')
                                            let index = IntegerArgumentType.getInteger(ctx, 'index')

                                            let recipe = getRecipeById(id)

                                            if (!isValidRecipe(recipe)) {
                                                replySource(ctx.source, `§c[SequenceConversion] Unknown recipe id: ${id}`)
                                                return 0
                                            }

                                            index = index % recipe.colors.length

                                            sendRequiredToSource(ctx.source, recipe, index)

                                            return 1
                                        })
                                )
                        )
                )

                .then(
                    Commands.literal('counter')
                        .then(
                            Commands.literal('here')
                                .then(
                                    Commands.argument('recipe_id', StringArgumentType.word())
                                        .executes(ctx => {
                                            let server = commandServer(ctx.source)
                                            let player = commandPlayer(ctx.source)

                                            if (!server || !player) {
                                                replySource(ctx.source, '§c[SequenceConversion] This command requires a player.')
                                                return 0
                                            }

                                            let id = StringArgumentType.getString(ctx, 'recipe_id')
                                            let recipe = getRecipeById(id)

                                            if (!isValidRecipe(recipe)) {
                                                replySource(ctx.source, `§c[SequenceConversion] Unknown recipe id: ${id}`)
                                                return 0
                                            }

                                            let key = counterKeyFromPosition(recipe, player.level, player.x, player.y, player.z)
                                            let index = getSequenceIndex(server, key)

                                            replySource(ctx.source, `§7[SequenceConversion] ${recipe.id} index here = ${index}`)
                                            return 1
                                        })
                                )
                        )
                        .then(
                            Commands.literal('sethere')
                                .then(
                                    Commands.argument('recipe_id', StringArgumentType.word())
                                        .then(
                                            Commands.argument('index', IntegerArgumentType.integer(0, 9999))
                                                .executes(ctx => {
                                                    let server = commandServer(ctx.source)
                                                    let player = commandPlayer(ctx.source)

                                                    if (!server || !player) {
                                                        replySource(ctx.source, '§c[SequenceConversion] This command requires a player.')
                                                        return 0
                                                    }

                                                    let id = StringArgumentType.getString(ctx, 'recipe_id')
                                                    let index = IntegerArgumentType.getInteger(ctx, 'index')
                                                    let recipe = getRecipeById(id)

                                                    if (!isValidRecipe(recipe)) {
                                                        replySource(ctx.source, `§c[SequenceConversion] Unknown recipe id: ${id}`)
                                                        return 0
                                                    }

                                                    index = index % recipe.colors.length

                                                    let key = counterKeyFromPosition(recipe, player.level, player.x, player.y, player.z)
                                                    setSequenceIndex(server, key, index)

                                                    replySource(ctx.source, `§a[SequenceConversion] ${recipe.id} index here set to ${index}.`)
                                                    return 1
                                                })
                                        )
                                )
                        )
                )
        )
    })

})();
