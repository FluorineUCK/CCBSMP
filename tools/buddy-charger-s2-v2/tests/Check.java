package review.charger;

import com.wildcard.buddycards.block.entity.BuddysteelChargerBlockEntity;
import com.wildcard.buddycards.item.BuddysteelScannerItem;
import com.wildcard.buddycards.core.*;
import com.wildcard.buddycards.recipe.BuddysteelChargingRecipe;
import net.minecraft.core.*;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.item.ItemStack;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.capabilities.Capabilities;
import net.neoforged.neoforge.items.*;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.tick.ServerTickEvent;
import java.util.*;

@Mod("charger_review")
public class Check {
    static final String[] metal={"buddysteel_ingot","charged_buddysteel_ingot","perfect_buddysteel_ingot","true_perfect_buddysteel_ingot"};
    static final boolean base=Boolean.getBoolean("review.base");
    ServerLevel level;
    int ticks;
    boolean done;
    ItemStack full,partial,oneSet;
    BuddysteelChargerBlockEntity[] be=new BuddysteelChargerBlockEntity[16];
    public Check(){NeoForge.EVENT_BUS.addListener(this::tick);}
    static void require(boolean ok,String reason){if(!ok)throw new AssertionError(reason);}
    static ResourceLocation id(String name){return ResourceLocation.fromNamespaceAndPath("buddycards",name);}
    static ItemStack item(String name,int n){
        var s=new ItemStack(BuiltInRegistries.ITEM.get(id(name)),n);
        require(!s.isEmpty(),name);return s;
    }
    static ItemStack scanner(List<CardInfo> list){
        ItemStack s=item("buddysteel_scanner",1);
        ((BuddysteelScannerItem)s.getItem()).addCardInfo(s,list.stream());
        return s;
    }
    float percent(ItemStack s,int t){
        var recipe=(BuddysteelChargingRecipe)level.getRecipeManager().byKey(id(metal[t+1])).orElseThrow().value();
        return ((BuddysteelScannerItem)s.getItem()).getCompletionPercentageForSet(s,recipe.getTier(),recipe.getSet());
    }
    IItemHandler side(int x,Direction dir){
        return level.getCapability(Capabilities.ItemHandler.BLOCK,be[x].getBlockPos(),dir);
    }
    void put(int x,Direction d,String name,int count,boolean single){
        var h=side(x,d);
        for(int i=0;i<(single?count:1);i++)
            require(ItemHandlerHelper.insertItemStacked(h,item(name,single?1:count),false).isEmpty(),"reject "+x+" "+name);
    }
    void load(int x,int tier,int n,ItemStack scan,boolean direct){
        be[x].setItem(5,scan.copy());
        String a=tier==0?"luminis":"crimson_luminis",b=tier==0?"zylex":"void_zylex";
        if(direct){
            be[x].setItem(0,item(metal[tier],n));
            for(int i=1;i<5;i++)be[x].setItem(i,item((i%2==1)?a:b,n));
        }else{
            put(x,Direction.NORTH,a,2*n,true);
            put(x,Direction.SOUTH,b,2*n,true);
            put(x,Direction.UP,metal[tier],n,false);
        }
    }
    String state(int x){
        var parts=new ArrayList<String>();
        for(int i=0;i<7;i++)parts.add(""+be[x].getItem(i).getCount());
        return parts.toString();
    }
    int count(int x){return be[x].getItem(6).getCount();}
    void result(int x,int t,int n){
        require(count(x)==n && be[x].getItem(6).is(item(metal[t+1],1).getItem()),"bad output "+x+" "+state(x));
        for(int i=0;i<5;i++)require(be[x].getItem(i).isEmpty(),"residue "+x);
        require(ItemStack.isSameItemSameComponents(be[x].getItem(5),full),"scan changed "+x);
    }
    void edges(){
        int x=14;
        var m=be[x];
        var up=side(x,Direction.UP);
        int n=0;
        for(int a:new int[]{0,1,2,15,32,61,62,63,64})
        for(int b:new int[]{0,1,2,15,32,61,62,63,64})
        for(int offered:new int[]{1,2,3,5,16,32,63,64}){
            m.setItem(1,a==0?ItemStack.EMPTY:item("luminis",a));
            m.setItem(3,b==0?ItemStack.EMPTY:item("luminis",b));
            var input=item("luminis",offered);
            int rem=Math.max(a+b+offered-128,0);
            String before=state(x);
            require(ItemHandlerHelper.insertItemStacked(up,input,true).getCount()==rem && state(x).equals(before),"simulation "+before+" +"+offered);
            require(ItemHandlerHelper.insertItemStacked(side(x,Direction.SOUTH),input,false).getCount()==rem,"remainder");
            int u=m.getItem(1).getCount(),v=m.getItem(3).getCount();
            require(input.getCount()==offered && u+v==a+b+offered-rem && Math.abs(u-v)<=1 && Math.max(u,v)<=64,"balance "+state(x));
            n++;
        }
        System.out.println("REVIEW_EDGES combinations="+n+" capacity, simulation, conservation PASS");
        m.clearContent();
        m.setItem(1,item("luminis",6));m.setItem(2,item("zylex",6));
        put(x,Direction.WEST,metal[0],3,false);
        require(state(x).equals("[3, 3, 3, 3, 3, 0, 0]"),"upgrade");
        m.clearContent();
        var named=item("luminis",7);
        named.set(net.minecraft.core.component.DataComponents.CUSTOM_NAME,net.minecraft.network.chat.Component.literal("A"));
        require(ItemHandlerHelper.insertItem(up,named,false).isEmpty(),"named");
        require(ItemHandlerHelper.insertItem(up,item("luminis",3),false).getCount()==3,"merge");
        require(ItemStack.isSameItemSameComponents(named,m.getItem(1)) && ItemStack.isSameItemSameComponents(named,m.getItem(3)),"metadata");
        m.setItem(3,ItemStack.EMPTY);
        put(x,Direction.NORTH,"luminis",3,false);
        put(x,Direction.NORTH,metal[0],1,false);
        require(m.getItem(1).getCount()==4 && ItemStack.isSameItemSameComponents(named,m.getItem(1)) && m.getItem(3).getCount()==3 && ItemStack.isSameItemSameComponents(item("luminis",1),m.getItem(3)),"distinct");
        require(up.getStackInSlot(5).isEmpty() && up.getStackInSlot(6).isEmpty() && !up.insertItem(5,item("buddysteel_scanner",1),false).isEmpty(),"scanner");
        System.out.println("REVIEW_COMPONENTS v1 split on next delivery, distinct names preserved PASS");
        m.clearContent();
        for(int t=0;t<3;t++){
            put(x,Direction.WEST,t==0?"zylex":"void_zylex",63,false);
            put(x,Direction.UP,t==0?"luminis":"crimson_luminis",64,false);
            put(x,Direction.EAST,metal[t],32,false);
            put(x,Direction.NORTH,t==0?"zylex":"void_zylex",1,false);
            require(state(x).equals("[32, 32, 32, 32, 32, 0, 0]"),"tier "+t+" "+state(x));
            m.clearContent();
        }
        System.out.println("REVIEW_TIERS 63+1,64,reverse order, three stages PASS");
    }
    void gui(){
        int x=14;
        var m=be[x];
        var p=net.neoforged.neoforge.common.util.FakePlayerFactory.getMinecraft(level);
        p.setPos(14.5,174,7.5);
        var inv=p.getInventory();
        inv.clearContent();
        var menu=m.createMenu(17,inv,p);
        inv.setItem(9,item("buddysteel_scanner",1));
        menu.clicked(7,0,net.minecraft.world.inventory.ClickType.QUICK_MOVE,p);
        System.out.println("REVIEW_SHIFT empty machine shift scanner -> "+state(x));
        require(inv.getItem(9).isEmpty() && m.getItem(0).is(item("buddysteel_scanner",1).getItem()),"shift scanner changed");
        inv.clearContent();m.clearContent();
        inv.setItem(9,item("luminis",6));
        menu.clicked(7,0,net.minecraft.world.inventory.ClickType.QUICK_MOVE,p);
        System.out.println("REVIEW_SHIFT empty machine shift luminis -> "+state(x));
        require(inv.getItem(9).isEmpty() && m.getItem(0).getCount()==6,"shift luminis changed");
        inv.clearContent();m.clearContent();
        if(base)return;
        var click=net.minecraft.world.inventory.ClickType.PICKUP;
        menu.setCarried(item("buddysteel_scanner",1));menu.clicked(5,0,click,p);
        require(menu.getCarried().isEmpty() && !m.getItem(5).isEmpty(),"manual install");
        menu.setCarried(item("luminis",6));menu.clicked(1,0,click,p);
        require(menu.getCarried().isEmpty() && m.getItem(1).getCount()==6 && m.getItem(3).isEmpty(),"manual");
        put(x,Direction.SOUTH,"zylex",6,false);
        require(m.getItem(1).getCount()==3 && m.getItem(3).getCount()==3,"mixed feed");
        menu.clicked(1,1,click,p);
        require(menu.getCarried().getCount()==2 && m.getItem(1).getCount()==1,"split");
        put(x,Direction.NORTH,"luminis",3,false);
        require(m.getItem(1).getCount()+m.getItem(3).getCount()==7 && menu.getCarried().getCount()==2,"concurrent hand");
        menu.clicked(6,0,click,p);
        require(menu.getCarried().getCount()==2 && count(x)==0,"output insertion");
        menu.clicked(1,0,click,p);
        require(menu.getCarried().isEmpty(),"return");
        menu.quickMoveStack(p,5);
        require(m.getItem(5).isEmpty() && inv.countItem(item("buddysteel_scanner",1).getItem())==1,"take scanner");
        m.setItem(6,item(metal[1],8));
        for(int i=0;i<36;i++)inv.setItem(i,item("luminis",64));
        require(menu.quickMoveStack(p,6).isEmpty() && count(x)==8,"full inventory");
        inv.setItem(8,item(metal[1],61));
        menu.quickMoveStack(p,6);
        require(count(x)==5 && inv.getItem(8).getCount()==64,"partial take");
        require(side(x,Direction.DOWN).extractItem(0,64,false).getCount()==5 && count(x)==0,"remaining");
        inv.clearContent();m.clearContent();
        System.out.println("REVIEW_GUI manual install, split, simultaneous feed, forbidden output insert, shift extraction, full and partial inventory PASS");
        var q=new net.neoforged.neoforge.common.util.FakePlayer(level,new com.mojang.authlib.GameProfile(UUID.randomUUID(),"ReviewSecond"));
        q.setPos(14.5,174,7.5);
        var other=m.createMenu(18,q.getInventory(),q);
        m.setItem(6,item(metal[1],7));
        menu.clicked(6,1,click,p);
        var taken=side(x,Direction.DOWN).extractItem(0,2,false);
        other.clicked(6,0,click,q);
        require(count(x)==0 && taken.getCount()==2 && menu.getCarried().getCount()==4 && other.getCarried().getCount()==1,"two viewers");
        menu.setCarried(ItemStack.EMPTY);other.setCarried(ItemStack.EMPTY);
        m.setItem(0,item("blank_buddysteel_medal",1));
        require(ItemHandlerHelper.insertItemStacked(side(x,Direction.NORTH),item("luminis",4),false).getCount()==4,"manual inputs");
        require(state(x).equals("[1, 0, 0, 0, 0, 0, 0]"),"manual side effects");
        m.clearContent();
        System.out.println("REVIEW_VIEWERS two players + machine 4+1+2=7; manual medal input protected PASS");
    }
    void breaking(){
        var m=be[15];
        load(15,0,3,item("buddysteel_scanner",1),false);
        m.setItem(6,item(metal[1],4));
        var pos=m.getBlockPos();
        var tag=m.saveWithFullMetadata(level.registryAccess());
        var restored=(BuddysteelChargerBlockEntity)net.minecraft.world.level.block.entity.BlockEntity.loadStatic(pos,m.getBlockState(),tag,level.registryAccess());
        for(int i=0;i<7;i++)require(ItemStack.matches(restored.getItem(i),m.getItem(i)),"persist slot "+i);
        var old=side(15,Direction.UP);
        var bottom=side(15,Direction.DOWN);
        level.removeBlock(pos,false);
        var drops=level.getEntitiesOfClass(net.minecraft.world.entity.item.ItemEntity.class,new net.minecraft.world.phys.AABB(pos).inflate(0.5));
        String[] keys={metal[0],"luminis","zylex","buddysteel_scanner",metal[1]};
        int[] expected={3,6,6,1,4};
        for(int i=0;i<keys.length;i++){
            var type=item(keys[i],1).getItem();
            int total=drops.stream().map(e->e.getItem()).filter(s->s.is(type)).mapToInt(ItemStack::getCount).sum();
            require(total==expected[i],"drop "+keys[i]+":"+total);
        }
        require(!old.insertItem(0,item(metal[0],1),false).isEmpty() && bottom.extractItem(0,1,false).isEmpty(),"stale");
        System.out.println("REVIEW_BREAK NBT roundtrip + block removal 3/6/6/scanner/4, stale handler PASS");
    }

    void start(){
        level.setChunkForced(0,0,true);
        level.getChunk(0,0);
        for(int i=0;i<be.length;i++){
            var pos=new BlockPos(i,173,7);
            level.setBlockAndUpdate(pos,BuiltInRegistries.BLOCK.get(id("buddysteel_charger")).defaultBlockState());
            be[i]=(BuddysteelChargerBlockEntity)level.getBlockEntity(pos);
        }
        var cards=new ArrayList<CardInfo>();
        var sets=BuddycardsAPI.getAllSets().stream().filter(s->!s.isPromo()).toList();
        var largest=sets.stream().max(Comparator.comparingInt(s->s.getCards().size())).orElseThrow();
        for(var set:sets)for(var card:set.getCards())
            for(int foil=0;foil<4;foil++)for(int grade=0;grade<6;grade++)
                cards.add(new CardInfo(set.getName(),card.getCardNumber(),foil,grade));
        full=scanner(cards);
        partial=scanner(cards.subList(0,1));
        oneSet=scanner(cards.stream().filter(c->c.set().equals(largest.getName())).toList());
        var basic=scanner(cards.stream().filter(c->c.set().equals(largest.getName()) && c.foil()==0 && c.grade()==0).toList());
        System.out.println("REVIEW_BASIC single base variants only tier1="+percent(basic,0)+" tier2="+percent(basic,1)+" tier3="+percent(basic,2));
        System.out.println("REVIEW_SETS total="+sets.size()+" cardVariants="+cards.size()+" single="+largest.getName()+" cards="+largest.getCards().size());
        for(int i=0;i<3;i++){
            System.out.println("REVIEW_SCAN tier="+(i+1)+" complete="+percent(full,i)+" partial="+percent(partial,i)+" oneSet="+percent(oneSet,i));
            require(percent(full,i)==1f && percent(partial,i)<1f,"threshold");
            load(i,i,2,full,base);
        }
        load(3,0,2,partial,true);
        load(4,0,2,full,true);
        load(5,0,2,full,true);
        load(6,0,2,full,true);
        load(7,0,2,oneSet,true);
        var top=side(8,Direction.UP);
        System.out.println("REVIEW_CAP up="+(top==null?"none":top.getSlots())+" unsided="+side(8,null));
        if(base){gui();return;}
        for(Direction d:Direction.values()){
            var handler=side(0,d);
            require(handler!=null && handler.getSlots()==(d==Direction.DOWN?1:5),"slots "+d);
            for(int k=0;k<handler.getSlots();k++){
                require(handler.extractItem(k,1,true).isEmpty(),"input accessible "+d);
                require(!handler.insertItem(k,item("buddysteel_scanner",1),false).isEmpty(),"scanner "+d);
            }
        }
        System.out.println("REVIEW_SIDES six directions and scanner exclusion PASS");
        be[8].setItem(5,full.copy());
        put(8,Direction.WEST,metal[0],3,false);
        put(8,Direction.UP,"luminis",6,false);
        put(8,Direction.EAST,"zylex",6,false);
        System.out.println("REVIEW_BATCH 3+6+6 slots="+state(8));
        load(9,0,6,full,false);
        be[9].setItem(6,item(metal[1],63));
        load(10,0,2,full,false);
        be[10].setItem(6,item(metal[2],1));
        be[11].setItem(5,full.copy());
        put(11,Direction.UP,"luminis",2,true);
        put(11,Direction.EAST,"zylex",2,true);
        put(11,Direction.WEST,metal[0],1,false);
        be[12].setItem(5,full.copy());
        put(12,Direction.NORTH,"luminis",2,true);
        require(!ItemHandlerHelper.insertItemStacked(side(12,Direction.UP),item(metal[1],1),false).isEmpty(),"mixed tiers");
        System.out.println("REVIEW_PREFILL first-tier catalyst loaded on empty machine, second-tier ingot rejected");
        edges();gui();breaking();
        be[13].setItem(5,full.copy());
        put(13,Direction.EAST,metal[0],3,false);
        put(13,Direction.WEST,"zylex",6,true);
        var pos=be[13].getBlockPos();
        level.setBlockAndUpdate(pos.above(),BuiltInRegistries.BLOCK.get(ResourceLocation.parse("create:chute")).defaultBlockState());
        level.setBlockAndUpdate(pos.above(2),net.minecraft.world.level.block.Blocks.CHEST.defaultBlockState());
        ((net.minecraft.world.Container)level.getBlockEntity(pos.above(2))).setItem(0,item("luminis",6));
    }
    void tick(ServerTickEvent.Post ev){
        if(done)return;
        try {
            switch(++ticks){
            case 5:level=ev.getServer().overworld();start();break;
            case 31:
                be[4].setItem(5,item("buddysteel_scanner",1));
                be[5].setItem(5,ItemStack.EMPTY);
                be[6].setItem(3,ItemStack.EMPTY);
                break;
            case 99:
                System.out.println("REVIEW_IN_PROGRESS swappedToBlank="+count(4)+" scannerRemoved="+count(5)+" inputRemoved="+count(6)+" onlyOneSet="+count(7));
                require(count(3)==0 && count(5)==0 && count(6)==0,"unexpected production");
                be[5].setItem(5,full.copy());be[6].setItem(3,item("luminis",2));
                if(!base){
                    result(11,0,1);
                    require(count(9)==64 && be[9].getItem(0).getCount()==5,"capacity");
                    require(count(10)==1&&be[10].getItem(0).getCount()==2,"different product");
                    require(side(10,Direction.DOWN).extractItem(0,64,false).getCount()==1,"clear");
                }
                break;
            case 180:
                for(int i=0;i<3;i++)result(i,i,2);
                System.out.println("REVIEW_REGULAR_SCANNER full tier1=2 tier2=2 tier3=2 partial="+count(3)+" swapped="+count(4)+" oneSet="+count(7));
                if(!base){
                    require(count(9)==64&&be[9].getItem(0).getCount()==5,"full loss");
                    require(side(9,Direction.DOWN).extractItem(0,6,false).getCount()==6,"capacity release");
                    System.out.println("REVIEW_BATCH after175="+state(8));
                }
                break;
            case 270:
                result(5,0,2);result(6,0,2);
                require(count(3)==0 && be[3].getItem(0).getCount()==2,"partial");
                System.out.println("REVIEW_RESUME missing scanner and interrupted feed: 2 each, partial blocked");
                if(!base)result(10,0,2);
                if(base){done=true;System.out.println("REVIEW_DONE");}
                break;
            case 570:
                result(8,0,3);result(13,0,3);result(9,0,63);
                System.out.println("REVIEW_FULL 63 initial + 6 crafts - 6 extracted = 63; blocked/resume PASS");
                System.out.println("REVIEW_BATCH after565="+state(8));
                System.out.println("REVIEW_CHUTE chest="+ ((net.minecraft.world.Container)level.getBlockEntity(be[13].getBlockPos().above(2))).getItem(0).getCount()+" slots="+state(13));
                done=true;System.out.println("REVIEW_DONE");
            }
        }catch(Throwable t){done=true;t.printStackTrace();System.out.println("REVIEW_FAIL "+t);}
    }
}

