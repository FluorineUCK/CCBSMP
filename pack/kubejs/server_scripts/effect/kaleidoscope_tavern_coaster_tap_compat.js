// Lets a Kaleidoscope Tavern tap fill an empty B&C tankard stored on the coaster below it.
// Tavern barrels use their block-entity extraction transaction; Create tanks use B&C's keg-pouring mapping.
(function() {
    var ItemEntity = Java.loadClass('net.minecraft.world.entity.item.ItemEntity')
    var ItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
    var AABB = Java.loadClass('net.minecraft.world.phys.AABB')
    var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
    var FluidAction = Java.loadClass('net.neoforged.neoforge.fluids.capability.IFluidHandler$FluidAction')
    var SoundEvents = Java.loadClass('net.minecraft.sounds.SoundEvents')
    var SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
    var TapBlock = Java.loadClass('com.github.ysbbbbbb.kaleidoscopetavern.block.brew.TapBlock')
    var BarrelBlock = Java.loadClass('com.github.ysbbbbbb.kaleidoscopetavern.block.brew.BarrelBlock')
    var BarrelTapBehavior = Java.loadClass('com.github.ysbbbbbb.kaleidoscopetavern.game.tap.impl.BarrelTapBehavior')

    var BARREL_TAP_BEHAVIOR = new BarrelTapBehavior()
    var TAVERN_BARREL_BLOCK = 'kaleidoscope_tavern:barrel'
    var PREMATURE_POUR_EXPLOSION_STRENGTH = 3.0
    function getCompatApi() {
        if (!global.CCBSMPBncTavern
            || global.CCBSMPBncTavern.source !== 'startup'
            || !global.CCBSMPBncTavern.getTankardPouringRecipe) {
            console.error('[B&C Tavern Compat] Missing startup global API. Restart the game/server so startup_scripts/integration/brewinandchewin_tavern_global.js is loaded.')
            return null
        }

        return global.CCBSMPBncTavern
    }

    // The coaster NBT Slot byte is only an inventory index; alcohol identity is the ItemStack registry id.
    function itemId(stack) {
        if (!stack || stack.isEmpty()) return ''
        return String(BuiltInRegistries.ITEM.getKey(stack.getItem()))
    }

    function fluidId(stack) {
        if (!stack || stack.isEmpty()) return ''
        return String(BuiltInRegistries.FLUID.getKey(stack.getFluid()))
    }

    function createTankSource(blockEntity) {
        try {
            var controller = blockEntity.getControllerBE()
            if (!controller) return null

            var tank = controller.getTankInventory()
            var fluid = tank.getFluid()
            var id = fluidId(fluid)
            if (!id) return null

            return {
                tank: tank,
                fluid: fluid,
                fluidId: id
            }
        } catch (error) {
            return null
        }
    }

    function resolveConnectedSource(level, position, state) {
        try {
            var tavernBarrel = BarrelBlock.getBarrelEntity(level, position, state)
            if (tavernBarrel) return tavernBarrel
        } catch (error) {}

        return level.getBlockEntity(position)
    }

    function findTopTankardSlot(coaster, tankardId) {
        var items = coaster.getItems()
        for (var slot = Number(items.size()) - 1; slot >= 0; slot--) {
            if (itemId(items.get(slot)) === tankardId) return slot
        }
        return -1
    }

    function itemEntities(level, position) {
        var box = new AABB(position).inflate(0.25)
        return level.getEntitiesOfClass(ItemEntity, box, function() { return true })
    }

    function entityIds(level, position) {
        var ids = {}
        var entities = itemEntities(level, position)
        for (var index = 0; index < Number(entities.size()); index++) {
            ids[String(entities.get(index).getId())] = true
        }
        return ids
    }

    function findNewResultEntity(level, position, oldEntityIds, expectedItemId) {
        var entities = itemEntities(level, position)
        for (var index = 0; index < Number(entities.size()); index++) {
            var entity = entities.get(index)
            var entityId = String(entity.getId())
            if (!oldEntityIds[entityId] && itemId(entity.getItem()) === expectedItemId) return entity
        }
        return null
    }

    function syncCoaster(level, coaster, position, state) {
        coaster.setChanged()
        level.sendBlockUpdated(position, state, state, 2)
    }

    BlockEvents.rightClicked(function(event) {
        var compat = getCompatApi()
        if (!compat) return

        var clickedBlockId = String(event.block.id)
        if (clickedBlockId !== compat.tapBlock) return

        var level = event.block.getLevel()
        if (level.isClientSide()) return

        var tapPosition = event.block.getPos()
        var tapState = event.block.getBlockState()
        var belowPosition = tapPosition.below()
        var belowState = level.getBlockState(belowPosition)
        var belowBlockId = String(BuiltInRegistries.BLOCK.getKey(belowState.getBlock()))
        if (belowBlockId !== compat.coasterBlock) {
            return
        }

        var coaster = level.getBlockEntity(belowPosition)
        if (!coaster) {
            return
        }

        var tankardSlot = findTopTankardSlot(coaster, compat.carrier)
        if (tankardSlot < 0) {
            return
        }

        var facing = tapState.getValue(TapBlock.FACING)
        var barrelPosition = tapPosition.relative(facing.getOpposite())
        var connectedState = level.getBlockState(barrelPosition)
        var barrel = resolveConnectedSource(level, barrelPosition, connectedState)
        if (!barrel) {
            return
        }

        var recipeId = null
        try {
            recipeId = barrel.getRecipeId()
        } catch (error) {}
        if (!recipeId || String(recipeId).indexOf(compat.recipePrefix) !== 0) {
            var tankSource = createTankSource(barrel)
            if (!tankSource) {
                return
            }

            var pouring = compat.getTankardPouringRecipe(tankSource.fluidId)
            if (!pouring) {
                return
            }

            var requiredAmount = Number(pouring.amount)
            var requestedFluid = tankSource.fluid.copyWithAmount(Math.floor(requiredAmount))
            var simulated = tankSource.tank.drain(requestedFluid, FluidAction.SIMULATE)
            if (!simulated || Number(simulated.getAmount()) < requiredAmount) {
                return
            }

            var filledTankard = Item.of(String(pouring.outputId), 1)
            var drained = tankSource.tank.drain(requestedFluid, FluidAction.EXECUTE)
            if (!drained || Number(drained.getAmount()) < requiredAmount) {
                return
            }

            coaster.getItems().set(tankardSlot, filledTankard)
            syncCoaster(level, coaster, belowPosition, belowState)
            level.playSound(null, belowPosition, SoundEvents.BREWING_STAND_BREW, SoundSource.BLOCKS, 1.0, 1.0)
            event.cancel()
            return
        }

        var output = barrel.getOutput().getStackInSlot(0)
        var expectedItemId = itemId(output)
        if (!expectedItemId) {
            return
        }

        if (!barrel.isMaxBrewLevel()) {
            // 尚未熟成，保留桶、龙头及杯子。
            event.cancel()
            return
        }

        var items = coaster.getItems()
        var originalTankard = items.get(tankardSlot).copy()
        var oldEntityIds = entityIds(level, belowPosition)
        var temporaryTankard = null
        var extracted = false
        var filled = false

        // Reserve the real coaster tankard during the native extraction transaction.
        items.set(tankardSlot, ItemStack.EMPTY)

        try {
            temporaryTankard = new ItemEntity(
                level,
                belowPosition.getX() + 0.5,
                belowPosition.getY() + 0.5,
                belowPosition.getZ() + 0.5,
                originalTankard.copy()
            )
            level.addFreshEntity(temporaryTankard)

            // Use Tavern's own geometry and extraction checks after resolving the multiblock
            // controller from the touched barrel segment.
            if (BARREL_TAP_BEHAVIOR.isMatch(level, event.player, tapPosition, tapState, connectedState, belowState)) {
                BARREL_TAP_BEHAVIOR.onEndExtract(level, tapPosition, tapState, connectedState, belowState)
                extracted = temporaryTankard.isRemoved()

                var resultEntity = findNewResultEntity(level, belowPosition, oldEntityIds, expectedItemId)
                if (resultEntity) {
                    var result = resultEntity.getItem().copy()
                    result.setCount(1)
                    resultEntity.discard()
                    items.set(tankardSlot, result)
                    filled = true
                }
            }
        } catch (error) {
            console.error('[B&C Tavern Compat] Tap extraction failed at ' + String(tapPosition) + ': ' + error)
        }

        if (temporaryTankard && !temporaryTankard.isRemoved()) temporaryTankard.discard()
        if (!filled && !extracted) items.set(tankardSlot, originalTankard)
        syncCoaster(level, coaster, belowPosition, belowState)

        // The native TapBlock cannot inspect coaster inventory, so this eligible interaction is
        // fully handled here even when extraction validation failed.
        event.cancel()
    })
})()
