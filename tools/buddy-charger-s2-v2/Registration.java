import com.wildcard.buddycards.registries.BuddycardsEntities;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.neoforge.capabilities.Capabilities;
import net.neoforged.neoforge.capabilities.RegisterCapabilitiesEvent;
import net.neoforged.neoforge.items.wrapper.SidedInvWrapper;
import net.neoforged.neoforge.items.IItemHandler;
import net.minecraft.core.Direction;

public class Registration {
    private static void ccbsmpListen(IEventBus bus) {
        bus.addListener(Registration::ccbsmpCharger);
    }
    private static void ccbsmpCharger(RegisterCapabilitiesEvent event) {
        event.registerBlockEntity(Capabilities.ItemHandler.BLOCK, BuddycardsEntities.CHARGER_ENTITY.get(),
            (be, face) -> face == null ? null : face == Direction.DOWN
                ? new SidedInvWrapper(be, face) : (IItemHandler)(Object)be);
    }
}
