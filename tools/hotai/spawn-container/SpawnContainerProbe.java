package ccbsmp.probe;

import com.ninni.spawn.server.events.ForgeEvents;
import com.ninni.spawn.registry.SpawnTags;
import java.lang.reflect.Method;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.Container;
import net.minecraft.world.inventory.ChestMenu;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.block.BarrelBlock;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.ChestBlock;
import net.minecraft.world.level.block.entity.BarrelBlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.common.util.FakePlayerFactory;
import net.neoforged.neoforge.event.entity.player.PlayerContainerEvent;
import net.neoforged.neoforge.event.server.ServerStartedEvent;

/** Test-only mod. Never distribute with the Hotai patch. */
@Mod("spawn_container_probe")
public final class SpawnContainerProbe {
    public SpawnContainerProbe() {
        NeoForge.EVENT_BUS.addListener(this::run);
    }

    private void run(ServerStartedEvent event) {
        try {
            ServerLevel level = event.getServer().overworld();
            var player = FakePlayerFactory.getMinecraft(level);
            BlockPos pos = new BlockPos(0, 100, 0);
            level.setBlockAndUpdate(pos, Blocks.BARREL.defaultBlockState()
                    .setValue(BarrelBlock.FACING, Direction.NORTH));
            var barrel = (BarrelBlockEntity) level.getBlockEntity(pos);
            var menu = ChestMenu.threeRows(1, player.getInventory(), barrel);
            long seed = 0;
            do {
                level.random.setSeed(++seed);
            } while (level.random.nextFloat() >= 0.05f);
            level.random.setSeed(seed);
            // Force the real 5% branch, not a standalone imitation of getValue.
            ForgeEvents.openContainer(new PlayerContainerEvent.Open(player, menu));
            Method facing = ForgeEvents.class.getDeclaredMethod("ccbsmp$containerParticleFacing", BlockState.class);
            facing.setAccessible(true);
            int events = 1;
            ItemStack bait = BuiltInRegistries.ITEM.stream().map(ItemStack::new)
                    .filter(stack -> stack.is(SpawnTags.FLY_TEMPTS)).findFirst().orElseThrow();
            System.out.println("SPAWN_CONTAINER_PROBE_BAIT: " + bait);
            for (Direction direction : Direction.values()) {
                BlockState state = Blocks.BARREL.defaultBlockState().setValue(BarrelBlock.FACING, direction);
                level.setBlockAndUpdate(pos, state);
                if (facing.invoke(null, state) != direction) throw new AssertionError("Barrel direction " + direction);
                Container container = (Container) level.getBlockEntity(pos);
                menu = ChestMenu.threeRows(1, player.getInventory(), container);
                for (ItemStack contents : new ItemStack[]{ItemStack.EMPTY, bait, new ItemStack(Items.DIAMOND, 7)}) {
                    container.setItem(0, contents.copy());
                    for (int repetition = 0; repetition < 10; repetition++) {
                        level.random.setSeed(seed);
                        ForgeEvents.openContainer(new PlayerContainerEvent.Open(player, menu));
                        events++;
                        if (!ItemStack.matches(contents, container.getItem(0))) throw new AssertionError("Inventory mutated");
                    }
                }
                System.out.println("SPAWN_CONTAINER_PROBE_CASE: barrel " + direction + " empty/bait/diamond x10");
            }
            for (Direction direction : Direction.Plane.HORIZONTAL) {
                BlockState state = Blocks.CHEST.defaultBlockState().setValue(ChestBlock.FACING, direction);
                level.setBlockAndUpdate(pos, state);
                if (facing.invoke(null, state) != direction) throw new AssertionError("Chest direction " + direction);
                menu = ChestMenu.threeRows(1, player.getInventory(), (Container) level.getBlockEntity(pos));
                level.random.setSeed(seed);
                ForgeEvents.openContainer(new PlayerContainerEvent.Open(player, menu));
                events++;
                System.out.println("SPAWN_CONTAINER_PROBE_CASE: chest " + direction);
            }
            // A stale/custom ChestMenu may refer to a position without a facing property.
            // Retain a container object but make the live block state face-less.
            level.setBlockAndUpdate(pos, Blocks.BARREL.defaultBlockState());
            barrel = (BarrelBlockEntity) level.getBlockEntity(pos);
            menu = ChestMenu.threeRows(1, player.getInventory(), barrel);
            level.setBlockAndUpdate(pos, Blocks.STONE.defaultBlockState());
            Direction fallback = (Direction) facing.invoke(null, level.getBlockState(pos));
            if (fallback.getStepX() != 0 || fallback.getStepZ() != 0) throw new AssertionError("Not centered");
            level.random.setSeed(seed);
            ForgeEvents.openContainer(new PlayerContainerEvent.Open(player, menu));
            events++;
            System.out.println("SPAWN_CONTAINER_PROBE_CASE: no-facing fallback");
            System.out.println("SPAWN_CONTAINER_PROBE_PASS: " + events + " event calls; six barrel directions, four chest directions, inventory unchanged, fallback centered");
        } catch (Throwable failure) {
            System.out.println("SPAWN_CONTAINER_PROBE_FAIL");
            failure.printStackTrace();
        }
    }
}
