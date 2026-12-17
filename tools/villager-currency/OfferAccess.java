package ccbsmp.trades.mixin;

import java.util.Optional;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.trading.ItemCost;
import net.minecraft.world.item.trading.MerchantOffer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Mutable;
import org.spongepowered.asm.mixin.gen.Accessor;

// Keep the original object so prices, demand, uses and modded fields survive.
@Mixin(MerchantOffer.class)
public interface OfferAccess {
    @Mutable @Accessor("baseCostA") void ccbsmp$first(ItemCost cost);
    @Mutable @Accessor("costB") void ccbsmp$second(Optional<ItemCost> cost);
    @Mutable @Accessor("result") void ccbsmp$result(ItemStack result);
    @Mutable @Accessor("maxUses") void ccbsmp$maxUses(int count);
}
