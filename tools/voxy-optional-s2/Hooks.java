import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import me.cortex.voxy.commonImpl.compat.create.DistantTrainProtocol.CarriageShapePayload;
import me.cortex.voxy.commonImpl.compat.create.DistantTrainProtocol.TrainPosesPayload;
import net.minecraft.network.protocol.common.custom.CustomPacketPayload;
import net.minecraft.server.level.ServerPlayer;
import net.neoforged.neoforge.common.extensions.ICommonPacketListener;
import net.neoforged.neoforge.network.PacketDistributor;
import net.neoforged.neoforge.network.registration.NetworkRegistry;

// Copied into CreateTrainSampler, not distributed as a separate class.
final class Hooks {
    private static boolean ccbsmp$supports(ServerPlayer player, CustomPacketPayload.Type<?> type) {
        ICommonPacketListener listener = (ICommonPacketListener)player.connection;
        return listener != null && listener.getConnection().isConnected()
            && NetworkRegistry.hasChannel(listener, type.id());
    }

    // Keep the original immutable snapshot semantics, including for the CTT worker.
    private static List<ServerPlayer> ccbsmp$recipients(Collection<ServerPlayer> players) {
        var result = new ArrayList<ServerPlayer>();
        for (ServerPlayer p : players) {
            if (ccbsmp$supports(p, CarriageShapePayload.TYPE) && ccbsmp$supports(p, TrainPosesPayload.TYPE))
                result.add(p);
        }
        return List.copyOf(result);
    }

    // A sampled connection may have closed since onServerTick.
    private static void ccbsmp$send(ServerPlayer p, CustomPacketPayload payload, CustomPacketPayload... extra) {
        if (!ccbsmp$supports(p, payload.type())) return;
        for (var other : extra) if (!ccbsmp$supports(p, other.type())) return;
        PacketDistributor.sendToPlayer(p, payload, extra);
    }
}
