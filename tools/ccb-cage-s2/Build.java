import java.nio.file.*;
import java.util.*;
import java.util.jar.JarFile;
import org.objectweb.asm.*;
import org.objectweb.asm.commons.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;

public class Build implements Opcodes {
    static final String CAGE = "net/ty/createcraftedbeginning/content/opticalpower/amethystcapturecage/AmethystCaptureCageBlockEntity";
    static final String BE = "Lnet/minecraft/world/level/block/entity/BlockEntity;";
    static final String SERVER = "Lnet/minecraft/server/level/ServerLevel;";

    static byte[] write(ClassNode node, int flags) {
        var w = new ClassWriter(flags);
        node.accept(w);
        return w.toByteArray();
    }

    static MethodNode method(ClassNode node, String name, String desc) {
        return node.methods.stream().filter(m -> m.name.equals(name) && m.desc.equals(desc)).findFirst().orElseThrow();
    }

    public static void main(String[] args) throws Exception {
        Path out = Path.of(args[1]);
        var cage = new ClassNode();
        try (var jar = new JarFile(args[0])) {
            new ClassReader(jar.getInputStream(jar.getJarEntry(CAGE + ".class"))).accept(cage, 0);
        }
        byte[] baseline = write(cage, 0);
        var donor = new ClassNode();
        new ClassReader(Files.readAllBytes(out.resolve("Harvest.class"))).accept(
            new ClassRemapper(donor, new SimpleRemapper("Harvest", CAGE)), 0);
        if (cage.fields.stream().anyMatch(f -> f.name.startsWith("ccbsmp"))) throw new AssertionError();
        cage.fields.addAll(donor.fields);
        for (var m : donor.methods) if (m.name.startsWith("ccbsmp")) cage.methods.add(m);

        // Insert before CCB skips unchanged flux, not after that early return.
        var tick = new InsnList();
        tick.add(new VarInsnNode(ALOAD, 0));
        tick.add(new VarInsnNode(ALOAD, 0));
        tick.add(new VarInsnNode(DLOAD, 1));
        tick.add(new MethodInsnNode(INVOKESPECIAL, CAGE, "ccbsmpProcess", "(" + BE + "D)V", false));
        method(cage, "updateReceivedFluxLm", "(D)V").instructions.insert(tick);

        var hit = new InsnList();
        var vanilla = new LabelNode();
        hit.add(new VarInsnNode(ALOAD, 0));
        hit.add(new VarInsnNode(ALOAD, 0));
        hit.add(new VarInsnNode(ALOAD, 1));
        hit.add(new MethodInsnNode(INVOKESPECIAL, CAGE, "ccbsmpSample", "(" + BE + SERVER + ")Z", false));
        hit.add(new JumpInsnNode(IFEQ, vanilla));
        hit.add(new InsnNode(RETURN));
        hit.add(vanilla);
        hit.add(new FrameNode(F_SAME, 0, null, 0, null));
        method(cage, "onLaserHit", "(" + SERVER + "D)V").instructions.insert(hit);

        byte[] patched = write(cage, ClassWriter.COMPUTE_MAXS);
        var verify = new ClassNode();
        new ClassReader(patched).accept(verify, 0);
        for (var m : verify.methods) new Analyzer<>(new BasicVerifier()).analyze(CAGE, m);
        Path file = out.resolve("hotai/" + CAGE + ".badiff");
        Files.createDirectories(file.getParent());
        try (var os = Files.newOutputStream(file)) {
            MemoryDiffs.diff(baseline, patched).serialize(DefaultSerialization.newInstance(), os);
        }
        var delta = new MemoryDiff();
        try (var is = Files.newInputStream(file)) { delta.deserialize(DefaultSerialization.newInstance(), is); }
        if (!Arrays.equals(patched, MemoryDiffs.apply(baseline, delta))) throw new AssertionError();
        System.out.println("ASM verification and Hotai round trip passed: " + file);
    }
}
