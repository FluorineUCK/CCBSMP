import java.nio.file.*;
import java.util.*;
import java.util.jar.JarFile;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;
import static org.objectweb.asm.Opcodes.*;

public final class Patch {
    static final String TANK = "com/simibubi/create/foundation/fluid/SmartFluidTank";
    static final String LEVEL = "net/minecraft/world/level/Level";
    static final String BE = "Lcom/simibubi/create/foundation/blockEntity/SmartBlockEntity;";
    static final Map<String,String> DESCS = Map.of(
        "tick","("+BE+")V",
        "tryUpdateFuel","("+BE+"Lnet/minecraft/world/item/ItemStack;ZZLorg/spongepowered/asm/mixin/injection/callback/CallbackInfoReturnable;)V");

    static ClassNode parse(byte[] bytes) {
        var c = new ClassNode();
        new ClassReader(bytes).accept(c,0);
        return c;
    }
    static byte[] encode(ClassNode c) {
        var writer = new ClassWriter(0);
        c.accept(writer);
        return writer.toByteArray();
    }
    static AbstractInsnNode prev(AbstractInsnNode n) {
        do { n=n.getPrevious(); } while(n.getOpcode()<0);
        return n;
    }
    static void replace(ClassNode c, boolean undo) {
        Set<String> hits=new HashSet<>();
        for(var m:c.methods)for(var node:m.instructions.toArray()){
            if(!(node instanceof TypeInsnNode cast) || cast.getOpcode()!=CHECKCAST || !TANK.equals(cast.desc))continue;
            if(!m.desc.equals(DESCS.get(m.name)) || (m.access&ACC_STATIC)==0 || !hits.add(m.name))
                throw new AssertionError("Unexpected SmartFluidTank cast in "+m.name);
            if(undo) {
                for(int i=0;i<7;i++)m.instructions.remove(cast.getPrevious());
            }
            if(!(prev(cast) instanceof MethodInsnNode call) || call.getOpcode()!=INVOKEVIRTUAL ||
                !LEVEL.equals(call.owner) || !call.name.equals("getCapability") || !call.desc.endsWith(")Ljava/lang/Object;") ||
                !(prev(call) instanceof FieldInsnNode dir) || !dir.name.equals("DOWN"))
                throw new AssertionError("Capability path changed: "+m.name);
            if(undo)continue;
            // Keep the very same capability result. A non-tank never reaches CHECKCAST.
            // In particular, do not cancel tryUpdateFuel's caller or claim its bucket.
            var ok=new LabelNode();
            var code=new InsnList();
            code.add(new InsnNode(DUP));
            code.add(new TypeInsnNode(INSTANCEOF,TANK));
            code.add(new JumpInsnNode(IFNE,ok));
            code.add(new InsnNode(POP));
            code.add(new InsnNode(RETURN));
            code.add(ok);
            code.add(new FrameNode(F_SAME1,0,null,1,new Object[]{"java/lang/Object"}));
            m.instructions.insertBefore(cast,code);
        }
        if(!hits.equals(DESCS.keySet()))throw new AssertionError(hits);
    }

    public static void main(String[] args) throws Exception {
        var out = Path.of(args[1]);
        String target = args[2];
        byte[] raw;
        try (var jar = new JarFile(args[0])) {
            raw = jar.getInputStream(jar.getJarEntry(target+".class")).readAllBytes();
        }
        var c = parse(raw);
        if (!target.equals(c.name)) throw new AssertionError(target);
        byte[] base = encode(c);
        replace(c,false);
        byte[] patched = encode(c);
        var check = parse(patched);
        for (var m : check.methods) new Analyzer<>(new BasicVerifier()).analyze(target,m);
        replace(check,true);
        if (!Arrays.equals(base,encode(check))) throw new AssertionError("Other changes detected");

        Path diff = out.resolve("hotai/"+target+".badiff");
        Path orig = out.resolve("original/"+target+".class");
        Path full = out.resolve("classes/"+target+".class");
        for (var path : List.of(diff,orig,full)) Files.createDirectories(path.getParent());
        Files.write(orig,raw);
        Files.write(full,patched);
        try (var stream = Files.newOutputStream(diff)) {
            MemoryDiffs.diff(base,patched).serialize(DefaultSerialization.newInstance(),stream);
        }
        var replay = new MemoryDiff();
        try (var stream = Files.newInputStream(diff)) {
            replay.deserialize(DefaultSerialization.newInstance(),stream);
        }
        if (!Arrays.equals(patched,MemoryDiffs.apply(base,replay))) throw new AssertionError("badiff mismatch");
        System.out.println("PASS: tick + tryUpdateFuel tank guards, ASM, reversal and Hotai roundtrip");
    }
}
