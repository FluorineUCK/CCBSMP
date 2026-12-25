import net.minecraft.client.Minecraft;
import java.util.Deque;

class Gate {
    private Minecraft minecraft;
    private Deque<?> delayedMessageQueue;
    private long messageDelay;
    private native boolean stall$originalDelay();
    private native void stall$originalTick();
    public native void acceptNextDelayedMessage();

    private boolean stall$waiting(){
        return ((Social)(Object)minecraft.getPlayerSocialManager()).stall$hold();
    }
    private boolean willDelayMessages(){
        // Keep order between refresh completion and the next game tick.
        return stall$waiting() || (messageDelay==0 && !delayedMessageQueue.isEmpty()) || stall$originalDelay();
    }
    public void tick(){
        if(!delayedMessageQueue.isEmpty() && stall$waiting())return;
        if(messageDelay==0){
            while(!delayedMessageQueue.isEmpty())acceptNextDelayedMessage();
        }else stall$originalTick();
    }
}
