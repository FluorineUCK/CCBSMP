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
    static final String RNG = "net/minecraft/util/RandomSource";
    static final String LEVEL = "net/minecraft/world/level/Level";
    static final String ENTITY = "net/minecraft/world/entity/Entity";
    static final String CTOR = "(Lnet/minecraft/world/entity/EntityType;L"+LEVEL+";)V";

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
    static void replace(ClassNode c, boolean undo) {
        var ctors = c.methods.stream().filter(m -> m.name.equals("<init>") && m.desc.equals(CTOR)).toList();
        if (ctors.size()!=1) throw new AssertionError("Unexpected constructor");
        var code = ctors.getFirst().instructions;
        int matches = 0;
        for (var i : code.toArray()) {
            if (!(i instanceof FieldInsnNode field) || field.getOpcode()!=PUTFIELD ||
                !field.owner.equals(c.name) || !field.name.equals("beatingOffset") || !field.desc.equals("I")) continue;
            var call = i.getPrevious();
            var limit = call.getPrevious();
            var source = limit.getPrevious();
            var receiver = source.getPrevious();
            if (!(call instanceof MethodInsnNode next) || next.getOpcode()!=INVOKEINTERFACE ||
                !next.owner.equals(RNG) || !next.name.equals("nextInt") || !next.desc.equals("(I)I") ||
                !(limit instanceof IntInsnNode bound) || bound.getOpcode()!=BIPUSH || bound.operand!=10 ||
                !(receiver instanceof VarInsnNode ref) || ref.getOpcode()!=ALOAD || ref.var!=(undo?0:2) ||
                !(receiver.getPrevious() instanceof VarInsnNode self) || self.getOpcode()!=ALOAD || self.var!=0)
                throw new AssertionError("Unexpected offset assignment");
            if (!undo) {
                if (!(source instanceof FieldInsnNode read) || read.getOpcode()!=GETFIELD ||
                    !read.owner.equals(LEVEL) || !read.name.equals("random") || !read.desc.equals("L"+RNG+";"))
                    throw new AssertionError("Expected Level.random");
                ref.var = 0;
                code.set(read,new MethodInsnNode(INVOKEVIRTUAL,ENTITY,"getRandom","()L"+RNG+";",false));
            } else {
                if (!(source instanceof MethodInsnNode get) || get.getOpcode()!=INVOKEVIRTUAL ||
                    !get.owner.equals(ENTITY) || !get.name.equals("getRandom") || !get.desc.equals("()L"+RNG+";"))
                    throw new AssertionError("Expected Entity.getRandom()");
                ref.var = 2;
                code.set(get,new FieldInsnNode(GETFIELD,LEVEL,"random","L"+RNG+";"));
            }
            matches++;
        }
        if (matches!=1) throw new AssertionError("Offset assignment count: "+matches);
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
        System.out.println("PASS: beatingOffset source only, ASM, reversal and Hotai roundtrip");
    }
}
