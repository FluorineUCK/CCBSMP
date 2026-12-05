package probe;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import net.minecraft.client.Minecraft;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.abraxator.moresnifferflowers.blockentities.SaltemoneBlockEntity;

/** Isolated client API regression, not GUI or multiplayer acceptance. */
@Mod("saltemone_probe")
public class Probe {
 boolean done;
 public Probe(){NeoForge.EVENT_BUS.addListener(this::tick);}
 void tick(ClientTickEvent.Post event){
  var mc=Minecraft.getInstance();if(done||mc.level==null||mc.player==null)return;done=true;
  try{
   var state=BuiltInRegistries.BLOCK.get(ResourceLocation.parse("moresnifferflowers:saltemone")).defaultBlockState();
   var be=new SaltemoneBlockEntity(BlockPos.ZERO,state);be.setLevel(mc.level);
   // Deterministic reproduction of client-side mutation, independent of RNG.
   be.bubbleCount=5;be.fullBubbleTicks=37;
   be.tick(mc.level,BlockPos.ZERO,state);
   if(be.bubbleCount!=5||be.fullBubbleTicks!=37)throw new AssertionError("Client tick mutated server counters: "+be.bubbleCount+","+be.fullBubbleTicks);
   for(int count:new int[]{0,4,5})for(int ticks:new int[]{0,7200,7201}){
    be.bubbleCount=count;be.fullBubbleTicks=ticks;
    for(int i=0;i<400;i++)be.tick(mc.level,BlockPos.ZERO,state);
    if(be.bubbleCount!=count||be.fullBubbleTicks!=ticks)throw new AssertionError("Client mutation");
   }
   // No access to state/position or creation of entities is allowed on client.
   be.tick(mc.level,null,null);
   mc.getSingleplayerServer().execute(()->{
    try{
     var level=mc.getSingleplayerServer().overworld();
     var sheared=state.setValue(net.abraxator.moresnifferflowers.init.MSFStateProperties.SHEARED,true);
     var serverBe=new SaltemoneBlockEntity(BlockPos.ZERO,sheared);serverBe.setLevel(level);
     serverBe.bubbleCount=5;serverBe.fullBubbleTicks=37;
     serverBe.tick(level,BlockPos.ZERO,sheared);
     if(serverBe.bubbleCount!=5||serverBe.fullBubbleTicks!=38)throw new AssertionError("Server tick skipped");
     serverBe.fullBubbleTicks=7200;serverBe.tick(level,BlockPos.ZERO,sheared);
     if(serverBe.bubbleCount!=0||serverBe.fullBubbleTicks!=0)throw new AssertionError("Server reset changed");
     System.out.println("SALTEMONE_SERVER_PASS cap counter/reset; sheared gate");
    }catch(Throwable t){t.printStackTrace();System.out.println("SALTEMONE_PROBE_FAIL server "+t);}
   });
   System.out.println("SALTEMONE_PROBE_PASS client early-return: 3602 calls; counters unchanged");
  }catch(Throwable t){t.printStackTrace();System.out.println("SALTEMONE_PROBE_FAIL "+t);}
 }
}
