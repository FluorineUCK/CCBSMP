import java.nio.file.*;
import java.util.*;
import java.util.jar.JarFile;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;

class Delta {
    static final String NAME = "net/ty/createcraftedbeginning/mixin/common/create/FactoryPanelNativeDropsMixin";

    static byte[] normalize(byte[] bytes) throws Exception {
        var node = new ClassNode();
        new ClassReader(bytes).accept(node, 0);
        if (!NAME.equals(node.name)) throw new IllegalArgumentException(node.name);
        for (var m : node.methods) new Analyzer<>(new BasicVerifier()).analyze(node.name, m);
        var writer = new ClassWriter(0);
        node.accept(writer);
        return writer.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        var dest = Path.of(args[1]);
        byte[] base;
        try (var jar = new JarFile(args[0])) {
            base = normalize(jar.getInputStream(jar.getJarEntry(NAME + ".class")).readAllBytes());
        }
        var patch = normalize(Files.readAllBytes(dest.resolve(NAME + ".class")));
        var path = dest.resolve("hotai/" + NAME + ".badiff");
        Files.createDirectories(path.getParent());
        try (var os = Files.newOutputStream(path)) {
            MemoryDiffs.diff(base, patch).serialize(DefaultSerialization.newInstance(), os);
        }
        var delta = new MemoryDiff();
        try (var is = Files.newInputStream(path)) { delta.deserialize(DefaultSerialization.newInstance(), is); }
        if (!Arrays.equals(patch, MemoryDiffs.apply(base, delta))) throw new AssertionError();
        System.out.println("Verified: " + path);
    }
}
