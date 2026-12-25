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
    static byte[] write(ClassNode c) {
        var w = new ClassWriter(0);
        c.accept(w);
        return w.toByteArray();
    }

    static void patch(JarFile jar, Path build, String target, String src) throws Exception {
        String name = "com/wildcard/buddycards/" + target;
        var node = new ClassNode();
        new ClassReader(jar.getInputStream(jar.getJarEntry(name + ".class"))).accept(node, 0);
        byte[] base = write(node);
        var donor = new ClassNode();
        new ClassReader(Files.readAllBytes(build.resolve(src + ".class"))).accept(
            new ClassRemapper(donor, new SimpleRemapper(src, name)), 0);
        int changed = 0;
        var handler = "net/neoforged/neoforge/items/IItemHandler";
        var methods = new HashSet<>(Set.of("getSlots", "getStackInSlot", "getSlotLimit",
                "isItemValid", "insertItem", "extractItem"));
        if (src.equals("Routing")) {
            if (!donor.interfaces.equals(List.of(handler)) || node.interfaces.contains(handler)) throw new AssertionError();
            node.interfaces.add(handler);
        }
        for (var m : donor.methods) {
            if (m.name.equals("<init>")) continue;
            if (m.name.startsWith("ccbsmp") || m.name.startsWith("lambda$ccbsmp")
                    || (src.equals("Routing") && methods.remove(m.name))) {
                if (node.methods.stream().anyMatch(t -> t.name.equals(m.name) && t.desc.equals(m.desc))) throw new AssertionError(m.name);
                node.methods.add(m);
            } else {
                var old = node.methods.stream().filter(t -> t.name.equals(m.name) && t.desc.equals(m.desc)).findFirst().orElseThrow();
                node.methods.set(node.methods.indexOf(old), m);
                changed++;
            }
        }
        if (src.equals("Registration")) {
            var ctor = node.methods.stream().filter(m -> m.name.equals("<init>")).findFirst().orElseThrow();
            if (ctor.instructions.getLast().getPrevious().getOpcode()!=RETURN) throw new AssertionError("unexpected constructor");
            var call = new InsnList();
            call.add(new VarInsnNode(ALOAD,1));
            call.add(new MethodInsnNode(INVOKESTATIC, name, "ccbsmpListen", "(Lnet/neoforged/bus/api/IEventBus;)V", false));
            ctor.instructions.insertBefore(ctor.instructions.getLast().getPrevious(), call);
        } else if (changed != 3 || !methods.isEmpty()) throw new AssertionError("unexpected BE");
        byte[] result = write(node);
        var snapshot = build.resolve("classes/" + name + ".class");
        Files.createDirectories(snapshot.getParent());
        Files.write(snapshot, result);
        var verify = new ClassNode();
        new ClassReader(result).accept(verify, 0);
        for (var m : verify.methods) new Analyzer<>(new BasicVerifier()).analyze(name, m);
        Path file = build.resolve("hotai/" + name + ".badiff");
        Files.createDirectories(file.getParent());
        try (var os = Files.newOutputStream(file)) {
            MemoryDiffs.diff(base, result).serialize(DefaultSerialization.newInstance(), os);
        }
        var diff = new MemoryDiff();
        try (var is = Files.newInputStream(file)) { diff.deserialize(DefaultSerialization.newInstance(), is); }
        if (!Arrays.equals(result, MemoryDiffs.apply(base, diff))) throw new AssertionError();
        System.out.println("Verified: " + name);
    }

    public static void main(String[] args) throws Exception {
        try (var jar = new JarFile(args[0])) {
            patch(jar, Path.of(args[1]), "block/entity/BuddysteelChargerBlockEntity", "Routing");
            patch(jar, Path.of(args[1]), "Buddycards", "Registration");
        }
    }
}
