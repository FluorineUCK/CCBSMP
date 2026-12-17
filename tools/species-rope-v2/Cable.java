import com.ninni.species.server.entity.mob.update_3.Coil;
import dev.ryanhcode.sable.Sable;
import dev.ryanhcode.sable.sublevel.ClientSubLevel;
import dev.ryanhcode.sable.companion.math.BoundingBox3d;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;

// The dispatcher has already rotated the pose stack into the rendering coil's frame.
final class Cable {
    private static ClientSubLevel rope$ship(Coil c) {
        return Sable.HELPER.getContainingClient(c);
    }
    private static Vec3 rope$other(Vec3 point,Coil self,Coil other,float partial) {
        ClientSubLevel a=rope$ship(self), b=rope$ship(other);
        if(a==b)return point;
        Vec3 world=b==null ? point : b.renderPose(partial).transformPosition(point);
        return a==null ? world : a.renderPose(partial).transformPositionInverse(world);
    }
    private static Vec3 rope$sag(Vec3 mid,double x,double y,double z,Coil self,Coil other,float partial){
        ClientSubLevel a=rope$ship(self);
        if(a==null || a==rope$ship(other))return mid.add(x,y,z);
        return mid.add(a.renderPose(partial).transformNormalInverse(new Vec3(x,y,z)));
    }
    // Frustum is always in world space, even when both endpoints share one plot.
    private static AABB rope$bounds(AABB original,Coil self,Coil other){
        ClientSubLevel a=rope$ship(self), b=rope$ship(other);
        if(a==b)return a==null ? original:new BoundingBox3d(original).transform(a.renderPose()).toMojang();
        AABB left=self.getBoundingBox(),right=other.getBoundingBox();
        if(a!=null)left=new BoundingBox3d(left).transform(a.renderPose()).toMojang();
        if(b!=null)right=new BoundingBox3d(right).transform(b.renderPose()).toMojang();
        double sag=.1*left.getCenter().distanceTo(right.getCenter())*self.getLooseness();
        return left.minmax(right).expandTowards(0,-sag,0).inflate(.5);
    }
}
