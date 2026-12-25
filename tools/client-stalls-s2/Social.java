import com.mojang.authlib.minecraft.UserApiService;
import com.mojang.authlib.yggdrasil.YggdrasilUserApiService;
import java.lang.reflect.Field;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.*;
import net.minecraft.Util;

class Social {
    private UserApiService service;
    private boolean onlineMode;
    private CompletableFuture<?> pendingBlockListRefresh;
    private native void stall$originalStart();
    private native boolean stall$originalBlocked(UUID id);
    private Field stall$list;
    private volatile Set<UUID> stall$snapshot;
    private long stall$next;
    private volatile boolean stall$retry;

    public void startOnlineMode(){
        // Authlib 6.0.54 has no cache-only getter. Read only its blockList; never
        // call isBlockedPlayer on this path, since it can initiate synchronous I/O.
        if(service instanceof YggdrasilUserApiService && stall$list==null){
            try {
                Field f=YggdrasilUserApiService.class.getDeclaredField("blockList");
                if(f.getType()==Set.class && f.trySetAccessible()) stall$list=f;
            } catch(ReflectiveOperationException | RuntimeException ignored){}
            if(stall$list==null)
                System.getLogger("S2-Chat").log(System.Logger.Level.WARNING,"Unsupported block list; retaining vanilla checks");
        }
        if(stall$list==null){stall$originalStart();return;}
        onlineMode=true;
        stall$schedule();
    }
    private void stall$schedule(){
        long now=System.nanoTime();
        if(!pendingBlockListRefresh.isDone() || (stall$next!=0 && now-stall$next<0))return;
        stall$next=now+TimeUnit.SECONDS.toNanos(120);
        pendingBlockListRefresh=CompletableFuture.runAsync(this::stall$refresh,Util.ioPool());
    }
    @SuppressWarnings("unchecked")
    private void stall$refresh(){
        stall$retry=true;
        try {
            var previous=(Set<UUID>)stall$list.get(service);
            if(previous!=null) stall$snapshot=Set.copyOf(previous);
            service.refreshBlockList();
            var current=(Set<UUID>)stall$list.get(service);
            // A failed request sets Authlib's own field to null. Never lose
            // a known block on failure; an actual empty list *does* replace it.
            if(current!=null){
                stall$snapshot=Set.copyOf(current);
                stall$retry=false;
            }
        } catch(IllegalAccessException | RuntimeException e){
            System.getLogger("S2-Chat").log(System.Logger.Level.WARNING,"Block list refresh failed",e);
        }
    }
    public boolean stall$hold(){
        if(!onlineMode || stall$list==null)return false;
        if(stall$retry)stall$schedule();
        return !pendingBlockListRefresh.isDone() && stall$snapshot==null;
    }
    public boolean isBlocked(UUID id){
        if(!onlineMode || Util.NIL_UUID.equals(id))return false;
        if(stall$list==null)return stall$originalBlocked(id);
        if(stall$hold())return true;
        var list=stall$snapshot;
        return list!=null && list.contains(id);
    }
}
