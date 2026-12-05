import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.jar.JarFile;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;

/** Version-locked, offline Hotai patch. No changes to the source JAR. */
public final class PatchSpawn implements Opcodes {
    static final String TARGET = "com/ninni/spawn/server/events/ForgeEvents";
    static final String SHA = "705dabdfb29b163500334a08c095b51ea8800db08b6c96ec430c52b30d6d9842";
    static final String STATE = "net/minecraft/world/level/block/state/BlockState";
    static final String BLOCK = "net/minecraft/world/level/block/";
    static final String PROPERTY = "net/minecraft/world/level/block/state/properties/Property";
    static final String DIRECTION_PROPERTY = "Lnet/minecraft/world/level/block/state/properties/DirectionProperty;";
    static final String DIRECTION = "net/minecraft/core/Direction";
    static final String HELPER = "ccbsmp$containerParticleFacing";
    static final String HELPER_DESC = "(L" + STATE + ";)L" + DIRECTION + ";";
    static final String GET_DESC = "(L" + PROPERTY + ";)Ljava/lang/Comparable;";
    static final String OPEN_DESC = "(Lnet/neoforged/neoforge/event/entity/player/PlayerContainerEvent$Open;)V";

    static ClassNode read(byte[] bytes) {
        ClassNode c = new ClassNode();
        new ClassReader(bytes).accept(c, 0);
        return c;
    }

    static byte[] write(ClassNode c) {
        ClassWriter w = new ClassWriter(0);
        c.accept(w);
        return w.toByteArray();
    }

    static MethodNode method(ClassNode c, String name, String desc) {
        return c.methods.stream().filter(m -> m.name.equals(name) && m.desc.equals(desc))
                .findFirst().orElseThrow();
    }

    static byte[] methodBytes(MethodNode m) {
        ClassWriter w = new ClassWriter(0);
        w.visit(V21, ACC_PUBLIC, TARGET, null, "java/lang/Object", null);
        m.accept(w);
        w.visitEnd();
        return w.toByteArray();
    }

    static MethodNode helper() {
        MethodNode m = new MethodNode(ACC_PRIVATE | ACC_STATIC, HELPER, HELPER_DESC, null, null);
        m.visitCode();
        // Check property identity, not just its string name (both are named "facing").
        for (String block : List.of("ChestBlock", "BarrelBlock")) {
            Label absent = new Label();
            m.visitVarInsn(ALOAD, 0);
            m.visitFieldInsn(GETSTATIC, BLOCK + block, "FACING", DIRECTION_PROPERTY);
            m.visitMethodInsn(INVOKEVIRTUAL, STATE, "hasProperty", "(L" + PROPERTY + ";)Z", false);
            m.visitJumpInsn(IFEQ, absent);
            m.visitVarInsn(ALOAD, 0);
            m.visitFieldInsn(GETSTATIC, BLOCK + block, "FACING", DIRECTION_PROPERTY);
            m.visitMethodInsn(INVOKEVIRTUAL, STATE, "getValue", GET_DESC, false);
            m.visitTypeInsn(CHECKCAST, DIRECTION);
            m.visitInsn(ARETURN);
            m.visitLabel(absent);
            m.visitFrame(F_SAME, 0, null, 0, null);
        }
        // The caller only uses stepX/stepZ. UP gives zero horizontal offset;
        // it does not change the original fixed particle height (y + 0.65).
        m.visitFieldInsn(GETSTATIC, DIRECTION, "UP", "L" + DIRECTION + ";");
        m.visitInsn(ARETURN);
        m.visitMaxs(2, 1);
        m.visitEnd();
        return m;
    }

    public static void main(String[] args) throws Exception {
        Path jar = Path.of(args[0]), out = Path.of(args[1]);
        String sha = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(jar)));
        if (!SHA.equals(sha)) throw new IllegalArgumentException("Unsupported JAR hash: " + sha);
        byte[] raw;
        try (JarFile j = new JarFile(jar.toFile())) {
            raw = j.getInputStream(j.getJarEntry(TARGET + ".class")).readAllBytes();
        }
        ClassNode c = read(raw);
        byte[] baseline = write(c); // Hotai receives an ASM-normalized original, not the raw JAR entry.
        if (c.methods.stream().anyMatch(m -> m.name.equals(HELPER))) throw new AssertionError("Already patched");
        MethodNode open = method(c, "openContainer", OPEN_DESC);
        byte[] originalOpen = methodBytes(open);
        int matches = 0;
        for (var node : open.instructions.toArray()) {
            if (!(node instanceof FieldInsnNode f && f.getOpcode() == GETSTATIC
                    && f.owner.equals(BLOCK + "ChestBlock") && f.name.equals("FACING")
                    && f.desc.equals(DIRECTION_PROPERTY))) continue;
            var get = node.getNext();
            var cast = get.getNext();
            if (!(get instanceof MethodInsnNode g && g.getOpcode() == INVOKEVIRTUAL
                    && g.owner.equals(STATE) && g.name.equals("getValue") && g.desc.equals(GET_DESC)
                    && cast instanceof TypeInsnNode t && t.getOpcode() == CHECKCAST && t.desc.equals(DIRECTION)))
                throw new AssertionError("Unexpected direction lookup shape");
            open.instructions.set(node, new MethodInsnNode(INVOKESTATIC, TARGET, HELPER, HELPER_DESC, false));
            open.instructions.remove(get);
            open.instructions.remove(cast);
            matches++;
        }
        if (matches != 1) throw new AssertionError("Expected one direction lookup, got " + matches);
        c.methods.add(helper());
        byte[] patched = write(c);
        ClassNode result = read(patched);
        for (var m : result.methods) new Analyzer<>(new BasicVerifier()).analyze(TARGET, m);
        for (var m : read(raw).methods) {
            if (m.name.equals("openContainer") && m.desc.equals(OPEN_DESC)) continue;
            if (!Arrays.equals(methodBytes(m), methodBytes(method(result, m.name, m.desc))))
                throw new AssertionError("Unrelated method changed: " + m.name);
        }
        // Reverse the one intended substitution, then demand exact equality of the
        // entire event method: chance, inventory checks, particles, sound, and frames.
        MethodNode restored = method(result, "openContainer", OPEN_DESC);
        for (var node : restored.instructions.toArray()) {
            if (node instanceof MethodInsnNode m && m.owner.equals(TARGET) && m.name.equals(HELPER)) {
                InsnList original = new InsnList();
                original.add(new FieldInsnNode(GETSTATIC, BLOCK + "ChestBlock", "FACING", DIRECTION_PROPERTY));
                original.add(new MethodInsnNode(INVOKEVIRTUAL, STATE, "getValue", GET_DESC, false));
                original.add(new TypeInsnNode(CHECKCAST, DIRECTION));
                restored.instructions.insertBefore(node, original);
                restored.instructions.remove(node);
            }
        }
        if (!Arrays.equals(originalOpen, methodBytes(restored))) throw new AssertionError("Event logic changed");
        Path full = out.resolve("classes/" + TARGET + ".class");
        Path diffPath = out.resolve("hotai/" + TARGET + ".badiff");
        Path orig = out.resolve("original/" + TARGET + ".class");
        for (Path p : List.of(full, diffPath, orig)) Files.createDirectories(p.getParent());
        Files.write(full, patched);
        Files.write(orig, raw);
        try (var stream = Files.newOutputStream(diffPath)) {
            MemoryDiffs.diff(baseline, patched).serialize(DefaultSerialization.newInstance(), stream);
        }
        MemoryDiff diff = new MemoryDiff();
        try (var stream = Files.newInputStream(diffPath)) { diff.deserialize(DefaultSerialization.newInstance(), stream); }
        if (!Arrays.equals(MemoryDiffs.apply(baseline, diff), patched)) throw new AssertionError("badiff mismatch");
        System.out.println("PASS: exact target SHA; one lookup replaced; original event logic and other methods unchanged; ASM verified; normalized badiff roundtrip");
    }
}
