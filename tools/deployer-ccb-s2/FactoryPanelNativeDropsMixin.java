package net.ty.createcraftedbeginning.mixin.common.create;

import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import com.llamalad7.mixinextras.sugar.Local;
import com.simibubi.create.content.logistics.factoryBoard.FactoryPanelBehaviour;
import com.simibubi.create.content.logistics.factoryBoard.FactoryPanelBlock;
import com.simibubi.create.content.logistics.factoryBoard.FactoryPanelBlockEntity;
import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.LevelReader;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.HitResult;
import net.ty.createcraftedbeginning.content.airtights.gasfactorygauge.GasFactoryGaugeBehaviour;
import net.ty.createcraftedbeginning.registry.CCBItems;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

// Deployer 1.1.0 owns both methods. Keep its per-slot accounting, including
// custom drops for Extra Gauges. Only substitute the active CCB gas slot.
@Mixin(value = FactoryPanelBlock.class, priority = 1001, remap = false)
public abstract class FactoryPanelNativeDropsMixin {
    @Inject(method = "getCloneItemStack", at = @At("HEAD"), cancellable = true, require = 1)
    private void ccbsmp$pickGas(BlockState state, HitResult hit, LevelReader level,
            BlockPos pos, Player player, CallbackInfoReturnable<ItemStack> result) {
        if (!(level.getBlockEntity(pos) instanceof FactoryPanelBlockEntity board)) return;
        var slot = FactoryPanelBlock.getTargetedSlot(pos, state, hit.getLocation());
        if (board.panels.get(slot) instanceof GasFactoryGaugeBehaviour gas && gas.isActive())
            result.setReturnValue(CCBItems.GAS_FACTORY_GAUGE.asStack());
    }

    @ModifyExpressionValue(method = "getDrops", require = 1, allow = 1, at = @At(
        value = "INVOKE",
        target = "Lcom/tterrag/registrate/util/entry/BlockEntry;asStack()Lnet/minecraft/world/item/ItemStack;"))
    private ItemStack ccbsmp$dropGas(ItemStack fallback, @Local FactoryPanelBehaviour panel) {
        return panel instanceof GasFactoryGaugeBehaviour && panel.isActive()
                ? CCBItems.GAS_FACTORY_GAUGE.asStack() : fallback;
    }
}
