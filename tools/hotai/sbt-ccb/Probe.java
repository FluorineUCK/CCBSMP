package probe;
import java.util.*;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.server.ServerStartedEvent;
import net.minecraft.core.*;
import dev.ryanhcode.sable.api.sublevel.*;
import dev.ryanhcode.sable.sublevel.*;
import dev.ryanhcode.sable.sublevel.storage.SubLevelRemovalReason;
import dev.ryanhcode.sable.companion.math.Pose3d;
import net.ty.createcraftedbeginning.content.opticalpower.loadingnetwork.LoadingNetworkSavedData;

@Mod("sbt_ccb_probe")
public class Probe {
 public Probe(){NeoForge.EVENT_BUS.addListener(this::test);}
 static void check(boolean b,String why){if(!b)throw new AssertionError(why);}
 void test(ServerStartedEvent e){
  try{
   var level=e.getServer().overworld();var c=SubLevelContainer.getContainer(level);var data=LoadingNetworkSavedData.get(level);
   var field=LoadingNetworkSavedData.class.getDeclaredField("physical");field.setAccessible(true);
   @SuppressWarnings("unchecked") var physical=(Map<UUID,LoadingNetworkSavedData.PhysicalNode>)field.get(data);
   int initial=c.getLoadedCount();
   for(boolean fail:new boolean[]{false,true}){
    var sub=c.allocateNewSubLevel(new Pose3d());UUID id=sub.getUniqueId(),key=UUID.randomUUID();
    var pos=GlobalPos.of(level.dimension(),BlockPos.ZERO);
    var node=new LoadingNetworkSavedData.Node(key,pos,UUID.randomUUID(),pos,UUID.randomUUID(),true,true,"fixture");
    physical.put(key,new LoadingNetworkSavedData.PhysicalNode(id,node));check(physical.containsKey(key),"fixture not installed");
    int[] count={0};c.addObserver(new SubLevelObserver(){public void onSubLevelRemoved(SubLevel s,SubLevelRemovalReason reason){
     if(s!=sub)return;count[0]++;if(fail){c.removeSubLevel(s,reason);throw new IllegalStateException("EXPECTED_PROBE_OBSERVER_FAILURE");}
    }});
    c.removeSubLevel(sub,SubLevelRemovalReason.REMOVED);
    check(count[0]==1,"observer invoked multiple times/reentrant deletion");
    check(c.getSubLevel(id)==null&&c.getLoadedCount()==initial,"registration not removed");
    check(!physical.containsKey(key),"CCB cleanup missing");
    System.out.println("SBT_CCB_CASE_PASS reentrantFailure="+fail);
   }
   System.out.println("SBT_CCB_PROBE_PASS real sublevel removal and CCB physical cleanup, including throwing/reentrant observer");
  }catch(Throwable t){t.printStackTrace();System.out.println("SBT_CCB_PROBE_FAIL "+t);}
 }
}
