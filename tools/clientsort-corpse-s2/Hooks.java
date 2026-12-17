import dev.terminalmc.clientsort.exception.PayloadHandlerException.InvalidDataException;
import dev.terminalmc.clientsort.network.handler.validate.SchemaValidator;
import dev.terminalmc.clientsort.network.payload.TransferPayload;
import java.util.Arrays;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.ItemStack;

// Spliced into TransferHandler at build time. No link-time dependency on Ragdoll Corpse.
final class Hooks {
    private static boolean ccbsmp$take(AbstractContainerMenu menu, Slot source, int[] dst) {
        return menu.getClass().getName().equals("dev.leo.ragdollcorpse.corpse.CorpseMenu")
            && source.getClass().getName().equals("dev.leo.ragdollcorpse.corpse.CorpseMenu$1")
            && dst.length > 0 && dst[0] >= 0 && dst[0] < menu.slots.size()
            && menu.getSlot(dst[0]).container instanceof Inventory;
    }

    private static void ccbsmp$validate(ServerPlayer player, AbstractContainerMenu menu, int[] src,
                                         TransferPayload request) throws InvalidDataException {
        if (src.length == 0 || src[0] < 0 || src[0] >= menu.slots.size()
                || !ccbsmp$take(menu, menu.getSlot(src[0]), request.dstSlotIds())) {
            SchemaValidator.validateSlotArray(player, menu, src);
            return;
        }
        // Even ignored empty IDs must be in range, belong to this container, and be unique.
        var container = menu.getSlot(src[0]).container;
        int[] filled = new int[54];
        int n = 0;
        long seen = 0;
        for (int id : src) {
            SchemaValidator.validateContainerSlot(menu, id, container);
            if (id >= 54 || !ccbsmp$take(menu, menu.getSlot(id), request.dstSlotIds()))
                throw new InvalidDataException("Unexpected corpse source slot");
            if ((seen & (1L << id)) != 0)
                throw new InvalidDataException("Slot array contains duplicate slot " + id + "!");
            seen |= 1L << id;
            if (menu.getSlot(id).hasItem()) filled[n++] = id;
        }
        // Original validator still enforces mayPickup. The destination call remains untouched.
        if (n != 0) SchemaValidator.validateSlotArray(player, menu, Arrays.copyOf(filled, n));
    }

    private static boolean ccbsmp$source(Slot slot, ItemStack stack, AbstractContainerMenu menu, int[] dst) {
        // Only reached after both arrays pass validation. The original loop skips empty stacks.
        return slot.mayPlace(stack) || ccbsmp$take(menu, slot, dst);
    }

    private static ItemStack ccbsmp$insert(Slot dest, ItemStack stack, AbstractContainerMenu menu, Slot source) {
        int before = stack.getCount();
        ItemStack result = dest.safeInsert(stack);
        // safeInsert shrinks the live source in place. Notify the corpse's save/visual listener.
        if (before != stack.getCount() && menu.getClass().getName().equals("dev.leo.ragdollcorpse.corpse.CorpseMenu")
                && source.getClass().getName().equals("dev.leo.ragdollcorpse.corpse.CorpseMenu$1")) {
            if (stack.isEmpty()) source.set(ItemStack.EMPTY);
            else source.setChanged();
        }
        return result;
    }
}
