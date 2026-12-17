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
    static final String TARGET = "dev/ryanhcode/sable/physics/impl/rapier/RapierPhysicsPipeline";
    static final String MAP = "Lit/unimi/dsi/fastutil/ints/Int2ObjectMap;";

    static ClassNode parse(byte[] bytes) {
        var c = new ClassNode();
        new ClassReader(bytes).accept(c, 0);
        return c;
    }
    static byte[] write(ClassNode c, int flags) {
        var w = new ClassWriter(flags);
        c.accept(w);
        return w.toByteArray();
    }
    static MethodNode method(ClassNode c, String name) {
        var hits = c.methods.stream().filter(m -> m.name.equals(name)).toList();
        if (hits.size() != 1) throw new AssertionError(name);
        return hits.getFirst();
    }
    public static void main(String[] args) throws Exception {
        Path out = Path.of(args[1]);
        byte[] raw;
        try (var jar = new JarFile(args[0])) {
            raw = jar.getInputStream(jar.getJarEntry(TARGET+".class")).readAllBytes();
        }
        var c = parse(raw);
        byte[] base = write(c, 0);
        if (!c.name.equals(TARGET) || c.fields.stream().noneMatch(f ->
                f.name.equals("activeSubLevels") && f.desc.equals(MAP))) throw new AssertionError(TARGET);
        var guard = method(parse(Files.readAllBytes(out.resolve("Guard.class"))), "ccbsmp$checkJoint");
        c.methods.add(guard);
        var add = method(c, "addConstraint");
        var checks = new InsnList();
        for (int body : new int[]{1, 2}) {
            checks.add(new VarInsnNode(ALOAD, 0));
            checks.add(new FieldInsnNode(GETFIELD, TARGET, "activeSubLevels", MAP));
            checks.add(new VarInsnNode(ALOAD, body));
            checks.add(new VarInsnNode(ALOAD, 3));
            checks.add(new MethodInsnNode(INVOKESTATIC, TARGET, guard.name, guard.desc, false));
        }
        add.instructions.insert(checks);

        byte[] patched = write(c, ClassWriter.COMPUTE_MAXS);
        var check = parse(patched);
        for (var m : check.methods) new Analyzer<>(new BasicVerifier()).analyze(TARGET, m);
        Path diff = out.resolve("hotai/"+TARGET+".badiff");
        Path orig = out.resolve("original/"+TARGET+".class");
        Path full = out.resolve("classes/"+TARGET+".class");
        for (var path : List.of(diff, orig, full)) Files.createDirectories(path.getParent());
        Files.write(orig, raw);
        Files.write(full, patched);
        try (var stream = Files.newOutputStream(diff)) {
            MemoryDiffs.diff(base, patched).serialize(DefaultSerialization.newInstance(), stream);
        }
        var replay = new MemoryDiff();
        try (var stream = Files.newInputStream(diff)) {
            replay.deserialize(DefaultSerialization.newInstance(), stream);
        }
        if (!Arrays.equals(patched, MemoryDiffs.apply(base, replay))) throw new AssertionError("badiff mismatch");
        System.out.println("PASS: ASM, joint guard, Hotai roundtrip");
    }
}
