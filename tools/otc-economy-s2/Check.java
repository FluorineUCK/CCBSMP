package review.otc;

import cn.breezeth.ordertocook.core.OrderGenerator;
import cn.breezeth.ordertocook.config.ConfigManager;
import cn.breezeth.ordertocook.util.*;
import net.minecraft.world.item.*;
import net.minecraft.world.entity.player.*;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.common.util.FakePlayerFactory;
import net.neoforged.neoforge.event.tick.ServerTickEvent;
import java.util.*;

@Mod("otc_review")
public class Check {
    boolean done;
    static String[] names={"spur","bevel","sprocket","cog","crown","sun"};
    static int[] values={1,8,16,64,512,4096};
    static Item coin(int k){return BuiltInRegistries.ITEM.get(ResourceLocation.fromNamespaceAndPath("numismatics",names[k]));}
    static void require(boolean b,String msg){if(!b)throw new AssertionError(msg);}
    static int value(Inventory inv){
        int n=0;
        for(int i=0;i<inv.getContainerSize();i++){
            var s=inv.getItem(i);
            require(s.getCount()<=s.getMaxStackSize(),"overflow");
            for(int k=0;k<6;k++)if(s.is(coin(k)))n+=values[k]*s.getCount();
        }
        return n;
    }
    void cash(ServerLevel level){
        var p=FakePlayerFactory.getMinecraft(level);
        var inv=p.getInventory();
        for(int k=0;k<6;k++)require(coin(k)!=Items.AIR,names[k]);
        Random rng=new Random(8903);
        for(int t=0;t<1200;t++){
            inv.clearContent();
            int amount=t==0?2000:rng.nextInt(16000);
            CoinUtils.giveCoins(p,amount);
            require(value(inv)==amount && CoinUtils.countCoins(p)==amount,"payout "+amount);
            if(t==0)System.out.println("OTCTEST_PAYOUT "+inv.items.stream().filter(s->!s.isEmpty()).toList());
            int cost=rng.nextInt(18000);
            boolean ok=CoinUtils.tryConsumeWithChange(p,cost);
            require(ok==(amount>=cost) && value(inv)==(ok?amount-cost:amount),"charge "+amount+" / "+cost);
        }
        inv.clearContent();
        inv.setItem(0,new ItemStack(coin(3)));
        require(CoinUtils.tryConsume(inv,20)&&value(inv)==44,"64-20");
        inv.clearContent();
        inv.setItem(0,new ItemStack(coin(5),2));
        for(int i=1;i<36;i++)inv.setItem(i,new ItemStack(Items.STONE,64));
        require(!CoinUtils.tryConsumeWithChange(p,2)&&value(inv)==8192,"no change space");
        require(CoinUtils.tryConsumeWithChange(p,4096)&&value(inv)==4096,"full exact");
        inv.clearContent();
        ConfigManager.get().customCurrencyItem="minecraft:emerald";
        CoinUtils.giveCoins(p,23);
        require(inv.countItem(Items.EMERALD)==23 && CoinUtils.tryConsumeWithChange(p,3) && CoinUtils.countCoins(p)==20,"fallback");
        ConfigManager.get().customCurrencyItem="numismatics:spur";
        inv.clearContent();
        System.out.println("OTCTEST_CASH_OK 1200 payments, change, insufficient, full, fallback");
    }
    void rewards(ServerLevel level){
        var cfg=ConfigManager.get();
        require(cfg.customCurrencyItem.equals("numismatics:spur") && cfg.orderMachineRefreshSeconds==600,"config");
        var foodList=new CompoundTag();
        var nbt=new CompoundTag();
        nbt.put("FoodList",foodList);
        int[] prices={4,8,16,32,64};
        double[] rate={0,.4,.6,.8,1,1.2,1.6,2,3};
        double[] d={1,1,1,1,1,1.3,1.4,1.5,2};
        int num=0;
        for(int l=0;l<=8;l++)for(int type=0;type<5;type++)for(int mode=0;mode<3;mode++)for(int urgent=0;urgent<2;urgent++)for(int q=1;q<=36;q++){
            nbt.putInt("Type",type);
            nbt.putBoolean("Delivery",mode!=0);
            nbt.putBoolean("IsLongDistance",mode==2);
            nbt.putBoolean("Urgent",urgent!=0);
            foodList.putInt("minecraft:cooked_beef",q);
            int expect=(int)Math.ceil((prices[type]+urgent*12)*(mode==0?1:(mode==1?2.5:5)*d[l]))+(int)Math.ceil(q*8*rate[l]);
            int actual=OrderGenerator.recalcPrestigeFromNbt(nbt,l);
            require(actual==expect,"calc L"+l+" type="+type+" qty="+q+" got="+actual+" expected="+expect);
            num++;
        }
        System.out.println("OTCTEST_CALC_OK "+num);
        var menu=List.of(Items.COOKED_BEEF,Items.COOKED_PORKCHOP,Items.BREAD,Items.APPLE,Items.CARROT,Items.COOKED_CHICKEN);
        for(int i=0;i<90;i++){
            int lv=i%9;
            var a=DataCompat.copy(OrderGenerator.generateRandomOrder(level,level.getSharedSpawnPos(),lv,menu));
            var b=DataCompat.copy(OrderGenerator.generateWalkInOrder(level,level.getSharedSpawnPos(),lv,level.getGameTime(),"Fixture",menu));
            for(var tag:List.of(a,b))require(tag.getInt("Prestige")==OrderGenerator.recalcPrestigeFromNbt(tag,lv),"generation");
        }
        System.out.println("OTCTEST_ORDERS_OK 90 machine + 90 walk-in");
    }
    public Check(){NeoForge.EVENT_BUS.addListener(this::tick);}
    void tick(ServerTickEvent.Post ev){
        if(done)return;
        done=true;
        var level=ev.getServer().overworld();
        try{cash(level);rewards(level);System.out.println("OTCTEST_DONE");}
        catch(Throwable t){t.printStackTrace();System.out.println("OTCTEST_FAIL "+t);}
    }
}
