import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.*;

// Transplanted into CoreClientRegistry; no change to other viewers' registerData.
class Core {
    private AtomicBoolean loggedIn;
    private boolean modAvailableOnServer;
    private AtomicReference<CompletableFuture<byte[]>> activeDataPromise;
    public synchronized CompletableFuture<byte[]> stall$promise() {
        return loggedIn.get() && modAvailableOnServer ? activeDataPromise.get() : null;
    }
}
