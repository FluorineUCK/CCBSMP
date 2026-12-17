import dev.ryanhcode.sable.api.physics.PhysicsPipelineBody;
import dev.ryanhcode.sable.api.physics.constraint.GenericConstraintConfiguration;
import dev.ryanhcode.sable.api.physics.constraint.PhysicsConstraintConfiguration;
import dev.ryanhcode.sable.sublevel.ServerSubLevel;
import it.unimi.dsi.fastutil.ints.Int2ObjectMap;

// Copied into RapierPhysicsPipeline by Patch. No new runtime dependencies.
final class Guard {
    private static void ccbsmp$checkJoint(Int2ObjectMap<ServerSubLevel> active,
            PhysicsPipelineBody body, PhysicsConstraintConfiguration<?> config) {
        // null is the static world. Other body types have separate registries.
        if (config instanceof GenericConstraintConfiguration && body instanceof ServerSubLevel sub) {
            int id = sub.getRuntimeId();
            if (sub.isRemoved() || active.get(id) != sub) {
                throw new IllegalArgumentException("Inactive Rapier sub-level id=" + id
                        + " uuid=" + sub.getUniqueId());
            }
        }
    }
}
