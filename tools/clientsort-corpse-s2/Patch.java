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
    static final String TARGET = "dev/terminalmc/clientsort/network/handler/TransferHandler";
    static final String SLOT = "net/minecraft/world/inventory/Slot";
    static final String VALIDATOR = "dev/terminalmc/clientsort/network/handler/validate/SchemaValidator";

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
    static List<MethodInsnNode> calls(MethodNode m, String owner, String name, int expected) {
        var hits = new ArrayList<MethodInsnNode>();
        for (var insn : m.instructions)
            if (insn instanceof MethodInsnNode call && owner.equals(call.owner) && name.equals(call.name))
                hits.add(call);
        if (hits.size() != expected) throw new AssertionError(name);
        return hits;
    }
    static void redirect(ClassNode c, MethodNode m, MethodInsnNode call, String hook, int... locals) {
        var h = method(c, "ccbsmp$"+hook);
        for (int local : locals) m.instructions.insertBefore(call, new VarInsnNode(ALOAD, local));
        m.instructions.set(call, new MethodInsnNode(INVOKESTATIC, TARGET, h.name, h.desc, false));
    }
    public static void main(String[] args) throws Exception {
        Path out = Path.of(args[1]);
        byte[] raw;
        try (var jar = new JarFile(args[0])) {
            raw = jar.getInputStream(jar.getJarEntry(TARGET+".class")).readAllBytes();
        }
        var c = parse(raw);
        byte[] base = write(c, 0);
        var hooks = parse(Files.readAllBytes(out.resolve("Hooks.class")));
        for (var m : hooks.methods) {
            if (!m.name.startsWith("ccbsmp$")) continue;
            for (var i : m.instructions)
                if (i instanceof MethodInsnNode call && call.owner.equals(hooks.name)) call.owner = TARGET;
            c.methods.add(m);
        }
        var validate = method(c, "lambda$handle$1");
        var checks = calls(validate, VALIDATOR, "validateSlotArray", 2);
        if (!(checks.getFirst().getPrevious() instanceof MethodInsnNode src) || !src.name.equals("srcSlotIds"))
            throw new AssertionError("source validation anchor");
        redirect(c, validate, checks.getFirst(), "validate", 1);
        var move = method(c, "transfer");
        var gates = calls(move, SLOT, "mayPlace", 3);
        // Only the first check refers to the source (local 10). Keep both destination gates.
        if (!(gates.getFirst().getPrevious().getPrevious() instanceof VarInsnNode v) || v.var != 10)
            throw new AssertionError("source slot anchor");
        redirect(c, move, gates.getFirst(), "source", 1, 3);
        for (var insert : calls(move, SLOT, "safeInsert", 2))
            redirect(c, move, insert, "insert", 1, 10);

        byte[] patched = write(c, ClassWriter.COMPUTE_MAXS);
        var check = parse(patched);
        for (var m : check.methods) new Analyzer<>(new BasicVerifier()).analyze(TARGET, m);
        calls(method(check, "transfer"), SLOT, "mayPlace", 2);
        calls(method(check, "lambda$handle$1"), VALIDATOR, "validateSlotArray", 1);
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
        System.out.println("PASS: ASM, destination checks, Hotai roundtrip");
    }
}
