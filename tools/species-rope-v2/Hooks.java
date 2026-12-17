import com.ninni.species.server.entity.mob.update_3.Coil;
import com.ninni.species.registry.*;
import com.ninni.species.mixin_util.PlayerAccess;
import dev.ryanhcode.sable.Sable;
import dev.ryanhcode.sable.api.sublevel.SubLevelContainer;
import dev.ryanhcode.sable.sublevel.SubLevel;
import net.minecraft.core.*;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.syncher.*;
import net.minecraft.world.entity.*;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.entity.projectile.Projectile;
import net.minecraft.world.level.*;
import net.minecraft.world.level.block.*;
import net.minecraft.world.phys.*;
import net.minecraft.sounds.*;
import java.util.*;

// ASM moves rope$ fields/methods into Harpoon. Non-prefixed members are shadows.
abstract class Hooks extends Projectile {
    Hooks(EntityType<? extends Projectile> type,Level level){super(type,level);}
    private boolean isZiplining;
    private double targetLength,releaseFactor;
    private int lastPullSoundTick;
    public abstract boolean isAnchored();
    public abstract void setAnchored(boolean value);
    public abstract void setAnchorPos(BlockPos pos);
    private native void handleSwingMovement(Player p,boolean above);
    private native void handleRelease(Player p);
    private native void removeHook(Player p,int cooldown);
    private native Vec3 quadraticBezier(Vec3 a,Vec3 b,Vec3 c,double t);

    private static EntityDataAccessor<CompoundTag> rope$data;
    private Vec3 rope$point;
    private Vec3 rope$last;
    private static void rope$init(){
        rope$data=SynchedEntityData.defineId(Hooks.class,EntityDataSerializers.COMPOUND_TAG);
    }
    private void rope$define(SynchedEntityData.Builder b){b.define(rope$data,new CompoundTag());}
    private void rope$read(CompoundTag tag){
        if(tag.contains("CCBShipRope",10)) getEntityData().set(rope$data,tag.getCompound("CCBShipRope").copy());
    }
    private void rope$save(CompoundTag tag){
        var state=getEntityData().get(rope$data);
        if(!state.isEmpty())tag.put("CCBShipRope",state.copy());
    }
    private Vec3 rope$anchor(Vec3 fallback){return rope$point==null ? fallback : rope$point;}
    private void rope$owner(){
        if(level().isClientSide || getEntityData().get(rope$data).isEmpty())return;
        if(!(getOwner() instanceof Player p) || !p.isAlive() || p.level()!=level())discard();
    }

    // The default Species zipline code only knows world coordinates.
    private static List<Coil> rope$world(List<Coil> list){
        if(list.isEmpty())return list;
        var result=new ArrayList<Coil>();
        for(Coil c:list) {
            if(c.isBeingPlaced() || Sable.HELPER.getContaining(c.level(),c.position())!=null)continue;
            var end=c.getEndPoint();
            if(end!=null && Sable.HELPER.getContaining(end.level(),end.position())==null)result.add(c);
        }
        return result;
    }
    private boolean rope$knot(BlockPos pos){
        var s=level().getBlockState(pos);
        return s.getBlock() instanceof FenceBlock
            || s.getBlock() instanceof LightningRodBlock && s.getValue(LightningRodBlock.FACING).getAxis().isVertical()
            || s.getBlock() instanceof EndRodBlock && s.getValue(EndRodBlock.FACING).getAxis().isVertical()
            || s.getBlock() instanceof ChainBlock && s.getValue(ChainBlock.AXIS).isVertical();
    }
    private Coil rope$coil(SubLevel ship, BlockPos pos, UUID expected, UUID skip){
        if(Sable.HELPER.getContaining(level(),pos)!=ship || !level().hasChunkAt(pos) || !rope$knot(pos))return null;
        for(Coil c:level().getEntitiesOfClass(Coil.class,new AABB(pos).inflate(.25))){
            if(!c.isAlive() || !c.isStartPoint() || c.isBeingPlaced() || !c.isKnot()
                || !c.blockPosition().equals(pos) || c.getUUID().equals(skip)
                || (expected!=null && !expected.equals(c.getUUID())))continue;
            var end=c.getEndPoint();
            if(end!=null && Sable.HELPER.getContaining(level(),end.position())==ship)return c;
        }
        return null;
    }
    private boolean rope$valid(SubLevel ship,BlockPos pos){
        if(ship==null || ship.isRemoved() || Sable.HELPER.getContaining(level(),pos)!=ship
                || !level().hasChunkAt(pos))return false;
        return !level().getBlockState(pos).getCollisionShape(level(),pos).isEmpty();
    }
    // A projectile can contact the rim of a moving block while its centre ray misses.
    // Keep centre-line obstructions authoritative; never scan around a solid ceiling.
    private BlockHitResult rope$ray(Vec3 from, Vec3 span){
        return level().clip(new ClipContext(from,from.add(span),ClipContext.Block.COLLIDER,ClipContext.Fluid.NONE,this));
    }
    private BlockHitResult rope$sweep(Vec3 span){
        Vec3 base=position();
        var best=rope$ray(base,span);
        if(best.getType()==HitResult.Type.BLOCK)return best;
        double distance=Double.POSITIVE_INFINITY, r=getBbWidth()*.49;
        for(int i=0;i<8;i++){
            double x=i<4 ? (i%2==0 ? r:-r) : (i==4?r:i==5?-r:0);
            double z=i<4 ? (i<2 ? r:-r) : (i==6?r:i==7?-r:0);
            Vec3 from=base.add(x,0,z);
            var hit=rope$ray(from,span);
            if(hit.getType()!=HitResult.Type.BLOCK)continue;
            var ship=Sable.HELPER.getContaining(level(),hit.getBlockPos());
            Vec3 pt=ship==null ? hit.getLocation():ship.logicalPose().transformPosition(hit.getLocation());
            double d=from.distanceToSqr(pt);
            if(d<distance){distance=d;best=hit;}
        }
        return best;
    }
    private CompoundTag rope$hit(Player p){
        Vec3 motion=getDeltaMovement().add(0,-.05,0);
        if(verticalCollision && !onGround() && getDeltaMovement().y==0)motion=new Vec3(0,.05,0);
        if(motion.y<=0 || motion.lengthSqr()>16 || onGround())return null;
        var hit=rope$sweep(motion.add(0,getBbHeight()+.01,0));
        if(hit.getType()!=HitResult.Type.BLOCK)return null;
        var pos=hit.getBlockPos().immutable();
        var ship=Sable.HELPER.getContaining(level(),pos);
        if(ship==null)return null;
        // Do not let the client invent a different attachment/zipline.
        if(level().isClientSide)return new CompoundTag();
        if(!rope$valid(ship,pos))return null;
        var contact=hit.getLocation();
        var world=ship.logicalPose().transformPosition(contact);
        if(world.distanceToSqr(p.position())>225 || world.y<getY()-.01)return null;
        CompoundTag state=new CompoundTag();
        state.putUUID("Ship",ship.getUniqueId());
        state.putLong("Pos",pos.asLong());
        Vec3 offset=contact.subtract(Vec3.atCenterOf(pos));
        state.putDouble("X",offset.x);state.putDouble("Y",offset.y);state.putDouble("Z",offset.z);
        var start=world.distanceToSqr(p.position())<=144 ? rope$coil(ship,pos,null,null):null;
        if(start!=null){
            state.putUUID("Start",start.getUUID());
            releaseFactor=1;
            level().playSound(null,getX(),getY(),getZ(),SpeciesSoundEvents.HARPOON_START_ZIPLINING.get(),SoundSource.PLAYERS,2,1);
        }else{
            setAnchored(true);
            level().playSound(null,getX(),getY(),getZ(),SpeciesSoundEvents.HARPOON_ANCHOR.get(),SoundSource.PLAYERS,2,1);
            level().playSound(null,getX(),getY(),getZ(),level().getBlockState(pos).getSoundType().getBreakSound(),SoundSource.BLOCKS,2.25f,1);
        }
        setDeltaMovement(Vec3.ZERO);
        getEntityData().set(rope$data,state);
        return state;
    }
    private boolean rope$end(Player p){
        if(!level().isClientSide){
            setAnchored(false);setAnchorPos(null);
            if(p instanceof PlayerAccess access)access.setHarpoonId(-1);
            removeHook(p,5);
        }
        return true;
    }
    private boolean rope$slide(Player p,SubLevel ship,BlockPos pos,CompoundTag state){
        var start=rope$coil(ship,pos,state.getUUID("Start"),null);
        var end=start==null ? null:start.getEndPoint();
        if(end==null || !end.isAlive() || !rope$valid(ship,end.isKnot()?end.blockPosition():end.getBlockPos())
            || !start.getUUID().equals(end.getEndPointUUID()))return rope$end(p);
        Vec3 a=start.position(), b=end.position();
        var pose=ship.logicalPose();
        Vec3 direction=pose.transformPosition(b).subtract(pose.transformPosition(a));
        double len=direction.length();
        if(!(len>1e-5))return rope$end(p);
        double t=state.getDouble("T");
        if(!level().isClientSide)t=Math.min(1,t+(.5-.5*direction.y/len)/len);
        var mid=a.add(b).scale(.5).add(0,-.1*a.distanceTo(b)*start.getLooseness(),0);
        var local=quadraticBezier(a,mid,b,t).add(0,.15,0);
        Vec3 world=pose.transformPosition(local);
        if(!(world.distanceToSqr(p.position())<=225))return rope$end(p);
        setPos(world);
        if(!level().isClientSide){
            CompoundTag next=state.copy();
            if(t>=1){
                var chain=rope$coil(ship,end.blockPosition(),null,start.getUUID());
                if(chain==null)return rope$end(p);
                next.putLong("Pos",chain.blockPosition().asLong());
                next.putUUID("Start",chain.getUUID());t=0;
            }
            next.putDouble("T",t);
            getEntityData().set(rope$data,next);
            if(lastPullSoundTick>=20+getRandom().nextInt(10)){
                lastPullSoundTick=0;
                level().playSound(null,getX(),getY(),getZ(),SpeciesSoundEvents.HARPOON_ZIPLINING.get(),p.getSoundSource(),1,.5f+(float)t);
            }
        }
        if(!level().isClientSide || p.isLocalPlayer()){
            // Same curve sample in two poses: do not double-count travel along the cable.
            Vec3 drift=world.subtract(ship.lastPose().transformPosition(local));
            if(drift.lengthSqr()>16)drift=Vec3.ZERO;
            Vec3 correction=world.add(0,-targetLength,0).subtract(p.position()).scale(.1);
            p.setDeltaMovement(p.getDeltaMovement().scale(.7).add(correction).add(drift.scale(.3)));
            p.resetFallDistance();
        }
        return true;
    }
    private boolean rope$tick(Player p){
        if(isRemoved())return true;
        var state=getEntityData().get(rope$data);
        boolean using=p.isUsingItem() && p.getUseItem().is(SpeciesItems.HARPOON.get());
        if(state.isEmpty()){
            if(!using || isZiplining || isAnchored())return false;
            state=rope$hit(p);
            if(state==null)return false;
            if(state.isEmpty())return true;
        }
        if(!using){
            if(!level().isClientSide)handleRelease(p);
            return true;
        }
        if(!state.hasUUID("Ship") || !state.contains("Pos",4))return rope$end(p);
        var container=SubLevelContainer.getContainer(level());
        var ship=container==null ? null:container.getSubLevel(state.getUUID("Ship"));
        var pos=BlockPos.of(state.getLong("Pos"));
        if(!rope$valid(ship,pos))return rope$end(p);
        if(state.hasUUID("Start"))return rope$slide(p,ship,pos,state);
        var local=Vec3.atCenterOf(pos).add(state.getDouble("X"),state.getDouble("Y"),state.getDouble("Z"));
        var world=ship.logicalPose().transformPosition(local);
        if(!(world.distanceToSqr(p.position())<=225))return rope$end(p);
        rope$point=world;
        if(!level().isClientSide)setAnchorPos(BlockPos.containing(world));
        setPos(world);
        if(!level().isClientSide || p.isLocalPlayer()){
            // Species strips radial velocity. Restore only the anchor's radial component.
            var drift=rope$last==null ? Vec3.ZERO:world.subtract(rope$last);
            if(drift.lengthSqr()>16)return rope$end(p);
            var radius=p.position().subtract(world).normalize();
            handleSwingMovement(p,true);
            p.setDeltaMovement(p.getDeltaMovement().add(radius.scale(drift.dot(radius))));
            p.hurtMarked=true;
        }
        rope$last=world;
        return true;
    }
}
