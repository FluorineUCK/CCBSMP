import java.nio.file.*;
import java.util.*;
import java.util.jar.JarFile;
import org.objectweb.asm.*;
import org.objectweb.asm.tree.*;
import org.objectweb.asm.tree.analysis.*;
import org.badiff.MemoryDiffs;
import org.badiff.imp.MemoryDiff;
import org.badiff.io.DefaultSerialization;

public final class Patch {
    static final String TARGET="com/ninni/species/mixin/client/geckolib/GeoBoneSurfingMixin";
    static final String MIXIN="Lorg/spongepowered/asm/mixin/Mixin;";
    static ClassNode read(byte[] b) {
        ClassNode c=new ClassNode();
        new ClassReader(b).accept(c,0);
        return c;
    }
    static byte[] encode(ClassNode c) {
        ClassWriter w=new ClassWriter(0);
        c.accept(w);
        return w.toByteArray();
    }
    static AnnotationNode annotation(ClassNode c) {
        var a=c.invisibleAnnotations.stream().filter(x->x.desc.equals(MIXIN)).toList();
        if(a.size()!=1 || !TARGET.equals(c.name))throw new AssertionError("Unexpected Mixin class");
        return a.getFirst();
    }
    public static void main(String[] args)throws Exception {
        Path out=Path.of(args[1]);
        byte[] raw;
        try(var jar=new JarFile(args[0])) {
            raw=jar.getInputStream(jar.getJarEntry(TARGET+".class")).readAllBytes();
        }
        var c=read(raw);
        byte[] baseline=encode(c);
        var values=annotation(c).values;
        if(!values.equals(List.of("targets",List.of("software.bernie.geckolib.util.RenderUtil"),"remap",false)))
            throw new AssertionError("Unexpected original annotation: "+values);
        // Allow only this Species injector to modify the priority-1000 GBF overwrite.
        values.add("priority");values.add(1001);
        byte[] patched=encode(c);
        var check=read(patched);
        for(var m:check.methods)new Analyzer<>(new BasicVerifier()).analyze(TARGET,m);
        var restored=annotation(check).values;
        if(!restored.removeLast().equals(1001)||!restored.removeLast().equals("priority")||
            !Arrays.equals(encode(check),baseline))throw new AssertionError("Unexpected changes");
        var diff=out.resolve("hotai/"+TARGET+".badiff");
        var orig=out.resolve("original/"+TARGET+".class");
        var full=out.resolve("classes/"+TARGET+".class");
        for(var path:List.of(diff,orig,full))Files.createDirectories(path.getParent());
        Files.write(orig,raw);Files.write(full,patched);
        try(var stream=Files.newOutputStream(diff)){
            MemoryDiffs.diff(baseline,patched).serialize(DefaultSerialization.newInstance(),stream);
        }
        var replay=new MemoryDiff();
        try(var stream=Files.newInputStream(diff)){replay.deserialize(DefaultSerialization.newInstance(),stream);}
        if(!Arrays.equals(patched,MemoryDiffs.apply(baseline,replay)))throw new AssertionError("badiff mismatch");
        System.out.println("PASS: only @Mixin(priority=1001); ASM verified; Hotai roundtrip byte-identical");
    }
}
