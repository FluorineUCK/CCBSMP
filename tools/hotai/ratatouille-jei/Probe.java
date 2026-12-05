package probe;
import net.neoforged.fml.common.Mod;
import mezz.jei.api.*;
import mezz.jei.api.runtime.IJeiRuntime;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.crafting.RecipeHolder;
@Mod("ratatouille_probe")
@JeiPlugin
public class Probe implements IModPlugin {
 public ResourceLocation getPluginUid(){return ResourceLocation.fromNamespaceAndPath("ratatouille_probe","test");}
 @SuppressWarnings({"rawtypes","unchecked"})
 public void onRuntimeAvailable(IJeiRuntime runtime){ net.minecraft.client.Minecraft.getInstance().tell(() -> verify(runtime)); }
 private static void verify(IJeiRuntime runtime){
  var manager=runtime.getRecipeManager();int seen=0;
  for(var category:manager.createRecipeCategoryLookup().includeHidden().get().toList()){
   var type=category.getRecipeType();if(!type.getUid().getNamespace().equals("ratatouille"))continue;
   var recipes=manager.createRecipeLookup(type).includeHidden().get().toList();
   System.out.println("RATATOUILLE_PROBE "+type.getUid()+" class="+type.getRecipeClass().getName()+" count="+recipes.size());
   if(type.getRecipeClass()!=RecipeHolder.class)throw new AssertionError("Invalid/empty category: "+type);
   for(Object recipe:recipes){
    if(!(recipe instanceof RecipeHolder))throw new AssertionError("Not holder");
    if(manager.createRecipeLayoutDrawable((mezz.jei.api.recipe.category.IRecipeCategory)category,recipe,runtime.getJeiHelpers().getFocusFactory().getEmptyFocusGroup()).isEmpty())throw new AssertionError("Layout failed");
   }
   if(type.getUid().getPath().equals("composting") && recipes.size()!=5)throw new AssertionError("Expected 5 compost recipes");
   seen++;
  }
  if(seen!=7)throw new AssertionError("Expected 7 categories, got "+seen);
  System.out.println("RATATOUILLE_PROBE_PASS seven categories, all recipe layouts constructed");
 }
}
