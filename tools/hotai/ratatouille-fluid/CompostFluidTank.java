package org.forsteri.ratatouille.content.compost_tower;

import com.google.common.collect.BiMap;
import java.util.HashMap;
import net.minecraft.world.level.material.Fluid;
import net.neoforged.neoforge.fluids.FluidStack;
import net.neoforged.neoforge.fluids.capability.IFluidHandler.FluidAction;

/** Method donor only. PatchFluid copies named methods, never this incomplete class. */
public class CompostFluidTank {
 protected int index;
 protected BiMap<Fluid,Integer> fluidIds;
 protected HashMap<Fluid,Integer> tanks;
 public int getRemainingAmount(){throw new UnsupportedOperationException("donor stub");}
 public void onContentsChanged(){throw new UnsupportedOperationException("donor stub");}

 // Capability wrappers share the map, NOT the primitive index. The map is authoritative.
 private int ccbsmp$nextFluidId(){
  int next=0;
  for(int id:fluidIds.values())next=Math.max(next,id+1);
  return next;
 }
 public int getTanks(){return ccbsmp$nextFluidId()+1;}
 public int fill(FluidStack resource,FluidAction action){
  if(resource.isEmpty())return 0;
  int filled=Math.max(0,Math.min(getRemainingAmount(),resource.getAmount()));
  if(filled==0||!action.execute())return filled;
  Fluid fluid=resource.getFluid();
  if(!fluidIds.containsKey(fluid)){
   int id=ccbsmp$nextFluidId();
   fluidIds.put(fluid,id);
   index=id+1;
  }
  tanks.put(fluid,tanks.getOrDefault(fluid,0)+filled);
  // Publish only the complete state: callbacks can synchronously serialize the owner.
  onContentsChanged();
  return filled;
 }
}
