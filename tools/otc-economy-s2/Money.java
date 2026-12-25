import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.*;
import net.minecraft.world.entity.player.*;
import cn.breezeth.ordertocook.config.ConfigManager;

// Grafted into CoinUtils. Native declarations only describe renamed original methods.
public final class Money {
    private static native int otcOriginalCount(Inventory inv);
    private static native boolean otcOriginalSpend(Player p, Inventory inv,int cost);
    private static native void otcOriginalGive(Player p,int amount);
    private static native boolean isSdmShopCurrencyConfigured();

    private static int[] otcValues(){return new int[]{4096,512,64,16,8,1};}
    private static Item[] otcCurrency(){
        if(isSdmShopCurrencyConfigured() || !"numismatics:spur".equals(ConfigManager.get().customCurrencyItem))
            return null;
        String[] names={"sun","crown","cog","sprocket","bevel","spur"};
        Item[] coins=new Item[names.length];
        for(int i=0;i<names.length;i++){
            coins[i]=BuiltInRegistries.ITEM.get(ResourceLocation.fromNamespaceAndPath("numismatics",names[i]));
            if(coins[i]==null || coins[i]==Items.AIR) return null;
        }
        return coins;
    }
    public static int countCoins(Inventory inv){
        Item[] coins=otcCurrency();
        if(coins==null)return otcOriginalCount(inv);
        int[] values=otcValues();
        long sum=0;
        for(int i=0;i<inv.getContainerSize();i++){
            ItemStack s=inv.getItem(i);
            if(s.isEmpty())continue;
            for(int k=0;k<coins.length;k++)
                if(s.is(coins[k]))sum+=(long)s.getCount()*values[k];
        }
        return (int)Math.min(Integer.MAX_VALUE,sum);
    }
    public static void giveCoins(Player p,int amount){
        if(amount<=0)return;
        Item[] coins=otcCurrency();
        if(coins==null){otcOriginalGive(p,amount);return;}
        int[] values=otcValues();
        for(int k=0;k<coins.length && amount>0;k++){
            int n=amount/values[k];
            amount%=values[k];
            while(n>0){
                ItemStack payout=new ItemStack(coins[k]);
                int count=Math.min(n,payout.getMaxStackSize());
                payout.setCount(count);
                p.getInventory().placeItemBackInInventory(payout);
                n-=count;
            }
        }
    }
    private static boolean tryConsumeWithChangeInternal(Player p,Inventory inv,int cost){
        if(cost<=0)return true;
        Item[] coins=otcCurrency();
        if(coins==null)return otcOriginalSpend(p,inv,cost);
        int[] values=otcValues();
        // Plan on detached stacks. Never partially charge when change won't fit.
        ItemStack[] plan=new ItemStack[inv.getContainerSize()];
        for(int i=0;i<plan.length;i++)plan[i]=inv.getItem(i).copy();
        int remaining=cost;
        for(int k=0;k<coins.length && remaining>0;k++){
            for(ItemStack s:plan){
                if(s.isEmpty() || !s.is(coins[k]))continue;
                int use=Math.min(s.getCount(),remaining/values[k]);
                s.shrink(use);
                remaining-=use*values[k];
            }
        }
        if(remaining>0){
            outer:for(int k=coins.length-1;k>=0;k--){
                if(values[k]<=remaining)continue;
                for(ItemStack s:plan){
                    if(s.isEmpty() || !s.is(coins[k]))continue;
                    s.shrink(1);
                    remaining-=values[k];
                    break outer;
                }
            }
            if(remaining>0)return false;
        }
        int change=-remaining;
        for(int k=0;k<coins.length && change>0;k++){
            int n=change/values[k];
            change%=values[k];
            if(n==0)continue;
            var unit=new ItemStack(coins[k]);
            for(int pass=0;pass<2 && n>0;pass++){
                for(int i=0;i<inv.items.size() && n>0;i++){
                    ItemStack s=plan[i];
                    if(pass==0 ? !ItemStack.isSameItemSameComponents(s,unit) : !s.isEmpty())continue;
                    int add=Math.min(n,unit.getMaxStackSize()-s.getCount());
                    if(add<=0)continue;
                    plan[i]=unit.copyWithCount(s.getCount()+add);
                    n-=add;
                }
            }
            if(n>0)return false;
        }
        for(int i=0;i<plan.length;i++)
            if(!ItemStack.matches(plan[i],inv.getItem(i)))inv.setItem(i,plan[i].isEmpty()?ItemStack.EMPTY:plan[i]);
        inv.setChanged();
        return true;
    }
}
