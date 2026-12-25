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
        var w=new ClassWriter(ClassWriter.COMPUTE_MAXS);
        c.accept(w);
        return w.toByteArray();
    }
    static void patch(JarFile jar,Path build,String name) throws Exception {
        var node=new ClassNode();
        new ClassReader(jar.getInputStream(jar.getJarEntry(name+".class"))).accept(node,0);
        var original=new ClassWriter(0);
        node.accept(original);
        byte[] base=original.toByteArray();
        if(name.endsWith("/OrderGenerator")){
            int count=0;
            for(var m:node.methods)if(m.name.equals("baseHungerBonusRate") && m.desc.equals("(I)D")){
                for(var ins:m.instructions.toArray())if(ins.getOpcode()==DRETURN){
                    m.instructions.insertBefore(ins,new LdcInsnNode(4.0d));
                    m.instructions.insertBefore(ins,new InsnNode(DMUL));
                    count++;
                }
            }
            if(count==0)throw new AssertionError("rate");
        }else{
            var donor=new ClassNode();
            new ClassReader(Files.readAllBytes(build.resolve("Money.class"))).accept(
                new ClassRemapper(donor,new SimpleRemapper("Money",name)),0);
            var names=Map.of("giveCoins","otcOriginalGive","countCoins","otcOriginalCount",
                "tryConsumeWithChangeInternal","otcOriginalSpend");
            int count=0;
            for(var m:donor.methods){
                if(m.name.equals("<init>")||(m.access&ACC_NATIVE)!=0)continue;
                if(names.containsKey(m.name)){
                    var old=node.methods.stream().filter(x->x.name.equals(m.name)&&x.desc.equals(m.desc)).findFirst().orElseThrow();
                    old.name=names.get(m.name);
                    old.access=ACC_PRIVATE|ACC_STATIC;
                    count++;
                }
                node.methods.add(m);
            }
            if(count!=3)throw new AssertionError("wrappers");
        }
        byte[] result=write(node);
        var verify=new ClassNode();
        new ClassReader(result).accept(verify,0);
        for(var m:verify.methods)new Analyzer<>(new BasicVerifier()).analyze(name,m);
        Path file=build.resolve("hotai/"+name+".badiff");
        Files.createDirectories(file.getParent());
        try(var os=Files.newOutputStream(file)){
            MemoryDiffs.diff(base,result).serialize(DefaultSerialization.newInstance(),os);
        }
        var diff=new MemoryDiff();
        try(var is=Files.newInputStream(file)){diff.deserialize(DefaultSerialization.newInstance(),is);}
        if(!Arrays.equals(result,MemoryDiffs.apply(base,diff)))throw new AssertionError();
        System.out.println("Verified "+name);
    }
    public static void main(String[] args)throws Exception{
        try(var jar=new JarFile(args[0])){
            for(int i=2;i<args.length;i++)patch(jar,Path.of(args[1]),args[i]);
        }
    }
}
