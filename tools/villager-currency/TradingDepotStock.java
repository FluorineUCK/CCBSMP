package ccbsmp.trades.mixin;

import ccbsmp.trades.TradeCurrency;
import java.util.List;
import net.minecraft.world.item.trading.MerchantOffer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Coerce;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

// Trading Floor 3.0.16 uses the villager's actual offer but does not update its uses.
@Pseudo
@Mixin(targets = "com.cake.trading_floor.content.trading_depot.TradingDepotBlockEntity", remap = false)
abstract class TradingDepotStock {
    @Inject(method = "tryTakeMerchantOffer", at = @At("HEAD"), cancellable = true)
    private void ccbsmp$checkStock(MerchantOffer offer, @Coerce Object source, List<?> others,
                                   CallbackInfoReturnable<Boolean> ci) {
        if (offer.isOutOfStock() && offer.getResult().is(TradeCurrency.spur()))
            ci.setReturnValue(false);
    }

    @Inject(method = "tryTakeMerchantOffer", at = @At("RETURN"))
    private void ccbsmp$recordSale(MerchantOffer offer, @Coerce Object source, List<?> others,
                                   CallbackInfoReturnable<Boolean> ci) {
        if (ci.getReturnValueZ() && offer.getResult().is(TradeCurrency.spur()))
            offer.increaseUses();
    }
}
