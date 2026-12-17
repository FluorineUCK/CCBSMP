import com.ninni.species.server.entity.mob.update_3.Coil;
import com.ninni.species.registry.SpeciesDataComponents;
import dev.ryanhcode.sable.Sable;
import dev.ryanhcode.sable.api.sublevel.SubLevelContainer;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.Level;
import net.minecraft.core.BlockPos;
import net.minecraft.world.phys.Vec3;
import net.minecraft.server.level.ServerLevel;

// Copied into both CoilItem and Coil. No new classes at runtime.
final class Guard {
    private static boolean rope$compatible(Level level,BlockPos a, BlockPos b){
        var x=Sable.HELPER.getContaining(level,a);
        var y=Sable.HELPER.getContaining(level,b);
        if(x!=null && y!=null && x!=y)return false;
        if((x!=null && x.isRemoved()) || (y!=null && y.isRemoved()))return false;
        var con=SubLevelContainer.getContainer(level);
        return con==null || ((x!=null || !con.inBounds(a)) && (y!=null || !con.inBounds(b)));
    }
    private static boolean rope$allow(UseOnContext ctx){
        var level=ctx.getLevel();
        var d=ctx.getItemInHand().get(SpeciesDataComponents.COIL_DATA.get());
        if(d==null)return true;
        var a=d.endPointPos();
        var b=ctx.getClickedPos();
        if(!rope$compatible(level,a,b))return false;
        if(a.equals(b) && level.getBlockState(b).getBlock() instanceof net.minecraft.world.level.block.FenceBlock)return false;
        if(level instanceof ServerLevel sl && sl.getEntity(d.endPointUUID()) instanceof Coil start){
            if(!start.isBeingPlaced() || !start.isStartPoint() || !rope$compatible(level,start.blockPosition(),b))return false;
            Vec3 face=Vec3.atCenterOf(b).add(Vec3.atLowerCornerOf(ctx.getClickedFace().getNormal()).scale(.5)).add(0,-.125,0);
            if(face.distanceToSqr(start.position())<1e-8 || (start.isKnot() && a.equals(b)))return false;
        }
        return true;
    }
    private static Coil rope$checked(Coil end,Coil self){
        return end!=null && end!=self && self.position().distanceToSqr(end.position())>1e-8
            && rope$compatible(self.level(),self.blockPosition(),end.blockPosition()) ? end:null;
    }
}
