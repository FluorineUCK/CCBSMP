package ccbsmp.trades;

import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.Item;
import net.neoforged.fml.common.Mod;

@Mod("ccbsmp_trades")
public final class TradeCurrency {
    public static final int SPUR_PER_STOCK = 8;

    // Resolve on first use, after Numismatics has registered its items.
    private static class Coins {
        static final Item SPUR = BuiltInRegistries.ITEM.getOptional(
            ResourceLocation.fromNamespaceAndPath("numismatics", "spur")).orElseThrow();
    }

    public static Item spur() { return Coins.SPUR; }
}
