package probe;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.server.ServerStartedEvent;
import net.minecraft.core.BlockPos;
import net.minecraft.world.item.*;
import net.minecraft.nbt.*;
import com.simibubi.create.AllBlocks;
import com.simibubi.create.AllBlockEntityTypes;
import com.simibubi.create.content.kinetics.press.*;
@Mod("press_server_probe")
public class ServerProbe {
 public ServerProbe(){NeoForge.EVENT_BUS.addListener(this::test);}
 static void check(boolean b,String s){if(!b)throw new AssertionError(s);}
 void test(ServerStartedEvent e){
  try{
   var level=e.getServer().overworld();var regs=level.registryAccess();
   var be=new MechanicalPressBlockEntity(AllBlockEntityTypes.MECHANICAL_PRESS.get(),BlockPos.ZERO,AllBlocks.MECHANICAL_PRESS.getDefaultState());be.setLevel(level);
   var p=new PressingBehaviour(be);var valid=new ItemStack(Items.IRON_INGOT,5);
   for(var mode:PressingBehaviour.Mode.values())for(int mask=0;mask<4;mask++){
    p.particleItems.clear();if((mask&1)!=0)p.particleItems.add(ItemStack.EMPTY);if((mask&2)!=0)p.particleItems.add(valid);
    p.mode=mode;p.running=true;p.finished=false;p.runningTicks=120;
    CompoundTag save=new CompoundTag();p.write(save,regs,false);check(p.particleItems.size()==Integer.bitCount(mask),"save mutated list");
    CompoundTag packet=new CompoundTag();p.write(packet,regs,true);
    check(packet.getBoolean("Running")&&!packet.getBoolean("Finished")&&packet.getInt("Ticks")==120&&packet.getInt("Mode")==mode.ordinal(),"state lost");
    var items=packet.getList("ParticleItems",10);check(items.size()==((mask&2)!=0?1:0),"empty serialized");
    if(!items.isEmpty())check(ItemStack.parseOptional(regs,items.getCompound(0)).getCount()==5,"count changed");
    check(p.particleItems.isEmpty()&&valid.getCount()==5,"clear/inventory mutation");
   }
   System.out.println("PRESS_SERVER_PROBE_PASS 3 modes x 4 inputs; no empty packet entries; state/count/disk-save unchanged");
  }catch(Throwable t){t.printStackTrace();System.out.println("PRESS_SERVER_PROBE_FAIL "+t);}
 }
}
