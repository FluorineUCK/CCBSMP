package probe;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import net.minecraft.client.Minecraft;
import net.minecraft.core.BlockPos;
import net.minecraft.world.phys.Vec3;
import net.minecraft.world.item.*;
import net.minecraft.nbt.*;
import com.simibubi.create.AllBlocks;
import com.simibubi.create.AllBlockEntityTypes;
import com.simibubi.create.content.kinetics.press.*;

/** Isolated in-process regression probe, not a gameplay/multiplayer acceptance test. */
@Mod("press_empty_probe")
public class Probe {
 boolean done;
 public Probe(){NeoForge.EVENT_BUS.addListener(this::tick);}
 static void check(boolean b,String s){if(!b)throw new AssertionError(s);}
 void tick(ClientTickEvent.Post event){
  var mc=Minecraft.getInstance();if(done||mc.level==null||mc.player==null)return;done=true;
  try{test();System.out.println("PRESS_PROBE_PASS");}catch(Throwable t){t.printStackTrace();System.out.println("PRESS_PROBE_FAIL "+t);}
 }
 void test(){
  var mc=Minecraft.getInstance();
  var be=new MechanicalPressBlockEntity(AllBlockEntityTypes.MECHANICAL_PRESS.get(),BlockPos.ZERO,AllBlocks.MECHANICAL_PRESS.getDefaultState());
  be.setLevel(mc.level);var p=new PressingBehaviour(be);var pos=mc.player.position();var regs=mc.level.registryAccess();
  if(Boolean.getBoolean("press.probe.baseline")){
   try{p.makeCompactingParticleEffect(pos,ItemStack.EMPTY);throw new AssertionError("Original did not reproduce");}
   catch(IllegalArgumentException expected){check(expected.getMessage().contains("Empty stacks"),"Unexpected original error");System.out.println("PRESS_BASELINE_REPRODUCED "+expected);}
   return;
  }
  p.makeCompactingParticleEffect(pos,ItemStack.EMPTY);
  p.makePressingParticleEffect(pos,ItemStack.EMPTY);
  p.makePressingParticleEffect(pos,ItemStack.EMPTY,10);
  var valid=new ItemStack(Items.IRON_INGOT,4);var zero=new ItemStack(Items.IRON_INGOT);zero.setCount(0);
  p.makeCompactingParticleEffect(pos,valid);p.makePressingParticleEffect(pos,valid,3);
  for(var mode:PressingBehaviour.Mode.values())for(int mask=0;mask<4;mask++){
   p.particleItems.clear();if((mask&1)!=0){p.particleItems.add(ItemStack.EMPTY);p.particleItems.add(zero);}if((mask&2)!=0)p.particleItems.add(valid);
   p.mode=mode;p.running=true;p.finished=true;p.runningTicks=120;
   CompoundTag save=new CompoundTag();p.write(save,regs,false);
   check(!save.contains("ParticleItems")&&p.particleItems.size()==Integer.bitCount(mask&2)+((mask&1)!=0?2:0),"Disk write changed visual list");
   CompoundTag packet=new CompoundTag();p.write(packet,regs,true);
   check(packet.getBoolean("Running")&&packet.getBoolean("Finished")&&packet.getInt("Ticks")==120&&packet.getInt("Mode")==mode.ordinal(),"State lost");
   check(packet.getList("ParticleItems",10).size()==((mask&2)!=0?1:0)&&p.particleItems.isEmpty(),"Send-side filtering/clear");
   // Simulate an old server: empty serialized tag parses to EMPTY, alongside a valid stack.
   ListTag incoming=new ListTag();if((mask&1)!=0)incoming.add(new CompoundTag());if((mask&2)!=0)incoming.add(valid.saveOptional(regs));
   packet.put("ParticleItems",incoming);p.read(packet,regs,true);
   check(p.particleItems.isEmpty()&&p.running&&p.finished&&p.runningTicks==120&&p.mode==mode,"Receive state/clear");
   check(valid.getCount()==4,"Inventory reference mutated");
  }
  System.out.println("PRESS_DETAILS direct overloads; 3 modes x 4 list cases; disk/write/read state; parsed-empty tag; original stack count preserved");
 }
}
