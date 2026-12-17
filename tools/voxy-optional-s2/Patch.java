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
    static final String REG = "net/neoforged/neoforge/network/registration/PayloadRegistrar";
    static final String EVENT = "net/neoforged/neoforge/network/event/RegisterPayloadHandlersEvent";
    static final String DIST = "net/neoforged/neoforge/network/PacketDistributor";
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
    static void optional(ClassNode c) {
        var m = method(c, "registerPayloads");
        var factory = calls(m, EVENT, "registrar", 1).getFirst();
        calls(m, REG, "playToClient", 2);
        calls(m, REG, "playToServer", 1);
        calls(m, REG, "optional", 0);
        m.instructions.insert(factory, new MethodInsnNode(INVOKEVIRTUAL, REG, "optional", "()L"+REG+";", false));
    }
    static void redirect(ClassNode c, MethodInsnNode call, String name) {
        var h = method(c, "ccbsmp$"+name);
        if (!h.desc.equals(call.desc) || call.getOpcode()!=INVOKESTATIC) throw new AssertionError(name);
        call.owner = c.name;
        call.name = h.name;
        call.itf = false;
    }
    static void sampler(ClassNode c, Path out) throws Exception {
        var hooks = parse(Files.readAllBytes(out.resolve("Hooks.class")));
        for (var m : hooks.methods) {
            if (!m.name.startsWith("ccbsmp$")) continue;
            for (var i : m.instructions)
                if (i instanceof MethodInsnNode call && call.owner.equals(hooks.name)) call.owner = c.name;
            c.methods.add(m);
        }
        var snapshot = calls(method(c,"onServerTick"), "java/util/List", "copyOf", 1).getFirst();
        if (!(snapshot.getPrevious() instanceof MethodInsnNode players) || !players.name.equals("getPlayers"))
            throw new AssertionError("snapshot");
        redirect(c, snapshot, "recipients");
        for (var call : calls(method(c,"sample"),DIST,"sendToPlayer",2)) redirect(c,call,"send");
        redirect(c,calls(method(c,"sendRemovals"),DIST,"sendToPlayer",1).getFirst(),"send");
        for (var m : c.methods)
            calls(m,DIST,"sendToPlayer",m.name.equals("ccbsmp$send") ? 1 : 0);
    }
    public static void main(String[] args) throws Exception {
        try (var jar = new JarFile(args[0])) {
            for (int i=2;i<args.length;i++) {
                var raw = jar.getInputStream(jar.getJarEntry(args[i]+".class")).readAllBytes();
                save(Path.of(args[1]),args[i],raw);
            }
        }
    }
    static void save(Path out, String target, byte[] raw) throws Exception {
        var c = parse(raw);
        if (!c.name.equals(target)) throw new AssertionError(target);
        byte[] base = write(c, 0);
        if (target.endsWith("/Voxy")) optional(c);
        else sampler(c,out);
        byte[] patched = write(c, ClassWriter.COMPUTE_MAXS);
        var check = parse(patched);
        for (var m : check.methods) new Analyzer<>(new BasicVerifier()).analyze(target, m);
        Path diff = out.resolve("hotai/"+target+".badiff");
        Path orig = out.resolve("original/"+target+".class");
        Path full = out.resolve("classes/"+target+".class");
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
        System.out.println("PASS: ASM and Hotai roundtrip: "+target);
    }
}
