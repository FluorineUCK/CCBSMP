package ccbsmp.trades.mixin;

import ccbsmp.trades.TradeCurrency;
import java.util.Optional;
import net.minecraft.world.entity.npc.AbstractVillager;
import net.minecraft.world.entity.npc.Villager;
import net.minecraft.world.entity.npc.VillagerTrades;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.trading.ItemCost;
import net.minecraft.world.item.trading.MerchantOffers;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(AbstractVillager.class)
abstract class VillagerCurrency {
    // Covers existing saves, rerolls and offers appended by other mods.
    @Inject(method = "getOffers", at = @At("RETURN"))
    private void ccbsmp$read(CallbackInfoReturnable<MerchantOffers> ci) {
        ccbsmp$convert(ci.getReturnValue());
    }

    @Inject(method = "addOffersFromItemListings", at = @At("RETURN"))
    private void ccbsmp$generated(MerchantOffers offers, VillagerTrades.ItemListing[] entries,
                                  int count, CallbackInfo ci) {
        ccbsmp$convert(offers);
    }

    @Unique
    private void ccbsmp$convert(MerchantOffers offers) {
        if (offers == null || offers.isEmpty()) return;
        Item spur = TradeCurrency.spur();
        boolean restocking = (Object) this instanceof Villager;
        for (var offer : offers) {
            var first = offer.getItemCostA();
            var second = offer.getItemCostB();
            var result = offer.getResult();
            if (first.item().value() == Items.EMERALD)
                ((OfferAccess) offer).ccbsmp$first(new ItemCost(spur, first.count()));
            if (second.isPresent() && second.get().item().value() == Items.EMERALD)
                ((OfferAccess) offer).ccbsmp$second(Optional.of(new ItemCost(spur, second.get().count())));
            if (result.is(Items.EMERALD))
                ((OfferAccess) offer).ccbsmp$result(result.transmuteCopy(spur, result.getCount()));

            // Cap only income. Keep the original payout and never increase a rare offer's stock.
            var payout = offer.getResult();
            if (restocking && payout.is(spur) && !payout.isEmpty()) {
                int cap = Math.max(1, TradeCurrency.SPUR_PER_STOCK / payout.getCount());
                if (offer.getMaxUses() > cap) ((OfferAccess) offer).ccbsmp$maxUses(cap);
            }
        }
    }
}
