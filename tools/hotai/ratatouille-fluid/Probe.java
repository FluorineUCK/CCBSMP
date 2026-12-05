package probe;
import java.util.*;
import com.google.common.collect.HashBiMap;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.server.ServerStartedEvent;
import net.neoforged.neoforge.fluids.FluidStack;
import net.neoforged.neoforge.fluids.capability.IFluidHandler.FluidAction;
import net.minecraft.world.level.material.*;
import org.forsteri.ratatouille.content.compost_tower.CompostFluidTank;

@Mod("compost_fluid_probe")
public class Probe {
 public Probe(){NeoForge.EVENT_BUS.addListener(this::test);}
 static void check(boolean b,String message){if(!b)throw new AssertionError(message);}
 void test(ServerStartedEvent e){
  try{
   // Exact aliasing pattern used by CompostTowerFluidHandler: shared maps, copied index.
   var ids=HashBiMap.<Fluid,Integer>create();var amounts=new HashMap<Fluid,Integer>();
   var owner=new CompostFluidTank(ids,amounts,a->{},0,4000);
   var side=new CompostFluidTank(ids,amounts,a->{},0,4000);
   check(owner.fill(new FluidStack(Fluids.WATER,1000),FluidAction.EXECUTE)==1000,"water fill");
   check(side.fill(new FluidStack(Fluids.LAVA,500),FluidAction.EXECUTE)==500,"second interface fill");
   check(ids.size()==2&&amounts.get(Fluids.WATER)==1000&&amounts.get(Fluids.LAVA)==500,"existing fluids retained");
   check(owner.getTanks()==3&&side.getTanks()==3,"all aliases report the shared tank count");
   var provider=e.getServer().registryAccess();
   var saved=owner.serializeNBT(provider);
   check(saved.getInt("Index")==2,"owner serializes shared next index");
   var restored=new CompostFluidTank(4000,a->{});restored.deserializeNBT(provider,saved);
   check(restored.getFilledAmount()==1500&&restored.getTanks()==3,"NBT roundtrip preserves fluids and indices");
   int[] callbacks={0};var callbackOwner=new CompostFluidTank[1];
   callbackOwner[0]=new CompostFluidTank(2000,a->{callbackOwner[0].serializeNBT(provider);callbacks[0]++;});
   // Use the real capability wrapper constructor, not just an equivalent base-class alias.
   var wrapperClass=Class.forName("org.forsteri.ratatouille.content.compost_tower.CompostTowerBlockEntity$CompostTowerFluidHandler");
   var outerClass=Class.forName("org.forsteri.ratatouille.content.compost_tower.CompostTowerBlockEntity");
   var constructor=wrapperClass.getConstructor(outerClass,CompostFluidTank.class);
   var first=(CompostFluidTank)constructor.newInstance(null,callbackOwner[0]);
   var second=(CompostFluidTank)constructor.newInstance(null,callbackOwner[0]);
   check(first.fill(new FluidStack(Fluids.WATER,1000),FluidAction.EXECUTE)==1000,"real wrapper first fill");
   check(second.fill(new FluidStack(Fluids.LAVA,500),FluidAction.EXECUTE)==500,"real wrapper second fill");
   check(callbacks[0]==2,"save callbacks see complete state");
   var before=callbackOwner[0].serializeNBT(provider);
   check(first.fill(new FluidStack(Fluids.WATER,900),FluidAction.SIMULATE)==500,"simulate acceptance");
   check(before.equals(callbackOwner[0].serializeNBT(provider))&&callbacks[0]==2,"simulate is read-only");
   check(first.fill(new FluidStack(Fluids.WATER,900),FluidAction.EXECUTE)==500,"capacity limit");
   before=callbackOwner[0].serializeNBT(provider);
   check(second.fill(new FluidStack(Fluids.LAVA,100),FluidAction.EXECUTE)==0,"full tank rejects");
   check(before.equals(callbackOwner[0].serializeNBT(provider))&&callbacks[0]==3,"zero fill is read-only");
   check(callbackOwner[0].drain(new FluidStack(Fluids.LAVA,500),FluidAction.EXECUTE).getAmount()==500,"drain unchanged");
   check(second.fill(new FluidStack(Fluids.LAVA,500),FluidAction.EXECUTE)==500,"refill after drain");
   // A stale historical Index and sparse ids must not overwrite existing mappings.
   saved.putInt("Index",0);saved.getList("Tanks",10).getCompound(0).putInt("Id",8);
   var sparse=new CompostFluidTank(4000,a->{});sparse.deserializeNBT(provider,saved);
   check(sparse.getTanks()==10&&sparse.serializeNBT(provider).getInt("Index")==9,"sparse/stale NBT index");
   var liquid=net.minecraft.core.registries.BuiltInRegistries.FLUID.get(net.minecraft.resources.ResourceLocation.parse("ratatouille:compost_fluid"));
   check(liquid!=Fluids.EMPTY,"third registered fluid fixture");
   check(sparse.fill(new FluidStack(liquid,250),FluidAction.EXECUTE)==250,"new fluid after stale NBT");
   check(sparse.getFilledAmount()==1750&&sparse.getTanks()==11,"no stored fluid erased");
   var reduced=new CompostFluidTank(1000,a->{});reduced.fill(new FluidStack(Fluids.WATER,900),FluidAction.EXECUTE);reduced.setCapacity(100);
   check(reduced.fill(new FluidStack(Fluids.LAVA,100),FluidAction.EXECUTE)==0&&reduced.getFilledAmount()==900,"over-capacity cannot produce negative fill");
   System.out.println("COMPOST_PROBE_PASS shared interfaces insert distinct fluids");
   System.out.println("COMPOST_PROBE_PASS native wrappers, callback serialization, NBT, simulation, capacity, drain/refill, stale/sparse index");
  }catch(Throwable t){t.printStackTrace();System.out.println("COMPOST_PROBE_FAIL "+t);}
 }
}
