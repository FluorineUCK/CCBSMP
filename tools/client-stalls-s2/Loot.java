import java.lang.ref.WeakReference;
import java.util.List;
import java.util.concurrent.*;
import com.yanny.ali.manager.PluginManager;
import com.yanny.ali.network.*;
import mezz.jei.api.recipe.RecipeType;
import mezz.jei.api.registration.IRecipeRegistration;
import mezz.jei.api.runtime.IJeiRuntime;
import net.minecraft.client.Minecraft;
import org.slf4j.Logger;

class Loot {
    private static Logger LOGGER;
    private static native boolean isReiCompatibilityLayer(Object arg);
    private native void registerData(IJeiRuntime runtime, byte[] data);
    private WeakReference<CompletableFuture<byte[]>> stall$requested;
    private CompletableFuture<byte[]> stall$pending;
    private Object stall$connection;
    private Object stall$epoch;

    private void stall$reset(){
        stall$epoch=null;
        stall$pending=null;
        stall$connection=null;
    }
    public void registerRecipes(IRecipeRegistration registration){
        stall$reset();
        if(isReiCompatibilityLayer(registration)) return;
        Core core=(Core)(Object)PluginManager.getInstance().clientRegistry;
        var future=core.stall$promise();
        var connection=Minecraft.getInstance().getConnection();
        if(future==null || connection==null || !AbstractClient.INSTANCE.canRequestData()) return;
        if(!future.isDone() && (stall$requested==null || stall$requested.get()!=future)){
            AbstractClient.INSTANCE.sendLootDataToPlayer(new RequestLootDataMessage());
            stall$requested=new WeakReference<>(future);
        }
        stall$pending=future;
        stall$connection=connection;
        LOGGER.info("[S2-ALI] JEI registration deferred; no network wait");
    }
    public void onRuntimeAvailable(IJeiRuntime runtime){
        var mc=Minecraft.getInstance();
        var future=stall$pending;
        if(future==null || stall$epoch!=null) return;
        Object token=new Object();
        stall$epoch=token;
        future.whenCompleteAsync((data,error)->{
            if(stall$epoch!=token || stall$pending!=future) return;
            var connection=stall$connection;
            stall$reset();
            if(error!=null){
                if(!(error instanceof CancellationException)) LOGGER.warn("[S2-ALI] Data unavailable",error);
                return;
            }
            if(mc.getConnection()!=connection || mc.level==null || data==null || data.length==0) return;
            Core core=(Core)(Object)PluginManager.getInstance().clientRegistry;
            if(core.stall$promise()!=future) return;
            try {
                registerData(runtime,data);
                LOGGER.info("[S2-ALI] Finished adding JEI recipes on client thread");
            } catch(RuntimeException e){LOGGER.error("[S2-ALI] Could not add loot recipes",e);}
        },mc::tell);
    }
    // Keep ALI's own decoding, filtering, category mapping and RecipeHolder wrapping.
    private static <T> void stall$publish(IJeiRuntime runtime, RecipeType<T> type, List<T> recipes){
        runtime.getRecipeManager().addRecipes(type,recipes);
        LOGGER.info("[S2-ALI] Added {} recipes for {}",recipes.size(),type.getUid());
    }
}
