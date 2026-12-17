import com.google.gson.JsonParser;
import java.lang.ref.WeakReference;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.packs.resources.ResourceManager;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.neoforged.neoforge.capabilities.Capabilities;
import net.neoforged.neoforge.common.extensions.ILevelExtension;
import net.ty.createcraftedbeginning.registry.CCBDataComponents;

// Grafted into the existing cage BE. Only server callbacks touch this transient
// state; no extra component is copied into items, schematics or network packets.
final class Harvest {
    private CustomData ccbsmpMob;
    private WeakReference<ResourceManager> ccbsmpPack;
    private ItemStack ccbsmpOutput;
    private double ccbsmpFlux;
    private int ccbsmpDuration, ccbsmpProgress, ccbsmpPending;
    private long ccbsmpLastTick;

    private boolean ccbsmpSample(BlockEntity cage, ServerLevel level) {
        CustomData mob = cage.components().get(CCBDataComponents.CAGED_MOB);
        if (mob == null) {
            ccbsmpMob = null;
            ccbsmpOutput = null;
            return false;
        }
        ResourceManager pack = level.getServer().getResourceManager();
        if (mob == ccbsmpMob && ccbsmpPack != null && ccbsmpPack.get() == pack)
            return ccbsmpOutput != null;

        ccbsmpMob = mob;
        ccbsmpPack = new WeakReference<>(pack);
        ccbsmpOutput = null;
        ccbsmpProgress = ccbsmpPending = 0;
        ccbsmpLastTick = Long.MIN_VALUE;
        var id = ResourceLocation.tryParse(mob.copyTag().getString("id"));
        if (id == null) return false;
        var file = ResourceLocation.fromNamespaceAndPath("ccbsmp",
            "cage_harvest/" + id.getNamespace() + "/" + id.getPath() + ".json");
        var resource = pack.getResource(file);
        if (resource.isEmpty()) return false;
        // A broken rule must not burn the player's sample.
        ccbsmpOutput = ItemStack.EMPTY;
        try (var reader = resource.get().openAsReader()) {
            var json = JsonParser.parseReader(reader).getAsJsonObject();
            var result = json.getAsJsonObject("result");
            var item = BuiltInRegistries.ITEM.getOptional(ResourceLocation.parse(result.get("id").getAsString())).orElseThrow();
            int count = result.get("count").getAsInt();
            ccbsmpDuration = json.get("processing_ticks").getAsInt();
            ccbsmpFlux = json.get("minimum_flux_lm").getAsDouble();
            if (count < 1 || count > item.getDefaultInstance().getMaxStackSize()
                    || ccbsmpDuration < 1 || !Double.isFinite(ccbsmpFlux) || ccbsmpFlux <= 0)
                throw new IllegalArgumentException("invalid amount, duration or flux");
            ccbsmpOutput = new ItemStack(item, count);
        } catch (Exception ex) {
            System.getLogger("CCBSMP").log(System.Logger.Level.ERROR, "Invalid " + file, ex);
        }
        return true;
    }

    // CCB settles the aggregate flux once per tick; its mob damage callback is
    // sampled less often and passes zero flux. Never count those calls as work.
    private void ccbsmpProcess(BlockEntity cage, double flux) {
        if (!(cage.getLevel() instanceof ServerLevel level) || cage.isRemoved()
                || !ccbsmpSample(cage, level) || ccbsmpOutput.isEmpty()
                || !Double.isFinite(flux) || flux < ccbsmpFlux) return;
        long now = level.getGameTime();
        if (ccbsmpLastTick == now) return;
        ccbsmpLastTick = now;
        if (ccbsmpPending == 0) {
            if (++ccbsmpProgress < ccbsmpDuration) return;
            ccbsmpProgress = 0;
            ccbsmpPending = ccbsmpOutput.getCount();
        } else if (now % 20 != 0) return;

        // A mob and CAGED_OUTPUT cannot share CCB's extraction path. Push a
        // single batch down, never spawn item entities or accrue more batches.
        var pos = cage.getBlockPos().below();
        var dest = ((ILevelExtension)level).getCapability(Capabilities.ItemHandler.BLOCK, pos, Direction.UP);
        if (dest == null) return;
        var offer = ccbsmpOutput.copyWithCount(ccbsmpPending);
        for (int slot = 0; slot < dest.getSlots(); slot++) {
            if (!dest.insertItem(slot, offer, true).isEmpty()) continue;
            ccbsmpPending = dest.insertItem(slot, offer, false).getCount();
            return;
        }
    }
}
