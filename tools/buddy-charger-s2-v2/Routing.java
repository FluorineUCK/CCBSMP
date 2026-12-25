import com.wildcard.buddycards.block.entity.BuddysteelChargerBlockEntity;
import com.wildcard.buddycards.recipe.BuddysteelChargingRecipe;
import net.minecraft.core.Direction;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.items.IItemHandler;

// The transformer merges these methods into the BE. Only its upper/horizontal
// capabilities use this input view. The menu keeps the original 7-slot handler.
public abstract class Routing implements IItemHandler {
    private BuddysteelChargerBlockEntity ccbsmpMachine() {
        return (BuddysteelChargerBlockEntity)(Object)this;
    }

    public int[] getSlotsForFace(Direction face) {
        if (face == Direction.DOWN) return new int[]{6};
        return new int[]{0, 1, 2, 3, 4};
    }

    public boolean canTakeItemThroughFace(int slot, ItemStack stack, Direction face) {
        return slot == 6 && face == Direction.DOWN && !ccbsmpMachine().isRemoved();
    }

    public boolean canPlaceItemThroughFace(int slot, ItemStack stack, Direction face) {
        return face != null && face != Direction.DOWN && !stack.isEmpty()
                && insertItem(slot, stack, true).getCount() < stack.getCount();
    }

    public int getSlots() { return 5; }
    public int getSlotLimit(int slot) {
        return slot >= 0 && slot < 5 ? ccbsmpMachine().getInventory().getSlotLimit(slot) : 0;
    }
    public ItemStack getStackInSlot(int slot) {
        return slot >= 0 && slot < 5 ? ccbsmpMachine().getItem(slot) : ItemStack.EMPTY;
    }
    public ItemStack extractItem(int slot, int amount, boolean simulate) { return ItemStack.EMPTY; }
    public boolean isItemValid(int slot, ItemStack stack) {
        return ccbsmpRecipe(slot, stack) != null;
    }

    private BuddysteelChargingRecipe ccbsmpRecipe(int slot, ItemStack stack) {
        var be = ccbsmpMachine();
        var level = be.getLevel();
        if (slot < 0 || slot >= 5 || stack.isEmpty() || level == null || level.isClientSide || be.isRemoved()) return null;
        var here = be.getItem(slot);
        if (!here.isEmpty() && !ItemStack.isSameItemSameComponents(here, stack)) return null;
        var recipe = ccbsmpMatch(be, slot, stack, "charged_buddysteel_ingot");
        if (recipe == null) recipe = ccbsmpMatch(be, slot, stack, "perfect_buddysteel_ingot");
        if (recipe == null) recipe = ccbsmpMatch(be, slot, stack, "true_perfect_buddysteel_ingot");
        return recipe;
    }

    private static BuddysteelChargingRecipe ccbsmpMatch(BuddysteelChargerBlockEntity be, int slot, ItemStack stack, String id) {
        var holder = be.getLevel().getRecipeManager().byKey(ResourceLocation.fromNamespaceAndPath("buddycards", id)).orElse(null);
        if (holder == null || !(holder.value() instanceof BuddysteelChargingRecipe r)) return null;
        var inputs = r.getIngredients();
        if (inputs.size() != 4) return null;
        for (int i = 0; i < 5; ++i) {
            var value = i == slot ? stack : be.getItem(i);
            if (!value.isEmpty() && !(i == 0 ? r.getInput() : inputs.get(i - 1)).test(value)) return null;
        }
        return r;
    }

    private boolean ccbsmpPair(BuddysteelChargingRecipe recipe, int other, ItemStack stack) {
        var there = getStackInSlot(other);
        return recipe.getIngredients().get(other - 1).test(stack)
                && (there.isEmpty() || ItemStack.isSameItemSameComponents(there, stack));
    }

    public ItemStack insertItem(int slot, ItemStack stack, boolean simulate) {
        var recipe = ccbsmpRecipe(slot, stack);
        if (recipe == null) return stack;
        var be = ccbsmpMachine();
        int limit = Math.min(getSlotLimit(slot), stack.getMaxStackSize());
        int here = getStackInSlot(slot).getCount();
        int other = slot <= 2 ? slot + 2 : slot - 2;
        boolean paired = slot != 0 && ccbsmpPair(recipe, other, stack);
        int there = paired ? getStackInSlot(other).getCount() : 0;
        int space = limit - here;
        if (space <= 0) return stack;
        if (paired) {
            // One accepting entry per pair, including simulation: a caller looping
            // over slots must not count the same shared capacity twice.
            if (here > there || (here == there && slot > other) || there > limit) return stack;
            space += limit - there;
        }
        int add = Math.min(stack.getCount(), space);
        if (!simulate) {
            int total = here + there + add;
            be.setItem(slot, stack.copyWithCount(paired ? (total + 1) / 2 : total));
            if (paired && there != total / 2) be.setItem(other, stack.copyWithCount(total / 2));
            // Repair a V1 backlog on the next accepted delivery, not on GUI edits
            // or every tick. Never coalesce stacks with different components.
            if (slot == 0 || slot % 2 == 0) ccbsmpBalance(recipe, 1);
            if (slot == 0 || slot % 2 == 1) ccbsmpBalance(recipe, 2);
        }
        return add == stack.getCount() ? ItemStack.EMPTY : stack.copyWithCount(stack.getCount() - add);
    }

    private void ccbsmpBalance(BuddysteelChargingRecipe recipe, int first) {
        var be = ccbsmpMachine();
        int second = first + 2;
        var a = be.getItem(first);
        var b = be.getItem(second);
        if (Math.abs(a.getCount() - b.getCount()) < 2) return;
        var source = a.isEmpty() ? b : a;
        if (!ccbsmpPair(recipe, first, source) || !ccbsmpPair(recipe, second, source)) return;
        int total = a.getCount() + b.getCount();
        if ((total + 1) / 2 > Math.min(getSlotLimit(first), source.getMaxStackSize())) return;
        be.setItem(first, source.copyWithCount((total + 1) / 2));
        be.setItem(second, source.copyWithCount(total / 2));
    }
}
