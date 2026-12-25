package test.stalls;
import java.util.*;
import java.util.function.BooleanSupplier;
import java.util.concurrent.*;
import java.net.Proxy;
import java.lang.reflect.*;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.screens.TitleScreen;
import net.minecraft.client.gui.screens.social.PlayerSocialManager;
import net.minecraft.client.multiplayer.chat.ChatListener;
import net.minecraft.network.chat.MessageSignature;
import net.minecraft.resources.ResourceLocation;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import com.mojang.authlib.Environment;
import com.mojang.authlib.yggdrasil.YggdrasilUserApiService;
import com.yanny.ali.network.AbstractClient;
import com.yanny.ali.network.RequestLootDataMessage;
import mezz.jei.api.*;
import mezz.jei.api.runtime.IJeiRuntime;

@Mod("stall_probe")
public class ClientProbe {
    static final boolean extended=Boolean.getBoolean("probe.extended");
    static IJeiRuntime runtime;
    @JeiPlugin
    public static class Viewer implements IModPlugin {
        public ResourceLocation getPluginUid(){return ResourceLocation.fromNamespaceAndPath("stall_probe","test");}
        public void onRuntimeAvailable(IJeiRuntime r){runtime=r;}
        public void onRuntimeUnavailable(){runtime=null;}
    }
    static long count(){
        var rm=runtime.getRecipeManager();
        return rm.createRecipeCategoryLookup().includeHidden().get()
            .filter(c->c.getClass().getName().startsWith("com.yanny.ali."))
            .mapToLong(c->rm.createRecipeLookup(c.getRecipeType()).includeHidden().get().count()).sum();
    }
    static final UUID blocked=UUID.randomUUID(),allowed=UUID.randomUUID();
    static class Fake extends YggdrasilUserApiService {
        volatile int runs;
        volatile Throwable failure;
        Fake(){super("fixture",Proxy.NO_PROXY,new Environment("http://127.0.0.1","http://127.0.0.1","fixture"));}
        public boolean isBlockedPlayer(UUID id){throw new AssertionError("online lookup");}
        public void refreshBlockList(){
            try{
                if(Minecraft.getInstance().isSameThread())throw new AssertionError("render network");
                runs++;
                Thread.sleep(1100);
                var field=YggdrasilUserApiService.class.getDeclaredField("blockList");
                field.setAccessible(true);
                field.set(this,(extended?runs==2:runs==1)?Set.of(blocked):null);
            }catch(Throwable t){failure=t;}
        }
    }
    static class Delay extends AbstractClient {
        final AbstractClient actual;
        RequestLootDataMessage request;
        long requestedAt;
        int calls;
        Delay(AbstractClient client){actual=client;}
        public boolean canRequestData(){return actual.canRequestData();}
        public void sendLootDataToPlayer(RequestLootDataMessage msg){
            calls++;
            requestedAt=System.nanoTime();
            request=msg;
            System.out.println("STALL_REQUEST held");
        }
    }
    Fake service;
    PlayerSocialManager social,old;
    ChatListener chat;
    Delay delay;
    int state,frames,shown,waited;
    public ClientProbe(){NeoForge.EVENT_BUS.addListener(this::tick);}
    static void check(boolean b,String msg){if(!b)throw new AssertionError(msg);}
    static Field field(Class<?> c,String name)throws Exception{var f=c.getDeclaredField(name);f.setAccessible(true);return f;}
    void tick(ClientTickEvent.Post event){
        Minecraft mc=Minecraft.getInstance();
        try{
            if(state==0){
                if(mc.getOverlay()!=null||mc.screen==null||(!(mc.screen instanceof TitleScreen)&&!mc.screen.getClass().getName().contains("VersionCheckWarning")))return;
                service=new Fake();social=new PlayerSocialManager(mc,service);
                old=mc.getPlayerSocialManager();
                field(Minecraft.class,"playerSocialManager").set(mc,social);
                social.startOnlineMode();
                chat=new ChatListener(mc);
                var handle=ChatListener.class.getDeclaredMethod("handleMessage",MessageSignature.class,BooleanSupplier.class);
                handle.setAccessible(true);
                for(UUID id:List.of(blocked,allowed)){
                    BooleanSupplier show=()->{if(social.isBlocked(id))return false;shown++;return true;};
                    handle.invoke(chat,null,show);
                }
                check(chat.queueSize()==2 && shown==0,"chat not queued");
                state=1;return;
            }
            if(state==1){
                frames++;
                chat.tick();
                if(chat.queueSize()!=0)return;
                if(extended && service.runs==1){
                    check(shown==2 && frames>2 && !social.isBlocked(allowed) && !social.isBlocked(blocked),"cold failure");
                    for(int i=0;i<100;i++)check(!social.isBlocked(allowed),"cold retry before cooldown");
                    check(service.runs==1,"cooldown");
                    System.out.println("STALL_COLD_FAIL_PASS shown="+shown+" ticks="+frames);
                    field(PlayerSocialManager.class,"stall$next").setLong(social,0);
                    var handle=ChatListener.class.getDeclaredMethod("handleMessage",MessageSignature.class,BooleanSupplier.class);
                    handle.setAccessible(true);
                    shown=0;
                    for(UUID id:List.of(blocked,allowed)){
                        BooleanSupplier show=()->{if(social.isBlocked(id))return false;shown++;return true;};
                        handle.invoke(chat,null,show);
                    }
                    check(chat.queueSize()==2 && shown==0,"retry not deferred");
                    return;
                }
                check(service.failure==null&&frames>2&&shown==1&&service.runs==(extended?2:1)&&social.isBlocked(blocked)&&!social.isBlocked(allowed),"chat filter "+service.failure);
                social.hidePlayer(allowed);
                check(social.shouldHideMessageFrom(allowed),"hidden");
                social.showPlayer(allowed);
                field(PlayerSocialManager.class,"stall$next").setLong(social,0);
                social.startOnlineMode();social.startOnlineMode();
                state=2;return;
            }
            if(state==2){
                check(social.isBlocked(blocked)&&!social.isBlocked(allowed),"lost cached block");
                if(!((CompletableFuture<?>)field(PlayerSocialManager.class,"pendingBlockListRefresh").get(social)).isDone())return;
                check(service.runs==(extended?3:2) && service.failure==null,"retry");
                for(int i=0;i<200;i++)check(social.isBlocked(blocked)&&!social.isBlocked(allowed),"cooldown");
                check(service.runs==(extended?3:2),"request flood");
                social.stopOnlineMode();check(!social.isBlocked(blocked),"offline");
                field(Minecraft.class,"playerSocialManager").set(mc,old);
                System.out.println("STALL_CHAT_PASS delayed ticks="+frames+" shown="+shown+" refreshes="+service.runs);
                delay=new Delay(AbstractClient.INSTANCE);
                mc.createWorldOpenFlows().openWorld("fixture",()->System.out.println("STALL_CANCEL"));
                state=3;return;
            }
            if(mc.level==null||mc.player==null||state>4)return;
            if(++waited>(extended?3200:430))throw new AssertionError("no data, runtime="+runtime+" requests="+delay.calls);
            if(state==3){
                if(runtime==null||delay.request==null||waited<80)return;
                long ms=(System.nanoTime()-delay.requestedAt)/1000000;
                if(extended && ms<95000){
                    if(waited%400==0)System.out.println("STALL_ALIVE ticks="+waited+" elapsedMs="+ms);
                    return;
                }
                check(count()==0 && delay.calls==1,"unexpected early registration");
                System.out.println("STALL_RELEASE after client ticks="+waited+" runtime ready elapsedMs="+ms);
                delay.actual.sendLootDataToPlayer(delay.request);
                state=4;return;
            }
            if(count()==0)return;
            check(delay.calls==1,"duplicate");
            System.out.println("STALL_ALI_PASS recipes="+count()+" ticks="+waited);
        }catch(Throwable t){System.out.println("STALL_FAIL "+t);t.printStackTrace();}
        state=5;
        if(mc.level!=null){mc.level.disconnect();mc.disconnect();}
        mc.stop();
    }
}
